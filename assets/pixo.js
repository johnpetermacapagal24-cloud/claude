/* PIXO, the small robot in the corner that watches the cursor.
   The robot is a Spline scene (from the Pixo template on scrollhaus.ai), played by the Spline
   runtime in assets/vendor/spline. This file only adds him to the page and drives his moods.
   He waits until the page has settled, skips phones with reduced motion, and remembers if a
   visitor hides him. */

const HERE = new URL("../", import.meta.url);              /* the site folder */
const SCENE = new URL("pixo/pixo-scene.json", HERE).href;
const FONT = new URL("pixo/space-grotesk-700.ttf", HERE).href;
const FONT_HOST = "https://fonts.gstatic.com/s/spacegrotesk/";
const HIDDEN_KEY = "sbp-pixo-hidden";

const MOOD_COLOUR = { curious:"#2EC9DA", happy:"#FF6B2C", dizzy:"#A77BFF", sleepy:"#8A7CFF", startled:"#FFC23D" };
const PARTS = ["PIXO Rig","PIXO Head Pivot","PIXO Face","PIXO Eye L","PIXO Eye R","PIXO Glint L","PIXO Glint R",
  "PIXO Cheek L","PIXO Cheek R","PIXO Mouth","PIXO Face Text","PIXO Message","PIXO Antenna Pivot","PIXO Antenna Bulb",
  "PIXO Arm L Pivot","PIXO Arm R Pivot","PIXO Chest Lamp","PIXO Thruster Glow","PIXO Zzz","PIXO Camera"];
const HELLOS = ["HI!","BEEP","<3","BOOP",":D","HEHE"];

const X_ICON = `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.8 4.8 L15.2 15.2 M15.2 4.8 L4.8 15.2"/></svg>`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const span = (now, from, len) => clamp((now - from) / len, 0, 1);

const calm = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) { return false; } })();
const hiddenSaved = () => { try { return localStorage.getItem(HIDDEN_KEY) === "1"; } catch (_) { return false; } };
const saveHidden = v => { try { localStorage.setItem(HIDDEN_KEY, v ? "1" : "0"); } catch (_) {} };

/* The scene asks for Space Grotesk from Google Fonts for the text on his face; serve the local copy. */
let fontPatched = false;
function patchFontFetch(){
  if (fontPatched) return; fontPatched = true;
  const real = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    return url.startsWith(FONT_HOST) ? real(FONT, init) : real(input, init);
  };
}
async function pickRenderer(){
  try { if (navigator.gpu && await navigator.gpu.requestAdapter()) return "webgpu"; } catch (_) {}
  return "webgl";
}

