/* Study Roadmaps — all content lives here.
   Each track has: key dates, a timeline, and sections (main nodes) with topics (side nodes) and free resources.
   Resource types: yt (YouTube), course (free course), coursera (free through CU's Coursera), docs, practice, pyq, official, book. */

const yt = q => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
const R = (t, title, url, note) => ({ t, title, url, note });

window.TRACKS = [
  // ───────────────────────────── Projects ─────────────────────────────
  {
    id: "projects",
    title: "Projects 2027",
    subtitle: "Polish 4 + build 4 + open source almost daily",
    color: "#0f766e",
    goal: "By 15 Jun 2027: 4 polished repos, 4 ambitious new builds, and a steady record of merged open-source work. All of it explainable line by line.",
    facts: [
      "Polish fast: CU Assistant, STWebsite, BaaZ and Vidhaan get tests, honest READMEs and live demos in Jan–early Feb.",
      "Then 4 new builds, each about 4 weeks, picked for the highest return: freelance income, AI roles and open-source jobs.",
      "Open source every weekday. Real issues, reviews, docs and fixes, never trivial PRs to turn the graph green.",
      "Pace: about 3 hours of building plus 1.5 hours of open source a day. Freeze 14–30 Jun for NET.",
      "Rule: AI explains, you type the core. No line ships that you can't explain.",
    ],
    channels: ["Harkirat Singh", "Piyush Garg", "Hitesh Choudhary"],
    timeline: [
      { from: "2026-12-21", to: "2026-12-31", title: "Repo hygiene: secrets out of Git, READMEs, profile", kind: "study" },
      { from: "2027-01-04", to: "2027-01-17", title: "Polish CU Assistant: tests, evals, deploy", kind: "study" },
      { from: "2027-01-18", to: "2027-01-24", title: "Polish STWebsite: test suite + CI", kind: "study" },
      { from: "2027-01-25", to: "2027-02-07", title: "Polish BaaZ: map, tests, deploy", kind: "study" },
      { from: "2027-02-08", to: "2027-02-14", title: "Vidhaan: understand, credit, one PR", kind: "study" },
      { from: "2027-02-14", title: "All 4 repos polished, live and pinned", kind: "deadline" },
      { from: "2027-02-15", to: "2027-03-14", title: "Build 1: booking + payments SaaS", kind: "study" },
      { from: "2027-03-14", title: "Build 1 live with a real business", kind: "deadline" },
      { from: "2027-03-15", to: "2027-04-11", title: "Build 2: AI business agent with evals", kind: "study" },
      { from: "2027-04-11", title: "Build 2 live, eval report published", kind: "deadline" },
      { from: "2027-04-12", to: "2027-05-09", title: "Build 3: open-source terminal coding agent", kind: "study" },
      { from: "2027-05-09", title: "Build 3 released + benchmark results", kind: "deadline" },
      { from: "2027-05-10", to: "2027-06-13", title: "Build 4: cloud agent runner", kind: "study" },
      { from: "2027-06-13", title: "Build 4 live. Freeze for NET", kind: "deadline" },
      { from: "2027-01-04", to: "2027-06-13", title: "Open source every weekday", kind: "study" },
      { from: "2027-01-31", title: "First merged PR", kind: "deadline" },
      { from: "2027-06-13", title: "10+ merged PRs", kind: "deadline" },
    ],
    sections: [
      {
        id: "hygiene", title: "Get the repos ready", when: "21–31 Dec 2026",
        desc: "Make every remaining repo safe and honest before polishing: secrets and build files out of Git (your local copies stay), a README that matches the code, the original author credited, and a GitHub profile that says MCA, not BCA.",
        topics: ["Secrets out of Git (.env in .gitignore)", "Build files out of Git (__pycache__, indexes)", "README matches the code", "Vidhaan: keep the author's credit", "Update profile bio: MCA (AI & ML)", "Profile README + pins"],
        noSearch: true,
        resources: [
          R("docs", "Removing sensitive data from a repository", "https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository"),
          R("docs", "Ignoring files (.gitignore)", "https://docs.github.com/en/get-started/git-basics/ignoring-files"),
          R("docs", "Pinning items to your profile", "https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/customizing-your-profile/pinning-items-to-your-profile"),
          R("docs", "Managing your profile README", "https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/customizing-your-profile/managing-your-profile-readme"),
        ],
      },
      {
        id: "rules", title: "The understanding rules", when: "Every project, every day",
        desc: "This is what makes the projects yours. Write the design first, type the core yourself, test it and commit small every day in your own words. AI is your tutor: it explains and reviews. A project counts as done only after you pass its defence questions.",
        topics: ["Design doc before code", "Map every file before changing it", "You type the core, AI explains", "Small daily commits, your own messages", "Tests for every core function", "Rebuild one module from memory (45 min)", "5-minute walkthrough recording", "Decision log: why X over Y"],
        ask: [
          "Open any file: what does each function do, and why is it there?",
          "Delete one module locally: can you rewrite it in 45 minutes without AI?",
          "Which parts did AI write, and how did you check them?",
        ],
        resources: [
          R("yt", "Clone projects won't get you hired in 2025 — Harkirat Singh", "https://www.youtube.com/watch?v=pXJ2qoGU88g"),
          R("yt", "E-commerce clone will not get you hired: real-world project ideas — Harkirat Singh", "https://www.youtube.com/watch?v=0BDt08x-De8"),
          R("docs", "Harkirat's project ideas list (GitHub)", "https://github.com/hkirat/project-ideas"),
          R("docs", "Architecture decision records: how and why", "https://adr.github.io/"),
          R("practice", "Excalidraw for architecture diagrams", "https://excalidraw.com/"),
        ],
      },
      {
        id: "polish", title: "Polish your 4 repos", when: "4 Jan – 14 Feb",
        desc: "Fast and honest. Each repo keeps its stack and history and gets what makes it defendable: you understand every file, core functions have tests, the README matches the code, and there's a live demo.",
        topics: ["CU Assistant: map the RAG pipeline (2 weeks)", "CU Assistant: pytest + 40-question eval set", "CU Assistant: FastAPI + deploy with sample docs", "STWebsite: Jest + Supertest catch all 5 bugs (1 week)", "STWebsite: GitHub Actions CI + test report", "BaaZ: map React, Node API, C++ core, Java backend (2 weeks)", "BaaZ: tests for the risk engine + deploy", "Vidhaan: learn BM25 + run its evals (1 week)", "Vidhaan: credit the author + one PR of your own"],
        ask: [
          "CU Assistant: how do you know a change made answers better, not worse?",
          "STWebsite: which bug can't be found from the UI, and why?",
          "BaaZ: what happens from typing two places to seeing coloured segments?",
          "Vidhaan: which part did you build?",
        ],
        resources: [
          R("docs", "Sentence-Transformers docs", "https://www.sbert.net/"),
          R("docs", "FAISS wiki", "https://github.com/facebookresearch/faiss/wiki"),
          R("docs", "FastAPI tutorial", "https://fastapi.tiangolo.com/tutorial/"),
          R("docs", "pytest: get started", "https://docs.pytest.org/en/stable/getting-started.html"),
          R("docs", "Supertest (HTTP assertions)", "https://github.com/ladjs/supertest"),
          R("docs", "Jest: getting started", "https://jestjs.io/docs/getting-started"),
          R("docs", "GitHub Actions: quickstart", "https://docs.github.com/en/actions/get-started/quickstart"),
          R("docs", "OSRM routing API", "https://project-osrm.org/docs/v5.24.0/api/"),
          R("docs", "GoogleTest primer (C++ tests)", "https://google.github.io/googletest/primer.html"),
          R("book", "Introduction to Information Retrieval (free book, Stanford)", "https://nlp.stanford.edu/IR-book/"),
        ],
      },
      {
        id: "b1", title: "Build 1 — Booking + payments SaaS", when: "15 Feb – 14 Mar", shared: "Your freelance offer",
        desc: "One app that many local businesses (gyms, cafés, tiffin services, tuition centres) can use: online bookings or orders, UPI payments and an owner dashboard. Run it free for one real business first and get a testimonial. This is the product you sell.",
        topics: ["Next.js + TypeScript + Postgres (Prisma)", "Multi-tenant: one deployment, many businesses", "Auth + roles (owner, staff, customer)", "No double booking: DB transaction", "Razorpay test mode + webhook", "Owner dashboard + exports", "WhatsApp / email confirmations", "Deploy + custom domain", "First real business onboarded"],
        ask: [
          "How do you stop two people booking the same slot at the same second?",
          "The payment webhook arrives twice. What happens?",
          "How does one business never see another's data?",
        ],
        resources: [
          R("course", "Next.js Learn (official course)", "https://nextjs.org/learn"),
          R("docs", "Prisma transactions", "https://www.prisma.io/docs/orm/prisma-client/queries/transactions"),
          R("docs", "Postgres transaction isolation", "https://www.postgresql.org/docs/current/transaction-iso.html"),
          R("docs", "Razorpay standard web checkout", "https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/"),
          R("docs", "Razorpay webhooks", "https://razorpay.com/docs/webhooks/"),
          R("docs", "Auth.js (authentication for Next.js)", "https://authjs.dev/"),
        ],
      },
      {
        id: "b2", title: "Build 2 — AI business agent with evals", when: "15 Mar – 11 Apr", shared: "Your freelance offer",
        desc: "A Telegram, then WhatsApp, assistant for Build 1's businesses. It answers from each business's documents (CU Assistant's RAG), books and cancels through Build 1's API, and remembers customers. Then you prove it works with evals, traces and cost numbers.",
        topics: ["Agent loop you write yourself, no framework", "Tool calling: check slots, book, cancel", "RAG per business (pgvector)", "Memory per customer", "Telegram first, WhatsApp later", "Durable jobs: retries, resume after a crash", "Evals: 50-question test set + baseline", "Traces, cost per chat, failure log", "Guardrails + human handoff"],
        ask: [
          "The server crashes halfway through a booking. How does the task resume?",
          "The conversation gets long. How do you manage the context?",
          "A new model comes out. How do you know it's better for this bot?",
        ],
        resources: [
          R("yt", "How I interview AI engineers (and projects that would impress me) — Harkirat Singh", "https://www.youtube.com/watch?v=XRQ6YTdU0fU"),
          R("docs", "Building effective agents — Anthropic", "https://www.anthropic.com/engineering/building-effective-agents"),
          R("docs", "Tool use with Claude", "https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview"),
          R("docs", "Telegram Bot API", "https://core.telegram.org/bots/api"),
          R("docs", "WhatsApp Cloud API", "https://developers.facebook.com/docs/whatsapp/cloud-api"),
          R("docs", "pgvector", "https://github.com/pgvector/pgvector"),
          R("docs", "BullMQ (queues, retries)", "https://docs.bullmq.io/"),
          R("docs", "promptfoo (evals)", "https://www.promptfoo.dev/docs/intro/"),
          R("docs", "Langfuse (traces, cost)", "https://langfuse.com/docs"),
        ],
      },
      {
        id: "b3", title: "Build 3 — Open-source terminal coding agent", when: "12 Apr – 9 May", shared: "Open-source credibility",
        desc: "A coding agent that runs in the terminal: it reads a repo, edits files and runs commands, with you approving each step. Building a basic one is the easy part. Benchmark it against a baseline, improve it, and publish it as a real open-source project people can install and contribute to.",
        topics: ["Agent loop: read, plan, edit, run, check", "Tools: read file, write diff, run command", "Permission prompts before risky commands", "Context management: summarise long sessions", "Benchmark on Terminal-Bench vs a baseline", "Improve one weakness, measure again", "Publish to npm / PyPI with versioned releases", "Docs, CONTRIBUTING.md, good-first-issues", "Launch post with the benchmark numbers"],
        ask: [
          "How does your agent decide it's finished?",
          "What stops it from running a destructive command?",
          "Your score went up 5 points. How do you know it isn't noise?",
        ],
        resources: [
          R("yt", "How I interview AI engineers (and projects that would impress me) — Harkirat Singh", "https://www.youtube.com/watch?v=XRQ6YTdU0fU"),
          R("practice", "Terminal-Bench (agent benchmark)", "https://www.tbench.ai/"),
          R("docs", "Building effective agents — Anthropic", "https://www.anthropic.com/engineering/building-effective-agents"),
          R("docs", "Tool use with Claude", "https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview"),
          R("docs", "Publishing a package to npm", "https://docs.npmjs.com/creating-and-publishing-unscoped-public-packages"),
          R("docs", "Packaging Python projects (PyPI)", "https://packaging.python.org/en/latest/tutorials/packaging-projects/"),
          R("docs", "Starting an open-source project — Open Source Guides", "https://opensource.guide/starting-a-project/"),
        ],
      },
      {
        id: "b4", title: "Build 4 — Cloud agent runner", when: "10 May – 13 Jun",
        desc: "Run Build 3 in the cloud for many users at once: each task gets its own sandboxed container, jobs survive crashes, and users watch live logs. This is the backend and infrastructure project, and it answers exactly the questions Harkirat says interviewers ask about agent systems.",
        topics: ["Task API + Postgres job table", "Queue + workers", "One Docker sandbox per task, with limits", "Scale sandboxes up and down", "Resume after a crash (durable workflows)", "Live logs over WebSockets", "Dashboard: tasks, status, cost", "Metrics + failure reasons", "Load test 50 parallel tasks"],
        ask: [
          "How do sandboxes scale for many users at once?",
          "A worker dies mid-task. How does the task resume from a checkpoint?",
          "What do you monitor to know why tasks fail?",
        ],
        resources: [
          R("yt", "Build this project to get hired in 2026 — Harkirat Singh", "https://www.youtube.com/watch?v=Ak_edo5Z9YM"),
          R("docs", "Docker: get started", "https://docs.docker.com/get-started/"),
          R("docs", "Docker resource limits", "https://docs.docker.com/engine/containers/resource_constraints/"),
          R("docs", "Temporal docs (durable workflows)", "https://docs.temporal.io/"),
          R("docs", "BullMQ (queues, retries)", "https://docs.bullmq.io/"),
          R("docs", "Socket.IO docs", "https://socket.io/docs/v4/"),
          R("docs", "k6 load testing", "https://grafana.com/docs/k6/latest/"),
        ],
      },
      {
        id: "oss", title: "Open source, almost daily", when: "Every weekday, Jan – Jun", shared: "Same work as GSoC track",
        desc: "About 1.5 hours every weekday in 1–2 orgs. Start by triaging and reproducing issues, reviewing PRs, and improving docs and tests, then move to real fixes. Showing up daily makes maintainers know you. Only real work counts: trivial PRs to turn the graph green waste maintainers' time and hurt you.",
        topics: ["1 primary + 1 backup org (GSoC track)", "Contributing guide + AI policy first", "Daily: triage or reproduce 1 issue", "Review others' PRs", "Docs and tests count", "1 meaningful PR a week", "Weekly log of what you did", "Apply to companies whose repos you work in"],
        resources: [
          R("yt", "Complete remote job primer + live open-source contribution — Harkirat Singh", "https://www.youtube.com/watch?v=ilQSmBpd6jQ"),
          R("docs", "How to contribute to open source — Open Source Guides", "https://opensource.guide/how-to-contribute/"),
          R("docs", "Finding ways to contribute on GitHub", "https://docs.github.com/en/get-started/exploring-projects-on-github/finding-ways-to-contribute-to-open-source-on-github"),
          R("practice", "Good First Issue (curated)", "https://goodfirstissue.dev/"),
          R("docs", "Contributor guide (GSoC mentors)", "https://google.github.io/gsocguides/student/"),
        ],
      },
      {
        id: "ship", title: "Ship & show each project", when: "End of every project",
        desc: "A project nobody can see doesn't count. Each one gets a live link, a README a stranger understands in a minute, a demo video and two posts about what you learned.",
        topics: ["README: problem, demo GIF, architecture, decisions, limits", "Live URL with demo data", "Resume line you can defend", "2 LinkedIn posts per project", "Pin it on GitHub"],
        resources: [
          R("docs", "Resume guide — Tech Interview Handbook", "https://www.techinterviewhandbook.org/resume/"),
          R("docs", "Make a README", "https://www.makeareadme.com/"),
        ],
      },
      {
        id: "sell", title: "Sell it: freelance + remote + open-source jobs", when: "1 Mar – 13 Jun", shared: "Also helps placement",
        desc: "Turn the work into money. Sell Build 1 and Build 2 to local businesses at fixed prices with an advance. Apply to funded startups for remote roles, and to companies whose open-source repos you contribute to. Where a startup sets a take-home assignment, point to your merged PRs as well.",
        topics: ["Offer: booking + payments + AI chat agent", "40 outreach messages a month", "Fixed-price packages + 50% advance", "Remote roles: Wellfound, YC Work at a Startup", "Companies behind your open-source orgs", "Referrals + cold emails to funded startups"],
        resources: [
          R("yt", "The only freelancing video you need — Harkirat Singh", "https://www.youtube.com/watch?v=BYOUNRy_ukw"),
          R("yt", "Step-by-step roadmap to a remote developer job — Harkirat Singh", "https://www.youtube.com/watch?v=Zs5xzQvmgl8"),
          R("practice", "Wellfound (startup jobs)", "https://wellfound.com/"),
          R("practice", "Work at a Startup (YC)", "https://www.workatastartup.com/"),
        ],
      },
    ],
  },
  // ───────────────────────────── GSoC ─────────────────────────────
  {
    id: "gsoc",
    title: "GSoC 2027",
    subtitle: "Google Summer of Code",
    color: "#e8710a",
    goal: "Get selected for GSoC 2027. Proposal in by 30 Mar 2027, 23:30 IST.",
    facts: [
      "Eligibility: 18+, and a student or an open-source beginner (2 years or less).",
      "Up to 2 proposals in 2027. Project sizes 90 / 175 / 350 hours; 12+ weeks, extendable to 22 with the mentor.",
      "Contributor applications: 15–30 Mar 2027. Org applications: 18 Jan–2 Feb 2027 (orgs, not you).",
    ],
    channels: ["freeCodeCamp", "Corey Schafer"],
    timeline: [
      { from: "2027-01-04", to: "2027-01-17", title: "Tools: Git, terminal, Python testing", kind: "study" },
      { from: "2027-01-05", title: "Baseline check: Git, pytest, 3 lines on goals", kind: "deadline" },
      { from: "2027-01-10", title: "Shortlist 3 orgs, read their guides and AI policy", kind: "deadline" },
      { from: "2027-01-17", title: "Top 2 orgs set up locally, tests passing", kind: "deadline" },
      { from: "2027-01-24", title: "Reproduce an issue + first public message", kind: "deadline" },
      { from: "2027-01-31", title: "First PR", kind: "deadline" },
      { from: "2027-02-18", title: "Accepted orgs announced (about)", kind: "event" },
      { from: "2027-02-21", title: "Primary + backup org chosen", kind: "deadline" },
      { from: "2027-02-28", title: "2 PRs open + mentor contacted", kind: "deadline" },
      { from: "2027-03-12", title: "Proposal draft reviewed by the mentor", kind: "deadline" },
      { from: "2027-03-15", to: "2027-03-30", title: "Contributor applications — submit by 30 Mar, 23:30 IST", kind: "exam" },
      { from: "2027-04-28", title: "Results (about)", kind: "event" },
      { from: "2027-04-29", to: "2027-05-23", title: "Community bonding (about)", kind: "study" },
      { from: "2027-05-24", to: "2027-08-31", title: "Coding period — extended timeline around NET week", kind: "study" },
    ],
    sections: [
      {
        id: "how", title: "How GSoC works", when: "Week 1",
        desc: "Know the rules before writing a line: who can apply, the 2027 dates, how many proposals, project sizes, and each org's AI policy.",
        topics: ["Eligibility and rules", "2027 timeline", "Project sizes and stipend", "AI policy (Google's and each org's)", "How orgs pick contributors"],
        resources: [
          R("official", "GSoC programme site", "https://summerofcode.withgoogle.com/"),
          R("official", "Timeline", "https://developers.google.com/open-source/gsoc/timeline"),
          R("official", "FAQ", "https://developers.google.com/open-source/gsoc/faq"),
          R("official", "GSoC 2027 presentation (PDF)", "https://developers.google.com/open-source/gsoc/resources/downloads/GSoC2027Presentation.pdf"),
          R("docs", "Advice for people applying", "https://developers.google.com/open-source/gsoc/help/student-advice"),
          R("docs", "Contributor guide (written by mentors)", "https://google.github.io/gsocguides/student/"),
        ],
      },
      {
        id: "git", title: "Git & GitHub", when: "4–10 Jan",
        desc: "Every contribution goes through Git. Branch, commit, rebase, push to your fork and open a pull request without thinking about it.",
        topics: ["Commits and branches", "Merge vs rebase", "Remotes, forks and upstream", "Pull requests and reviews", "Resolving conflicts", "Good commit messages"],
        resources: [
          R("book", "Pro Git (free book)", "https://git-scm.com/book/en/v2"),
          R("practice", "Learn Git Branching (interactive)", "https://learngitbranching.js.org/"),
          R("coursera", "Introduction to Git and GitHub — Google", "https://www.coursera.org/learn/introduction-git-github"),
          R("coursera", "Version Control with Git — Atlassian", "https://www.coursera.org/learn/version-control-with-git"),
          R("docs", "GitHub Docs: pull requests", "https://docs.github.com/en/pull-requests"),
          R("yt", "Git & GitHub full course — freeCodeCamp", yt("freeCodeCamp git and github full course")),
        ],
      },
      {
        id: "linux", title: "Terminal & Linux", when: "4–10 Jan",
        desc: "Big projects build and test from the terminal. Be fast with the shell, search code with grep, and read build errors.",
        topics: ["Shell basics", "grep, find and pipes", "Environment variables and PATH", "SSH keys", "Make and build tools"],
        resources: [
          R("course", "The Missing Semester of Your CS Education — MIT", "https://missing.csail.mit.edu/"),
          R("coursera", "Open Source Software Development, Linux and Git — Linux Foundation", "https://www.coursera.org/specializations/oss-development-linux-git"),
          R("practice", "Linux Journey", "https://labex.io/linuxjourney"),
        ],
      },
      {
        id: "python", title: "Python for real projects", when: "11–17 Jan",
        desc: "Orgs care about clean code with tests. Set up environments, run a project's test suite, and write a pytest test for your fix.",
        topics: ["Virtual environments", "Packaging (pyproject.toml)", "pytest and fixtures", "Type hints", "Debugging with pdb", "Reading tracebacks"],
        resources: [
          R("docs", "The Python Tutorial", "https://docs.python.org/3/tutorial/"),
          R("docs", "pytest documentation", "https://docs.pytest.org/"),
          R("docs", "Python Packaging User Guide", "https://packaging.python.org/"),
          R("docs", "Effective Python testing with pytest — Real Python", "https://realpython.com/pytest-python-testing/"),
          R("yt", "pytest tutorial — Corey Schafer", yt("Corey Schafer python unit testing pytest")),
        ],
      },
      {
        id: "orgs", title: "Choose your orgs", when: "10 Jan – 21 Feb",
        desc: "Pick 1 primary and 1 backup org where Python and AI/ML tooling fit you. Check that issues get answered and PRs get merged.",
        topics: ["Last year's org list", "Filter: Python + AI/ML", "Contributor guides", "Org AI policy", "Activity: answered issues, merged PRs", "Primary + backup by 21 Feb"],
        resources: [
          R("official", "GSoC 2026 organisations", "https://summerofcode.withgoogle.com/programs/2026/organizations"),
          R("official", "GSoC archive (past orgs and projects)", "https://summerofcode.withgoogle.com/archive"),
          R("practice", "Good First Issue", "https://goodfirstissue.dev/"),
          R("practice", "Up For Grabs", "https://up-for-grabs.net/"),
        ],
      },
      {
        id: "contrib", title: "First contributions", when: "17 Jan – 28 Feb",
        desc: "Real value, not PR count: reproduce a bug, write a failing test, fix it, and answer review comments.",
        topics: ["Dev setup from the contributing guide", "Reproduce an issue", "Write a failing test first", "Small focused PR", "Respond to reviews", "Docs and test fixes count"],
        resources: [
          R("docs", "How to contribute to open source — Open Source Guides", "https://opensource.guide/how-to-contribute/"),
          R("practice", "First Contributions (practice repo)", "https://github.com/firstcontributions/first-contributions"),
          R("docs", "Creating a pull request from a fork", "https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request-from-a-fork"),
          R("yt", "How to make your first open source contribution", yt("first open source contribution step by step")),
        ],
      },
      {
        id: "talk", title: "Talk to the community", when: "From Jan",
        desc: "Orgs pick people they already know. Introduce yourself on the org's own channel, ask specific questions, share progress weekly.",
        topics: ["Introduce yourself", "Ask good questions", "Use the org's channel only", "Weekly progress notes"],
        resources: [
          R("docs", "Contributor guide — first contact and community", "https://google.github.io/gsocguides/student/"),
          R("docs", "How to ask questions the smart way", "http://www.catb.org/~esr/faqs/smart-questions.html"),
        ],
      },
      {
        id: "proposal", title: "Write the proposal", when: "1–30 Mar",
        desc: "Use the org's template. Problem, approach, deliverables, a week-by-week timeline (plan around NET in June), and links to your merged PRs.",
        topics: ["Org template", "Problem and approach", "Deliverables", "Week-by-week timeline", "About you + your PRs", "Mentor feedback before 15 Mar"],
        resources: [
          R("docs", "Writing a proposal — GSoC guide", "https://google.github.io/gsocguides/student/writing-a-proposal"),
          R("yt", "Accepted GSoC proposal walkthroughs", yt("GSoC accepted proposal walkthrough")),
        ],
      },
      {
        id: "summer", title: "Bonding & coding", when: "May – Aug",
        desc: "Agree the plan with your mentor, ship in small PRs, blog weekly, pass the midterm and final evaluations.",
        topics: ["Plan with the mentor", "Weekly blog or report", "Midterm evaluation", "Final evaluation", "Extended timeline around NET"],
        resources: [
          R("docs", "Contributor guide — during the programme", "https://google.github.io/gsocguides/student/"),
          R("official", "FAQ — evaluations and payments", "https://developers.google.com/open-source/gsoc/faq"),
        ],
      },
    ],
  },

  // ───────────────────────────── UGC-NET ─────────────────────────────
  {
    id: "net",
    title: "UGC-NET June 2027",
    subtitle: "Computer Science & Applications (code 87)",
    color: "#1a73e8",
    goal: "Score 210+ out of 300. June 2026 CS cut-offs (UR): JRF 214 · Assistant Professor 180 · PhD-only 158.",
    facts: [
      "150 MCQs in 3 hours, no break, no negative marking.",
      "Paper 1: 50 questions / 100 marks (10 units). Paper 2: 100 questions / 200 marks (10 units).",
      "Dates are expected from the June 2026 cycle: form opened 29 Apr, exams ran 22–30 Jun. Check ugcnet.nta.ac.in.",
    ],
    channels: ["Gate Smashers", "KnowledgeGate"],
    timeline: [
      { from: "2027-01-04", to: "2027-01-31", title: "Paper 2 units 1–3 + Paper 1 units 1–3", kind: "study" },
      { from: "2027-02-01", to: "2027-02-28", title: "Paper 2 units 4–7 + Paper 1 units 4–7", kind: "study" },
      { from: "2027-03-01", to: "2027-03-31", title: "Paper 2 units 8–10 + Paper 1 units 8–10", kind: "study" },
      { from: "2027-04-01", to: "2027-04-30", title: "Previous papers, unit by unit (last 5 years)", kind: "study" },
      { from: "2027-04-20", title: "Buy a mock test series", kind: "buy" },
      { from: "2027-04-29", title: "Apply the day the form opens (expected)", kind: "deadline" },
      { from: "2027-05-01", to: "2027-05-31", title: "Full 3-hour mocks, 2 a week — average 190+", kind: "study" },
      { from: "2027-06-01", to: "2027-06-21", title: "Mocks 3–4 a week, revision only — average 210+", kind: "study" },
      { from: "2027-06-22", to: "2027-06-30", title: "Exam window (expected)", kind: "exam" },
    ],
    sections: [
      {
        id: "exam", title: "Know the exam", when: "Day 1",
        desc: "Read the official syllabus once, note the pattern, and keep the cut-offs in view: 210+ clears Assistant Professor by 30 marks.",
        topics: ["Pattern and marking", "Paper 1 syllabus", "Paper 2 syllabus (code 87)", "Cut-offs by category"],
        resources: [
          R("official", "UGC-NET official site (NTA)", "https://ugcnet.nta.ac.in/"),
          R("docs", "Paper 1 unit-wise syllabus — JRFAdda", "https://www.jrfadda.com/exams/ugc-net/ugc-net-paper-1-unit-wise-syllabus/"),
        ],
      },
      {
        id: "p1", title: "Paper 1 — Teaching & Research Aptitude", when: "30 min a day, Jan – Mar",
        desc: "Ten units, about 5 questions each. Scoring and quick to learn: one unit a week, then previous questions.",
        topics: ["Teaching Aptitude", "Research Aptitude", "Reading Comprehension", "Communication", "Mathematical Reasoning & Aptitude", "Logical Reasoning", "Data Interpretation", "ICT", "People, Development & Environment", "Higher Education System"],
        topicChannels: ["Arpita Karwa", "Bharat Kumar"],
        topicSuffix: "UGC NET Paper 1",
        resources: [
          R("yt", "UGC NET Paper 1 crash course — Arpita Karwa (12 videos)", "https://www.classcentral.com/course/youtube-ugc-net-paper-1-crash-course-from-zero-to-hero-54521"),
          R("yt", "Paper 1 full course — Bharat Kumar", yt("Bharat Kumar UGC NET Paper 1 full course")),
          R("coursera", "Research Methods — University of London", "https://www.coursera.org/learn/research-methods"),
          R("coursera", "Learning How to Learn", "https://www.coursera.org/learn/learning-how-to-learn"),
        ],
      },
      {
        id: "u1", title: "Unit 1 · Discrete Structures & Optimization", when: "Jan, week 1–2", shared: "Reused later in GATE: Engineering Maths",
        desc: "Logic, sets, counting and graphs overlap with GATE. Optimization (LPP, transportation, assignment, PERT/CPM) is NET-only.",
        topics: ["Propositional and predicate logic", "Sets, relations, functions", "Counting and recurrences", "Graph theory", "Boolean algebra", "Linear programming and simplex", "Transportation and assignment", "PERT/CPM"],
        resources: [
          R("coursera", "Introduction to Discrete Mathematics for CS — UC San Diego", "https://www.coursera.org/specializations/discrete-mathematics"),
          R("course", "Discrete Mathematics, complete and free — GO Classes", "https://www.goclasses.in/blog/list-of-free-cse-da-playlists-on-go-classes-youtube-channel"),
          R("yt", "Discrete Mathematics — Gate Smashers", yt("Gate Smashers discrete mathematics playlist")),
          R("yt", "Linear programming / simplex for UGC NET", yt("linear programming simplex method UGC NET computer science")),
        ],
      },
      {
        id: "u2", title: "Unit 2 · Computer System Architecture", when: "Jan, week 2–3", shared: "Reused later in GATE: Digital Logic + COA",
        desc: "Digital logic, data representation, CPU and pipelining, memory hierarchy and I/O.",
        topics: ["Digital logic circuits", "Data representation", "Register transfer and micro-operations", "CPU organisation", "Pipelining", "Memory hierarchy and cache", "I/O, interrupts, DMA", "Multiprocessors"],
        resources: [
          R("yt", "Computer Organisation & Architecture — Gate Smashers", yt("Gate Smashers computer organization architecture playlist")),
          R("yt", "Digital Electronics — Neso Academy", yt("Neso Academy digital electronics playlist")),
          R("coursera", "Build a Modern Computer from First Principles (Nand to Tetris)", "https://www.coursera.org/learn/build-a-computer"),
        ],
      },
      {
        id: "u3", title: "Unit 3 · Programming Languages & Computer Graphics", when: "Jan, week 4",
        desc: "Language concepts, C/C++/Java OOP, programming paradigms, and graphics (transforms, clipping, curves).",
        topics: ["Language design and paradigms", "C and C++ concepts", "OOP in C++ and Java", "Web programming basics", "2D/3D transformations", "Clipping and projections", "Curves and surfaces"],
        resources: [
          R("yt", "Computer Graphics for UGC NET — KnowledgeGate", yt("KnowledgeGate computer graphics UGC NET")),
          R("yt", "OOP in C++ — Neso Academy", yt("Neso Academy C++ object oriented programming")),
        ],
      },
      {
        id: "u4", title: "Unit 4 · Database Management Systems", when: "Feb, week 1", shared: "Reused later in GATE + placement",
        desc: "ER model, relational algebra, SQL, normalisation, transactions and indexing — also asked in every placement interview.",
        topics: ["ER model", "Relational algebra and calculus", "SQL", "Normalisation", "Transactions and concurrency", "Indexing, B and B+ trees", "Data warehousing and mining", "NoSQL basics"],
        resources: [
          R("yt", "DBMS — Gate Smashers", yt("Gate Smashers DBMS playlist")),
          R("coursera", "Databases and SQL for Data Science with Python — IBM", "https://www.coursera.org/learn/sql-data-science"),
          R("practice", "SQLBolt (interactive SQL)", "https://sqlbolt.com/"),
        ],
      },
      {
        id: "u5", title: "Unit 5 · System Software & Operating Systems", when: "Feb, week 2", shared: "Reused later in GATE + placement",
        desc: "Assemblers, linkers and loaders, plus processes, scheduling, deadlock, memory and file systems.",
        topics: ["Assemblers, linkers, loaders, macros", "Processes and threads", "CPU scheduling", "Synchronisation", "Deadlock", "Memory and virtual memory", "File systems", "Unix/Linux basics"],
        resources: [
          R("yt", "Operating Systems — Gate Smashers", yt("Gate Smashers operating system playlist")),
          R("coursera", "Operating Systems and You — Google", "https://www.coursera.org/learn/os-power-user"),
        ],
      },
      {
        id: "u6", title: "Unit 6 · Software Engineering", when: "Feb, week 3",
        desc: "Process models, requirements, design, testing, quality and project management. NET-only and very scoring.",
        topics: ["Process models", "Requirements engineering", "Software design", "Testing", "Quality and metrics", "Estimation (COCOMO, FP)", "Maintenance"],
        resources: [
          R("yt", "Software Engineering — Gate Smashers", yt("Gate Smashers software engineering playlist")),
          R("coursera", "Software Engineering: development methods — IBM", "https://www.coursera.org/learn/introduction-to-software-engineering"),
        ],
      },
      {
        id: "u7", title: "Unit 7 · Data Structures & Algorithms", when: "Feb, week 4", shared: "Reused later in GATE + placement",
        desc: "Arrays to graphs, complexity, sorting and searching, greedy, DP and divide and conquer.",
        topics: ["Arrays, stacks, queues, lists", "Trees and heaps", "Graphs", "Complexity analysis", "Sorting and searching", "Hashing", "Greedy", "Dynamic programming"],
        resources: [
          R("yt", "Algorithms — Abdul Bari", yt("Abdul Bari algorithms playlist")),
          R("coursera", "Algorithms, Part I — Princeton", "https://www.coursera.org/learn/algorithms-part1"),
          R("coursera", "Data Structures — UC San Diego", "https://www.coursera.org/learn/data-structures"),
        ],
      },
      {
        id: "u8", title: "Unit 8 · Theory of Computation & Compilers", when: "Mar, week 1", shared: "Reused later in GATE: TOC + Compilers",
        desc: "Automata, grammars, Turing machines and decidability, then lexing, parsing and code generation.",
        topics: ["Finite automata and regular expressions", "Context-free grammars and PDA", "Turing machines", "Decidability", "Lexical analysis", "Parsing (LL, LR)", "Syntax-directed translation", "Code generation and optimisation"],
        resources: [
          R("course", "Theory of Computation — NPTEL (IIT Hyderabad)", "https://nptel.ac.in/courses/106106242"),
          R("yt", "Theory of Computation — Neso Academy", yt("Neso Academy theory of computation playlist")),
          R("yt", "Compiler Design — Gate Smashers", yt("Gate Smashers compiler design playlist")),
        ],
      },
      {
        id: "u9", title: "Unit 9 · Data Communication & Networks", when: "Mar, week 2", shared: "Reused later in GATE + placement",
        desc: "Signals and encoding, OSI/TCP-IP, routing, transport, security, and mobile, cloud and IoT basics.",
        topics: ["Signals and encoding", "OSI and TCP/IP models", "Data link and MAC", "IP addressing and routing", "TCP and UDP", "Application layer (DNS, HTTP)", "Network security", "Mobile, cloud and IoT"],
        resources: [
          R("yt", "Computer Networks — Gate Smashers", yt("Gate Smashers computer networks playlist")),
          R("coursera", "The Bits and Bytes of Computer Networking — Google", "https://www.coursera.org/learn/computer-networking"),
        ],
      },
      {
        id: "u10", title: "Unit 10 · Artificial Intelligence", when: "Mar, week 3",
        desc: "Search, knowledge representation, planning, NLP, fuzzy sets, genetic algorithms and neural networks — your MCA home ground.",
        topics: ["Search (uninformed, heuristic, adversarial)", "Knowledge representation and logic", "Planning", "NLP basics", "Multi-agent systems", "Fuzzy sets", "Genetic algorithms", "Neural networks"],
        resources: [
          R("yt", "Artificial Intelligence for UGC NET — KnowledgeGate", yt("KnowledgeGate artificial intelligence UGC NET")),
          R("coursera", "AI Foundations: How AI Works — IBM", "https://www.coursera.org/learn/introduction-to-ai"),
        ],
      },
      {
        id: "pyq", title: "Previous year papers", when: "April",
        desc: "Last 5 years, unit by unit first, then full papers. Note every miss in a weak-units list.",
        topics: ["Paper 1 previous questions", "Paper 2 previous questions", "Weak-units list"],
        resources: [
          R("pyq", "Official question papers and keys — NTA", "https://ugcnet.nta.ac.in/"),
          R("pyq", "UGC NET CS questions with discussion — GATE Overflow", "https://gateoverflow.in/search?q=ugcnet"),
        ],
      },
      {
        id: "mocks", title: "Mock tests (buy later)", when: "Buy around 20 Apr",
        desc: "Buy one full-length series before May. 2 mocks a week in May, 3–4 in June. Review every mock the same day.",
        topics: ["Pick one series", "2 mocks a week in May", "3–4 a week in June", "Same-day review"],
        resources: [],
        buy: true,
      },
    ],
  },

  // ───────────────────────────── Placement ─────────────────────────────
  {
    id: "placement",
    title: "Placement 2027",
    subtitle: "Campus + off-campus, alongside freelance",
    color: "#188038",
    goal: "An offer by 31 Mar 2027 (₹30K+ a month in hand as the floor). Hard stop 30 Jun 2027.",
    facts: [
      "Coding rounds decide most service-company drives: one Easy problem a day, solved solo first.",
      "Roles: business analyst, technical pre-sales, data analyst, or any IT role with ₹30K+ in hand. Remote or Kolkata.",
      "DBMS, OS and networks are shared with UGC-NET units 4, 5 and 9: learn once, use twice.",
    ],
    channels: ["takeUforward", "NeetCode"],
    timeline: [
      { from: "2027-01-04", to: "2027-01-10", title: "Resume, LinkedIn and job profiles live", kind: "study" },
      { from: "2027-01-04", to: "2027-03-31", title: "1 Easy problem a day, solo first · SQL 3 a week", kind: "study" },
      { from: "2027-01-11", to: "2027-02-28", title: "CS core + aptitude, 30 questions a day", kind: "study" },
      { from: "2027-01-15", to: "2027-03-31", title: "Apply 3–5 a day + every campus drive", kind: "study" },
      { from: "2027-02-01", to: "2027-03-31", title: "Mock interviews twice a week", kind: "study" },
      { from: "2027-03-31", title: "Offer in hand (target)", kind: "deadline" },
      { from: "2027-06-30", title: "Hard stop, before MCA ends", kind: "exam" },
    ],
    sections: [
      {
        id: "resume", title: "Resume & profiles", when: "4–10 Jan",
        desc: "One page, ATS-clean, every line you can explain. Then LinkedIn, Naukri, Instahyre, Wellfound and CU CRC.",
        topics: ["One-page resume", "Project bullets with numbers", "LinkedIn profile + photo", "Naukri, Instahyre, Wellfound", "CU CRC profile"],
        resources: [
          R("docs", "Resume guide — Tech Interview Handbook", "https://www.techinterviewhandbook.org/resume/"),
          R("docs", "Jake's resume template (Overleaf)", "https://www.overleaf.com/latex/templates/jakes-resume/syzfjbzwjncs"),
        ],
      },
      {
        id: "dsa", title: "DSA, solo first", when: "Daily, Jan – Mar", shared: "Same topics as NET unit 7",
        desc: "25 minutes alone before any hint. Climb the pattern ladder; Mediums come back after 10 solo Easies in a row.",
        topics: ["Arrays and prefix sums", "Strings and hashing", "Two pointers", "Sliding window", "Binary search", "Stack", "Linked list", "Recursion and backtracking", "Trees", "Heaps", "Graphs", "Dynamic programming"],
        resources: [
          R("practice", "Striver's A2Z DSA sheet — takeUforward", "https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2"),
          R("practice", "NeetCode roadmap", "https://neetcode.io/roadmap"),
          R("yt", "takeUforward — Striver", yt("takeUforward Striver A2Z DSA")),
          R("coursera", "Coding Interview Preparation — Meta", "https://www.coursera.org/learn/coding-interview-preparation"),
          R("coursera", "Algorithmic Toolbox — UC San Diego", "https://www.coursera.org/learn/algorithmic-toolbox"),
        ],
      },
      {
        id: "sql", title: "SQL", when: "3 a week, Jan – Mar", shared: "Same topics as NET unit 4",
        desc: "Analyst roles live on SQL. Re-solve LeetCode SQL 50 from memory, then joins, window functions and case studies.",
        topics: ["SELECT, WHERE, ORDER BY", "Joins", "GROUP BY and HAVING", "Subqueries and CTEs", "Window functions", "Case-study queries"],
        resources: [
          R("practice", "LeetCode SQL 50", "https://leetcode.com/studyplan/top-sql-50/"),
          R("practice", "SQLBolt", "https://sqlbolt.com/"),
          R("coursera", "Databases and SQL for Data Science with Python — IBM", "https://www.coursera.org/learn/sql-data-science"),
        ],
      },
      {
        id: "core", title: "CS core", when: "Jan – Feb", shared: "Same topics as NET units 4, 5, 9",
        desc: "DBMS, OS, networks and OOP: 10 rapid-fire questions per subject, 8 right to pass.",
        topics: ["DBMS interview questions", "OS interview questions", "Networks interview questions", "OOP pillars", "Python internals"],
        resources: [
          R("yt", "DBMS / OS / CN one-shots — Gate Smashers", yt("Gate Smashers DBMS OS CN placement one shot")),
          R("docs", "Python FAQ (programming)", "https://docs.python.org/3/faq/programming.html"),
        ],
      },
      {
        id: "apt", title: "Aptitude", when: "30 questions a day",
        desc: "Quant, logical reasoning, verbal and DI, timed. Target 24 of 30, three days running.",
        topics: ["Percentages, profit and loss", "Time, speed, work", "Ratios and averages", "Permutation and probability", "Logical reasoning", "Verbal ability", "Data interpretation"],
        topicChannels: ["CareerRide", "Feel Free to Learn"],
        topicSuffix: "aptitude placement",
        resources: [
          R("practice", "IndiaBix — quantitative aptitude", "https://www.indiabix.com/aptitude/questions-and-answers/"),
          R("practice", "IndiaBix — logical reasoning", "https://www.indiabix.com/logical-reasoning/questions-and-answers/"),
          R("practice", "IndiaBix — verbal ability", "https://www.indiabix.com/verbal-ability/questions-and-answers/"),
          R("practice", "PlacementPreparation.io (free practice)", "https://www.placementpreparation.io/"),
        ],
      },
      {
        id: "projects", title: "Projects you can defend", when: "From Feb", shared: "Built in Projects track",
        desc: "Talk about each project only once it's polished or shipped: the 4 polished repos from mid-February, then each new build as it goes live. Explain the architecture and any file line by line, under cross-questioning.",
        topics: ["Architecture in 2 minutes", "Why each tech choice", "What breaks at scale", "Which part AI wrote, and what you understand of it"],
        resources: [
          R("yt", "How to explain your project in an interview", yt("how to explain your project in a technical interview")),
        ],
      },
      {
        id: "oa", title: "Company test patterns", when: "Before each drive",
        desc: "Look up the current pattern of each company before its test; most service companies run aptitude + coding + communication rounds.",
        topics: ["TCS NQT", "Infosys", "Accenture", "Capgemini", "Wipro", "Cognizant"],
        topicChannels: ["PrepInsta"],
        topicSuffix: "test pattern 2027",
        resources: [
          R("practice", "TCS NQT pattern and practice — PrepInsta", "https://prepinsta.com/tcs-nqt/"),
          R("practice", "Company mocks (some free) — PlacementPreparation.io", "https://www.placementpreparation.io/"),
        ],
      },
      {
        id: "interview", title: "Interviews", when: "Feb – Mar",
        desc: "HR answers in your own words, technical rounds, and mock interviews twice a week.",
        topics: ["Tell me about yourself", "Why were you rejected before", "Strengths and weaknesses", "Technical round", "Mock interviews"],
        resources: [
          R("docs", "Behavioural interview guide — Tech Interview Handbook", "https://www.techinterviewhandbook.org/behavioral-interview/"),
          R("docs", "Tech Interview Handbook", "https://www.techinterviewhandbook.org/"),
        ],
      },
      {
        id: "apply", title: "Apply & track", when: "15 Jan – 31 Mar",
        desc: "Every eligible campus drive plus 3–5 off-campus applications a day. Log each one in Notion's Drives table.",
        topics: ["CU CRC drives", "LinkedIn Jobs", "Naukri", "Instahyre", "Wellfound", "Referrals from seniors"],
        resources: [
          R("practice", "LinkedIn Jobs", "https://www.linkedin.com/jobs/"),
          R("practice", "Naukri", "https://www.naukri.com/"),
          R("practice", "Instahyre", "https://www.instahyre.com/"),
          R("practice", "Wellfound (startups)", "https://wellfound.com/"),
        ],
      },
      {
        id: "mocks", title: "Mock tests (buy later)", when: "Only if needed",
        desc: "Free mocks cover most service-company tests. Buy a company-specific pack only for a drive you are shortlisted for.",
        topics: ["Free mocks first", "Buy only for a shortlist"],
        resources: [],
        buy: true,
      },
    ],
  },

  // ───────────────────────────── GATE ─────────────────────────────
  {
    id: "gate",
    title: "GATE CS 2028",
    subtitle: "Computer Science & Information Technology",
    color: "#9334e6",
    goal: "GATE CS in Feb 2028. Decide at registration (Sep 2027) whether you sit it.",
    facts: [
      "65 questions, 100 marks, 3 hours: General Aptitude 15, Engineering Mathematics 13, CS subjects 72.",
      "Dates are expected from the GATE 2027 cycle (exam 6–21 Feb 2027). The 2028 institute publishes the official ones.",
      "Most core subjects are shared with UGC-NET Paper 2: start GATE from your NET notes, not from zero.",
    ],
    channels: ["GO Classes", "Gate Smashers"],
    timeline: [
      { from: "2027-07-01", to: "2027-08-31", title: "Engineering Maths, Discrete, Digital Logic, COA", kind: "study" },
      { from: "2027-08-25", to: "2027-09-30", title: "Registration (expected) — decide and register", kind: "deadline" },
      { from: "2027-09-01", to: "2027-10-31", title: "Programming & DS in C, Algorithms, TOC, Compiler", kind: "study" },
      { from: "2027-10-15", title: "Buy a GATE mock test series", kind: "buy" },
      { from: "2027-11-01", to: "2027-12-31", title: "OS, Databases, Networks + subject tests", kind: "study" },
      { from: "2028-01-01", to: "2028-01-31", title: "All previous papers + full mocks 2–3 a week", kind: "study" },
      { from: "2028-02-05", to: "2028-02-20", title: "Exam window (expected)", kind: "exam" },
    ],
    sections: [
      {
        id: "exam", title: "Know the exam", when: "Jul 2027",
        desc: "Read the latest official CS syllabus. 2027's was revised in Digital Logic, COA and Networks.",
        topics: ["Pattern: MCQ, MSQ, NAT", "Section weights", "Official syllabus", "Virtual calculator"],
        resources: [
          R("official", "GATE 2027 CS syllabus (latest official, PDF)", "https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf"),
          R("course", "NPTEL GATE project: videos mapped to the syllabus + free mock tests", "https://gate.nptel.ac.in/"),
        ],
      },
      {
        id: "ga", title: "General Aptitude", when: "20 min a day",
        desc: "15 easy marks: verbal, quantitative, analytical and spatial aptitude.",
        topics: ["Verbal aptitude", "Quantitative aptitude", "Analytical aptitude", "Spatial aptitude"],
        topicSuffix: "GATE general aptitude",
        resources: [
          R("pyq", "General Aptitude questions — GATE Overflow", "https://gateoverflow.in/search?q=general+aptitude"),
        ],
      },
      {
        id: "math", title: "Engineering Mathematics", when: "Jul – Aug 2027", shared: "Discrete half already studied in NET unit 1",
        desc: "Discrete maths, linear algebra, calculus, probability and statistics.",
        topics: ["Logic, sets, relations", "Groups and lattices", "Graphs: connectivity, matching, colouring", "Counting and recurrences", "Matrices and eigenvalues", "LU decomposition", "Limits, continuity, integration", "Probability, distributions, Bayes"],
        resources: [
          R("course", "Discrete + Engineering Maths, complete and free — GO Classes", "https://www.goclasses.in/blog/list-of-free-cse-da-playlists-on-go-classes-youtube-channel"),
          R("course", "Mathematics for Computer Science — MIT 6.042J", "https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/"),
          R("course", "Linear Algebra — MIT 18.06", "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/"),
          R("coursera", "Mathematics for Machine Learning: Linear Algebra — Imperial", "https://www.coursera.org/learn/linear-algebra-machine-learning"),
        ],
      },
      {
        id: "dl", title: "Digital Logic", when: "Aug 2027", shared: "Already studied in NET unit 2",
        desc: "Boolean algebra and minimisation, combinational and sequential circuits, number representation.",
        topics: ["Boolean algebra", "K-maps and minimisation", "Combinational circuits", "Sequential circuits", "Fixed and floating point"],
        resources: [
          R("yt", "Digital Electronics — Neso Academy", yt("Neso Academy digital electronics playlist")),
          R("course", "Nand2Tetris", "https://www.nand2tetris.org/"),
        ],
      },
      {
        id: "coa", title: "Computer Organization & Architecture", when: "Aug 2027", shared: "Already studied in NET unit 2",
        desc: "Instructions and addressing, ALU and control unit, memory hierarchy and cache, I/O, pipelining.",
        topics: ["Instructions and addressing modes", "ALU and data path", "Hardwired and microprogrammed control", "Cache mapping", "Memory hierarchy", "Interrupts and DMA", "Pipelining and hazards"],
        resources: [
          R("yt", "COA — Gate Smashers", yt("Gate Smashers computer organization architecture playlist")),
          R("coursera", "Build a Modern Computer (Nand to Tetris)", "https://www.coursera.org/learn/build-a-computer"),
        ],
      },
      {
        id: "pds", title: "Programming & Data Structures", when: "Sep 2027", shared: "Already studied in NET unit 7",
        desc: "Programming in C, recursion, arrays, stacks, queues, linked lists, trees, BSTs, heaps, graphs.",
        topics: ["C programming and pointers", "Recursion", "Arrays, stacks, queues", "Linked lists", "Trees and BSTs", "Binary heaps", "Graphs"],
        resources: [
          R("yt", "C Programming — Neso Academy", yt("Neso Academy C programming playlist")),
          R("yt", "Data Structures — Abdul Bari", yt("Abdul Bari data structures")),
          R("coursera", "Data Structures — UC San Diego", "https://www.coursera.org/learn/data-structures"),
        ],
      },
      {
        id: "algo", title: "Algorithms", when: "Sep 2027", shared: "Already studied in NET unit 7",
        desc: "Searching, sorting, hashing, complexity, greedy, DP, divide and conquer, graph algorithms.",
        topics: ["Asymptotic analysis", "Searching, sorting, hashing", "Greedy", "Dynamic programming", "Divide and conquer", "Graph traversals", "Minimum spanning trees", "Shortest paths"],
        resources: [
          R("yt", "Algorithms — Abdul Bari", yt("Abdul Bari algorithms playlist")),
          R("coursera", "Algorithms, Part I — Princeton", "https://www.coursera.org/learn/algorithms-part1"),
        ],
      },
      {
        id: "toc", title: "Theory of Computation", when: "Oct 2027", shared: "Already studied in NET unit 8",
        desc: "Regular languages and automata, CFGs and PDAs, pumping lemma, Turing machines and undecidability.",
        topics: ["Regular expressions and finite automata", "Context-free grammars and PDA", "Pumping lemma", "Turing machines", "Undecidability"],
        resources: [
          R("course", "Theory of Computation — NPTEL (IIT Hyderabad)", "https://nptel.ac.in/courses/106106242"),
          R("yt", "TOC — Neso Academy", yt("Neso Academy theory of computation playlist")),
        ],
      },
      {
        id: "cd", title: "Compiler Design", when: "Oct 2027", shared: "Already studied in NET unit 8",
        desc: "Lexing, parsing, syntax-directed translation, runtime environments, intermediate code, local optimisation and data-flow analyses.",
        topics: ["Lexical analysis", "Parsing", "Syntax-directed translation", "Runtime environments", "Intermediate code", "Local optimisation", "Liveness and constant propagation"],
        resources: [
          R("yt", "Compiler Design — Gate Smashers", yt("Gate Smashers compiler design playlist")),
        ],
      },
      {
        id: "os", title: "Operating Systems", when: "Nov 2027", shared: "Already studied in NET unit 5",
        desc: "System calls, processes and threads, synchronisation, deadlock, scheduling, memory and virtual memory, file systems.",
        topics: ["System calls", "Processes, threads, IPC", "Concurrency and synchronisation", "Deadlock", "CPU and I/O scheduling", "Memory and virtual memory", "File systems"],
        resources: [
          R("yt", "Operating Systems — Gate Smashers", yt("Gate Smashers operating system playlist")),
          R("course", "NPTEL GATE project — OS videos", "https://gate.nptel.ac.in/"),
        ],
      },
      {
        id: "db", title: "Databases", when: "Nov 2027", shared: "Same topics as NET unit 4",
        desc: "ER model, relational algebra, tuple calculus, SQL, constraints and normal forms, indexing, transactions.",
        topics: ["ER model", "Relational algebra and tuple calculus", "SQL", "Normal forms", "File organisation, B/B+ trees", "Transactions and concurrency control"],
        resources: [
          R("yt", "DBMS — Gate Smashers", yt("Gate Smashers DBMS playlist")),
        ],
      },
      {
        id: "cn", title: "Computer Networks", when: "Dec 2027", shared: "Already studied in NET unit 9",
        desc: "Layering, switching, data link and MAC, routing, IPv4, CIDR and NAT, TCP flow and congestion control, DNS and HTTP.",
        topics: ["Layering and switching", "Error detection and MAC", "Distance-vector and link-state routing", "IPv4, CIDR, NAT", "TCP flow and congestion control", "Sockets, DNS, HTTP"],
        resources: [
          R("yt", "Computer Networks — Gate Smashers", yt("Gate Smashers computer networks playlist")),
          R("coursera", "The Bits and Bytes of Computer Networking — Google", "https://www.coursera.org/learn/computer-networking"),
        ],
      },
      {
        id: "pyq", title: "Previous year papers", when: "Jan 2028",
        desc: "Every GATE CS question since 2000, subject by subject, with discussions. Then full papers under time.",
        topics: ["Subject-wise previous questions", "Full papers under time", "Error log"],
        resources: [
          R("pyq", "GATE Overflow (all previous questions, discussed)", "https://gateoverflow.in/"),
          R("pyq", "NPTEL video solutions to previous GATE questions", "https://gate.nptel.ac.in/"),
        ],
      },
      {
        id: "mocks", title: "Mock tests (buy later)", when: "Buy around 15 Oct 2027",
        desc: "Use NPTEL's free Sunday mocks, then buy one paid series in October: subject tests in Nov–Dec, full mocks in January.",
        topics: ["NPTEL free Sunday mocks", "Buy one paid series", "Subject tests Nov–Dec", "Full mocks in January"],
        resources: [
          R("practice", "NPTEL GATE mock test series (free)", "https://gate.nptel.ac.in/"),
        ],
        buy: true,
      },
    ],
  },
];
