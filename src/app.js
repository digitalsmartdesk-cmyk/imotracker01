/* ===== DATA ===== */
const QA = /*QA*/[];
const META = /*META*/[];
const CHILD = { name: "Aarav", age: 11, cls: "Class 6" };
const PARENT = "Meera Sharma";
const FREQ = ["Never", "Rarely", "Sometimes", "Often", "Almost always"];
const LV = ["Light", "Some", "Marked", "Strong"];
const ASSESS_A = META[0];

/* ===== SCORING (illustrative: demo only, not validated) =====
   Every answer becomes a "strain" value 1-5 (higher = this shows up more strongly).
   Scale items where the high end is the easier end (Q6, Q9, Q12, Q15) are reversed.
   Choice items use a hand-written map. Q16 is open text and is shown, not scored. */
const REV = new Set([5, 8, 11, 14]);
const SINGLE_MAP = { 2: [1, 5, 4, 2, 5, 3], 4: [5, 1, 2, 3, 4], 10: [1, 1, 4, 5, 2, 3] };
const DOMAINS = [
  { key: "comparing", name: "Comparing with others", short: "Comparing", qs: [0, 1, 6] },
  { key: "worth", name: "Feelings about others' success", short: "Others' success", qs: [2, 13] },
  { key: "marks", name: "Marks, rank and competition", short: "Marks & rank", qs: [3, 11, 12] },
  { key: "fitting", name: "Fitting in with friends", short: "Fitting in", qs: [4, 5, 7] },
  { key: "belong", name: "Belonging and teasing", short: "Belonging", qs: [8, 9, 10, 14] },
];
function strain(i, a) {
  if (a === undefined || a === null || a === "") return null;
  if (QA[i].type === "single") return SINGLE_MAP[i][a];
  const v = Number(a);
  return REV.has(i) ? 6 - v : v;
}
function levelOf(avg) { return avg < 2.5 ? 0 : avg < 3.5 ? 1 : avg < 4.25 ? 2 : 3; }
function computeResult(answers) {
  return DOMAINS.map(d => {
    const v = d.qs.map(i => strain(i, answers[i])).filter(x => x !== null);
    const avg = v.length ? v.reduce((a, b) => a + b, 0) / v.length : 3;
    return { key: d.key, avg, level: levelOf(avg) };
  });
}
const READ = {
  comparing: [
    "{n}'s answers suggest that comparing with classmates takes up little of their attention, in person or online.",
    "{n}'s answers suggest comparison with classmates comes up from time to time, including on social media, without dominating their thinking.",
    "{n}'s answers suggest comparing with classmates is a regular habit, and what they see others post online can add to it.",
    "{n}'s answers suggest comparison with classmates is on their mind much of the time, in person and online.",
  ],
  worth: [
    "When others do better, {n} tends to feel motivated or unaffected, and their sense of self stays fairly steady.",
    "When others do better, {n} feels a mix of motivation and discomfort. Their sense of self is partly tied to how others are doing.",
    "When others do better, {n} often feels discouraged or ashamed, and their sense of self-worth moves with how others are doing.",
    "When others do better, {n} mostly feels discouraged, jealous or ashamed, and their sense of self-worth is closely tied to how others are doing.",
  ],
  marks: [
    "Marks, rank and competition seem to weigh lightly on {n}, and comparisons with other children at home are rare.",
    "Marks and rank bring some pressure for {n}, and comparisons with other children sometimes come up at home.",
    "{n} feels real pressure from marks and rank, finds competition more stressful than motivating, and reports comparisons with other children at home fairly often.",
    "Marks and rank weigh heavily on {n}, competition feels stressful, and comparison with other children at home is frequent.",
  ],
  fitting: [
    "{n} usually stays true to their own preferences with friends and finds it fairly easy to disagree.",
    "{n} sometimes adjusts to fit in, and finds it a little hard to disagree with their friend group.",
    "{n} often goes along with the group, even against their own preferences, and finds it hard to say no.",
    "{n} almost always goes along with the group, copies what others do to fit in, and finds it very hard to say no.",
  ],
  belong: [
    "{n} feels accepted by their friends, is rarely teased, and shares similar views with their group.",
    "{n} feels mostly accepted. Some teasing happens, and they sometimes feel different from the group.",
    "{n} doesn't always feel included, and teasing happens often enough to matter.",
    "{n} often feels like an outsider, and teasing is frequent and upsetting.",
  ],
};
const STARTERS = {
  comparing: ["Who do you notice yourself comparing with? What do you see in them?", "What do you see online that makes you feel good, and what makes you feel worse?"],
  worth: ["When a friend does really well, what goes through your head?", "What is something you are proud of that nobody else has noticed?"],
  marks: ["Which part of school feels heaviest right now?", "What would help marks feel more like feedback and less like a ranking?"],
  fitting: ["Was there a time you went along with friends when you didn't want to? How did it feel?", "What is a way of saying no that feels okay to you?"],
  belong: ["Who do you feel most like yourself around?", "If someone made fun of you, who would you want to tell?"],
};
const SAMPLE_ANSWERS = { 0: 4, 1: 3, 2: 1, 3: 4, 4: 3, 5: 2, 6: 3, 7: 3, 8: 3, 9: 2, 10: 2, 11: 2, 12: 4, 13: 4, 14: 3,
  15: "I said I liked a game everyone played at lunch even though I find it boring, because I did not want to sit alone." };

