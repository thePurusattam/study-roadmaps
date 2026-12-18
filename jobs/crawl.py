"""Job finder: collects new government notices, teaching posts and fresher-level private jobs,
checks them against jobs/profile.yml and writes jobs.json for the site's Jobs page.

Runs on GitHub Actions (free); no Claude involved. Secrets it uses when present:
  DOB                             your date of birth, YYYY-MM-DD (for age limits)
  NTFY_TOPIC                      ntfy.sh topic for phone notifications
  ADZUNA_APP_ID, ADZUNA_APP_KEY   free key from developer.adzuna.com (Indian job boards)
  JOOBLE_KEY                      free key from jooble.org/api/about
"""
import datetime as dt
import hashlib
import html
import json
import os
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote_plus, urljoin

import feedparser
import requests
import yaml
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "jobs.json"
SITE = "https://thepurusattam.github.io/study-roadmaps/#/jobs"
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"}
KEEP_DAYS = 45
MAX_PAGE_FETCH = 60

P = yaml.safe_load((ROOT / "jobs/profile.yml").read_text())
S = yaml.safe_load((ROOT / "jobs/sources.yml").read_text())
now = dt.datetime.now(dt.timezone.utc)
today = now.date()
I = re.I


def rx(x):
    return re.compile(x if isinstance(x, str) else "|".join(f"(?:{w})" for w in x), I)


GOV_Q, GOV_X = rx(P["gov_qualifies"]), rx(P["gov_exclude"])
TEACH, TEACH_SUBJ = rx(P["teaching"]), rx(P["teaching_subject"])
TEACH_OTHER, TEACH_SENIOR, NET_TITLE = rx(P["teaching_other"]), rx(P["teaching_senior"]), rx(P["needs_net_title"])
GOV_SENIOR, GOV_IT, LEVEL_HIGH = rx(P["gov_senior"]), rx(P["gov_it"]), rx(P["level_too_high"])
NEEDS_NET, NEEDS_BED = rx(P["needs_net"]), rx(P["needs_bed"])
ROLES = [rx(r) for r in P["roles"]]
FRESH_TEXT = rx(P["fresher_text"])
FRESH, PRV_X, TOO_EXP = rx(P["fresher_signals"]), rx(P["private_exclude"]), rx(P["too_much_experience"])
INDIA, REMOTE_OK, REMOTE_NO = rx(P["india_ok"]), rx(P["remote_ok"]), rx(P["remote_blocked"])
SKILLS = [(s.replace("\\", ""), re.compile(rf"\b{s}(?!\w)", I)) for s in P["skills"]]
NOTICE = rx(r"recruit|vacanc|advertis|notification|apply|walk.?in|online form|posts?\b|engagement|empanel|faculty|positions?\b")
GENERIC = rx(r"^(advertisements?|careers?|recruitments?|current openings|vacancies|apply online|click here.*|view details|read more|more)\.?$")

dob = None
if os.environ.get("DOB"):
    try:
        dob = dt.date.fromisoformat(os.environ["DOB"].strip())
    except ValueError:
        print("DOB secret is not YYYY-MM-DD; age check off", file=sys.stderr)
age = (today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))) if dob else None
relax = P.get("relaxation_years", {}).get(P.get("category", "GEN"), 0)
status = {}


def jid(url, title=""):
    return hashlib.sha1((url or title).strip().lower().encode()).hexdigest()[:12]


def clean(s, n=300):
    s = s or ""
    if "<" in s:
        s = BeautifulSoup(s, "html.parser").get_text(" ")
    return re.sub(r"\s+", " ", s).strip()[:n]


def get(url, **kw):
    r = requests.get(url, headers=UA, timeout=25, **kw)
    r.raise_for_status()
    return r


def ok(name, n, err=""):
    status[name] = {"ok": n > 0, "n": n, "err": "" if n else err}


# ── dates ──
MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split()


