"""Job finder: collects new government notices and fresher-level private jobs,
checks them against jobs/profile.yml and writes jobs.json for the site.

Runs on GitHub Actions (free); no Claude involved. Secrets it uses when present:
  DOB                         your date of birth, YYYY-MM-DD (for age limits)
  NTFY_TOPIC                  ntfy.sh topic name for phone notifications
  ADZUNA_APP_ID, ADZUNA_APP_KEY   free key from developer.adzuna.com (Indian job boards)
  JOOBLE_KEY                  free key from jooble.org/api/about
"""
import datetime as dt
import hashlib
import json
import os
import re
import sys
import time
from pathlib import Path
from urllib.parse import quote_plus, urljoin

import feedparser
import requests
import yaml
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "jobs.json"
SITE = "https://thepurusattam.github.io/study-roadmaps/#/jobs"
UA = {"User-Agent": "Mozilla/5.0 (job-finder for personal use; github.com/thePurusattam/study-roadmaps)"}
KEEP_DAYS = 45
MAX_PAGE_FETCH = 40  # gov notice pages opened per run to read eligibility

profile = yaml.safe_load((ROOT / "jobs/profile.yml").read_text())
sources = yaml.safe_load((ROOT / "jobs/sources.yml").read_text())
now = dt.datetime.now(dt.timezone.utc)
today = now.date()


def rx(words):
    return re.compile("|".join(f"(?:{w})" for w in words), re.I)


GOV_Q, GOV_X = rx(profile["gov_qualifies"]), rx(profile["gov_exclude"])
PRV_K, PRV_X = rx(profile["private_keywords"]), rx(profile["private_exclude"])
LOC_OK = rx([re.escape(x) for x in profile["locations_ok"]])
NOTICE = re.compile(r"recruit|vacanc|advertis|notification|apply online|walk.?in|career|post of|posts?\b|engagement of", re.I)

dob = None
if os.environ.get("DOB"):
    try:
        dob = dt.date.fromisoformat(os.environ["DOB"].strip())
    except ValueError:
        print("DOB secret is not YYYY-MM-DD; age check off", file=sys.stderr)
age = (today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))) if dob else None
relax = profile.get("relaxation_years", {}).get(profile.get("category", "GEN"), 0)

status = {}  # source name -> {"ok": bool, "n": int, "err": str}


def jid(url, title=""):
    return hashlib.sha1((url or title).strip().lower().encode()).hexdigest()[:12]


def clean(s, n=300):
    s = BeautifulSoup(s or "", "html.parser").get_text(" ")
    return re.sub(r"\s+", " ", s).strip()[:n]


def get(url, **kw):
    r = requests.get(url, headers=UA, timeout=25, **kw)
    r.raise_for_status()
    return r


# ── eligibility ──
AGE_RANGE = re.compile(r"(\d{2})\s*(?:-|–|to)\s*(\d{2})\s*(?:years|yrs)", re.I)
AGE_MAX = re.compile(r"(?:not (?:be )?(?:more|exceed)\w*|maximum|upper age|max\.?|below|up ?to)\D{0,25}(\d{2})\s*(?:years|yrs)", re.I)
LAST_DATE = re.compile(r"last date[^0-9]{0,40}(\d{1,2})[\s./-]+([A-Za-z]{3,9}|\d{1,2})[\s.,/-]+(\d{4})", re.I)


def parse_last_date(text):
    m = LAST_DATE.search(text or "")
    if not m:
        return None
    d, mo, y = m.groups()
    for fmt in ("%d %B %Y", "%d %b %Y", "%d %m %Y"):
        try:
            return dt.datetime.strptime(f"{d} {mo} {y}", fmt).date().isoformat()
        except ValueError:
            pass
    return None


def gov_check(text):
    """Returns (verdict, reasons). verdict: 'eligible' | 'check' | 'no'."""
    reasons, age_ok = [], age is None
    q = GOV_Q.search(text)
    if q:
        reasons.append(f"qualification matches “{q.group(0)}”")
    if age is not None:
        lo = hi = None
        m = AGE_RANGE.search(text)
        if m and 15 <= int(m.group(1)) < int(m.group(2)) <= 65:
            lo, hi = int(m.group(1)), int(m.group(2))
        else:
            m = AGE_MAX.search(text)
            if m and 18 <= int(m.group(1)) <= 65:
                hi = int(m.group(1))
        if hi is not None:
            if lo is not None and age < lo:
                return "no", [f"minimum age {lo}"]
            if age > hi + relax:
                return "no", [f"age limit {hi}{f' (+{relax} relaxation)' if relax else ''}, you are {age}"]
            reasons.append(f"age {age} within limit {hi}{f'+{relax}' if relax else ''}")
            age_ok = True
        else:
            reasons.append("age limit not found — check")
    if q and age_ok:
        return "eligible", reasons
    return "check", reasons or ["open the notice to check eligibility"]


