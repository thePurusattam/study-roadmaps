# Study Roadmaps

Roadmaps, free resources and timelines for five tracks: Projects 2027, GSoC 2027, UGC-NET June 2027 (Computer Science & Applications), Placement 2027 and GATE CS 2028.

Live: https://thepurusattam.github.io/study-roadmaps/

- `assets/data.js` holds every track: sections, topics, resources and dated milestones.
- `status.json` lists milestones ticked in the Google Tasks list "🗺 Roadmap 2027"; a nightly sync rewrites it.
- Deep links: `#/<track>`, `#/<track>/timeline`, `#/<track>/<section>`, `#/<track>/<section>/<topic number>`.
- Topic ticks are saved in the browser (Export / Import moves them between devices).

## Jobs (`#/jobs`)

`.github/workflows/jobs.yml` runs `jobs/crawl.py` on GitHub Actions at 07:13 and 19:13 IST (free, no Claude). It writes `jobs.json`, which the Jobs page reads.

- Government: RSS feeds, Google News searches and official recruitment pages (`jobs/sources.yml`). Each new notice page is opened and checked for MCA/BCA/graduate wording and the age limit.
- Private: Remotive and Arbeitnow (no key), plus Adzuna and Jooble for Indian boards once their free keys are added. LinkedIn, Naukri and Unstop aren't scraped (their terms forbid it); the page has one-tap searches with filters set.
- Filters: `jobs/profile.yml`. Applied / hidden marks and your apply note stay in the browser.

Repository secrets (Settings → Secrets and variables → Actions), all optional:
`DOB` (YYYY-MM-DD, for age limits) · `NTFY_TOPIC` (phone alerts via the ntfy app) · `ADZUNA_APP_ID` + `ADZUNA_APP_KEY` · `JOOBLE_KEY`.