def mkdate(d, mo, y=None):
    try:
        m = int(mo) if str(mo).isdigit() else MONTHS.index(str(mo)[:3].lower()) + 1
        yy = int(y) if y else today.year
        if yy < 100:
            yy += 2000
        x = dt.date(yy, m, int(d))
        if not y and (today - x).days > 60:
            x = x.replace(year=yy + 1)
        return x
    except (ValueError, IndexError):
        return None


DATE_RX = re.compile(r"(?:last date|closing date|apply (?:by|till|before|until)|\btill\b|\buntil\b|\bby\b|ends? on|extended (?:till|to|up ?to)|walk.?in(?: interview)? on)"
                     r"[^0-9a-z]{0,25}(?:[a-z ]{0,12}?)(\d{1,2})(?:st|nd|rd|th)?[\s./-]+([a-z]{3,9}|\d{1,2})\b[\s.,/-]*(\d{4}|\d{2}(?!\d))?", I)


RANGE_RX = re.compile(r"\d{1,2}[./-]\d{1,2}[./-]\d{2,4}\s*(?:to|-|–|till)\s*(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})", I)


TODAY_RX = re.compile(r"last (?:date|day)(?: is)? today|closes today|last date - today|ends today", I)


def find_last_date(text):
    if TODAY_RX.search(text or ""):
        return today.isoformat()
    best = None
    for m in RANGE_RX.finditer(text or ""):
        d = mkdate(*m.groups())
        if d and dt.date(2025, 1, 1) <= d <= today + dt.timedelta(days=400):
            best = max(best, d) if best else d
    for m in DATE_RX.finditer(text or ""):
        d = mkdate(*m.groups())
        if d and dt.date(2025, 1, 1) <= d <= today + dt.timedelta(days=400):
            best = max(best, d) if best else d
    return best.isoformat() if best else None


# ── eligibility ──
AGE_RANGE = re.compile(r"(\d{2})\s*(?:-|–|to)\s*(\d{2})\s*(?:years|yrs)", I)
AGE_MAX = re.compile(r"(?:not (?:be )?(?:more|exceed)\w*|maximum|upper age|max\.?|below|up ?to)\D{0,25}(\d{2})\s*(?:years|yrs)", I)


def age_check(text):
    if age is None:
        return None, ""
    lo = hi = None
    m = AGE_RANGE.search(text)
    if m and 15 <= int(m.group(1)) < int(m.group(2)) <= 65:
        lo, hi = int(m.group(1)), int(m.group(2))
    else:
        m = AGE_MAX.search(text)
        if m and 18 <= int(m.group(1)) <= 65:
            hi = int(m.group(1))
    if hi is None:
        return None, "age limit not found"
    if lo is not None and age < lo:
        return False, f"minimum age {lo}"
    if age > hi + relax:
        return False, f"age limit {hi}{f'+{relax}' if relax else ''}"
    return True, f"age {age} ≤ {hi}{f'+{relax}' if relax else ''}"


def judge_public(title, text, teaching, subject_known=False):
    """verdict: eligible | check | later | no, reasons, flags"""
    reasons, flags = [], []
    a_ok, a_note = age_check(text)
    if a_ok is False:
        return "no", [a_note], flags
    if teaching:
        if TEACH_OTHER.search(title) and not TEACH_SUBJ.search(title):
            return "no", ["another subject"], flags
        if TEACH_SENIOR.search(title):
            return "no", ["needs PhD and experience"], flags
        if not subject_known and not TEACH_SUBJ.search(title + " " + text[:5000]):
            return "no", ["not a computer subject"], flags
        if (NEEDS_NET.search(text) or NET_TITLE.search(title)) and not P.get("has_net"):
            flags.append("Needs UGC-NET")
        if NEEDS_BED.search(text) and not P.get("has_bed"):
            flags.append("Needs B.Ed")
    q = GOV_Q.search(text)
    if q:
        reasons.append(f"accepts {q.group(0).strip()}")
    if a_note:
        reasons.append(a_note)
    if flags:
        return "later", reasons, flags
    if q and (a_ok or age is None):
        return "eligible", reasons, flags
    return "check", reasons or ["open the notice to check"], flags


