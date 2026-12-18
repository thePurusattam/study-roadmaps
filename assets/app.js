/* Study Roadmaps — rendering, routing and progress (saved in localStorage). */
(() => {
  const TRACKS = window.TRACKS;
  const STORE = "roadmaps.progress.v1";
  const $ = (sel, el = document) => el.querySelector(sel);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const yt = q => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);

  // ── progress ──
  let progress = {};
  try { progress = JSON.parse(localStorage.getItem(STORE) || "{}"); } catch { progress = {}; }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(progress)); } catch {} };
  const getS = key => progress[key] || "pending";
  const setS = (key, s) => { if (s === "pending") delete progress[key]; else progress[key] = s; save(); };
  const secKey = (t, s) => `${t.id}:${s.id}`;
  const topKey = (t, s, i) => `${t.id}:${s.id}:${i}`;

  // ── links to the rest of the system ──
  const SITE = "https://thepurusattam.github.io/study-roadmaps/";
  const LINKS = {
    notion: "https://www.notion.so/4168e60c56388174ae9edc5650c36d1e",
    tasks: "https://tasks.google.com/",
  };

  // ── milestones synced from Google Tasks (status.json is written by the nightly sync) ──
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  const mkey = (t, it) => `${t.id}:${it.from}:${slug(it.title)}`;
  let synced = { done: [], updated: null };
  const isSynced = (t, it) => synced.done.includes(mkey(t, it));

  function stats(t) {
    let total = 0, done = 0;
    for (const s of t.sections) {
      const keys = [secKey(t, s), ...s.topics.map((_, i) => topKey(t, s, i))];
      for (const k of keys) {
        const st = getS(k);
        if (st === "skip") continue;
        total++;
        if (st === "done") done++;
      }
    }
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  // ── dates ──
  const day = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const today = (() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); })();
  const DAY = 86400000;
  const fmt = (s, opts = { day: "numeric", month: "short", year: "numeric" }) => day(s).toLocaleDateString("en-IN", opts);
  const range = it => it.to ? `${fmt(it.from, { day: "numeric", month: "short" })} – ${fmt(it.to)}` : fmt(it.from, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const daysTo = s => Math.round((day(s) - today) / DAY);
  function nextItem(t) {
    const items = [...t.timeline].sort((a, b) => day(a.from) - day(b.from));
    return items.find(it => day(it.to || it.from) >= today) || null;
  }
  function whenText(it) {
    if (!it) return "All dates passed";
    const start = daysTo(it.from);
    const verb = it.to ? "starts" : "due";
    if (start > 1) return `${verb} in ${start} days`;
    if (start === 1) return `${verb} tomorrow`;
    if (start === 0) return `${verb} today`;
    return "on now, until " + fmt(it.to, { day: "numeric", month: "short" });
  }

  // ── resources ──
  const TYPE_LABEL = { yt: "YouTube", coursera: "Coursera · CU", course: "Free course", practice: "Practice", pyq: "Past papers", official: "Official", docs: "Read", book: "Book", search: "Search" };
  const resItem = r => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener"><span class="badge ${esc(r.t)}">${esc(TYPE_LABEL[r.t] || r.t)}</span><span><span class="rtitle">${esc(r.title)}</span>${r.note ? `<span class="rnote">${esc(r.note)}</span>` : ""}${r.t === "coursera" ? `<span class="rnote">Free through CU's Coursera — sign in with your CU email; otherwise audit it for free.</span>` : ""}</span></a></li>`;

  // ── nav ──
  function renderNav(active) {
    $("#topnav").innerHTML = [`<a href="#/" class="${!active ? "active" : ""}">Home</a>`, ...TRACKS.map(t => `<a href="#/${t.id}" class="${active === t.id ? "active" : ""}">${esc(t.title)}</a>`), `<a href="#/jobs" class="${active === "jobs" ? "active" : ""}">Jobs</a>`].join("");
  }

  // ── home ──
  function renderHome() {
    renderNav(null);
    const tiles = TRACKS.map(t => {
      const st = stats(t), nx = nextItem(t);
      return `<a class="tile" href="#/${t.id}" style="--accent:${t.color}">
        <h2>${esc(t.title)}</h2>
        <p class="sub">${esc(t.subtitle)}</p>
        <p class="goal">${esc(t.goal)}</p>
        <div class="bar" aria-hidden="true"><span style="width:${st.pct}%"></span></div>
        <div class="pct"><span>${st.done} of ${st.total} done</span><span>${st.pct}%</span></div>
        <div class="next">Next: <strong>${nx ? esc(nx.title) : "—"}</strong><br>${nx ? esc(range(nx)) + " · " + esc(whenText(nx)) : ""}</div>
      </a>`;
    }).join("");
    $("#app").innerHTML = `
      <section class="hero">
        <h1>${["One", "Two", "Three", "Four", "Five", "Six"][TRACKS.length - 1] || TRACKS.length} tracks, one plan:<br>Jan 2027 → Feb 2028</h1>
        <p>Every track is a roadmap of topics with free resources — YouTube, NPTEL, MIT, Coursera through CU, and practice sites — and its own timeline. Click any box to open its resources and mark it done.</p>
        <div class="search">
          <input id="q" type="search" placeholder="Search every topic — e.g. BM25, deadlock, Razorpay  ( / )" aria-label="Search topics" autocomplete="off">
          <ul id="q-results" class="q-results" hidden></ul>
        </div>
      </section>
      <div class="home-grid">
        <section class="panel now">
          <div class="panel-head"><h2>Now &amp; next</h2><span>${esc(today.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }))}</span></div>
          ${nowNext()}
        </section>
        <section class="panel system">
          <div class="panel-head"><h2>Your system</h2></div>
          <a class="sys" href="${LINKS.tasks}" target="_blank" rel="noopener"><b>Google Tasks</b><span>“Daily to do list” for today · “🗺 Roadmap 2027” for every milestone below</span></a>
          <a class="sys" href="#/jobs"><b>Jobs</b><span>New government notices you qualify for and fresher jobs, found twice a day</span></a>
          <a class="sys" href="${LINKS.notion}" target="_blank" rel="noopener"><b>Notion · Command Center</b><span>Your moves by month, day template, logs and the nightly report</span></a>
          <p class="sys-note">Tick a milestone in Google Tasks and it shows ✓ here after the nightly sync${synced.updated ? ` (last: ${esc(new Date(synced.updated).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))})` : ""}. Topic ticks on this site stay in this browser.</p>
        </section>
      </div>
      <div class="tiles">${tiles}</div>
      <div class="section-title"><h2>Master timeline</h2><span>Bars are study blocks · ◆ deadlines · red ◆ buy mock tests · outlined bars are exams</span></div>
      ${gantt()}
      <div class="note">
        <h3>Coursera through CU</h3>
        <p>Courses marked <span class="badge coursera">Coursera · CU</span> are picked from the Coursera catalogue. Open them while signed in to Coursera with your CU email to use your university access; if a course isn't covered, you can still audit it for free.</p>
      </div>
      <div class="note">
        <h3>Mock tests</h3>
        <p>Buy them later, at the red markers: UGC-NET around 20 Apr 2027 and GATE around 15 Oct 2027. Placement mocks stay free unless a drive shortlists you. Until then, NPTEL runs free GATE mocks.</p>
      </div>`;
    wireSearch();
  }

  // Active blocks today, then what's coming in the next 30 days (at least 6 items).
  function nowNext() {
    const all = TRACKS.flatMap(t => t.timeline.map(it => ({ t, it })));
    const active = all.filter(({ it }) => it.to && day(it.from) <= today && day(it.to) >= today);
    const upcoming = all.filter(({ it }) => day(it.from) > today).sort((a, b) => day(a.it.from) - day(b.it.from));
    const soon = upcoming.filter(({ it }) => daysTo(it.from) <= 30);
    const list = [...active, ...(soon.length >= 6 - active.length ? soon : upcoming.slice(0, Math.max(6 - active.length, soon.length)))].slice(0, 9);
    if (!list.length) return `<p class="empty">Nothing dated in the next month.</p>`;
    return `<ul class="nn">${list.map(({ t, it }) => {
      const on = it.to && day(it.from) <= today;
      const done = isSynced(t, it);
      return `<li class="${done ? "done" : ""}" style="--accent:${t.color}"><a href="#/${t.id}/timeline">
        <i aria-hidden="true"></i>
        <span class="nn-when">${on ? "Now" : esc(fmt(it.from, { day: "numeric", month: "short" }))}</span>
        <span class="nn-title">${done ? "✓ " : ""}${esc(it.title)}</span>
        <span class="nn-track">${esc(t.title)} · ${esc(on ? "until " + fmt(it.to, { day: "numeric", month: "short" }) : whenText(it))}</span>
      </a></li>`;
    }).join("")}</ul>`;
  }

  // Search across tracks, sections and topics; results are deep links.
  const INDEX = TRACKS.flatMap(t => t.sections.flatMap(s => [
    { t, s, i: null, text: s.title },
    ...s.topics.map((tp, i) => ({ t, s, i, text: tp })),
  ]));
  function wireSearch() {
    const q = $("#q"), out = $("#q-results");
    if (!q) return;
    const run = () => {
      const v = q.value.trim().toLowerCase();
      if (v.length < 2) { out.hidden = true; out.innerHTML = ""; return; }
      const words = v.split(/\s+/);
      const hits = INDEX.filter(x => words.every(w => (x.text + " " + x.s.title + " " + x.t.title).toLowerCase().includes(w))).slice(0, 12);
      out.innerHTML = hits.length ? hits.map(x => `<li style="--accent:${x.t.color}"><a href="#/${x.t.id}/${x.s.id}${x.i != null ? "/" + x.i : ""}"><i></i><b>${esc(x.text)}</b><span>${esc(x.t.title)}${x.i != null ? " · " + esc(x.s.title) : ""}</span></a></li>`).join("") : `<li class="none">No topic matches “${esc(q.value)}”.</li>`;
      out.hidden = false;
    };
    q.addEventListener("input", run);
    q.addEventListener("keydown", e => { if (e.key === "Enter") { const a = out.querySelector("a"); if (a) location.hash = a.getAttribute("href"); } });
  }
  document.addEventListener("keydown", e => {
    if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName)) {
      const q = $("#q");
      if (q) { e.preventDefault(); q.focus(); } else { location.hash = "#/"; setTimeout(() => $("#q") && $("#q").focus(), 50); }
    }
  });

  function gantt() {
    const start = day("2027-01-01"), end = day("2028-03-01"), span = end - start;
    const pos = d => Math.max(0, Math.min(100, ((d - start) / span) * 100));
    const months = [];
    for (let d = new Date(start); d < end; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) months.push(new Date(d));
    const mcols = months.map(m => `<div>${m.toLocaleDateString("en-IN", { month: "short" })}${m.getMonth() === 0 ? " " + m.getFullYear() : ""}</div>`).join("");
    const todayPct = pos(today);
    const todayLabel = today < start ? `Today · ${Math.round((start - today) / DAY)} days to Jan 2027` : "Today";
    const rows = TRACKS.map(t => {
      // Pack bars into lanes so none overlap; deadlines sit on their own line below.
      const bars = t.timeline.filter(it => it.to).sort((a, b) => day(a.from) - day(b.from));
      const laneEnds = [], placed = [];
      for (const it of bars) {
        const s = day(it.from), e = day(it.to);
        let lane = laneEnds.findIndex(end => end < s);
        if (lane === -1) { lane = laneEnds.length; laneEnds.push(e); } else laneEnds[lane] = e;
        placed.push({ it, lane });
      }
      const LANE = 14, TOP = 10, dotTop = TOP + Math.max(laneEnds.length, 1) * LANE + 4;
      const marks = placed.map(({ it, lane }) => {
        const l = pos(day(it.from)), r = pos(day(it.to));
        return `<div class="g-bar ${it.kind === "exam" ? "exam" : ""}" style="left:${l}%;width:${Math.max(r - l, 0.6)}%;top:${TOP + lane * LANE}px" title="${esc(it.title)} — ${esc(range(it))}"></div>`;
      }).concat(t.timeline.filter(it => !it.to).map(it =>
        `<div class="g-dot ${it.kind === "buy" ? "buy" : ""} ${isSynced(t, it) ? "done" : ""}" style="left:${pos(day(it.from))}%;top:${dotTop}px" title="${isSynced(t, it) ? "✓ " : ""}${esc(it.title)} — ${esc(range(it))}"></div>`
      )).join("");
      return `<div class="g-row" style="--accent:${t.color}"><a class="g-label" href="#/${t.id}"><i></i>${esc(t.title)}</a><div class="g-lane" style="min-height:${dotTop + 22}px">${marks}</div></div>`;
    }).join("");
    return `<div class="gantt"><div class="gantt-grid">
      <div class="g-head"><div class="g-label">Track</div><div class="g-months" style="grid-template-columns:repeat(${months.length},1fr)">${mcols}</div></div>
      <div style="position:relative">${rows}<div class="g-today" style="left:calc(150px + (100% - 150px) * ${todayPct / 100})"><span>${esc(todayLabel)}</span></div></div>
    </div>
    <div class="g-legend"><span><b class="g-bar-l" style="display:inline-block;width:22px;height:8px;border-radius:9px;background:#888"></b>Study block</span><span><b style="display:inline-block;width:9px;height:9px;transform:rotate(45deg);background:var(--ink)"></b>Deadline / event</span><span><b style="display:inline-block;width:9px;height:9px;transform:rotate(45deg);background:#d93025"></b>Buy mock tests</span><span><b style="display:inline-block;width:22px;height:10px;border-radius:9px;background:#888;outline:2px solid var(--ink)"></b>Exam / application window</span></div></div>`;
  }
  function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }

  // ── track page ──
  function renderTrack(t, tab) {
    renderNav(t.id);
    const st = stats(t);
    const tabs = [["roadmap", "Roadmap"], ["timeline", "Timeline"], ["resources", "All resources"]]
      .map(([id, label]) => `<button role="tab" aria-selected="${tab === id}" data-tab="${id}">${label}</button>`).join("");
    $("#app").innerHTML = `
      <div style="--accent:${t.color}">
        <a class="crumb" href="#/">← All tracks</a>
        <div class="track-head">
          <h1>${esc(t.title)}</h1>
          <p class="sub">${esc(t.subtitle)}</p>
          <div class="goal-box"><p>${esc(t.goal)}</p><ul>${t.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div>
          <div class="track-progress"><div class="bar"><span style="width:${st.pct}%"></span></div><div class="pct"><span>${st.done} of ${st.total} done</span><span>${st.pct}%</span></div></div>
        </div>
        <div class="tabs" role="tablist">${tabs}</div>
        <div id="tab-body"></div>
      </div>`;
    $("#app").querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => { location.hash = `#/${t.id}${b.dataset.tab === "roadmap" ? "" : "/" + b.dataset.tab}`; }));
    const body = $("#tab-body");
    if (tab === "timeline") body.innerHTML = timelineView(t);
    else if (tab === "resources") { body.innerHTML = resourcesView(t); wireFilters(t); }
    else { body.innerHTML = roadmapView(t); wireMap(t); }
  }

  function roadmapView(t) {
    const legend = `<div class="legend">
      <span><i style="background:var(--node)"></i>Main step</span>
      <span><i style="background:var(--node-sub)"></i>Topic</span>
      <span><i style="background:var(--done)"></i>Done</span>
      <span><i style="background:var(--node-sub);box-shadow:0 0 0 3px var(--progress)"></i>In progress</span>
      <span><i style="background:var(--skip)"></i>Skipped</span>
      <span><span class="chip shared">Blue tag</span>the same topic sits in another track: study it once</span>
    </div>`;
    const rows = t.sections.map(s => {
      const half = Math.ceil(s.topics.length / 2);
      const sub = (i) => `<button class="topic" data-sec="${s.id}" data-topic="${i}" data-status="${getS(topKey(t, s, i))}">${esc(s.topics[i])}</button>`;
      const left = s.topics.slice(0, half).map((_, i) => sub(i)).join("");
      const right = s.topics.slice(half).map((_, i) => sub(i + half)).join("");
      return `<div class="row">
        <div class="side left">${left}</div>
        <div class="main"><button class="node ${s.buy ? "buy" : ""}" data-sec="${s.id}" data-status="${getS(secKey(t, s))}">${esc(s.title)}<span class="when">${esc(s.when)}</span>${s.shared ? `<span class="chip shared">${esc(s.shared)}</span>` : ""}</button></div>
        <div class="side right">${right}</div>
      </div>`;
    }).join("");
    return `${legend}<div class="map"><div class="map-start">Start</div>${rows}<div class="map-end">${esc(t.goal.split(".")[0])}</div></div>`;
  }

  function wireMap(t) {
    $("#tab-body").querySelectorAll("[data-sec]").forEach(el => el.addEventListener("click", () => {
      const s = t.sections.find(x => x.id === el.dataset.sec);
      if (el.dataset.topic != null) openTopic(t, s, Number(el.dataset.topic), el); else openSection(t, s, el);
    }));
  }

  function timelineView(t) {
    const items = [...t.timeline].sort((a, b) => day(a.from) - day(b.from));
    const nx = nextItem(t);
    const kindLabel = { study: "Study", deadline: "Deadline", exam: "Exam / window", buy: "Buy mocks", event: "Event" };
    return `<p class="tl-note">Milestones are also in Google Tasks → “🗺 Roadmap 2027”. Tick them there; they show ✓ here after the nightly sync.</p><ol class="tl">${items.map(it => {
      const past = day(it.to || it.from) < today;
      const done = isSynced(t, it);
      return `<li class="${it.kind} ${past ? "past" : ""} ${done ? "done" : ""} ${it === nx ? "next" : ""}"><div class="tl-date">${esc(range(it))}</div><div class="tl-title">${done ? "✓ " : ""}${esc(it.title)}<span class="chip kind">${kindLabel[it.kind] || it.kind}</span>${done ? `<span class="chip synced">Ticked in Google Tasks</span>` : ""}</div>${!past && !done ? `<div class="pct" style="justify-content:flex-start">${esc(whenText(it))}</div>` : ""}</li>`;
    }).join("")}</ol>`;
  }

  function resourcesView(t) {
    const types = [...new Set(t.sections.flatMap(s => s.resources.map(r => r.t)))];
    const filters = `<div class="filters"><button aria-pressed="true" data-f="all">All</button>${types.map(ty => `<button aria-pressed="false" data-f="${ty}">${esc(TYPE_LABEL[ty] || ty)}</button>`).join("")}</div>`;
    const groups = t.sections.filter(s => s.resources.length).map(s => `<div class="res-group"><h3>${esc(s.title)}</h3><ul class="reslist">${s.resources.map(r => resItem(r).replace("<li>", `<li data-t="${esc(r.t)}">`)).join("")}</ul></div>`).join("");
    return filters + `<div id="res-groups">${groups}</div>`;
  }
  function wireFilters() {
    const btns = [...document.querySelectorAll(".filters button")];
    btns.forEach(b => b.addEventListener("click", () => {
      btns.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      const f = b.dataset.f;
      document.querySelectorAll("#res-groups li").forEach(li => { li.hidden = f !== "all" && li.dataset.t !== f; });
      document.querySelectorAll(".res-group").forEach(g => { g.hidden = ![...g.querySelectorAll("li")].some(li => !li.hidden); });
    }));
  }

  // ── drawer ──
  let lastFocus = null;
  function openDrawer(html, from) {
    lastFocus = from || document.activeElement;
    $("#drawer-body").innerHTML = html;
    $("#drawer").classList.add("open");
    $("#drawer").setAttribute("aria-hidden", "false");
    $("#scrim").hidden = false;
    $("#drawer-close").focus();
  }
  function closeDrawer() {
    const wasOpen = $("#drawer").classList.contains("open");
    $("#drawer").classList.remove("open");
    $("#drawer").setAttribute("aria-hidden", "true");
    $("#scrim").hidden = true;
    if (wasOpen) setHash(location.hash.split("/").slice(0, 2).join("/"));
    if (lastFocus && document.body.contains(lastFocus)) lastFocus.focus();
  }
  // Change the address without re-rendering, so any open box has a link you can copy.
  function setHash(h) { try { history.replaceState(null, "", h || "#/"); } catch {} }
  const linkRow = () => `<div class="link-row"><button class="btn ghost small" data-copy>Copy link to this</button></div>`;
  function wireCopy() {
    const b = $("#drawer-body [data-copy]");
    if (!b) return;
    b.addEventListener("click", async () => {
      const url = SITE + location.hash;
      try { await navigator.clipboard.writeText(url); toast("Link copied — paste it into Notion or Google Tasks"); }
      catch { prompt("Copy this link:", url); }
    });
  }
  $("#drawer-close").addEventListener("click", closeDrawer);
  $("#scrim").addEventListener("click", closeDrawer);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });

  const statusRow = key => `<div class="status-row">${[["done", "✓ Done"], ["progress", "In progress"], ["skip", "Skip"], ["pending", "Reset"]].map(([v, l]) => `<button data-set="${v}" aria-pressed="${getS(key) === v && v !== "pending"}">${l}</button>`).join("")}</div>`;
  function wireStatus(t, key, el, rerender) {
    $("#drawer-body").querySelectorAll("[data-set]").forEach(b => b.addEventListener("click", () => {
      setS(key, b.dataset.set);
      if (el) el.dataset.status = getS(key);
      refreshProgress(t);
      rerender();
    }));
  }
  function refreshProgress(t) {
    const st = stats(t);
    const bar = document.querySelector(".track-progress .bar span"), pct = document.querySelector(".track-progress .pct");
    if (bar) bar.style.width = st.pct + "%";
    if (pct) pct.innerHTML = `<span>${st.done} of ${st.total} done</span><span>${st.pct}%</span>`;
  }

  function openSection(t, s, el) {
    const key = secKey(t, s);
    const html = () => `<div style="--accent:${t.color}">
      <div class="meta"><span class="chip">${esc(t.title)}</span><span class="chip">${esc(s.when)}</span>${s.shared ? `<span class="chip shared">${esc(s.shared)}</span>` : ""}</div>
      <h2 id="drawer-title">${esc(s.title)}</h2>
      <p class="desc">${esc(s.desc)}</p>
      ${statusRow(key)}
      ${linkRow()}
      ${s.buy ? `<h3>When to buy</h3><p class="buy-note">${esc(s.when)}. Buy one series only, from a coaching you trust; check that it follows the latest pattern.</p>` : ""}
      ${askBlock(s)}
      <h3>Topics</h3>
      <ul class="topic-checks">${s.topics.map((tp, i) => `<li><label><input type="checkbox" data-ti="${i}" ${getS(topKey(t, s, i)) === "done" ? "checked" : ""}>${esc(tp)}<button class="open-topic" data-open="${i}">resources</button></label></li>`).join("")}</ul>
      ${s.resources.length ? `<h3>Free resources</h3><ul class="reslist">${s.resources.map(resItem).join("")}</ul>` : ""}
    </div>`;
    const render = () => {
      $("#drawer-body").innerHTML = html();
      wireStatus(t, key, el, render);
      wireCopy();
      $("#drawer-body").querySelectorAll("[data-ti]").forEach(cb => cb.addEventListener("change", () => {
        const i = Number(cb.dataset.ti), k = topKey(t, s, i);
        setS(k, cb.checked ? "done" : "pending");
        const node = document.querySelector(`.topic[data-sec="${s.id}"][data-topic="${i}"]`);
        if (node) node.dataset.status = getS(k);
        refreshProgress(t);
      }));
      $("#drawer-body").querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", e => {
        e.preventDefault();
        const i = Number(b.dataset.open);
        openTopic(t, s, i, document.querySelector(`.topic[data-sec="${s.id}"][data-topic="${i}"]`));
      }));
    };
    openDrawer("", el);
    setHash(`#/${t.id}/${s.id}`);
    render();
  }

  function openTopic(t, s, i, el) {
    const key = topKey(t, s, i), topic = s.topics[i];
    const suffix = s.topicSuffix ?? (t.id === "net" ? "UGC NET" : t.id === "gate" ? "GATE" : "");
    const channels = s.noSearch ? [] : (s.topicChannels || t.channels);
    const watch = channels.map(ch => R("yt", `“${topic}” — ${ch}`, yt(`${topic} ${suffix} ${ch}`.replace(/\s+/g, " ").trim())));
    const read = s.noSearch ? [] : [R("search", `Notes on “${topic}” — GeeksforGeeks`, "https://www.google.com/search?q=" + encodeURIComponent(`site:geeksforgeeks.org ${topic}`))];
    if (t.id === "gate" || t.id === "net") read.push(R("pyq", `Previous questions on “${topic}” — GATE Overflow`, "https://gateoverflow.in/search?q=" + encodeURIComponent(topic)));
    const html = () => `<div style="--accent:${t.color}">
      <div class="meta"><span class="chip">${esc(t.title)}</span><span class="chip">${esc(s.title)}</span></div>
      <h2 id="drawer-title">${esc(topic)}</h2>
      ${statusRow(key)}
      ${linkRow()}
      ${watch.length ? `<h3>Watch (free)</h3><ul class="reslist">${watch.map(resItem).join("")}</ul>` : ""}
      ${read.length ? `<h3>Read &amp; practise</h3><ul class="reslist">${read.map(resItem).join("")}</ul>` : ""}
      ${s.resources.length ? `<h3>From “${esc(s.title)}”</h3><ul class="reslist">${s.resources.map(resItem).join("")}</ul>` : ""}
    </div>`;
    const render = () => { $("#drawer-body").innerHTML = html(); wireStatus(t, key, el, render); wireCopy(); };
    openDrawer("", el);
    setHash(`#/${t.id}/${s.id}/${i}`);
    render();
  }
  function R(t, title, url, note) { return { t, title, url, note }; }
  function askBlock(s) {
    if (!s.ask || !s.ask.length) return "";
    return `<h3>Be ready to answer</h3><ol class="ask">${s.ask.map(q => `<li>${esc(q)}</li>`).join("")}</ol>`;
  }

  // ── export / import ──
  $("#export-btn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ version: 1, saved: new Date().toISOString(), progress }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "roadmap-progress.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $("#import-file").addEventListener("change", async e => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data || typeof data.progress !== "object") throw new Error("bad file");
      progress = data.progress; save(); route(); toast("Progress imported");
    } catch { toast("That file isn't a progress export"); }
    e.target.value = "";
  });
  function toast(msg) {
    const d = document.createElement("div"); d.className = "toast"; d.textContent = msg; document.body.append(d);
    setTimeout(() => d.remove(), 2200);
  }

  // ── jobs: jobs.json is written twice a day by the GitHub Action in .github/workflows/jobs.yml ──
  const JSTORE = "jobs.state.v1";
  let jstate = {};
  try { jstate = JSON.parse(localStorage.getItem(JSTORE) || "{}"); } catch { jstate = {}; }
  const jsave = () => { try { localStorage.setItem(JSTORE, JSON.stringify(jstate)); } catch {} };
  jstate.marks = jstate.marks || {}; jstate.view = jstate.view || { kind: "govt", hideDone: true, onlyEligible: false };
  jstate.note = jstate.note ?? "Hi, I'm Purusattam Mandal, an MCA (AI & ML) student at Chandigarh University (BCA 2023), graduating in 2027. I build with Python, FastAPI, React and Node.js, and I'd like to apply for this role.";
  let jobsData = null;
  const SEARCHES = [
    ["LinkedIn · Easy Apply, entry level, last 24 h", "https://www.linkedin.com/jobs/search/?keywords=python%20OR%20%22software%20engineer%22%20OR%20%22machine%20learning%22&location=India&f_E=1%2C2&f_TPR=r86400&f_AL=true"],
    ["LinkedIn · Remote, entry level", "https://www.linkedin.com/jobs/search/?keywords=python%20developer&location=India&f_E=1%2C2&f_WT=2&f_TPR=r604800"],
    ["Naukri · Python / ML, 0–1 yr", "https://www.naukri.com/python-developer-machine-learning-jobs?experience=0&jobAge=3"],
    ["Naukri · Kolkata, fresher", "https://www.naukri.com/fresher-jobs-in-kolkata?experience=0&jobAge=3"],
    ["Unstop · Jobs", "https://unstop.com/jobs"],
    ["Internshala · Fresher jobs", "https://internshala.com/fresher-jobs/"],
    ["NCS · Govt portal", "https://www.ncs.gov.in/"],
    ["Employment News", "https://www.employmentnews.gov.in/"],
  ];
  const ago = iso => { if (!iso) return ""; const h = Math.round((Date.now() - new Date(iso)) / 3600000); return h < 1 ? "just now" : h < 24 ? h + " h ago" : Math.round(h / 24) + " days ago"; };

  function renderJobs() {
    renderNav("jobs");
    const v = jstate.view, d = jobsData;
    if (!d) { $("#app").innerHTML = `<section class="hero"><h1>Jobs</h1><p>Loading…</p></section>`; return; }
    const all = d.jobs || [];
    const todayIso = new Date().toISOString().slice(0, 10);
    const list = all.filter(j => (v.kind === "all" || j.kind === v.kind)
      && !(v.hideDone && ["applied", "hidden"].includes(jstate.marks[j.id]))
      && !(v.onlyEligible && j.verdict !== "eligible"))
      .sort((a, b) => (b.first_seen || "").localeCompare(a.first_seen || "") || (a.verdict === "eligible" ? -1 : 1) - (b.verdict === "eligible" ? -1 : 1));
    const count = k => all.filter(j => j.kind === k && !jstate.marks[j.id]).length;
    const applied = Object.values(jstate.marks).filter(x => x === "applied").length;
    const card = j => {
      const m = jstate.marks[j.id], left = j.last_date ? daysTo(j.last_date) : null;
      return `<li class="job ${m || ""}" data-id="${esc(j.id)}">
        <div class="job-top">
          <span class="chip ${j.verdict === "eligible" ? "ok" : "warn"}">${j.verdict === "eligible" ? "You qualify" : "Check eligibility"}</span>
          ${j.first_seen === todayIso ? `<span class="chip new">New</span>` : ""}
          ${j.official ? `<span class="chip">Official site</span>` : ""}
          <span class="job-src">${esc(j.source)} · found ${esc(fmt(j.first_seen, { day: "numeric", month: "short" }))}</span>
        </div>
        <h3><a href="${esc(j.url)}" target="_blank" rel="noopener" data-apply>${esc(j.title)}</a></h3>
        <p class="job-meta">${esc(j.org || "")}${j.location ? " · " + esc(j.location) : ""}${j.last_date ? ` · <b class="${left <= 5 ? "due" : ""}">Last date ${esc(fmt(j.last_date))}${left >= 0 ? ` (${left} days)` : ""}</b>` : ""}</p>
        <p class="job-why">${esc((j.why || []).join(" · "))}</p>
        <div class="job-actions">
          <a class="btn" href="${esc(j.url)}" target="_blank" rel="noopener" data-apply>Open &amp; apply ↗</a>
          <button class="btn ghost" data-copy>Copy my note</button>
          <button class="btn ghost" data-mark="applied">${m === "applied" ? "✓ Applied" : "Mark applied"}</button>
          <button class="btn ghost" data-mark="hidden">${m === "hidden" ? "Hidden" : "Not for me"}</button>
        </div>
      </li>`;
    };
    const src = Object.entries(d.sources || {});
    $("#app").innerHTML = `
      <section class="hero">
        <h1>Jobs</h1>
        <p>New government notices you qualify for and fresher-level jobs, collected twice a day (7:13 and 19:13). ${d.updated ? "Last run " + esc(ago(d.updated)) + "." : "First run hasn't happened yet."}${d.age ? ` Age checks use ${d.age} years, ${esc(d.category)} category.` : " Age limits aren't checked until the DOB secret is added."}</p>
      </section>
      <div class="filters job-filters">
        ${[["govt", "Government", count("govt")], ["private", "Private", count("private")], ["all", "All", count("govt") + count("private")]].map(([k, l, n]) => `<button aria-pressed="${v.kind === k}" data-kind="${k}">${l} · ${n}</button>`).join("")}
        <label class="chk"><input type="checkbox" id="j-elig" ${v.onlyEligible ? "checked" : ""}> Only “You qualify”</label>
        <label class="chk"><input type="checkbox" id="j-done" ${v.hideDone ? "checked" : ""}> Hide applied &amp; hidden</label>
        <span class="job-count">${applied} applied</span>
      </div>
      ${list.length ? `<ul class="jobs">${list.map(card).join("")}</ul>` : `<p class="empty">Nothing here yet${d.updated ? " — new jobs show up after the next run" : ""}.</p>`}
      <div class="home-grid">
        <section class="panel">
          <div class="panel-head"><h2>Search the big boards</h2><span>filters already set</span></div>
          <div class="link-row">${SEARCHES.map(([l, u]) => `<a class="btn ghost" href="${u}" target="_blank" rel="noopener">${esc(l)} ↗</a>`).join("")}</div>
        </section>
        <section class="panel">
          <div class="panel-head"><h2>Your apply note</h2><span>“Copy my note” copies this</span></div>
          <textarea id="j-note" rows="5">${esc(jstate.note)}</textarea>
        </section>
      </div>
      <details class="note"><summary><b>Sources</b> — ${src.filter(([, s]) => s.ok).length} of ${src.length} working</summary>
        <ul class="src-list">${src.map(([k, s]) => `<li class="${s.ok ? "ok" : "bad"}"><b>${esc(k)}</b> ${s.n} items ${s.err ? "· " + esc(s.err) : ""}</li>`).join("")}</ul>
        <p>Add or remove sources in <code>jobs/sources.yml</code>; change the filters in <code>jobs/profile.yml</code>.</p>
      </details>`;
    const app = $("#app");
    app.querySelectorAll("[data-kind]").forEach(b => b.onclick = () => { v.kind = b.dataset.kind; jsave(); renderJobs(); });
    $("#j-elig").onchange = e => { v.onlyEligible = e.target.checked; jsave(); renderJobs(); };
    $("#j-done").onchange = e => { v.hideDone = e.target.checked; jsave(); renderJobs(); };
    $("#j-note").oninput = e => { jstate.note = e.target.value; jsave(); };
    app.querySelectorAll(".job").forEach(li => {
      const id = li.dataset.id;
      li.querySelectorAll("[data-mark]").forEach(b => b.onclick = () => { const k = b.dataset.mark; if (jstate.marks[id] === k) delete jstate.marks[id]; else jstate.marks[id] = k; jsave(); renderJobs(); });
      li.querySelector("[data-copy]").onclick = async () => { try { await navigator.clipboard.writeText(jstate.note); toast("Note copied — paste it into the form"); } catch { toast("Couldn't copy"); } };
      li.querySelectorAll("[data-apply]").forEach(a => a.addEventListener("click", () => setTimeout(() => toast("Applied? Tap “Mark applied” when done"), 400)));
    });
  }
  function loadJobs() {
    fetch("jobs.json?ts=" + Date.now(), { cache: "no-store" }).then(r => r.ok ? r.json() : { jobs: [], sources: {} })
      .catch(() => ({ jobs: [], sources: {} }))
      .then(d => { jobsData = d; if ((location.hash || "").startsWith("#/jobs")) renderJobs(); });
  }

  // ── router: #/track · #/track/timeline · #/track/resources · #/track/section · #/track/section/topic ──
  function route() {
    const [, id, part, sub] = (location.hash || "#/").split("/");
    const t = TRACKS.find(x => x.id === id);
    $("#drawer").classList.remove("open"); $("#scrim").hidden = true;
    if (id === "jobs") { if (!jobsData) loadJobs(); renderJobs(); window.scrollTo(0, 0); return; }
    if (!t) { renderHome(); window.scrollTo(0, 0); return; }
    const tab = part === "timeline" || part === "resources" ? part : "roadmap";
    renderTrack(t, tab);
    const s = tab === "roadmap" && part ? t.sections.find(x => x.id === part) : null;
    if (s) {
      const i = sub != null && /^\d+$/.test(sub) && Number(sub) < s.topics.length ? Number(sub) : null;
      const el = i != null ? document.querySelector(`.topic[data-sec="${s.id}"][data-topic="${i}"]`) : document.querySelector(`.node[data-sec="${s.id}"]`);
      if (el) el.scrollIntoView({ block: "center" });
      if (i != null) openTopic(t, s, i, el); else openSection(t, s, el);
    } else window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();

  // Milestones ticked in Google Tasks (written nightly); re-render once they arrive.
  fetch("status.json?ts=" + Date.now(), { cache: "no-store" })
    .then(r => r.ok ? r.json() : null)
    .then(d => {
      if (!d || !Array.isArray(d.done)) return;
      synced = d;
      const f = $("#sync-line");
      if (f && d.updated) f.textContent = "Milestones synced from Google Tasks: " + new Date(d.updated).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) + ".";
      if (!$("#drawer").classList.contains("open")) route();
    })
    .catch(() => {});

  // Installable on the phone; works offline with the last copy.
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); });
  }
})();
