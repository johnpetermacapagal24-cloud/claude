/* ============================================================
   EDIT YOUR DETAILS, PORTFOLIO AND PRICES HERE
   ============================================================ */
const CONFIG = {
  email: "johnpetermacapagal24@gmail.com",
  bookingUrl: "https://calendly.com/socialsbypeter/1-hour-meeting",
  hours: "Mon–Fri, covering UK (GMT) and US (EST) business hours",
  photo: "",

  /* CURRENCY. All prices below are in USD, the base currency. Every other
     currency is converted from these USD numbers, so change prices here only. */
  currency: {
    billing: ["USD","GBP"],                              // currencies you can actually invoice in
    ratesApi: "https://open.er-api.com/v6/latest/USD",   // live rates (works when the site is hosted on your own domain)
    ratesFile: "assets/rates.json"                       // backup rates published with the site
  },   // e.g. "work/peter.jpg" (put the image in a "work" folder next to index.html)

  /* Portfolio. Fill ONE of these three per tile:
       image : "work/carousel-1.jpg"                            picture, graphic or carousel slide
       video : "work/reel-1.mp4"  (+ poster:"work/reel-1.jpg")  plays muted in the tile, tap for full size with sound
       embed : "https://www.instagram.com/reel/XXXXXXX/"        the live post itself (Instagram, TikTok, YouTube, Vimeo, Drive)
       slides: ["work/slide-1.jpg","work/slide-2.jpg", ...]     a carousel: arrows and dots in the tile, full size on click
     Leave image, video and embed empty and the tile keeps its "Sample" mock-up.
     poster = the still frame shown before a video plays. link = optional link to the live post.
     placeholder:true hides a tile from the site until it is ready. Swap the file for your own
     work and delete that flag. Files live in the work/ folder next to this page.
     size: "tall" (Reels/TikTok/Stories), "wide" (before/after, carousels), "full" (full-width, e.g. calendars), "sq" (graphics) */
  work: [
    { size:"tall", mock:"video",    type:"Reel / TikTok",  title:"Signed print ad", note:"Vertical edit with on-screen captions", image:"", video:"work/commentary-ad-1.mp4", poster:"work/commentary-ad-1.jpg", embed:"", link:"" },
    { size:"tall", mock:"graphic",  type:"Story",          title:"Seasonal offer post", note:"Black Friday sale story with animated text", image:"", video:"work/seasonal-offer-v2.mp4", poster:"work/seasonal-offer-v2.jpg", embed:"", link:"" },
    { size:"tall", mock:"video-alt",type:"Reel / TikTok",  title:"Signed print ad, second cut", note:"Archive footage, grade and text", image:"", video:"work/commentary-ad-2.mp4", poster:"work/commentary-ad-2.jpg", embed:"", link:"" },
    { size:"tall", mock:"story",    type:"Stories",        title:"Weekly Q&A stories", note:"\"Ask me anything\" story with animated text", image:"", video:"work/weekly-qa-stories.mp4", poster:"work/weekly-qa-stories.jpg", embed:"", link:"" },
    { size:"wide", mock:"carousel", type:"Carousel",       title:"Educational carousel series", note:"5 slides. Use the arrows, or open it full size.",
      slides:["work/ph-slide-1.jpg","work/ph-slide-2.jpg","work/ph-slide-3.jpg","work/ph-slide-4.jpg","work/ph-slide-5.jpg"],
      image:"", video:"", poster:"", embed:"", link:"" },
    { size:"wide", mock:"ba",       type:"Before & after", title:"Instagram grid refresh", note:"Consistent colours and layout", image:"work/grid-before-after.jpg", video:"", poster:"", embed:"", link:"" },
    { size:"full", mock:"cal",      type:"Content calendar", title:"Monthly content plan", note:"A month of scheduled posts across LinkedIn, Facebook and Instagram", image:"work/content-calendar.jpg", video:"", poster:"", embed:"", link:"" }
  ],

  packages: {
    smm: [
      { id:"starter", name:"Starter", for:"For small businesses getting consistent for the first time.",
        usd:450, per:"/month", meta:"2 platforms · 12 posts a month",
        items:["2 platforms of your choice","12 feed posts per month","Canva graphics & carousels","Captions & hashtag research","Scheduling & publishing","Monthly performance report"] },
      { id:"growth", name:"Growth", popular:true, for:"For brands ready to grow with video and daily engagement.",
        usd:850, per:"/month", meta:"3 platforms · 20 posts + 4 short videos",
        items:["3 platforms of your choice","20 feed posts per month","4 short-form videos (Reels/TikTok)","Stories 3× a week","Comment replies on weekdays","Monthly content strategy","Bi-weekly check-in & report"] },
      { id:"full", name:"Full Management", for:"For businesses that want social fully off their plate.",
        usd:1400, per:"/month", meta:"4 platforms · 30 posts + 8 short videos",
        items:["4 platforms of your choice","30 feed posts per month","8 short-form videos","Daily stories","Daily comment & DM management","Monthly strategy call","Competitor & trend analysis","Detailed monthly report"] }
    ],
    va: [
      { id:"va10", name:"10 Hours", for:"For occasional tasks and light admin.",
        usd:180, per:"/month", hourly:18,
        items:["10 hours of VA support","Inbox & calendar management","Research & data entry","Weekly task summary","Unused hours roll over 1 month"] },
      { id:"va20", name:"20 Hours", popular:true, for:"For regular weekly support.",
        usd:340, per:"/month", hourly:17,
        items:["20 hours of VA support","Everything in 10 Hours","Customer support replies","CRM & spreadsheet upkeep","Shared task board","Unused hours roll over 1 month"] },
      { id:"va40", name:"40 Hours", for:"For a part-time assistant on your team.",
        usd:640, per:"/month", hourly:16,
        items:["40 hours of VA support","Everything in 20 Hours","Lead list building","Travel & booking management","Priority same-day turnaround","Weekly check-in call"] }
    ]
  },
  addons: [
    { id:"platform", name:"Extra platform", desc:"Add one more platform to any social plan.", usd:150, per:"/mo" },
    { id:"reels", name:"Short video pack", desc:"4 extra edited Reels or TikToks.", usd:160, per:"/mo" },
    { id:"ads", name:"Meta ads management", desc:"Boosted posts & simple campaigns. Ad spend separate.", usd:250, per:"/mo" },
    { id:"newsletter", name:"Email newsletter", desc:"Design, write and send 2 newsletters a month.", usd:140, per:"/mo" },
    { id:"audit", name:"Profile audit & refresh", desc:"Bios, highlights, link-in-bio and profile images updated.", usd:120, per:" one-off" },
    { id:"leads", name:"Lead list (100 leads)", desc:"Researched contacts for your outreach, in a sheet.", usd:90, per:" one-off" }
  ]
};
/* ============================================================ */

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* ---------- portfolio ---------- */
const MOCKS = {
  "video": w => `<div class="mock m-video"><span class="play"></span><span class="cap">${esc(w.title)}</span><span class="bar"></span></div>`,
  "video-alt": w => `<div class="mock m-video alt"><span class="play"></span><span class="cap">${esc(w.title)}</span><span class="bar"></span></div>`,
  "carousel": () => `<div class="mock m-carousel"><span class="big">5 ways to get more bookings this month</span><span style="display:flex;justify-content:space-between;align-items:center"><span class="dots"><i></i><i></i><i></i><i></i><i></i></span><span class="swipe">Swipe →</span></span></div>`,
  "graphic": () => `<div class="mock m-graphic"><small>This week only</small><span class="pct">20% off</span><small>Book now</small></div>`,
  "story": () => `<div class="mock m-story"><span class="ring">Q&amp;A</span><b>Ask me anything</b></div>`,
  "cal": () => `<div class="mock m-cal">${"MTWTFSS".split("").map(d=>`<span class="h">${d}</span>`).join("")}${Array.from({length:28},(_,i)=>`<span class="c${[1,4,9,12,16,22,25].includes(i)?" y":[2,7,10,15,18,23].includes(i)?" l":""}"></span>`).join("")}</div>`,
  "ba": () => `<div class="mock m-ba"><div class="b"><span>Before</span>${"<i></i>".repeat(9)}</div><div class="a"><span>After</span>${"<i></i>".repeat(9)}</div></div>`
};
/* Turns a normal post link into something that can be embedded. */
const EMBED = url => {
  const u = String(url); let m;
  if ((m = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{6,})/))) return `https://www.youtube.com/embed/${m[1]}`;
  if ((m = u.match(/vimeo\.com\/(\d+)/)))                      return `https://player.vimeo.com/video/${m[1]}`;
  if ((m = u.match(/tiktok\.com\/.*\/video\/(\d+)/)))          return `https://www.tiktok.com/embed/v2/${m[1]}`;
  if ((m = u.match(/instagram\.com\/(reel|p|tv)\/([\w-]+)/)))   return `https://www.instagram.com/${m[1]}/${m[2]}/embed`;
  if ((m = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/)))   return `https://drive.google.com/file/d/${m[1]}/preview`;
  return u;
};
const slidesOf = w => (Array.isArray(w.slides) && w.slides.length) ? w.slides : null;
const kindOf = w => w.video ? "video" : w.embed ? "embed" : slidesOf(w) ? "carousel" : w.image ? "image" : "mock";
const slideAt = {};   /* which slide each carousel tile is showing */