def page_text(url):
    try:
        r = get(url)
        if "html" not in r.headers.get("content-type", "html"):
            return ""
        soup = BeautifulSoup(r.text, "html.parser")
        for t in soup(["script", "style", "nav", "footer", "header", "aside"]):
            t.decompose()
        return re.sub(r"\s+", " ", soup.get_text(" "))[:25000]
    except Exception:
        return ""


# ── public sources ──
def from_feeds():
    out = []
    for f in S.get("gov_feeds", []):
        try:
            d = feedparser.parse(get(f["url"]).content)
            for e in d.entries[:80]:
                out.append({"title": clean(e.get("title"), 220), "url": e.get("link"), "org": f["name"], "source": f["name"],
                            "summary": clean(e.get("summary"), 800), "posted": e.get("published", "")})
            ok(f["name"], len(d.entries), "feed empty")
        except Exception as ex:
            ok(f["name"], 0, str(ex)[:120])
    return out


def from_news(key, label, teaching=False):
    out, err = [], ""
    for q in S.get(key, []):
        try:
            d = feedparser.parse(get(f"https://news.google.com/rss/search?q={quote_plus(q)}&hl=en-IN&gl=IN&ceid=IN:en").content)
            for e in d.entries[:30]:
                src = e.get("source", {}).get("title", "News")
                title = re.sub(r"\s+[-–|]\s+[^-–|]+$", "", clean(e.get("title"), 240))
                out.append({"title": title, "url": e.get("link"), "org": src, "source": "News · " + src, "summary": "",
                            "posted": e.get("published", ""), "no_fetch": True, "teaching": teaching, "news": True})
        except Exception as ex:
            err = str(ex)[:120]
    ok(label, len(out), err)
    return out


def from_pages():
    out = []
    for p in S.get("gov_pages", []):
        try:
            soup = BeautifulSoup(get(p["url"]).text, "html.parser")
            n, seen_urls = 0, set()
            for a in soup.find_all("a", href=True):
                url = urljoin(p["url"], a["href"])
                if url in seen_urls or url.startswith(("javascript", "mailto")) or url.rstrip("/") == p["url"].rstrip("/"):
                    continue
                own = re.sub(r"\s+", " ", a.get_text(" ")).strip()
                box = a.find_parent(["tr", "li"]) or a.find_parent(["p", "td"])
                ctx = re.sub(r"\s+", " ", box.get_text(" ")).strip() if box else own
                title = ctx if 15 <= len(ctx) <= 320 and len(ctx) > len(own) else own
                core = re.sub(r"apply online|download|advertisement|english|hindi|notification|\(?new\)?|\d+\s*kb|[\d./()-]|to\b|\s", "", title, flags=I)
                if len(core) < 12:
                    head = a.find_previous(["h1", "h2", "h3", "h4", "h5", "strong", "b", "th"])
                    htxt = re.sub(r"\s+", " ", head.get_text(" ")).strip() if head else ""
                    if not (8 <= len(htxt) <= 200):
                        continue
                    title = f"{htxt} — {title}"
                if len(title) < 15 or GENERIC.match(title) or not NOTICE.search(title):
                    continue
                seen_urls.add(url)
                out.append({"title": title[:240], "url": url, "org": p["name"], "source": p["name"] + " · official",
                            "summary": ctx[:800], "posted": "", "official": True})
                n += 1
            status[p["name"]] = {"ok": True, "n": n, "err": "" if n else "no recruitment links found"}
        except Exception as ex:
            ok(p["name"], 0, str(ex)[:120])
    return out


# ── private sources (public APIs only; LinkedIn/Naukri forbid scraping) ──
def safe(name, fn):
    try:
        out = fn()
        ok(name, len(out), "no jobs returned")
        return out
    except Exception as ex:
        ok(name, 0, str(ex)[:120])
        return []