/* ===== STATE ===== */
const KEY = "imotracker-demo-v1";
function todayISO() { const d = new Date(), p = n => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
function fresh() { return { v: 1, run: null, reports: [{ id: "r1", date: "2025-12-08", answers: SAMPLE_ANSWERS }] }; }
function load() { try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.v === 1 && Array.isArray(j.reports)) return j; } catch (e) {} return fresh(); }
let S = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
let navOpen = false, modal = "", heroPick = null;

/* ===== HELPERS ===== */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = iso => new Date(iso + "T12:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const optsOf = q => q.type === "freq" ? FREQ : q.options;
const sorted = () => S.reports.slice().sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1);
const logo = (cls = "") => `<a class="brand ${cls}" href="#home"><img src="images/logo-nav.png" alt="ImoTracker"></a>`;

/* ===== COMPONENTS ===== */
function band(level, prev) {
  return `<div class="band" role="img" aria-label="${LV[level]}">${[0, 1, 2, 3].map(i => `<span class="seg ${i <= level ? "on l" + level : ""} ${prev === i ? "prev" : ""}"></span>`).join("")}</div>
  <div class="bl">${LV.map((l, i) => `<span class="${i === level ? "on" : ""}">${l}</span>`).join("")}</div>`;
}
function radar(res, prev) {
  const cx = 230, cy = 172, R = 104;
  const pt = (i, v) => { const a = (-90 + 72 * i) * Math.PI / 180, r = R * ((v - 1) / 4); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  const poly = vals => vals.map((v, i) => pt(i, v).map(n => n.toFixed(1)).join(",")).join(" ");
  const rings = [2, 3, 4, 5].map(v => `<polygon points="${poly(DOMAINS.map(() => v))}" fill="none" stroke="#E3DED5" stroke-width="1"/>`).join("");
  const axes = DOMAINS.map((d, i) => { const [x, y] = pt(i, 5); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#E3DED5"/>`; }).join("");
  const labels = DOMAINS.map((d, i) => {
    const a = (-90 + 72 * i) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const x = cx + (R + 16) * c, y = cy + (R + 16) * s + (s > 0.3 ? 12 : s < -0.3 ? -4 : 4);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${c > 0.3 ? "start" : c < -0.3 ? "end" : "middle"}" font-size="15" font-weight="600" fill="#1E3A5F">${esc(d.short)}</text>`;
  }).join("");
  const cur = res.map(r => r.avg);
  return `<svg viewBox="0 0 460 340" role="img" aria-label="Radar of the five areas. Points nearer the edge mean that area shows up more strongly.">
    ${rings}${axes}
    ${prev ? `<polygon points="${poly(prev.map(r => r.avg))}" fill="none" stroke="#1E3A5F" stroke-width="2" stroke-dasharray="5 4" opacity=".7"/>` : ""}
    <polygon points="${poly(cur)}" fill="#2C5F5D" fill-opacity=".2" stroke="#2C5F5D" stroke-width="2.5" stroke-linejoin="round"/>
    ${cur.map((v, i) => { const [x, y] = pt(i, v); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#2C5F5D"/>`; }).join("")}
    ${labels}</svg>`;
}

/* ===== PUBLIC PAGES ===== */
function header(dark) {
  return `<header class="top ${dark ? "dark" : ""} ${navOpen ? "open" : ""}"><div class="wrap bar">${logo()}
    <nav class="links" aria-label="Main"><a href="#assessments">Assessments</a><a href="#about">How it works</a><a href="#plans">Plans</a><a class="btn ${dark ? "btn-sun" : "btn-accent"}" href="#dashboard">Try the demo</a></nav>
    <a class="btn ${dark ? "btn-sun" : "btn-accent"} sm" href="#dashboard">Try the demo</a>
    <button class="menu" data-act="menu" aria-label="Menu" aria-expanded="${navOpen}"><svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true"><path d="M0 1h20M0 7h20M0 13h20" stroke="currentColor" stroke-width="2"/></svg></button>
  </div></header>`;
}
function footer() {
  return `<footer class="foot"><div class="wrap">
    <img class="foot-logo" src="images/logo-full.png" alt="ImoTracker. Mapping your inner world">
    <div><b>ImoTracker India</b> · Demo build. The people, dates and results shown are samples, and the scoring is illustrative.</div>
    <div>ImoTracker is a reflective tool for families. It is not a diagnosis. If a child is in distress, call Tele-MANAS, the free national helpline, on <b>14416</b> (24×7).</div>
  </div></footer>`;
}
function sampleCard() {
  const rows = [["Comparing with others", 2], ["Fitting in with friends", 1], ["Belonging and teasing", 0]];
  return `<div class="card sample"><div class="sample-head"><b>Parent report · peer pressure</b><span class="pill warm">Sample</span></div>
    ${rows.map(([n, l]) => `<div style="margin-bottom:16px"><div style="display:flex;justify-content:space-between;gap:10px"><span style="font-weight:600;color:var(--navy)">${n}</span><span class="muted" style="font-size:14px">${LV[l]}</span></div>${band(l)}</div>`).join("")}
    <p class="muted" style="font-size:14px;margin-top:6px">Each area comes with a plain-language reading and questions to talk through together.</p></div>`;
}
const HILLS = `<svg class="hills" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true"><path fill="#86BDB0" d="M0 120C240 40 420 40 640 100S1040 170 1220 90 1400 60 1440 80V260H0Z"/><path fill="#4E8F88" d="M0 170C200 110 380 130 600 170S1000 220 1200 150 1380 130 1440 150V260H0Z"/><path fill="#FAF7F2" d="M0 215C260 180 520 200 760 225S1180 235 1440 200V260H0Z"/></svg>`;
function circles(sel, act, still) {
  return `<div class="circles" ${still ? 'aria-hidden="true"' : 'role="radiogroup" aria-label="Choose from 1 to 5"'}>${[1, 2, 3, 4, 5].map((v, i) => still
    ? `<span class="c" style="--i:${i}" ${sel === v ? 'aria-checked="true"' : ""}>${v}</span>`
    : `<button class="c" style="--i:${i}" role="radio" aria-checked="${sel === v}" data-act="${act}" data-v="${v}">${v}</button>`).join("")}</div>`;
}
function viewHome() {
  const q0 = QA[0], pick = heroPick;
  const tiles = META.map((a, i) => `<div class="bt t${i}"><span class="bt-letter serif">${a.letter}</span><h3>${esc(a.name)}</h3><p class="serif">“${esc(a.parentQ)}”</p>
    <div class="bt-foot"><span>${a.minutes} min · ${a.n} questions</span>${i === 0 ? '<a class="btn btn-accent sm" href="#dashboard">Play this one</a>' : ""}</div></div>`).join("");
  const card = `<div class="qc"><div class="qc-top"><span class="pill">What a child sees</span><span>Question 1 of 16</span></div>
    <h2>${esc(q0.text)}</h2>${circles(pick, "hero")}
    <div class="anchors" style="margin-bottom:0"><span>${esc(q0.lo)}</span><span>${esc(q0.hi)}</span></div>
    <div class="reply">${pick ? `Thanks. One calm question at a time, no timer and no score. <a href="#dashboard">Try the real thing →</a>` : "Tap a circle. There are no right or wrong answers."}</div></div>`;
  return header(false) + `<main>
  <section class="hero2"><div class="wrap hero2-grid"><div class="hero2-copy">
    <div class="tag">Made for Indian families · Ages 7–13</div>
    <h1>What your child's report card <span class="serif">can't tell you.</span></h1>
    <p class="lede">A few quiet questions for your child, and a clear, kind report for you. Built for parents, teachers and children, around the pressures Indian children really carry: marks, comparison, expectations, and not feeling heard.</p>
    <div class="cta-row"><a class="btn btn-accent lg" href="#dashboard">Try the demo</a><a class="btn btn-ghost lg" href="#how">How it works</a></div>
    <p class="hero-note">The demo takes about five minutes: answer as an 11-year-old, then read the report his parent would get.</p>
  </div><div class="hero-img"><img src="images/hero-scene.webp" width="1200" height="800" alt="A parent, a child and a teacher walking together toward the sunset, smiling at each other">
    <span class="who" style="left:28%;top:12%">Parent</span><span class="who" style="left:47%;top:24%">Child</span><span class="who" style="left:80%;top:14%">Teacher</span></div></div></section>

  <section class="bsec" id="people"><div class="wrap">
    <div class="eyebrow">One product, three people</div>
    <h2 class="h2">Everyone who cares about a child <span class="serif">gets something useful.</span></h2>
    <div class="aud">
      <div class="acard"><img src="images/audience-child.webp" width="900" height="900" alt="A child in a yellow hoodie smiling at a tablet by a window at sunset"><div class="acard-t"><span class="pill warm">For children</span><h3>A quiet place to say how it feels</h3><p>Short, calm questions with no timer, no score and no right answers. Your child answers alone, at their own pace.</p></div></div>
      <div class="acard"><img src="images/audience-parent.webp" width="900" height="900" alt="A parent in a blue shawl reading on a phone on a sofa in the evening"><div class="acard-t"><span class="pill">For parents</span><h3>A clear, kind picture, in plain words</h3><p>Five areas described in words, your child's own answers, and questions to start the conversation.</p></div></div>
      <div class="acard"><img src="images/audience-teacher.webp" width="900" height="900" alt="A teacher in a blue saree smiling at a laptop at her desk"><div class="acard-t"><span class="pill plain">For teachers</span><h3>A way to notice what a quiet classroom hides</h3><p>A gentle starting point for a conversation with a family, built on a summary the parents choose to share.</p></div></div>
    </div></div></section>

  <section class="bsec" id="assessments" style="padding-top:20px"><div class="wrap">
    <div class="eyebrow">Five assessments</div>
    <h2 class="h2">Five questions every Indian parent <span class="serif">asks at some point.</span></h2>
    <p class="lead">Generic emotional tools were not written for rank lists, "Sharma ji ka beta" comparisons, tuition loads, strict classrooms or board-exam pressure. These were.</p>
    <div class="bento">${tiles}</div></div></section>

  <section class="bsec" id="how" style="padding-top:20px"><div class="wrap">
    <div class="eyebrow">How it works</div><h2 class="h2">Five minutes, <span class="serif">then a better conversation.</span></h2>
    <div class="feat"><div class="feat-t"><div class="pnum serif">1</div><h3>Your child answers</h3><p>One calm question at a time, on any device. About five minutes, with no timer and nobody looking over their shoulder. Try the first question yourself.</p></div><div class="feat-m">${card}</div></div>
    <div class="feat rev"><div class="feat-t"><div class="pnum serif">2</div><h3>You read the report</h3><p>Five areas described in plain language, with your child's own answers next to them. There are no grades, percentages or traffic lights.</p></div><div class="feat-m">${sampleCard()}</div></div>
    <div class="feat"><div class="feat-t"><div class="pnum serif">3</div><h3>You talk about it</h3><p>Every report ends with questions to ask, so the result starts a conversation and does not end one.</p>
      <ul class="ask"><li>${esc(STARTERS.fitting[1])}</li><li>${esc(STARTERS.worth[1])}</li></ul></div>
      <div class="feat-m"><img class="shot" src="images/talk-together.webp" width="1200" height="800" alt="A parent and a child talking on a rooftop at sunset"></div></div>
  </div></section>

  <section style="padding:20px 0 0"><div class="wrap"><div class="promise">
    <div class="eyebrow">Built to feel calm</div><h2>Nothing in it is meant to <span class="serif">hurry, rank or alarm.</span></h2>
    <ul><li>No timers, streaks or nagging reminders.</li><li>No grades, percentages or traffic lights. Just words.</li><li>Children see questions. Results go to the parent.</li><li>A reflective tool, not a diagnosis.</li></ul></div></div></section>

  <section class="finale"><div class="wrap"><h2>See it with a <span class="serif">sample family.</span></h2><p>Answer as Aarav, then read the report his parent would receive.</p><a class="btn btn-sun lg" href="#dashboard">Try the demo</a></div>
    <div class="sunball" aria-hidden="true"></div>${HILLS}</section>
  </main>` + footer();
}

const FAQ = [
  ["Is this a medical or clinical assessment?", "No. ImoTracker is a reflective tool that helps you understand and talk with your child. It does not diagnose anything. If you are worried about your child's wellbeing, please speak to a school counsellor or a child psychologist."],
  ["When is a good time to take an assessment?", "When your child is calm and unhurried. We suggest avoiding exam week, and a relaxed weekend works well. Each assessment is meant to be taken about once a year, which builds a picture of how your child's world is changing."],
  ["Who sees the answers?", "In the full product the report goes to the parent. Children only see the questions. In this demo everything stays in your browser and nothing is sent anywhere."],
  ["What if my child is feeling very low?", "Call Tele-MANAS, India's free national mental-health helpline, on 14416 (24×7). In an emergency, contact a doctor or your nearest hospital straight away."],
  ["How are the results worked out in this demo?", "Each answer is turned into a 1 to 5 value, grouped into five areas, and described in words. The scoring rules in this demo are illustrative and have not been clinically validated."],
];
function aboutInner() {
  return `<div class="prose"><p>ImoTracker asks a child a small set of questions about how they see their world. The parent then gets a report that describes what the answers suggest, in language that does not label or alarm, and questions to talk through together.</p>
    <p>The India series has five assessments. This demo lets you play the first one, <b>Peer Pressure &amp; Comparison</b>, from start to report.</p></div>
    <div class="prose" style="margin:26px 0 34px">${FAQ.map(f => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join("")}</div>`;
}
function viewAbout() {
  return header() + `<main class="sec"><div class="wrap"><div class="eyebrow">How it works</div><h2>A short guide, in plain words.</h2><div style="margin-top:14px">${aboutInner()}</div><a class="btn btn-accent" href="#dashboard">Try the demo</a></div></main>` + footer();
}
function viewAboutApp() { return shell("about", `<div class="eyebrow">How it works</div><h1>A short guide.</h1><div style="margin-top:16px">${aboutInner()}</div>`); }

const PLANS = [
  { k: "single", name: "Single assessment", price: "₹699", cad: "one-time", f: ["Any one assessment", "Full parent report", "Conversation starters"] },
  { k: "suite", name: "Full India suite", price: "₹2,499", cad: "/ year", f: ["All 5 assessments", "Year-on-year comparison", "Full parent reports"], feat: true },
  { k: "family", name: "Family plan", price: "₹3,999", cad: "/ year", f: ["All 5 assessments", "Up to 3 children", "Priority support"] },
];
function plansInner() {
  return `<div class="plans">${PLANS.map(p => `<div class="card plan ${p.feat ? "feat" : ""}">${p.feat ? '<span class="pill">Most chosen</span>' : '<span class="pill plain">Plan</span>'}<h3>${p.name}</h3><div class="price">${p.price} <small>${p.cad}</small></div><ul>${p.f.map(x => `<li>${x}</li>`).join("")}</ul><button class="btn ${p.feat ? "btn-accent" : "btn-ghost"}" data-act="plan" data-k="${p.k}">Choose plan</button></div>`).join("")}</div>
  <p class="muted" style="font-size:13.5px;margin-top:16px">Prices in ₹, inclusive of taxes. Payment in the full product is by UPI (GPay, PhonePe, Paytm, BHIM).</p>`;
}
function viewPlansPublic() { return header() + `<main class="sec"><div class="wrap"><div class="eyebrow">Plans</div><h2>Simple plans.</h2><p class="intro" style="margin-bottom:0">Pay per assessment, or take all five once a year.</p>${plansInner()}</div></main>` + footer(); }

/* ===== DEMO SHELL ===== */
function shell(route, inner) {
  const nav = [["dashboard", "Dashboard"], ["report", "Latest report"], ["plans", "Plans"], ["about", "How it works"]];
  return `<div class="ribbon"><div class="wrap" style="max-width:1320px"><b>Demo</b><span>Sample family: ${PARENT} and ${CHILD.name} (${CHILD.age}). Everything stays in your browser.</span><button class="link" data-act="reset">Reset demo</button></div></div>
  <div class="shell"><aside class="side">${logo()}${nav.map(([r, l]) => `<a class="nav ${route === r ? "on" : ""}" href="#${r}">${l}</a>`).join("")}<span class="spacer"></span><a class="nav" href="#home">Exit demo</a></aside>
  <main class="main">${inner}</main></div>`;
}
function viewDash() {
  const reps = sorted(), last = reps[0], run = S.run, inProg = run && run.idx >= 0 && run.idx < QA.length;
  const nAns = run ? Object.keys(run.answers).length : 0;
  const cards = META.map(a => {
    if (a.letter === "A") {
      return `<div class="card a-card feat"><div class="a-top"><div class="letter">A</div><span class="pill">Playable</span></div><h3>${esc(a.name)}</h3><p class="pq">${esc(a.parentQ)}</p>
      <div class="info">${a.minutes} min · ${a.n} questions${last ? " · Report ready, " + fmt(last.date) : ""}</div>
      <div class="a-actions">${last ? `<a class="btn btn-ghost sm" href="#report-${last.id}">View report</a>` : ""}
      ${inProg ? `<button class="btn btn-accent sm" data-act="resume">Continue (${nAns} of ${QA.length})</button><button class="link" data-act="start">Start over</button>` : `<button class="btn btn-accent sm" data-act="start">${last ? "Take it again" : "Begin"}</button>`}</div></div>`;
    }
    return `<div class="card a-card"><div class="a-top"><div class="letter">${a.letter}</div><span class="pill plain">Preview</span></div><h3>${esc(a.name)}</h3><p class="pq">${esc(a.parentQ)}</p><div class="info">${a.minutes} min · ${a.n} questions</div><div class="a-actions"><button class="btn btn-ghost sm" data-act="preview" data-k="${a.letter}">See what it covers</button></div></div>`;
  }).join("");
  return shell("dashboard", `<div class="eyebrow">Dashboard</div><h1>${CHILD.name}'s assessments</h1>
    <p class="sub">Each assessment takes about five or six minutes and is meant to be taken about once a year. Only the first one is playable in this demo.</p>
    <div class="card child"><div class="avatar">${CHILD.name[0]}</div><div class="who"><b>${CHILD.name}</b><span class="muted" style="font-size:14px">${CHILD.age} years · ${CHILD.cls}</span></div><div class="meta">Parent: ${PARENT}</div></div>
    <div class="cards">${cards}</div>
    <h2 class="h">Past reports</h2><div class="list">${reps.map(r => { const res = computeResult(r.answers).map((x, i) => ({ ...x, i })).sort((a, b) => b.avg - a.avg || a.i - b.i)[0];
      return `<div class="card row"><div class="t"><b>Peer Pressure &amp; Comparison</b><span>${fmt(r.date)}${r.id === "r1" ? " · sample" : ""} · strongest in "${DOMAINS[res.i].name}"</span></div><a class="btn btn-ghost sm" href="#report-${r.id}">Open</a></div>`; }).join("")}</div>`);
}
function viewPlansApp() { return shell("plans", `<div class="eyebrow">Plans</div><h1>Plans</h1><p class="sub">Pay per assessment, or take all five once a year.</p>${plansInner()}`); }

/* ===== REPORT ===== */
function viewReport(id) {
  const reps = sorted(), r = reps.find(x => x.id === id) || reps[0];
  const idx = reps.indexOf(r), older = reps[idx + 1] || null;
  const n = CHILD.name, res = computeResult(r.answers), prevRes = older ? computeResult(older.answers) : null;
  const order = res.map((x, i) => ({ ...x, i })).sort((a, b) => b.avg - a.avg || a.i - b.i);
  const top = order[0], low = order[order.length - 1];
  let sum = top.level === 0 ? `Peer influence shows up lightly across all five areas in ${n}'s answers.` : `In ${n}'s answers, peer influence shows up most in “${DOMAINS[top.i].name}” and least in “${DOMAINS[low.i].name}”.`;
  let cmp = "";
  if (prevRes) {
    let up = 0, down = 0, same = 0; res.forEach((x, i) => { const p = prevRes[i]; x.level > p.level ? up++ : x.level < p.level ? down++ : same++; });
    cmp = ` Compared with ${fmt(older.date)}, ${up} ${up === 1 ? "area shows" : "areas show"} up more strongly, ${down} less strongly, and ${same} ${same === 1 ? "is" : "are"} unchanged.`;
  }
  const dom = res.map((x, i) => `<div class="card dom"><div class="dom-top"><h3>${DOMAINS[i].name}</h3><span class="lvl">${LV[x.level]}</span></div>${band(x.level, prevRes ? prevRes[i].level : undefined)}<p>${READ[x.key][x.level].replace(/\{n\}/g, n)}</p>${prevRes ? `<div class="was">Last time (${fmt(older.date)}): ${LV[prevRes[i].level]}</div>` : ""}</div>`).join("");
  const A = r.answers, pick = (qi) => A[qi] === undefined ? "No answer" : (QA[qi].type === "freq" ? FREQ[A[qi] - 1] : QA[qi].options[A[qi]]);
  const own = (A[15] || "").trim();
  const starters = order.slice(0, 2).map(x => `<div class="card starters"><h3>${DOMAINS[x.i].name}</h3><ul>${STARTERS[x.key].map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>`).join("");
  const body = `<a class="crumb" href="#dashboard">← Dashboard</a>
  <div class="rep-head"><div><div class="eyebrow">Parent report${r.id === "r1" ? " · sample" : ""}</div><h1>Peer Pressure &amp; Comparison</h1><p class="sub">${n}, ${CHILD.age} · ${CHILD.cls} · answered on ${fmt(r.date)} · ${QA.length} questions</p></div></div>
  <p class="summary">${esc(sum + cmp)}</p>
  <div class="rep-grid"><div class="card radar-card">${radar(res, prevRes)}<div class="legend"><span><i></i>${fmt(r.date)}</span>${prevRes ? `<span><i class="p"></i>${fmt(older.date)}</span>` : ""}</div><p class="cap">Points nearer the edge mean that area shows up more strongly. There is no overall score.</p></div>
  <div>${dom}</div></div>
  <h2 class="sec-h">In ${n}'s own words</h2>
  <div class="two"><div class="card ans">
    <div><small>When classmates do better than them, they usually feel</small><b>${esc(pick(2))}</b></div>
    <div><small>When friends like something they don't enjoy, they usually</small><b>${esc(pick(4))}</b></div>
    <div><small>When someone makes fun of them in front of others, they usually</small><b>${esc(pick(10))}</b></div>
    <div><small>How often their parents compare them with other children</small><b>${esc(pick(12))}</b></div></div>
  <div class="card quote serif"><small>A time they did something they didn't want to, because of friends or classmates</small>${own ? "“" + esc(own) + "”" : "<span class='muted'>" + n + " chose not to write anything here.</span>"}</div></div>
  <h2 class="sec-h">Two places to start talking</h2><div class="two">${starters}</div>
  <div class="note"><div><b>About these readings.</b> They describe what ${n}'s answers suggest on one day. They are not a diagnosis, and a single answer should never be read on its own. In this demo the scoring is illustrative and has not been clinically validated.</div><div><b>If ${n} seems distressed,</b> speak to a school counsellor or call Tele-MANAS on 14416 (free, 24×7).</div></div>
  <div class="actions"><button class="btn btn-teal" data-act="copy" data-id="${r.id}">Copy summary</button><button class="btn btn-ghost" data-act="start">Take it again</button><a class="btn btn-ghost" href="#plans">See plans</a></div>`;
  return shell("report", body);
}
function summaryText(id) {
  const r = S.reports.find(x => x.id === id); if (!r) return "";
  const res = computeResult(r.answers);
  return `ImoTracker India · Peer Pressure & Comparison · ${CHILD.name}, ${CHILD.age} · ${fmt(r.date)}\n` + res.map((x, i) => `- ${DOMAINS[i].name}: ${LV[x.level]}. ${READ[x.key][x.level].replace(/\{n\}/g, CHILD.name)}`).join("\n") + "\nReflective tool, not a diagnosis. Demo scoring is illustrative.";
}

/* ===== ASSESSMENT RUNNER ===== */
function runTop() {
  return `<div class="run-top">${logo()}<button class="x" data-act="exit" aria-label="Leave the assessment"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13" stroke="#1E3A5F" stroke-width="2"/></svg></button></div>`;
}
function journey(p) {
  const pc = Math.round(p * 100);
  return `<div class="hillstrip" aria-hidden="true"><svg viewBox="0 0 1440 130" preserveAspectRatio="none"><path fill="#9DCFC2" fill-opacity=".75" d="M0 45C200 5 420 15 640 50S1080 90 1260 30 1400 20 1440 30V130H0Z"/><path fill="#2C5F5D" d="M0 70C260 40 520 55 760 72S1180 85 1440 55V130H0Z"/></svg>
    <div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="${QA.length}" aria-valuenow="${Math.round(p * QA.length)}"><div class="fill" style="width:${pc}%"></div><div class="sun" style="left:${pc}%"></div></div></div>`;
}
function runShell(p, inner) {
  return `<div class="run" style="--p:${p}">${runTop()}<div class="run-body">${inner}</div>${journey(p)}</div>`;
}
let lastQ = null;
function viewTake() {
  if (!S.run) { S.run = { answers: {}, idx: -1 }; save(); }
  const run = S.run, idx = run.idx, a = ASSESS_A;
  const isNew = lastQ !== idx; lastQ = idx;
  const rise = isNew ? "rise" : "";
  if (idx === -1) return runShell(0, `<div class="qcard ${rise}"><img class="cover-img" src="images/audience-child.webp" alt="" aria-hidden="true"><div class="eyebrow">A few questions · about ${a.minutes} minutes</div>
    <h1 class="hello" id="focus" tabindex="-1">Hi ${CHILD.name}. <span class="serif">Let's talk about you and your friends.</span></h1>
    <p class="sayso">Take your time. Nobody is timing you, and nobody is checking whether you are right.</p>
    <ul class="chips"><li>No right or wrong answers</li><li>Answer in your own way</li><li>Stop whenever you like</li></ul>
    <button class="btn btn-teal lg" data-act="begin">Begin</button>
    <div class="demo-note">Demo: you are answering as ${CHILD.name}, ${CHILD.age}. Keys 1 to 5 pick an answer.</div></div>`);
  if (idx >= QA.length) return runShell(1, `<div class="qcard ${rise}"><h1 class="hello" id="focus" tabindex="-1">Thank you, <span class="serif">${CHILD.name}.</span></h1>
    <p class="sayso">That was the last question. You answered every one in your own way, and that is all anyone asked of you.</p>
    <button class="btn btn-teal lg" data-act="finish">Pass to a parent</button>
    <div class="demo-note">Demo: the full product asks for the parent's PIN here. That step is skipped so you can see the report straight away.</div></div>`);
  const q = QA[idx], ans = run.answers[idx], last = idx === QA.length - 1, open = q.type === "open";
  const has = ans !== undefined && ans !== "";
  let input = "";
  if (q.type === "scale") input = circles(ans, "answer") + `<div class="anchors"><span>${esc(q.lo)}</span><span>${esc(q.hi)}</span></div>`;
  else if (q.type === "open") input = `<textarea id="open" maxlength="400" placeholder="${esc(q.placeholder || "")}" aria-label="Your answer">${esc(ans || "")}</textarea><p class="muted" style="font-size:14px;margin-bottom:24px">This one is optional. You can leave it empty.</p>`;
  else input = `<div class="opts" role="radiogroup">${optsOf(q).map((o, i) => { const v = q.type === "single" ? i : i + 1; return `<button class="opt" role="radio" aria-checked="${ans === v}" data-act="answer" data-v="${v}"><span class="k">${i + 1}</span><span>${esc(o)}</span></button>`; }).join("")}</div>`;
  return runShell(idx / QA.length, `<div class="qcard ${rise}"><div class="count">Question ${idx + 1} of ${QA.length}</div>
    <h1 class="qtext" id="focus" tabindex="-1">${esc(q.text)}</h1>${q.type === "agree" ? `<div class="stmt">${esc(q.statement)}</div>` : ""}
    ${q.help ? `<p class="help">${esc(q.help)}</p>` : ""}${input}
    <div class="nav-row">${idx > 0 ? `<button class="btn btn-ghost" data-act="back">Back</button>` : "<span></span>"}<button class="btn btn-teal lg" data-act="next" aria-disabled="${!(has || open)}">${last ? "Finish" : "Next"}</button></div></div>`);
}

function exitModal() {
  return `<div class="scrim" data-act="closemodal"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><h2 id="mt">Leave for now?</h2><p>Your answers so far are saved. You can pick up where you left off.</p><div class="acts"><button class="btn btn-teal" data-act="closemodal">Keep going</button><button class="btn btn-ghost" data-act="leave">Leave for now</button></div></div></div>`;
}

/* ===== MODALS ===== */
function previewModal(letter) {
  const a = META.find(x => x.letter === letter);
  return `<div class="scrim" data-act="closemodal"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><span class="pill plain">Preview · Assessment ${a.letter}</span><h2 id="mt">${esc(a.name)}</h2><p>${esc(a.tagline)}</p>
    <p style="margin-top:12px;font-size:15px">${esc(a.why)}</p><p style="margin:14px 0 4px;font-weight:600;color:var(--navy);font-size:14px">A few of the questions your child would see</p>${a.samples.map(s => `<blockquote>${esc(s)}</blockquote>`).join("")}
    <p style="font-size:13.5px">${a.minutes} minutes · ${a.n} questions. Not playable in this demo.</p><div class="acts"><button class="btn btn-teal" data-act="closemodal">Close</button><button class="btn btn-ghost" data-act="start">Play Assessment A instead</button></div></div></div>`;
}
function planModal(k) {
  const p = PLANS.find(x => x.k === k);
  return `<div class="scrim" data-act="closemodal"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" ><span class="pill plain">${esc(p.name)} · ${p.price} ${p.cad}</span><h2 id="mt">Checkout is not part of this demo.</h2><p>In the full product you scan a UPI QR code, enter the payment reference, and credits are added once the payment is verified. Nothing is charged or stored here.</p><div class="acts"><button class="btn btn-teal" data-act="closemodal">Got it</button></div></div></div>`;
}

/* ===== ROUTER + RENDER ===== */
function parse() {
  const h = (location.hash || "#home").slice(1);
  if (h.startsWith("report")) return { r: "report", id: h.split("-")[1] };
  return { r: ["home", "assessments", "about", "plans", "dashboard", "take"].includes(h) ? h : "home" };
}
let lastRoute = "", ctx = "public";
function render() {
  const { r, id } = parse(), app = document.getElementById("app");
  if (["dashboard", "report", "take"].includes(r)) ctx = "app";
  else if (["home", "assessments"].includes(r)) ctx = "public";
  const inApp = ctx === "app";
  let html;
  if (r === "take") html = viewTake();
  else if (r === "dashboard") html = viewDash();
  else if (r === "report") html = viewReport(id);
  else if (r === "about") html = inApp ? viewAboutApp() : viewAbout();
  else if (r === "plans") html = inApp ? viewPlansApp() : viewPlansPublic();
  else html = viewHome();
  app.innerHTML = html;
  document.getElementById("modal").innerHTML = modal;
  if (modal) { const b = document.querySelector("#modal button"); if (b) b.focus(); }
  if (r !== lastRoute) { if (r === "assessments") { const el = document.getElementById("assessments"); el && el.scrollIntoView(); } else window.scrollTo(0, 0); }
  lastRoute = r === "assessments" ? "home" : r;
}
function go(h) { if (location.hash === "#" + h) render(); else location.hash = h; }
function setRun(fn) { fn(S.run); save(); render(); }
function focusMain() { const f = document.getElementById("focus"); if (f) f.focus({ preventScroll: true }); }

const ACT = {
  hero(t) { heroPick = Number(t.dataset.v); render(); const b = document.querySelector('.qc [data-v="' + heroPick + '"]'); if (b) b.focus(); },
  menu() { navOpen = !navOpen; render(); },
  start() { S.run = { answers: {}, idx: -1 }; save(); modal = ""; go("take"); },
  resume() { go("take"); },
  begin() { setRun(r => { r.idx = 0; }); window.scrollTo(0, 0); focusMain(); },
  answer(t) { const v = Number(t.dataset.v); S.run.answers[S.run.idx] = v; save(); render(); const b = document.querySelector('[data-v="' + v + '"]'); if (b) b.focus(); },
  next(t) {
    if (t.getAttribute("aria-disabled") === "true") return;
    const r = S.run; r.idx++; save(); render(); window.scrollTo(0, 0); focusMain();
  },
  back() { const r = S.run; if (r.idx > 0) { r.idx--; save(); render(); window.scrollTo(0, 0); focusMain(); } },
  exit() { modal = exitModal(); render(); },
  leave() { modal = ""; go("dashboard"); },
  closemodal() { modal = ""; render(); },
  finish() {
    const id = "r" + Date.now().toString(36);
    S.reports.push({ id, date: todayISO(), answers: Object.assign({}, S.run.answers) });
    S.run = null; save(); modal = ""; go("report-" + id);
  },
  preview(t) { modal = previewModal(t.dataset.k); render(); },
  plan(t) { modal = planModal(t.dataset.k); render(); },
  reset() { S = fresh(); save(); modal = ""; go("dashboard"); },
  copy(t) {
    const txt = summaryText(t.dataset.id);
    const done = m => { t.textContent = m; setTimeout(() => { t.textContent = "Copy summary"; }, 1800); };
    try { navigator.clipboard.writeText(txt).then(() => done("Copied"), () => done("Copy not available here")); } catch (e) { done("Copy not available here"); }
  },
};
document.addEventListener("click", e => {
  const t = e.target.closest("[data-act]"); if (!t) return;
  if (t.classList.contains("scrim") && e.target !== t) return;
  const f = ACT[t.dataset.act]; if (f) f(t, e);
});
document.addEventListener("input", e => { if (e.target.id === "open" && S.run) { S.run.answers[S.run.idx] = e.target.value; save(); } });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && modal) { modal = ""; render(); return; }
  if (parse().r !== "take" || modal || !S.run) return;
  const tag = (e.target.tagName || "").toLowerCase(); if (tag === "textarea") return;
  const idx = S.run.idx; if (idx < 0 || idx >= QA.length) return;
  const q = QA[idx];
  if (/^[1-9]$/.test(e.key) && q.type !== "open") {
    const n = Number(e.key), count = q.type === "scale" ? 5 : optsOf(q).length;
    if (n <= count) { S.run.answers[idx] = q.type === "single" ? n - 1 : n; save(); render(); }
  } else if (e.key === "Enter" && tag !== "button") { const b = document.querySelector('[data-act="next"]'); if (b) ACT.next(b); }
  else if (e.key === "ArrowLeft" && tag !== "button") ACT.back();
});
window.addEventListener("hashchange", () => { navOpen = false; modal = ""; render(); });
render();