function renderWork(){
  const grid = $("#work-grid"); if (!grid) return;
  const limit = +(grid.dataset.limit || 0);
  /* a wide tile with no wide partner gets its caption beside it, so its row has no gap */
  const wides = CONFIG.work.filter(w => !w.placeholder).slice(0, limit || undefined).filter(w => w.size === "wide");
  const solo = wides.length % 2 ? wides[wides.length - 1] : null;
  grid.innerHTML = CONFIG.work.map((w, i) => {
    if (w.placeholder) return "";   /* placeholder tiles stay hidden until real work replaces them */
    const kind = kindOf(w), alt = esc(w.type + ": " + w.title);
    let inner, chip = "";
    if (kind === "video") {
      inner = `<video src="${esc(w.video)}"${w.poster ? ` poster="${esc(w.poster)}"` : ""} muted loop playsinline preload="metadata"></video><span class="play-badge"></span>`;
      chip = `<span class="chip">Video</span>`;
    } else if (kind === "embed") {
      inner = (w.poster ? `<img src="${esc(w.poster)}" alt="${alt}" loading="lazy">` : (MOCKS[w.mock] || MOCKS.graphic)(w)) + `<span class="play-badge"></span>`;
      chip = `<span class="chip">Video</span>`;
    } else if (kind === "carousel") {
      const s = slidesOf(w), at = slideAt[i] || 0;
      inner = `<img src="${esc(s[at])}" alt="${alt}" loading="lazy" data-slide-img="${i}">
        <div class="slide-nav">
          <button type="button" data-slide="${i}" data-dir="-1" aria-label="Previous slide">&lsaquo;</button>
          <span class="sgroup"><span class="sdots" data-slide-dots="${i}">${s.map((_, n) => `<i class="${n === at ? "on" : ""}"></i>`).join("")}</span><span class="counter" data-slide-count="${i}">${at + 1}/${s.length}</span></span>
          <button type="button" data-slide="${i}" data-dir="1" aria-label="Next slide">&rsaquo;</button>
        </div>`;
      chip = `<span class="chip">Carousel</span>`;
    } else if (kind === "image") {
      inner = `<img src="${esc(w.image)}" alt="${alt}" loading="lazy">`;
    } else {
      inner = (MOCKS[w.mock] || MOCKS.graphic)(w);
      chip = `<span class="chip">Sample</span>`;
    }
    if (w.placeholder) chip = `<span class="chip">Placeholder</span>`;
    const open = kind === "mock" ? ""
      : `<button class="open" type="button" data-media="${i}" aria-label="${kind === "video" || kind === "embed" ? "Play" : "View"} ${alt}"></button>`;
    const tag = (kind === "mock" && w.link) ? "a" : "div";
    const href = tag === "a" ? ` href="${esc(w.link)}" target="_blank" rel="noopener"` : "";
    const post = (w.link && tag === "div") ? `<a class="work-link" href="${esc(w.link)}" target="_blank" rel="noopener">View the post ↗</a>` : "";
    return `<${tag} class="work ${w.size}${w === solo ? " solo" : ""}"${href}>
      <div class="frame">${chip}${open}${inner}</div>
      <div class="work-cap"><b>${esc(w.title)}</b><small>${esc(w.type)}</small><span>${esc(w.note)}</span>${post}</div>
    </${tag}>`;
  }).filter(Boolean).filter((_, n) => !limit || n < limit).join("");
  playVisibleVideos();
}