def remotive():
    d = get("https://remotive.com/api/remote-jobs?limit=300").json()
    return [{"title": j["title"], "url": j["url"], "org": j["company_name"], "source": "Remotive", "location": j.get("candidate_required_location") or "Remote",
             "summary": clean(j.get("description"), 1500), "posted": j.get("publication_date", ""), "remote": True, "salary": j.get("salary") or ""}
            for j in d.get("jobs", [])]


def arbeitnow():
    d = get("https://www.arbeitnow.com/api/job-board-api").json()
    return [{"title": j["title"], "url": j["url"], "org": j["company_name"], "source": "Arbeitnow", "location": j.get("location") or "Remote",
             "summary": clean(j.get("description"), 1500), "posted": dt.datetime.fromtimestamp(j.get("created_at", 0), dt.timezone.utc).isoformat(), "remote": True}
            for j in d.get("data", []) if j.get("remote")]


def remoteok():
    d = get("https://remoteok.com/api").json()
    return [{"title": j.get("position", ""), "url": j.get("url") or j.get("apply_url"), "org": j.get("company", ""), "source": "RemoteOK",
             "location": j.get("location") or "Worldwide", "summary": clean(j.get("description"), 1500) + " " + " ".join(j.get("tags", [])),
             "posted": j.get("date", ""), "remote": True,
             "salary": f"${j['salary_min']:,}–{j['salary_max']:,}/yr" if j.get("salary_min") and j.get("salary_max") else ""}
            for j in d[1:] if isinstance(j, dict)]


def jobicy():
    d = get("https://jobicy.com/api/v2/remote-jobs?count=100").json()
    return [{"title": j["jobTitle"], "url": j["url"], "org": j.get("companyName", ""), "source": "Jobicy", "location": j.get("jobGeo") or "Anywhere",
             "summary": clean(j.get("jobExcerpt"), 1500) + " " + str(j.get("jobLevel", "")), "posted": j.get("pubDate", ""), "remote": True}
            for j in d.get("jobs", [])]


def himalayas():
    out = []
    for off in (0, 20, 40, 60, 80):
        d = get(f"https://himalayas.app/jobs/api?limit=20&offset={off}").json()
        for j in d.get("jobs", []):
            locs = j.get("locationRestrictions") or []
            out.append({"title": j.get("title", ""), "url": j.get("applicationLink") or j.get("guid"), "org": j.get("companyName", ""), "source": "Himalayas",
                        "location": ", ".join(locs) if locs else "Worldwide",
                        "summary": clean(j.get("excerpt") or j.get("description"), 1500) + " " + str(j.get("seniority", "")),
                        "posted": str(j.get("pubDate", "")), "remote": True})
    return out


def wwr():
    d = feedparser.parse(get("https://weworkremotely.com/categories/remote-programming-jobs.rss").content)
    out = []
    for e in d.entries:
        org, _, title = e.get("title", "").partition(": ")
        out.append({"title": title or org, "url": e.get("link"), "org": org, "source": "We Work Remotely", "location": e.get("region", "Anywhere"),
                    "summary": clean(e.get("summary"), 1500), "posted": e.get("published", ""), "remote": True})
    return out


def board(kind, slug):
    if kind == "greenhouse":
        d = get(f"https://boards-api.greenhouse.io/v1/boards/{slug}/jobs?content=true").json()
        return [{"title": j["title"], "url": j["absolute_url"], "org": slug.title(), "location": (j.get("location") or {}).get("name", ""),
                 "summary": clean(html.unescape(j.get("content") or ""), 3000), "posted": j.get("updated_at", "")} for j in d.get("jobs", [])]
    if kind == "lever":
        d = get(f"https://api.lever.co/v0/postings/{slug}?mode=json").json()
        return [{"title": j["text"], "url": j["hostedUrl"], "org": slug.title(), "location": (j.get("categories") or {}).get("location", "") or "",
                 "summary": clean(j.get("descriptionPlain"), 1500), "posted": dt.datetime.fromtimestamp(j.get("createdAt", 0) / 1000, dt.timezone.utc).isoformat(),
                 "remote": "remote" in (j.get("workplaceType") or "").lower()} for j in d]
    if kind == "ashby":
        d = get(f"https://api.ashbyhq.com/posting-api/job-board/{slug}").json()
        return [{"title": j["title"], "url": j["jobUrl"], "org": slug.title(), "location": j.get("location", "") or "",
                 "summary": clean(j.get("descriptionPlain"), 1500), "posted": j.get("publishedAt", ""), "remote": bool(j.get("isRemote"))} for j in d.get("jobs", [])]
    return []