/* The mood engine: reads the cursor, clicks and scrolling, and poses the rig every frame. */
async function animate(app, api, stage, onMood){
  const o = {};
  for (const name of PARTS) {
    const obj = app.findObjectByName(name);
    if (!obj) throw new Error("PIXO: missing " + name);
    o[name.replace("PIXO ", "")] = { id: obj.uuid, p: { ...obj.position } };
  }
  const set = (part, props) => api.updateObject(o[part].id, props);
  const backdrop = app.findObjectByName("Studio Backdrop"); if (backdrop) backdrop.visible = false;
  set("Camera", { position: { x:0, y:300, z:1150 } });

  let face = "", msg = "";
  async function writeText(part, text, x, y){
    await api.updateObject(o[part].id, { geometry: { text }, visible: true });
    const g = await api.getGeometry(o[part].id, { space: "local" });
    if (!g || !g.bounds) return;
    const cx = (g.bounds.min[0] + g.bounds.max[0]) / 2, cy = (g.bounds.min[1] + g.bounds.max[1]) / 2;
    api.updateObject(o[part].id, { position: { x: x - cx, y: y - cy, z: o[part].p.z } });
  }
  const showFace = t => { if (t === face) return; face = t; t ? writeText("Face Text", t, 0, -8) : set("Face Text", { visible:false }); };
  const showMsg = t => { if (t === msg) return; msg = t; t ? writeText("Message", t, 0, -60) : set("Message", { visible:false }); };

  const ptr = { x:0, y:0, tx:0, ty:0, px:null, py:null, speed:0, last:performance.now() };
  let lastActive = performance.now(), shakes = [], lastDx = 0;
  let wokeAt = -9, clickAt = -9, clicks = 0, hoverAt = -9, dizzyAt = -9, mood = "curious", shown = "";

  const onMove = e => {
    const now = performance.now(), r = stage.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * .4;
    ptr.tx = clamp((e.clientX - cx) / (innerWidth * .5), -1, 1);
    ptr.ty = clamp((e.clientY - cy) / (innerHeight * .5), -1, 1);
    if (ptr.px !== null) {
      const dt = Math.max(8, now - ptr.last), dx = e.clientX - ptr.px;
      const v = Math.hypot(dx, e.clientY - ptr.py) / dt * 1000;
      ptr.speed = mix(ptr.speed, v, .35);
      if (Math.abs(dx) > 6) {                        /* fast left-right shaking makes him dizzy */
        if (lastDx && Math.sign(dx) !== Math.sign(lastDx) && v > 900) shakes.push(now);
        lastDx = dx;
      }
    }
    ptr.px = e.clientX; ptr.py = e.clientY; ptr.last = now;
    if (mood === "sleepy") wokeAt = now / 1000;
    lastActive = now;
  };
  const onScroll = () => { const now = performance.now(); if (mood === "sleepy") wokeAt = now / 1000; lastActive = now; };
  const onClick = () => { clickAt = performance.now() / 1000; clicks++; if (mood === "sleepy") wokeAt = clickAt; lastActive = performance.now(); };
  const onHover = () => { hoverAt = performance.now() / 1000; };
  addEventListener("pointermove", onMove, { passive:true });
  addEventListener("scroll", onScroll, { passive:true });
  api.addEventListener("mouseDown", onClick);
  api.addEventListener("mouseHover", onHover);

  const zzz = [];
  for (let i = 0; i < 3; i++) {
    const s = await api.spawnObject(o.Zzz.id, { visible:false });
    if (s && s.object) zzz.push(s.object.id);
  }

  const t0 = performance.now();
  let lastText = 0, raf = 0, live = true;
  const frame = now => {
    if (!live) return;
    const t = (now - t0) / 1000, sec = now / 1000;
    ptr.x = mix(ptr.x, ptr.tx, .09); ptr.y = mix(ptr.y, ptr.ty, .09); ptr.speed *= .94;
    shakes = shakes.filter(s => now - s < 900);
    if (shakes.length >= 4) { dizzyAt = sec; shakes = []; }

    const idle = (now - lastActive) / 1000;
    const dizzy = sec - dizzyAt < 2.4, startled = sec - wokeAt < .9, clicked = sec - clickAt < 1.6, hovered = sec - hoverAt < .3;
    mood = dizzy ? "dizzy" : startled ? "startled" : (clicked || hovered) ? "happy" : idle > 6 ? "sleepy" : "curious";
    if (mood !== shown) { shown = mood; onMood(mood); }

    const sleep = mood === "sleepy" ? clamp((idle - 6) / 1.2, 0, 1) : 0;
    const awake = mood === "sleepy" ? 0 : 1;
    const dz = dizzy ? span(sec, dizzyAt, 2.4) : 0;
    const hop = clicked ? Math.sin(Math.PI * span(sec, clickAt, .55)) : 0;
    const jump = startled ? Math.sin(Math.PI * span(sec, wokeAt, .45)) * .8 : 0;

    set("Rig", { position: { x:o.Rig.p.x, y:o.Rig.p.y + Math.sin(t * 2.1) * 9 * (1 - sleep * .6) + 70 * hop + 55 * jump, z:o.Rig.p.z },
      rotation: { x:0, y:ptr.x * 12 * awake + (dizzy ? Math.sin(dz * Math.PI * 6) * 18 * (1 - dz) : 0), z:-ptr.x * 3 * awake + Math.sin(t * 1.3) * 1.2 } });
    const tilt = mood === "curious" ? Math.sin(t * .8) * 4 + (ptr.speed < 300 ? 5 : 0) : 0;
    set("Head Pivot", { rotation: {
      x: ptr.y * 14 * awake + sleep * 14 + (dizzy ? Math.sin(dz * 40) * 6 * (1 - dz) : 0),
      y: ptr.x * 30 * awake + (dizzy ? Math.sin(dz * 26) * 22 * (1 - dz) : 0),
      z: -tilt + (dizzy ? Math.cos(dz * 30) * 10 * (1 - dz) : 0) } });

    const blink = t % 3.7 / 3.7 > .96 ? .1 : 1;
    const wide = startled ? 1.45 : mood === "curious" && ptr.speed < 300 ? 1.12 : 1;
    const open = mood === "sleepy" ? mix(1, .12, sleep) : blink * wide;
    const eyes = mood !== "happy" && mood !== "dizzy";
    for (const [eye, glint] of [["Eye L","Glint L"],["Eye R","Glint R"]]) {
      const x = o[eye].p.x + ptr.x * 16 * awake, y = o[eye].p.y - ptr.y * 10 * awake - sleep * 10;
      set(eye, { position:{ x, y, z:o[eye].p.z }, scale:{ x:wide, y:Math.max(.05, open), z:1 }, visible:eyes });
      set(glint, { position:{ x:x + 8, y:y + 16 * open, z:o[glint].p.z }, visible:eyes && open > .5 });
    }
    set("Mouth", { scale:{ x: startled ? .5 : mood === "sleepy" ? .6 : 1 + .15 * Math.sin(t * 2), y: startled ? 2.6 : 1, z:1 }, visible: mood !== "happy" });
    for (const c of ["Cheek L","Cheek R"]) set(c, { scale:{ x: mood === "happy" ? 1.35 : 1, y: mood === "happy" ? 1.35 : 1, z:1 } });
    if (now - lastText > 90) {
      lastText = now;
      showFace(dizzy ? "@   @" : mood === "happy" ? "^   ^" : "");
      showMsg(clicked ? HELLOS[(clicks - 1) % HELLOS.length] : startled ? "!" : "");
    }
    const pulse = clicked ? Math.abs(Math.sin(span(sec, clickAt, 1) * Math.PI * 4)) : 0;
    set("Antenna Pivot", { rotation:{ x:0, y:0, z: Math.sin(t * 2.3) * 6 - ptr.x * 10 * awake + (dizzy ? Math.sin(dz * 50) * 25 * (1 - dz) : 0) } });
    set("Antenna Bulb", { scale:{ x:1 + pulse * .6, y:1 + pulse * .6, z:1 + pulse * .6 } });
    set("Chest Lamp", { scale:{ x:1 + pulse * .4 + Math.sin(t * 3) * .06, y:1, z:1 + pulse * .4 + Math.sin(t * 3) * .06 } });
    const wave = clicked ? Math.sin(span(sec, clickAt, 1.4) * Math.PI * 5) * (1 - span(sec, clickAt, 1.4)) : 0;
    set("Arm L Pivot", { rotation:{ x:0, y:0, z: Math.sin(t * 1.7) * 4 - sleep * 6 + (dizzy ? Math.sin(dz * 34) * 30 * (1 - dz) : 0) } });
    set("Arm R Pivot", { rotation:{ x:0, y:0, z: -Math.sin(t * 1.7 + 1) * 4 + sleep * 6 + 125 * Math.max(0, wave)
      + (clicked ? 40 * (1 - span(sec, clickAt, 1.4)) : 0) + (dizzy ? Math.cos(dz * 34) * 30 * (1 - dz) : 0) } });
    set("Thruster Glow", { scale:{ x:1 + Math.sin(t * 6) * .05 + hop * .4, y:1 + Math.sin(t * 6) * .05 + hop * .4, z:1 } });
    zzz.forEach((id, i) => {
      if (sleep < .5) { api.updateObject(id, { visible:false }); return; }
      const k = (t * .45 + i / 3) % 1, s = .5 + k * .6;
      api.updateObject(id, { visible:true, position:{ x:140 + k * 50 + Math.sin(k * 6 + i) * 14, y:560 + k * 130, z:40 }, scale:{ x:s * (1 - k * .4), y:s * (1 - k * .4), z:1 } });
    });
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => {
    live = false; cancelAnimationFrame(raf);
    removeEventListener("pointermove", onMove); removeEventListener("scroll", onScroll);
    api.removeEventListener("mouseDown", onClick); api.removeEventListener("mouseHover", onHover);
  };
}

/* ---------- the corner widget ---------- */
let el = null, stop = null, app = null, timer = 0;

function showButton(){
  const b = document.createElement("button");
  b.type = "button"; b.className = "pixo-show";
  b.innerHTML = `<span class="pixo-eyes" aria-hidden="true"><i></i><i></i></span>Show PIXO`;
  b.addEventListener("click", () => { saveHidden(false); b.remove(); mount(); });
  document.body.append(b);
}

function teardown(){
  clearTimeout(timer);
  try { stop && stop(); } catch (_) {}
  try { app && app.dispose(); } catch (_) {}
  stop = app = null;
  document.documentElement.classList.remove("has-pixo");
  el && el.remove(); el = null;
}

function mount(){
  el = document.createElement("aside");
  el.className = "pixo";
  el.setAttribute("aria-label", "PIXO, a small robot that watches your cursor");
  el.innerHTML = `<div class="pixo-stage"><canvas aria-hidden="true"></canvas></div>
    <p class="pixo-chip"><i style="background:${MOOD_COLOUR.curious}"></i><span>Mood: curious</span></p>
    <button type="button" class="pixo-hide" aria-label="Hide PIXO">${X_ICON}</button>`;
  document.body.append(el);
  document.documentElement.classList.add("has-pixo");
  const canvas = el.querySelector("canvas"), stage = el.querySelector(".pixo-stage");
  const dot = el.querySelector(".pixo-chip i"), label = el.querySelector(".pixo-chip span");
  el.querySelector(".pixo-hide").addEventListener("click", () => { saveHidden(true); teardown(); showButton(); });
  const fail = err => { console.warn("PIXO could not start", err); teardown(); };

  timer = setTimeout(async () => {
    try {
      patchFontFetch();
      const renderer = await pickRenderer();
      const { Application } = await import("./vendor/spline/runtime-lHrTnYwx.js");
      if (!el) return;
      app = new Application(canvas, { htmlContentMode:"inline", renderer });
      canvas.addEventListener("webglcontextlost", () => fail(new Error("context lost")), { once:true });
      const res = await fetch(SCENE);
      if (!res.ok) throw new Error("PIXO scene " + res.status);
      const { scene } = await res.json();
      const bytes = Uint8Array.from(atob(scene), c => c.charCodeAt(0));
      await app.start(bytes.buffer);
      app.setBackgroundColor("rgba(0,0,0,0)");
      const api = window.__pixoApi;
      if (!el) return;
      if (!api) throw new Error("PIXO: the scene did not hand over its API");
      stop = await animate(app, api, stage, mood => { dot.style.background = MOOD_COLOUR[mood]; label.textContent = "Mood: " + mood; });
      el.classList.add("on");
    } catch (err) { fail(err); }
  }, 1800);
}

document.addEventListener("visibilitychange", () => { if (app) document.hidden ? app.stop() : app.play(); });

if (!calm) { if (hiddenSaved()) showButton(); else mount(); }