/* Tile videos play quietly only while they are on screen. */
function playVisibleVideos(){
  const vids = document.querySelectorAll("#work-grid video");
  if (!vids.length || !("IntersectionObserver" in window)) return;
  try { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; } catch(_) {}
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) en.target.play().catch(() => {}); else en.target.pause();
  }), { threshold:.35 });
  vids.forEach(v => io.observe(v));
}

/* Carousel tiles: step through the slides without leaving the page. */
function stepSlide(i, dir){
  const s = slidesOf(CONFIG.work[i]); if (!s) return;
  const at = ((slideAt[i] || 0) + dir + s.length) % s.length;
  slideAt[i] = at;
  const img = document.querySelector(`[data-slide-img="${i}"]`);
  const num = document.querySelector(`[data-slide-count="${i}"]`);
  const dot = document.querySelector(`[data-slide-dots="${i}"]`);
  if (img) img.src = s[at];
  if (num) num.textContent = `${at + 1}/${s.length}`;
  if (dot) Array.from(dot.children).forEach((el, n) => el.classList.toggle("on", n === at));
}

/* Full-size preview */
let lbSlides = null, lbAt = 0;
function openMedia(i, slide){
  const w = CONFIG.work[i]; if (!w) return;
  if (Number.isInteger(slide)) slideAt[i] = slide;   /* the 3D gallery opens a carousel at the slide you clicked */
  const lb = $("#lb");
  lbSlides = null;
  let media;
  if (w.video)      media = `<video src="${esc(w.video)}"${w.poster ? ` poster="${esc(w.poster)}"` : ""} controls autoplay playsinline></video>`;
  else if (w.embed) media = `<div class="lb-embed${w.size === "tall" ? " tall" : ""}"><iframe src="${esc(EMBED(w.embed))}" title="${esc(w.title)}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`;
  else if (slidesOf(w)) {
    lbSlides = slidesOf(w);
    lbAt = Math.min(slideAt[i] || 0, lbSlides.length - 1);
    media = `<img id="lb-img" src="${esc(lbSlides[lbAt])}" alt="${esc(w.type + ": " + w.title)}">
      <div class="lb-nav">
        <button type="button" data-lb="-1" aria-label="Previous slide">&lsaquo;</button>
        <span id="lb-pos"></span>
        <button type="button" data-lb="1" aria-label="Next slide">&rsaquo;</button>
      </div>`;
  }
  else              media = `<img src="${esc(w.image)}" alt="${esc(w.type + ": " + w.title)}">`;
  $("#lb-inner").innerHTML = media +
    `<p class="lb-cap"><b>${esc(w.title)}</b> · ${esc(w.type)} · ${esc(w.note)}${w.link ? ` · <a href="${esc(w.link)}" target="_blank" rel="noopener">View the post ↗</a>` : ""}</p>`;
  if (lbSlides) lbPos();
  if (lb.showModal) lb.showModal(); else lb.setAttribute("open", "");
}
function lbPos(){
  const img = $("#lb-img"), pos = $("#lb-pos");
  if (!lbSlides || !img) return;
  img.src = lbSlides[lbAt];
  if (pos) pos.textContent = `${lbAt + 1} / ${lbSlides.length}`;
}
function lbStep(d){
  if (!lbSlides) return;
  lbAt = (lbAt + d + lbSlides.length) % lbSlides.length;
  lbPos();
}
function closeMedia(){
  const lb = $("#lb");
  if (lb.open && lb.close) lb.close(); else { lb.removeAttribute("open"); $("#lb-inner").innerHTML = ""; }
}
$("#lb-close")?.addEventListener("click", closeMedia);
$("#lb")?.addEventListener("click", e => { if (e.target.id === "lb" || e.target.id === "lb-inner") closeMedia(); });
$("#lb")?.addEventListener("close", () => { $("#lb-inner").innerHTML = ""; lbSlides = null; });
$("#lb")?.addEventListener("keydown", e => {
  if (!lbSlides) return;
  if (e.key === "ArrowRight") { e.preventDefault(); lbStep(1); }
  else if (e.key === "ArrowLeft") { e.preventDefault(); lbStep(-1); }
});
let swipeX = null;
$("#lb-inner")?.addEventListener("touchstart", e => { swipeX = e.changedTouches[0].clientX; }, { passive:true });
$("#lb-inner")?.addEventListener("touchend", e => {
  if (swipeX === null || !lbSlides) return;
  const dx = e.changedTouches[0].clientX - swipeX; swipeX = null;
  if (Math.abs(dx) > 45) lbStep(dx < 0 ? 1 : -1);
}, { passive:true });
if (CONFIG.photo && $("#portrait")) $("#portrait").innerHTML = `<img src="${esc(CONFIG.photo)}" alt="Peter, founder of Social by Peter"><span class="tag">Hi, I'm Peter</span>`;

/* ---------- currencies ---------- */
/* Currencies offered in the picker (UK & US market). To offer another one, add a line,
   e.g. EUR:{ name:"Euro", symbol:"€", locale:"en-IE" }. Rates for EUR, PHP, AUD, CAD,
   SGD and JPY are already in assets/rates.json. */
const CURRENCIES = {
  USD:{ name:"US Dollar",     symbol:"$", locale:"en-US" },
  GBP:{ name:"British Pound", symbol:"£", locale:"en-GB" }
};
/* Last-resort rates (1 USD = x), used only if nothing newer can be loaded. */
let fx = { date:"2026-11-29", source:"built-in",
  rates:{ USD:1, PHP:63.70866668, GBP:0.76327807, EUR:0.91340945, AUD:1.5032879, CAD:1.42629909, SGD:1.29032157, JPY:159.55539624 } };