def boards():
    tasks = [(k, s) for k, v in (S.get("boards") or {}).items() for s in v]
    out, n_ok, bad = [], 0, []

    def one(ks):
        try:
            return ks, board(*ks)
        except Exception:
            return ks, None
    with ThreadPoolExecutor(8) as ex:
        for (k, s), jobs in ex.map(one, tasks):
            if jobs is None:
                bad.append(f"{k}:{s}")
                continue
            n_ok += 1
            for j in jobs:
                j["source"] = j["org"] + " careers"
                j["direct"] = True
            out += jobs
    status["Company career pages"] = {"ok": n_ok > 0, "n": len(out),
                                      "err": (f"{n_ok}/{len(tasks)} boards reachable; not found: " + ", ".join(bad))[:400] if bad else ""}
    return out


def adzuna():
    aid, key = os.environ.get("ADZUNA_APP_ID"), os.environ.get("ADZUNA_APP_KEY")
    if not (aid and key):
        status["Adzuna (Indian boards)"] = {"ok": False, "n": 0, "err": "add ADZUNA_APP_ID and ADZUNA_APP_KEY secrets to turn on"}
        return []
    out = []
    for q in P.get("private_queries", []):
        d = get("https://api.adzuna.com/v1/api/jobs/in/search/1", params={"app_id": aid, "app_key": key, "what": q, "results_per_page": 50,
                                                                           "max_days_old": 10, "sort_by": "date", "content-type": "application/json"}).json()
        for j in d.get("results", []):
            sal = f"₹{int(j['salary_min']):,}–{int(j['salary_max']):,}/yr" if j.get("salary_min") and j.get("salary_max") else ""
            out.append({"title": clean(j.get("title"), 200), "url": j.get("redirect_url"), "org": (j.get("company") or {}).get("display_name", ""),
                        "source": "Adzuna", "location": (j.get("location") or {}).get("display_name", "India"), "summary": clean(j.get("description"), 1500),
                        "posted": j.get("created", ""), "salary": sal})
        time.sleep(1)
    ok("Adzuna (Indian boards)", len(out))
    return out


def jooble():
    key = os.environ.get("JOOBLE_KEY")
    if not key:
        status["Jooble (Indian boards)"] = {"ok": False, "n": 0, "err": "add the JOOBLE_KEY secret to turn on"}
        return []
    out = []
    for q in P.get("private_queries", []):
        r = requests.post(f"https://jooble.org/api/{key}", json={"keywords": q, "location": "India"}, timeout=25)
        r.raise_for_status()
        for j in r.json().get("jobs", [])[:60]:
            out.append({"title": clean(j.get("title"), 200), "url": j.get("link"), "org": j.get("company", ""), "source": "Jooble",
                        "location": j.get("location") or "India", "summary": clean(j.get("snippet"), 1500), "posted": j.get("updated", ""),
                        "salary": j.get("salary", "")})
    ok("Jooble (Indian boards)", len(out))
    return out