def page_text(url):
    try:
        r = get(url)
        if "html" not in r.headers.get("content-type", "html"):
            return ""
        soup = BeautifulSoup(r.text, "html.parser")
        for t in soup(["script", "style", "nav", "footer", "header"]):
            t.decompose()
        return re.sub(r"\s+", " ", soup.get_text(" "))[:20000]
    except Exception:
        return ""


# ── government sources ──
def gov_from_feeds():
    out = []
    for f in sources.get("gov_feeds", []):
        try:
            d = feedparser.parse(get(f["url"]).content)
            n = 0
            for e in d.entries[:60]:
                out.append({"title": clean(e.get("title"), 200), "url": e.get("link"), "org": f["name"],
                            "source": f["name"], "summary": clean(e.get("summary"), 600), "posted": e.get("published", "")})
                n += 1
            status[f["name"]] = {"ok": n > 0, "n": n, "err": "" if n else "feed empty"}
        except Exception as ex:
            status[f["name"]] = {"ok": False, "n": 0, "err": str(ex)[:120]}
    return out


def gov_from_news():
    out, n, err = [], 0, ""
    for q in sources.get("gov_news", []):
        url = f"https://news.google.com/rss/search?q={quote_plus(q)}&hl=en-IN&gl=IN&ceid=IN:en"
        try:
            d = feedparser.parse(get(url).content)
            for e in d.entries[:25]:
                src = e.get("source", {}).get("title", "News")
                title = re.sub(r"\s+-\s+[^-]+$", "", clean(e.get("title"), 220))
                out.append({"title": title, "url": e.get("link"), "org": src, "source": "Google News",
                            "summary": "", "posted": e.get("published", ""), "no_fetch": True})
                n += 1
        except Exception as ex:
            err = str(ex)[:120]
    status["Google News"] = {"ok": n > 0, "n": n, "err": err}
    return out


def gov_from_pages():
    out = []
    for p in sources.get("gov_pages", []):
        try:
            soup = BeautifulSoup(get(p["url"]).text, "html.parser")
            n = 0
            for a in soup.find_all("a", href=True):
                text = re.sub(r"\s+", " ", a.get_text(" ")).strip()
                if len(text) < 12 or not NOTICE.search(text):
                    continue
                out.append({"title": text[:220], "url": urljoin(p["url"], a["href"]), "org": p["name"],
                            "source": p["name"] + " (official)", "summary": "", "posted": "", "official": True})
                n += 1
            status[p["name"]] = {"ok": True, "n": n, "err": "" if n else "no notice links found"}
        except Exception as ex:
            status[p["name"]] = {"ok": False, "n": 0, "err": str(ex)[:120]}
    return out


# ── private sources (official free APIs; no scraping of LinkedIn/Naukri) ──
def prv_remotive():
    try:
        d = get("https://remotive.com/api/remote-jobs?category=software-dev&limit=150").json()
        out = [{"title": j["title"], "url": j["url"], "org": j["company_name"], "source": "Remotive",
                "location": j.get("candidate_required_location", "Remote"), "summary": clean(j.get("description"), 500),
                "posted": j.get("publication_date", ""), "remote": True} for j in d.get("jobs", [])]
        status["Remotive"] = {"ok": True, "n": len(out), "err": ""}
        return out
    except Exception as ex:
        status["Remotive"] = {"ok": False, "n": 0, "err": str(ex)[:120]}
        return []


def prv_arbeitnow():
    try:
        d = get("https://www.arbeitnow.com/api/job-board-api").json()
        out = [{"title": j["title"], "url": j["url"], "org": j["company_name"], "source": "Arbeitnow",
                "location": j.get("location", ""), "summary": clean(j.get("description"), 500),
                "posted": dt.datetime.fromtimestamp(j.get("created_at", 0), dt.timezone.utc).isoformat(), "remote": True}
               for j in d.get("data", []) if j.get("remote")]
        status["Arbeitnow"] = {"ok": True, "n": len(out), "err": ""}
        return out
    except Exception as ex:
        status["Arbeitnow"] = {"ok": False, "n": 0, "err": str(ex)[:120]}
        return []


def prv_adzuna():
    aid, key = os.environ.get("ADZUNA_APP_ID"), os.environ.get("ADZUNA_APP_KEY")
    if not (aid and key):
        status["Adzuna (India)"] = {"ok": False, "n": 0, "err": "add ADZUNA_APP_ID and ADZUNA_APP_KEY secrets to turn on"}
        return []
    out, err = [], ""
    for q in profile.get("private_queries", []):
        try:
            d = get("https://api.adzuna.com/v1/api/jobs/in/search/1", params={
                "app_id": aid, "app_key": key, "what": q, "results_per_page": 50, "max_days_old": 7,
                "sort_by": "date", "content-type": "application/json"}).json()
            for j in d.get("results", []):
                out.append({"title": clean(j.get("title"), 200), "url": j.get("redirect_url"),
                            "org": j.get("company", {}).get("display_name", ""), "source": "Adzuna",
                            "location": j.get("location", {}).get("display_name", ""),
                            "summary": clean(j.get("description"), 500), "posted": j.get("created", "")})
            time.sleep(1)
        except Exception as ex:
            err = str(ex)[:120]
    status["Adzuna (India)"] = {"ok": bool(out), "n": len(out), "err": err}
    return out