const validRates = r => !!r && Object.keys(CURRENCIES).every(c => Number.isFinite(+r[c]) && +r[c] > 0);
/* Accepts a set of rates if it is complete and not older than what we have. */
function useRates(next){
  if (!next || !/^\d{4}-\d{2}-\d{2}$/.test(next.date || "") || !validRates(next.rates) || next.date < fx.date) return false;
  fx = { date:next.date, source:next.source, rates:Object.fromEntries(Object.keys(CURRENCIES).map(c => [c, +next.rates[c]])) };
  try { localStorage.setItem("sbp-fx", JSON.stringify(fx)); } catch(_) {}
  return true;
}
function loadCachedRates(){
  try { const c = JSON.parse(localStorage.getItem("sbp-fx") || "null"); if (c) useRates(c); } catch(_) {}
}
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("timeout")), ms))]);
/* Live API first, then the rates file published with the site. If both fail,
   the most recent rates already in hand (saved or built-in) stay in use. */
async function refreshRates(){
  let got = false;
  try {
    const r = await withTimeout(fetch(CONFIG.currency.ratesApi, { cache:"no-store" }), 5000);
    const d = await r.json();
    if (d && d.result === "success" && d.time_last_update_unix)
      got = useRates({ date:new Date(d.time_last_update_unix * 1000).toISOString().slice(0, 10), source:"live", rates:d.rates });
  } catch(_) {}
  if (!got) try {
    const r = await withTimeout(fetch(CONFIG.currency.ratesFile, { cache:"no-cache" }), 5000);
    if (r.ok) { const d = await r.json(); got = useRates({ date:d.date, source:"file", rates:d.rates }); }
  } catch(_) {}
  if (got) renderPrices();
}

const fmtCache = {};
function fmtIn(cur, amount, whole){
  const c = CURRENCIES[cur], key = cur + (whole ? "0" : "d");
  if (!fmtCache[key]) {
    try {
      const digits = new Intl.NumberFormat(c.locale, { style:"currency", currency:cur }).resolvedOptions().maximumFractionDigits;
      const d = whole ? 0 : digits;   /* JPY has 0 decimals by its own convention */
      const nf = new Intl.NumberFormat(c.locale, { style:"currency", currency:cur, minimumFractionDigits:d, maximumFractionDigits:d });
      fmtCache[key] = n => nf.formatToParts(n).map(p => p.type === "currency" ? c.symbol : p.value).join("").replace(/ /g, "");
    } catch(_) {
      fmtCache[key] = n => c.symbol + (whole || cur === "JPY" ? Math.round(n).toLocaleString("en-US") : n.toFixed(2));
    }
  }
  return fmtCache[key](amount);
}
/* USD amount -> text in the visitor's currency. Converted amounts of 100 or more
   are rounded to whole units, since they are estimates anyway. */