def score_private(j):
    """(score 0–100, reasons, teaching) or None when it's not for him."""
    title, text = j["title"], j["title"] + " " + j.get("summary", "")
    teaching = bool(TEACH.search(title))
    if PRV_X.search(title) or LEVEL_HIGH.search(title) or TOO_EXP.search(text[:4000]):
        return None
    role = any(r.search(title) for r in ROLES)
    if teaching and not TEACH_SUBJ.search(text):
        return None
    if not role and not teaching:
        return None
    loc = j.get("location", "") or ""
    india = bool(INDIA.search(loc))
    if j.get("remote") and not india:
        if REMOTE_NO.search(loc) and not REMOTE_OK.search(loc):
            return None
        if not REMOTE_OK.search(loc) and loc.strip().lower() not in ("", "remote", "anywhere", "worldwide"):
            return None
    elif not india:
        return None
    s, why = 30, []
    if "intern" in title.lower():
        why.append("internship")
    if FRESH.search(title) or FRESH_TEXT.search(text[:4000]):
        s += 25
        why.append("entry level")
    if india:
        s += 20
        why.append("remote · India" if j.get("remote") else "in India")
    else:
        s += 10
        why.append("remote · open worldwide")
    hits = [n for n, r in SKILLS if r.search(text)]
    s += min(25, 5 * len(hits))
    if hits:
        why.append("your skills: " + ", ".join(hits[:5]))
    return min(s, 100), why, teaching


# ── dedupe ──
STOP = set("recruitment notification out apply online for of and the in to posts post vacancy vacancies 2025 2026 2027 form check details eligibility last date released ka".split())


def toks(t):
    return {w for w in re.findall(r"[a-z0-9]+", t.lower()) if w not in STOP and len(w) > 1}


def dup_of(t, pool):
    a = toks(t)
    if len(a) < 2:
        return None
    first = (re.findall(r"[a-z0-9]+", t.lower()) or [""])[0]
    nums = {w for w in a if w.isdigit() and len(w) >= 2}
    for j in pool:
        b = j["_t"]
        if nums & b and first in b and first not in STOP:
            return j
        if b and len(a & b) >= 3 and len(a & b) / min(len(a), len(b)) >= 0.6:
            return j
    return None