def prv_jooble():
    key = os.environ.get("JOOBLE_KEY")
    if not key:
        status["Jooble (India)"] = {"ok": False, "n": 0, "err": "add the JOOBLE_KEY secret to turn on"}
        return []
    out, err = [], ""
    for q in profile.get("private_queries", []):
        try:
            r = requests.post(f"https://jooble.org/api/{key}", json={"keywords": q, "location": "India"}, timeout=25)
            r.raise_for_status()
            for j in r.json().get("jobs", [])[:50]:
                out.append({"title": clean(j.get("title"), 200), "url": j.get("link"), "org": j.get("company", ""),
                            "source": "Jooble", "location": j.get("location", ""), "summary": clean(j.get("snippet"), 500),
                            "posted": j.get("updated", "")})
        except Exception as ex:
            err = str(ex)[:120]
    status["Jooble (India)"] = {"ok": bool(out), "n": len(out), "err": err}
    return out


def prv_match(j):
    title, text = j["title"], j["title"] + " " + j.get("summary", "")
    if not PRV_K.search(title) or PRV_X.search(title):
        return None
    if re.search(r"\b([4-9]|1\d)\+?\s*(?:-\s*\d+\s*)?(?:yrs|years)", text, re.I):
        return None
    loc = j.get("location", "")
    if not j.get("remote") and loc and not LOC_OK.search(loc):
        return None
    if j.get("remote") and loc and re.search(r"\b(US|USA|United States|UK|Europe|EU|Germany|Canada)\b only|US only|USA only", loc, re.I):
        return None
    hits = sorted({m.group(0).lower() for m in PRV_K.finditer(text)})
    return ["matches " + ", ".join(hits[:5])]


# ── main ──
def main():
    old = json.loads(OUT.read_text()) if OUT.exists() else {"jobs": [], "seen": []}
    seen = set(old.get("seen", []))
    first_run = not seen
    kept = [j for j in old.get("jobs", []) if j.get("first_seen", "") >= (today - dt.timedelta(days=KEEP_DAYS)).isoformat()
            and not (j.get("last_date") and j["last_date"] < today.isoformat())]
    known = {j["id"] for j in kept}
    new = []

    fetched = 0
    for j in gov_from_feeds() + gov_from_news() + gov_from_pages():
        if not j["url"] or not j["title"]:
            continue
        i = jid(j["url"], j["title"])
        if i in seen or i in known or GOV_X.search(j["title"]):
            seen.add(i)
            continue
        seen.add(i)
        text = j["title"] + " " + j.get("summary", "")
        if not j.get("no_fetch") and not j["url"].lower().endswith(".pdf") and fetched < MAX_PAGE_FETCH:
            text += " " + page_text(j["url"])
            fetched += 1
        verdict, why = gov_check(text)
        if verdict == "no":
            continue
        new.append({"id": i, "kind": "govt", "title": j["title"], "org": j["org"], "source": j["source"], "url": j["url"],
                    "official": bool(j.get("official")), "verdict": verdict, "why": why,
                    "last_date": parse_last_date(text), "posted": j.get("posted", ""), "first_seen": today.isoformat()})

    for j in prv_remotive() + prv_arbeitnow() + prv_adzuna() + prv_jooble():
        if not j.get("url"):
            continue
        i = jid(j["url"], j["title"])
        if i in seen or i in known:
            continue
        seen.add(i)
        why = prv_match(j)
        if not why:
            continue
        new.append({"id": i, "kind": "private", "title": j["title"], "org": j["org"], "source": j["source"],
                    "url": j["url"], "location": j.get("location", ""), "verdict": "eligible", "why": why,
                    "posted": j.get("posted", ""), "first_seen": today.isoformat()})

    jobs = new + kept
    data = {"updated": now.isoformat(timespec="seconds"), "age": age, "category": profile.get("category"),
            "sources": status, "jobs": jobs, "seen": sorted(seen)[-6000:]}
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1))
    g = [j for j in new if j["kind"] == "govt"]
    p = [j for j in new if j["kind"] == "private"]
    print(f"new: {len(g)} govt, {len(p)} private; total kept {len(jobs)}")
    for k, v in status.items():
        print(f"  {'OK ' if v['ok'] else 'ERR'} {k}: {v['n']} {v['err']}")

    topic = os.environ.get("NTFY_TOPIC")
    if topic and new and not first_run:
        lines = [("🏛 " if j["kind"] == "govt" else "💼 ") + j["title"][:90] for j in (g + p)[:8]]
        body = f"{len(g)} govt · {len(p)} private\n" + "\n".join(lines)
        try:
            requests.post(f"https://ntfy.sh/{topic}", data=body.encode(), timeout=20, headers={
                "Title": "New jobs for you", "Click": SITE, "Tags": "briefcase"})
        except Exception as ex:
            print("ntfy failed:", ex, file=sys.stderr)


if __name__ == "__main__":
    main()