function price(usd){
  if (state.cur === "USD") return fmtIn("USD", usd, Number.isInteger(usd));
  const v = usd * fx.rates[state.cur];
  return fmtIn(state.cur, v, v >= 100);
}
const usdText = usd => fmtIn("USD", usd, Number.isInteger(usd));
const canBill = cur => CONFIG.currency.billing.includes(cur);
const billingList = () => CONFIG.currency.billing.join(" or ");
const rateDate = () => { try { return new Date(fx.date + "T12:00:00Z").toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric", timeZone:"UTC" }); } catch(_) { return fx.date; } };
const rateText = () => `1 USD = ${fmtIn(state.cur, fx.rates[state.cur], false)}`;
function currencyLine(){
  if (state.cur === "USD") return "USD";
  return `${state.cur}, estimates converted from USD at ${rateText()} (${rateDate()})` +
    (canBill(state.cur) ? "" : `. Billed in ${billingList()}`);
}

/* Re-renders every price on the page in the current currency. */
function renderPrices(animate){
  const root = document.documentElement;
  if (animate) root.classList.add("fx-swap");
  renderAll();
  document.querySelectorAll("[data-usd]").forEach(el => { el.textContent = price(+el.dataset.usd) + (el.dataset.per || ""); });
  const c = CURRENCIES[state.cur];
  const note = $("#fx-note");
  if (note) note.innerHTML = state.cur === "USD"
    ? `Prices in <b>US Dollars (USD)</b>. Change currency at the top of the page.`
    : `Prices shown in <b>${esc(c.name)} (${state.cur})</b>, converted from USD at ${esc(rateText())} on ${esc(rateDate())}. Converted prices are estimates.`;
  const hint = $("#plan-fx");
  if (hint) hint.textContent = state.cur === "USD" ? "Prices in USD."
    : canBill(state.cur) ? `Prices in ${state.cur} are estimates at today's rate. I can invoice in ${state.cur}.`
    : `Prices in ${state.cur} are estimates. Invoices are issued in ${billingList()}, so you'd be charged in USD.`;
  syncPicker();
  if (animate) setTimeout(() => root.classList.remove("fx-swap"), 450);
}
function setCurrency(code){
  if (!CURRENCIES[code] || code === state.cur) return;
  state.cur = code;
  saveState();
  renderPrices(true);
  const live = $("#cur-live");
  if (live) live.textContent = `Prices now shown in ${CURRENCIES[code].name}.`;
}
/* Another tab changed the currency: follow it. */
window.addEventListener("storage", e => {
  if (e.key === "sbp-state") { loadState(); renderPrices(); }
  else if (e.key === "sbp-fx") { loadCachedRates(); renderPrices(); }
});

/* ---------- currency picker (nav) ---------- */
function buildPicker(mount){
  mount.innerHTML = `
    <button type="button" class="cur-btn" id="cur-btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="cur-pop">
      <span class="cur-sym" aria-hidden="true"></span><span class="cur-code"></span>
      <svg class="cur-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
    </button>
    <div class="cur-pop" id="cur-pop" hidden>
      <span class="eyebrow cur-head" id="cur-head">Show prices in</span>
      <ul class="cur-list" id="cur-list" role="listbox" tabindex="-1" aria-labelledby="cur-head">
        ${Object.entries(CURRENCIES).map(([code, c]) => `<li role="option" id="cur-opt-${code}" data-code="${code}" aria-selected="false"><span class="cur-o-code">${code}</span><span class="cur-o-name">${esc(c.name)}</span><span class="cur-o-sym">${esc(c.symbol)}</span><svg class="cur-o-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></li>`).join("")}
      </ul>
      <p class="cur-foot" id="cur-foot"></p>
    </div>
    <span class="sr-only" id="cur-live" aria-live="polite"></span>`;
  const btn = mount.querySelector("#cur-btn"), pop = mount.querySelector("#cur-pop"), list = mount.querySelector("#cur-list");
  const codes = Object.keys(CURRENCIES);
  let active = state.cur;
  const setActive = code => {
    active = code;
    list.querySelectorAll("[role=option]").forEach(o => o.classList.toggle("active", o.dataset.code === code));
    list.setAttribute("aria-activedescendant", "cur-opt-" + code);
    list.querySelector("#cur-opt-" + code)?.scrollIntoView({ block:"nearest" });
  };
  const open = () => { pop.hidden = false; btn.setAttribute("aria-expanded", "true"); setActive(state.cur); list.focus({ preventScroll:true }); };
  const close = focusBtn => { if (pop.hidden) return; pop.hidden = true; btn.setAttribute("aria-expanded", "false"); if (focusBtn) btn.focus(); };
  const choose = code => { setCurrency(code); close(true); };
  btn.addEventListener("click", () => pop.hidden ? open() : close(false));
  btn.addEventListener("keydown", e => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); open(); } });
  list.addEventListener("click", e => { const o = e.target.closest("[role=option]"); if (o) choose(o.dataset.code); });
  list.addEventListener("keydown", e => {
    const i = codes.indexOf(active);
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(codes[Math.min(i + 1, codes.length - 1)]); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(codes[Math.max(i - 1, 0)]); }
    else if (e.key === "Home") { e.preventDefault(); setActive(codes[0]); }
    else if (e.key === "End") { e.preventDefault(); setActive(codes[codes.length - 1]); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(active); }
    else if (e.key === "Escape") { e.preventDefault(); close(true); }
    else if (e.key === "Tab") close(false);
    else if (/^[a-z]$/i.test(e.key)) {   /* type a letter to jump to a currency */
      const k = e.key.toUpperCase(), order = codes.slice(i + 1).concat(codes.slice(0, i + 1));
      const hit = order.find(c => c[0] === k || CURRENCIES[c].name[0].toUpperCase() === k);
      if (hit) setActive(hit);
    }
  });
  document.addEventListener("click", e => { if (!mount.contains(e.target)) close(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !pop.hidden) close(true); });
}
function syncPicker(){
  const btn = $("#cur-btn"); if (!btn) return;
  const c = CURRENCIES[state.cur];
  btn.querySelector(".cur-sym").textContent = c.symbol;
  btn.querySelector(".cur-code").textContent = state.cur;
  btn.setAttribute("aria-label", `Currency: ${c.name} (${state.cur}). Change currency`);
  document.querySelectorAll("#cur-list [role=option]").forEach(o => o.setAttribute("aria-selected", o.dataset.code === state.cur));
  document.querySelectorAll("[data-mcur]").forEach(b => b.setAttribute("aria-pressed", b.dataset.mcur === state.cur));
  const foot = $("#cur-foot");
  if (foot) foot.textContent = state.cur === "USD"
    ? `Prices are set in USD. Other currencies are estimates using rates from ${rateDate()}.`
    : `${rateText()}, rates from ${rateDate()}. Converted prices are estimates.`;
}

/* ---------- phone & tablet menu ---------- */
/* Built from the page's own nav links, so it always matches the desktop menu. */
function buildMobileMenu(){
  const nav = $(".nav"), wrap = $(".nav .wrap"), links = $(".nav-links");
  if (!nav || !wrap || !links) return;
  const items = [...links.querySelectorAll("a:not(.btn)")].map(a =>
    `<li><a href="${esc(a.getAttribute("href"))}"${a.getAttribute("aria-current") ? ' aria-current="page"' : ""}>${esc(a.textContent)}</a></li>`).join("");
  const cta = links.querySelector("a.btn");
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "menu-btn"; btn.id = "menu-btn";
  btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "m-menu"); btn.setAttribute("aria-label", "Open menu");
  btn.innerHTML = '<span></span><span></span>';
  wrap.appendChild(btn);
  const panel = document.createElement("div");
  panel.className = "m-menu"; panel.id = "m-menu"; panel.hidden = true;
  panel.innerHTML = `
    <nav aria-label="Menu"><ul class="m-links">${items}</ul></nav>
    <div class="m-cur"><span class="eyebrow" id="m-cur-label">Show prices in</span>
      <div class="seg" role="group" aria-labelledby="m-cur-label">${Object.entries(CURRENCIES).map(([code, c]) =>
        `<button type="button" data-mcur="${code}" aria-pressed="false">${code} ${esc(c.symbol)}</button>`).join("")}</div></div>
    ${cta ? `<a class="btn btn-primary m-cta" href="${esc(cta.getAttribute("href"))}">${esc(cta.textContent)}</a>` : ""}`;
  nav.appendChild(panel);
  const open = () => { panel.hidden = false; btn.setAttribute("aria-expanded", "true"); btn.setAttribute("aria-label", "Close menu"); document.documentElement.classList.add("menu-open"); panel.querySelector("a[href],button")?.focus(); };
  const close = focusBtn => { if (panel.hidden) return; panel.hidden = true; btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-label", "Open menu"); document.documentElement.classList.remove("menu-open"); if (focusBtn) btn.focus(); };
  btn.addEventListener("click", () => panel.hidden ? open() : close(false));
  panel.addEventListener("click", e => {
    const c = e.target.closest("[data-mcur]");
    if (c) { setCurrency(c.dataset.mcur); return; }
    if (e.target.closest("a")) close(false);   /* e.g. "#work" on the same page */
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") close(true);
    else if (e.key === "Tab" && !panel.hidden) {   /* keep keyboard focus inside the open menu */
      const f = [btn, ...panel.querySelectorAll("a[href],button")], i = f.indexOf(document.activeElement);
      const next = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i === -1 || i === f.length - 1 ? 0 : i + 1);
      e.preventDefault(); f[next].focus();
    }
  });
  document.addEventListener("click", e => { if (!panel.contains(e.target) && !btn.contains(e.target)) close(false); });
  window.addEventListener("resize", () => { if (innerWidth > 900) close(false); });
}

/* ---------- logo ---------- */
/* On the home page the logo glides back to the top (or reloads the page if you're
   already there). On other pages it simply loads the home page. */
$(".logo")?.addEventListener("click", e => {
  if (!$("#work-grid") || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  if (window.scrollY < 4) return;   /* already at the top: let the link reload the page */
  e.preventDefault();
  $("#menu-btn")?.getAttribute("aria-expanded") === "true" && $("#menu-btn").click();
  let reduce = false; try { reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch(_) {}
  window.scrollTo({ top:0, behavior: reduce ? "auto" : "smooth" });
});

/* ---------- packages ---------- */
const state = { tab:"smm", cur:"USD", pick:{ smm:"growth", va:null }, addons:new Set() };
function saveState(){
  try { localStorage.setItem("sbp-state", JSON.stringify({ cur:state.cur, pick:state.pick, addons:[...state.addons] })); } catch(_) {}
}
function loadState(){
  try {
    const s = JSON.parse(localStorage.getItem("sbp-state") || "null");
    if (!s) return;
    if (s.cur && CURRENCIES[s.cur]) state.cur = s.cur;
    if (s.pick) state.pick = s.pick;
    if (Array.isArray(s.addons)) state.addons = new Set(s.addons);
  } catch(_) {}
}
const money = item => price(item.usd);
const find = (tab,id) => CONFIG.packages[tab].find(p => p.id === id);

function renderPackages(){
  const grid = $("#pk-grid"); if (!grid) return;
  grid.setAttribute("aria-labelledby", "tab-" + state.tab);
  grid.innerHTML = CONFIG.packages[state.tab].map(p => {
    const sel = state.pick[state.tab] === p.id;
    return `<article class="pk${p.popular?" pop":""}${sel?" selected":""}">
      ${p.popular ? '<span class="badge">Most popular</span>' : ""}
      <div><h3>${p.name}</h3><p class="for">${p.for}</p></div>
      <div class="price"><b>${money(p)}</b><span>${p.per}</span></div>
      <div class="meta">${p.hourly ? price(p.hourly) + " per hour" : p.meta}</div>
      <ul>${p.items.map(i => `<li>${i}</li>`).join("")}</ul>
      <button class="btn" type="button" data-pick="${p.id}" aria-pressed="${sel}">${sel ? "Selected ✓" : "Choose " + p.name}</button>
    </article>`;
  }).join("");
}
function renderAddons(){
  const list = $("#addon-list"); if (!list) return;
  list.innerHTML = CONFIG.addons.map(a => `
    <label class="addon" for="ad-${a.id}">
      <input type="checkbox" id="ad-${a.id}" data-addon="${a.id}" ${state.addons.has(a.id)?"checked":""}>
      <span><b>${a.name}</b><small>${a.desc}</small></span>
      <span class="ap">${money(a)}<small>${a.per.trim()}</small></span>
    </label>`).join("");
}
function planLines(){
  const lines = [];
  for (const tab of ["smm","va"]) {
    const p = state.pick[tab] && find(tab, state.pick[tab]);
    if (p) lines.push({ label:(tab==="smm"?"Social: ":"VA: ") + p.name, item:p, monthly:true });
  }
  CONFIG.addons.filter(a => state.addons.has(a.id)).forEach(a => lines.push({ label:a.name, item:a, monthly:a.per.includes("mo") }));
  return lines;
}
function renderSummary(){
  const lines = planLines();
  if (!$("#sum-rows")) { renderPlanSelect(); return; }
  $("#sum-rows").innerHTML = lines.length
    ? lines.map(l => `<div><span>${l.label}</span><span>${money(l.item)}${l.monthly?"/mo":""}</span></div>`).join("")
    : `<div class="empty">Choose a package above to build your plan.</div>`;
  /* Totals are added up in USD first, then converted once. */
  const monthly = lines.filter(l => l.monthly).reduce((s,l) => s + l.item.usd, 0);
  const once = lines.filter(l => !l.monthly).reduce((s,l) => s + l.item.usd, 0);
  $("#sum-total").textContent = price(monthly) + "/mo";
  const plus = once ? `Plus ${price(once)} one-off. ` : "";
  let note;
  if (state.cur === "USD") note = `${plus}Billed monthly in USD. Final quote confirmed on our call.`;
  else if (canBill(state.cur)) note = `${plus}Estimate at today's exchange rate. I can invoice you in ${state.cur}, and the exact amount is confirmed on our call.`;
  else note = `${plus}Estimate only. I invoice in ${billingList()}, not ${state.cur}.` +
    (lines.length ? ` You'd be charged ${usdText(monthly)}/mo in USD${once ? ` plus ${usdText(once)} one-off` : ""}, and your bank sets the final ${state.cur} amount.` : "");
  $("#sum-note").textContent = note;
  renderPlanSelect();
}
function planText(){
  const lines = planLines();
  const conv = state.cur !== "USD";
  return lines.length ? lines.map(l => `- ${l.label} (${money(l.item)}${l.monthly?"/mo":""}${conv ? `, ${usdText(l.item.usd)} in USD` : ""})`).join("\n") : "Not sure yet";
}
function renderPlanSelect(){
  const sel = $("#f-plan"); if (!sel) return;
  const current = sel.value, lines = planLines(), opts = [];
  if (lines.length) opts.push(`<option value="built">My selected plan: ${lines.map(l=>l.label.replace(/^(Social|VA): /,"")).join(" + ")}</option>`);
  for (const tab of ["smm","va"]) CONFIG.packages[tab].forEach(p => opts.push(`<option value="${tab}:${p.id}">${tab==="smm"?"Social media":"VA"}: ${p.name} (${money(p)}${p.per})</option>`));
  opts.push(`<option value="unsure">Not sure yet, help me choose</option>`);
  sel.innerHTML = opts.join("");
  if (lines.length) sel.value = "built";
  else if ([...sel.options].some(o => o.value === current)) sel.value = current;
  else sel.value = "unsure";
}
function renderAll(){ renderPackages(); renderAddons(); renderSummary(); }

document.addEventListener("click", e => {
  const tab = e.target.closest("[data-tab]");
  if (tab) { state.tab = tab.dataset.tab; document.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-selected", b === tab)); renderPackages(); }
  const pick = e.target.closest("[data-pick]");
  if (pick) { const id = pick.dataset.pick; state.pick[state.tab] = state.pick[state.tab] === id ? null : id; saveState(); renderPackages(); renderSummary(); }
  const cp = e.target.closest("[data-copy]");
  if (cp) copyText(CONFIG.email, cp);
  const sl = e.target.closest("[data-slide]");
  if (sl) { e.preventDefault(); stepSlide(+sl.dataset.slide, +sl.dataset.dir); return; }
  const nav = e.target.closest("[data-lb]");
  if (nav) { lbStep(+nav.dataset.lb); return; }
  const md = e.target.closest("[data-media]");
  if (md) openMedia(+md.dataset.media);
});
document.addEventListener("change", e => {
  const a = e.target.closest("[data-addon]");
  if (a) { a.checked ? state.addons.add(a.dataset.addon) : state.addons.delete(a.dataset.addon); saveState(); renderSummary(); }
});
function copyText(text, btn){
  const done = () => { const o = btn.textContent; btn.textContent = "Copied"; setTimeout(() => btn.textContent = o, 1600); };
  try { navigator.clipboard.writeText(text).then(done, () => { btn.textContent = "Select & copy manually"; }); }
  catch(_) { btn.textContent = "Select & copy manually"; }
}

/* ---------- enquiry form ---------- */
$("#enquiry")?.addEventListener("submit", e => {
  e.preventDefault();
  const name = $("#f-name"), email = $("#f-email"), biz = $("#f-biz").value.trim();
  name.setCustomValidity(name.value.trim() ? "" : "Please add your name.");
  email.setCustomValidity(/^\S+@\S+\.\S+$/.test(email.value) ? "" : "Please add a valid email so I can reply.");
  if (!e.target.reportValidity()) return;
  const sel = $("#f-plan");
  const plan = sel.value === "built" ? planText() : sel.options[sel.selectedIndex].text;
  const body =
`Hi Peter,

Name: ${name.value.trim()}
Email: ${email.value.trim()}
Business: ${biz || "-"}
Link: ${$("#f-site").value.trim() || "-"}

Plan I'm interested in:
${plan}
Prices viewed in: ${currencyLine()}

Goals:
${$("#f-msg").value.trim() || "-"}`;
  const to = encodeURIComponent(CONFIG.email);
  const su = encodeURIComponent("New enquiry from " + name.value.trim() + (biz ? " (" + biz + ")" : ""));
  const bd = encodeURIComponent(body);
  $("#form-text").textContent = body;
  $("#send-gmail").href = `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${su}&body=${bd}`;
  $("#send-outlook").href = `https://outlook.live.com/mail/0/deeplink/compose?to=${to}&subject=${su}&body=${bd}`;
  $("#send-yahoo").href = `https://compose.mail.yahoo.com/?to=${to}&subject=${su}&body=${bd}`;
  $("#send-app").href = `mailto:${CONFIG.email}?subject=${su}&body=${bd}`;
  $("#form-out").hidden = false;
  $("#form-out").scrollIntoView({behavior:"smooth", block:"nearest"});
});
$("#form-copy")?.addEventListener("click", e => copyText($("#form-text").textContent, e.currentTarget));
$("#sum-send")?.addEventListener("click", () => setTimeout(() => $("#f-name").focus({preventScroll:true}), 500));

/* ---------- contact details ---------- */
const cMail = $("#c-email");
if (cMail) { cMail.textContent = CONFIG.email; cMail.href = "mailto:" + CONFIG.email; }
document.querySelectorAll(".js-email").forEach(el => el.textContent = CONFIG.email);
document.querySelectorAll(".js-book").forEach(a => a.href = CONFIG.bookingUrl);
if ($("#c-hours")) $("#c-hours").textContent = CONFIG.hours;
document.querySelectorAll(".yr").forEach(el => el.textContent = new Date().getFullYear());

loadState();
loadCachedRates();
if ($("#pk-grid") && location.hash === "#va") {
  state.tab = "va";
  document.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === "va"));
}

/* Old one-page links (#work, #packages ...) still land on the right page. */
try {
  const page = { "#about":"about.html", "#packages":"packages.html", "#contact":"contact.html" }[location.hash];
  if (page && /(^|\/)(index\.html)?$/.test(location.pathname)) location.replace(page);
} catch(_) {}
renderWork();
document.querySelectorAll("[data-currency-picker]").forEach(buildPicker);
buildMobileMenu();
renderPrices();
refreshRates();
/* ---------- motion polish ---------- */
const calmMotion = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch(_) { return false; } })();