# ── main ──
def main():
    old = json.loads(OUT.read_text()) if OUT.exists() else {"jobs": [], "seen": []}
    v2 = old.get("version") == 2
    seen = set(old.get("seen", [])) if v2 else set()
    first_run = not seen
    cutoff = (today - dt.timedelta(days=KEEP_DAYS)).isoformat()
    kept = [j for j in old.get("jobs", []) if v2 and j.get("first_seen", "") >= cutoff
            and not (j.get("last_date") and j["last_date"] < today.isoformat())]
    for j in kept:
        j["_t"] = toks(j["title"] + (" " + j.get("org", "") if j["kind"] != "govt" else ""))
    pool, new = list(kept), []

    # government + teaching notices
    cands = []
    for j in from_pages() + from_feeds() + from_news("gov_news", "News · government") + from_news("teach_news", "News · teaching", True):
        if not j.get("url") or not j.get("title"):
            continue
        i = jid(j["url"], j["title"])
        if i in seen:
            continue
        seen.add(i)
        if GOV_X.search(j["title"]) or (not j.get("official") and not NOTICE.search(j["title"])):
            continue
        j["id"] = i
        cands.append(j)
    to_fetch = [j for j in cands if not j.get("no_fetch") and not j["url"].lower().endswith(".pdf")][:MAX_PAGE_FETCH]
    with ThreadPoolExecutor(8) as ex:
        for j, txt in zip(to_fetch, ex.map(lambda j: page_text(j["url"]), to_fetch)):
            j["page"] = txt
    for j in cands:
        text = " ".join([j["title"], j.get("summary", ""), j.get("page", "")])
        teaching = bool(j.get("teaching") or TEACH.search(j["title"]))
        last = find_last_date(j["title"] + " " + j.get("summary", "")) or find_last_date(j.get("page", ""))
        if last and last < today.isoformat():
            continue
        if not teaching and GOV_SENIOR.search(j["title"]):
            continue
        verdict, why, flags = judge_public(j["title"], text, teaching, bool(j.get("teaching")))
        if verdict == "no":
            continue
        d = dup_of(j["title"], [x for x in pool if x["sector"] == "Government"])
        if d:
            d.setdefault("also", [])
            if j["source"] not in d["also"] and j["source"] != d["source"]:
                d["also"].append(j["source"])
            if j.get("official") and not d.get("official"):
                d.update(url=j["url"], official=True)
            if last and not d.get("last_date"):
                d["last_date"] = last
            continue
        item = {"id": j["id"], "kind": "teaching" if teaching else "govt", "sector": "Government", "title": j["title"], "org": j["org"],
                "source": j["source"], "url": j["url"], "official": bool(j.get("official")), "verdict": verdict, "why": why, "flags": flags,
                "last_date": last, "posted": j.get("posted", ""), "first_seen": today.isoformat(), "_t": toks(j["title"]),
                "it": bool(GOV_IT.search(j["title"]))}
        new.append(item)
        pool.append(item)

    # private
    prv = []
    for name, fn in [("Remotive", remotive), ("Arbeitnow", arbeitnow), ("RemoteOK", remoteok), ("Jobicy", jobicy),
                     ("Himalayas", himalayas), ("We Work Remotely", wwr)]:
        prv += safe(name, fn)
    prv += boards()
    for name, fn in [("Adzuna (Indian boards)", adzuna), ("Jooble (Indian boards)", jooble)]:
        try:
            prv += fn()
        except Exception as ex:
            ok(name, 0, str(ex)[:120])
    min_score = P.get("min_score", 45)
    for j in prv:
        if not j.get("url") or not j.get("title"):
            continue
        i = jid(j["url"], j["title"])
        if i in seen:
            continue
        seen.add(i)
        r = score_private(j)
        if not r or r[0] < min_score:
            continue
        sc, why, teaching = r
        key = j["title"] + " " + j.get("org", "")
        if dup_of(key, [x for x in pool if x["sector"] == "Private"]):
            continue
        item = {"id": i, "kind": "teaching" if teaching else "private", "sector": "Private", "title": j["title"], "org": j.get("org", ""),
                "source": j["source"], "url": j["url"], "location": j.get("location", ""), "remote": bool(j.get("remote")),
                "salary": j.get("salary", "") or "", "direct": bool(j.get("direct")), "intern": "intern" in j["title"].lower(), "score": sc,
                "verdict": "eligible", "why": why, "flags": [], "posted": j.get("posted", ""), "first_seen": today.isoformat(), "_t": toks(key)}
        new.append(item)
        pool.append(item)

    jobs = new + kept
    for j in jobs:
        j.pop("_t", None)
    data = {"version": 2, "updated": now.isoformat(timespec="seconds"), "age": age, "category": P.get("category"),
            "sources": status, "jobs": jobs, "seen": sorted(seen)[-15000:]}
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))
    by = {k: [j for j in new if j["kind"] == k] for k in ("govt", "teaching", "private")}
    print("new:", {k: len(v) for k, v in by.items()}, "| total kept", len(jobs), "| first run" if first_run else "")
    for k, v in status.items():
        print(f"  {'OK ' if v['ok'] else 'ERR'} {k}: {v['n']} {v['err']}")

    topic = os.environ.get("NTFY_TOPIC")
    best = [j for j in new if j["verdict"] == "eligible" and (j["sector"] == "Government" or j.get("score", 0) >= 65)]
    if topic and best and not first_run:
        icon = {"govt": "🏛", "teaching": "🎓", "private": "💼"}
        lines = [f"{icon[j['kind']]} {j['title'][:80]}" + (f" — till {j['last_date']}" if j.get("last_date") else "") for j in best[:8]]
        body = f"{len(by['govt'])} govt · {len(by['teaching'])} teaching · {len(by['private'])} private\n" + "\n".join(lines)
        try:
            requests.post(f"https://ntfy.sh/{topic}", data=body.encode(), timeout=20,
                          headers={"Title": f"{len(best)} new jobs you qualify for", "Click": SITE, "Tags": "briefcase"})
        except Exception as ex:
            print("ntfy failed:", ex, file=sys.stderr)


if __name__ == "__main__":
    main()