/* 1. Hero headline: wrap each word (and each highlighted word) so it can rise in on its own beat. */
(function splitHeadline(){
  const h = $(".hero h1"); if (!h || calmMotion) return;
  let i = 0;
  [...h.childNodes].forEach(node => {
    if (node.nodeType === 3) {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(part); return; }
        const s = document.createElement("span"); s.className = "w"; s.style.setProperty("--i", i++); s.textContent = part; frag.append(s);
      });
      node.replaceWith(frag);
    } else if (node.nodeType === 1) {
      node.classList.add("w"); node.style.setProperty("--i", i++);
    }
  });
  h.classList.add("split");
})();

/* 2. Hero contour lines: a smooth moving field, traced with marching squares on a canvas.
      Draws only while the hero is on screen; one still frame for reduced motion. */
(function heroLines(){
  const cv = $(".hero-lines"); if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d");
  const SCALE = 2.6, LEVELS = 3.5, WAVE = 0.37, SPEED = 0.55, CELLS = 72;
  const field = (x, y, t) => {
    let f = Math.sin(x + t * .6) * .5 + Math.sin(y * .85 - t * .45) * .45
          + Math.sin((x + y) * .65 + t * .35) * .35 + Math.sin((x - y) * .95 - t * .55) * .25;
    return f * .5 + .5;
  };
  let w = 0, h = 0, raf = 0, visible = true, last = 0;
  const start = performance.now();
  const size = () => {
    const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const draw = now => {
    if (!w || !h) return;
    const t = (now - start) / 1000 * SPEED;
    const cols = w >= h ? CELLS : Math.max(8, Math.round(CELLS * w / h));
    const rows = Math.max(8, Math.round(cols * h / w));
    const sx = w / cols, sy = h / rows, asp = w / h, W = cols + 1;
    const v = new Float32Array(W * (rows + 1));
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const nx = ((i / cols) * 2 - 1) * asp * SCALE, ny = ((j / rows) * 2 - 1) * SCALE;
      v[j * W + i] = field(nx + Math.sin(ny * .8 + t * .7) * WAVE, ny + Math.cos(nx * .7 - t * .6) * WAVE, t) * LEVELS;
    }
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "rgb(90 85 166 / .2)"; ctx.lineWidth = 1.2; ctx.beginPath();
    const seg = (a, b) => { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); };
    for (let L = .5; L < LEVELS; L += 1) for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const a = v[j*W+i], b = v[j*W+i+1], c = v[(j+1)*W+i+1], d = v[(j+1)*W+i];
      const k = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (d > L ? 1 : 0);
      if (k === 0 || k === 15) continue;
      const x = i * sx, y = j * sy;
      const T = [x + sx * (L - a) / (b - a), y], R = [x + sx, y + sy * (L - b) / (c - b)];
      const Bm = [x + sx * (L - d) / (c - d), y + sy], Lf = [x, y + sy * (L - a) / (d - a)];
      switch (k) {
        case 1: case 14: seg(Lf, Bm); break;  case 2: case 13: seg(Bm, R); break;
        case 3: case 12: seg(Lf, R); break;   case 4: case 11: seg(T, R); break;
        case 6: case 9: seg(T, Bm); break;    case 7: case 8: seg(Lf, T); break;
        case 5: seg(Lf, T); seg(Bm, R); break; case 10: seg(Lf, Bm); seg(T, R); break;
      }
    }
    ctx.stroke();
  };
  const loop = now => {
    raf = 0;
    if (!visible || document.hidden) return;
    if (now - last > 33 && cv.parentElement.style.visibility !== "hidden") { last = now; draw(now); }
    raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf && !calmMotion && visible && !document.hidden) raf = requestAnimationFrame(loop); };
  size(); draw(performance.now());
  new ResizeObserver(() => { size(); draw(performance.now()); }).observe(cv);
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(cv);
  document.addEventListener("visibilitychange", kick);
  kick();
})();

/* 3. Stacked sections. Each pinned block holds while the next slides over it,
      shrinking a little and dimming. A block taller than the screen pins by its
      foot, so nothing in it is ever hidden before it has been read. */
(function stackSections(){
  const stack = $(".stack"); if (!stack || calmMotion) return;
  stack.classList.add("on");
  const secs = [...stack.children].filter(el => el.tagName === "SECTION");
  const pinned = secs.slice(0, -1).map((sec, i) => {
    const shade = document.createElement("div"); shade.className = "stack-shade"; shade.setAttribute("aria-hidden", "true");
    sec.append(shade);
    return { sec, shade, next: secs[i + 1] };
  });
  const phone = matchMedia("(max-width:639px)");
  let queued = false;
  const pins = () => pinned.forEach(({ sec }) => sec.style.setProperty("--pin", Math.min(0, innerHeight - sec.offsetHeight) + "px"));
  const apply = () => {
    queued = false;
    const vh = innerHeight || 1, shrink = phone.matches ? 0 : 0.06;
    for (const { sec, shade, next } of pinned) {
      const p = Math.min(1, Math.max(0, 1 - next.getBoundingClientRect().top / vh));
      sec.style.transform = p > 0 && shrink ? `scale(${1 - shrink * p})` : "";
      shade.style.opacity = (0.5 * p).toFixed(3);
      sec.style.visibility = p >= 1 ? "hidden" : "";
    }
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(apply); } };
  addEventListener("scroll", ask, { passive:true });
  addEventListener("resize", () => { pins(); ask(); });
  new ResizeObserver(() => { pins(); ask(); }).observe(stack);
  pins(); apply();
  /* In-page links to a pinned block: scroll to where it sits in the flow, not where it is pinned. */
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const t = document.getElementById(a.getAttribute("href").slice(1));
    if (!t || !stack.contains(t)) return;
    e.preventDefault();
    scrollTo({ top: flowTop(t), behavior: "smooth" });
    history.replaceState(null, "", location.pathname + location.search);   /* no #hash, so a reload starts at the top */
  });
  /* Where a target starts in the page flow. A pinned section reports where it is stuck,
     so add up the heights of the sections before it instead. */
  function flowTop(t){
    const sec = secs.find(s => s.contains(t));
    let y = stack.getBoundingClientRect().top + scrollY;
    for (const s of secs) { if (s === sec) break; y += s.offsetHeight; }
    if (sec && sec !== t) { let inner = 0; for (let el = t; el && el !== sec; el = el.offsetParent) inner += el.offsetTop; y += inner; }
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    return Math.max(0, Math.round(y - pad));
  }
})();

/* A reload starts at the top of the page, not where it was left or at an old #section. */
(function topOnReload(){
  try {
    const nav = performance.getEntriesByType("navigation")[0];
    if (!nav || nav.type !== "reload") return;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    scrollTo(0, 0);
  } catch(_) {}
})();

/* The 3D work gallery (assets/gallery.js) reads the same work list and opens the same preview. */
window.SBP = { CONFIG, openMedia };

/* About page: the last word of the headline types itself out, one word after another. */
(function typewriter(){
  const tw = $(".tw"); if (!tw || calmMotion) return;
  const words = (tw.dataset.words || "").split(",").filter(Boolean); if (words.length < 2) return;
  const out = tw.querySelector(".tw-word");
  let w = 0, n = words[0].length, phase = "hold";
  const tick = () => {
    const word = words[w];
    tw.classList.toggle("hold", phase === "hold");
    if (phase === "hold") { phase = "erase"; return setTimeout(tick, 1700); }
    if (phase === "erase") {
      if (n > 0) { out.textContent = word.slice(0, --n); return setTimeout(tick, 45); }
      w = (w + 1) % words.length; phase = "type"; return setTimeout(tick, 220);
    }
    if (n < words[w].length) { out.textContent = words[w].slice(0, ++n); return setTimeout(tick, 85); }
    phase = "hold"; tick();
  };
  tick();
})();

/* Home hero: the projected calendar ticks off its posts one by one, then starts the week again. */
(function holoWeek(){
  const posts = [...document.querySelectorAll(".holo .hpost")]; if (!posts.length) return;
  if (calmMotion) { posts.forEach(p => p.classList.add("done")); return; }
  const order = [0, 2, 3, 4, 6, 8, 1, 5, 7, 9].filter(i => i < posts.length);
  let at = 0;
  setInterval(() => {
    if (document.hidden) return;
    if (at === order.length) { posts.forEach(p => p.classList.remove("done", "now")); at = 0; return; }
    posts.forEach(p => p.classList.remove("now"));
    const p = posts[order[at++]]; p.classList.add("now", "done");
  }, 1300);
})();
