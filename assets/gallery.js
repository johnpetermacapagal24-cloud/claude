/* The Work gallery: every piece of work as a metal-framed card. Scrolling the section into view
   lifts the cards into a fan; "Gallery" turns them into a ring you stand inside. Drag to spin,
   click a card to bring it forward and open it full size.
   It reads the same CONFIG.work list as the grid, so adding work there adds a card here.
   If 3D can't run, the grid below stays as it is. */
import * as THREE from "./vendor/three/three.module.min.js";
import { RoomEnvironment } from "./vendor/three/RoomEnvironment.js";

const SBP = window.SBP;
const section = document.getElementById("work");
const calm = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) { return false; } })();
const lite = (() => { try { return matchMedia("(pointer: coarse)").matches || innerWidth < 760; } catch (_) { return false; } })();

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const outCubic = t => 1 - (1 - clamp(t)) ** 3;
const inOut3 = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const HALF_PI = Math.PI / 2;
const damp = THREE.MathUtils.damp;

function webglOK(){
  try { const c = document.createElement("canvas"); const g = c.getContext("webgl2") || c.getContext("webgl");
    g?.getExtension("WEBGL_lose_context")?.loseContext(); return !!g; } catch (_) { return false; }
}

/* One card per video, and one per still (each carousel slide gets its own), mixed together. */
function cardList(){
  const vids = [], stills = [];
  SBP.CONFIG.work.forEach((w, i) => {
    if (w.placeholder) return;
    const slides = Array.isArray(w.slides) && w.slides.length ? w.slides : null;
    if (w.video) vids.push({ title:w.title, sub:w.type, image:w.poster || "", video:w.video, fit:"cover", work:i });
    else if (slides) slides.forEach((s, n) => stills.push({ title:w.title, sub:`${w.type}, slide ${n + 1} of ${slides.length}`, image:s, fit:"contain", work:i, slide:n }));
    else if (w.image) stills.push({ title:w.title, sub:w.type, image:w.image, fit:"contain", work:i });
  });
  const out = [];
  while (vids.length || stills.length) {
    if (vids.length) out.push(vids.shift());
    if (stills.length) out.push(stills.shift());
    if (stills.length && out.length % 3 === 2) out.push(stills.shift());
  }
  return out.filter(c => c.image);
}

/* ---------- layouts ---------- */
/* fan: an arch that rises out of a stack as you scroll in, drifting slowly */
function fanPose(out, i, n, rise, spread, drift, aspect){
  const s = n > 1 ? i / (n - 1) : .5, edge = Math.abs(s - .5) * 2;
  const up = outCubic(clamp(rise * 1.45 - edge * .45));
  const arc = mix(.14 * Math.PI, Math.PI, outCubic(rise));
  const a0 = HALF_PI + (.5 - s) * arc;
  const R = 4.9 * clamp(aspect / 1.6, .55, 1.15) + .9, cy = -R + 1.7, half = .6 * Math.PI;
  let a = (.5 - s) * 2 * half + drift;
  a = ((a + half) % (2 * half) + 2 * half) % (2 * half) - half;
  const a1 = HALF_PI + a, fade = smooth(half, half - .22, Math.abs(a));
  const r = mix(2.45, R, spread), y = mix(-.95, cy, spread), ang = mix(a0, a1, spread), off = ang - HALF_PI;
  const x = Math.cos(ang) * r, yy = y + Math.sin(ang) * r, z = -Math.abs(off) * mix(.35, .9, spread) + i * .004;
  const z0 = .4 - edge * .2;
  out.pos.set(mix(0, x, up), mix(-1.3, yy, up), mix(z0, z, up));
  out.rot.set(mix(0, -.2, spread) * up, -off * mix(.3, .55, spread) * up, mix(edge * (s < .5 ? .25 : -.25), off, up));
  out.scale = mix(.55, 1, up) * mix(1, 1.12, spread) * mix(1, fade, spread) * (rise > .001 ? 1 : .001);
}
function fanCamera(out, spread, aspect){
  const narrow = aspect < 1, back = narrow ? 13.5 / Math.max(aspect, .45) * .62 : 9.2, near = narrow ? 11 : 7.2;
  out.pos.set(0, mix(.15, .6, spread), mix(back, near, spread));
  out.target.set(0, mix(.35, .95, spread), 0);
  out.fov = 35;
}
/* gallery: a ring around the camera */
function ringPose(out, i, n, rise, spread, spin){
  const R = 6.2, a = i / n * Math.PI * 2 + spin, grow = outCubic(clamp(rise * (n + 4) / 4 - i * .25 + .5));
  out.pos.set(Math.sin(a) * R, Math.sin(a * 2 + spin * .5) * .12 * spread, -Math.cos(a) * R);
  out.rot.set(0, -a, 0);
  out.scale = mix(.001, mix(1.3, 1.85, spread), grow);
}
function ringCamera(out, t, aspect){
  const narrow = aspect < 1, e = outCubic(t);
  out.pos.set(0, mix(5.6, .1, e), mix(narrow ? 26 : 18, 3.3, e));
  out.target.set(0, mix(-.4, .05, e), mix(0, -6.2, e));
  out.fov = mix(35, narrow ? 84 : 66, e);
}

/* ---------- card parts ---------- */
const css = (name, fallback) => { try { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback; } catch (_) { return fallback; } };
function roundRect(w, h, r){
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function flatCard(w, h, r){
  const g = new THREE.ShapeGeometry(roundRect(w, h, r), 10), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  uv.needsUpdate = true; return g;
}
function canvasTex(w, h, paint){
  const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d"));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const shadowTex = () => canvasTex(128, 160, g => { g.filter = "blur(14px)"; g.fillStyle = "#000"; g.beginPath(); g.roundRect(28, 30, 72, 100, 14); g.fill(); });
const sheenTex = () => canvasTex(64, 128, g => {
  const l = g.createLinearGradient(0, 0, 64, 128);
  l.addColorStop(0, "rgba(255,255,255,.22)"); l.addColorStop(.35, "rgba(255,255,255,.05)"); l.addColorStop(.5, "rgba(255,255,255,0)"); l.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = l; g.fillRect(0, 0, 64, 128);
});
function cover(tex, aspect){
  const im = tex.image, a = (im.videoWidth || im.width || 1) / (im.videoHeight || im.height || 1);
  if (a > aspect) { tex.repeat.set(aspect / a, 1); tex.offset.set((1 - aspect / a) / 2, 0); }
  else { tex.repeat.set(1, a / aspect); tex.offset.set(0, (1 - a / aspect) / 2); }
  tex.needsUpdate = true;
}

/* ---------- the gallery ---------- */
function build(){
  const cards = cardList();
  if (!cards.length) return;
  const W = 1, H = 1.42, FAN = 21, RING = 18, N = Math.max(FAN, RING), RAD = W * .09;

  /* page furniture */
  const wrap = section.querySelector(".wrap");
  const stage = document.createElement("div");
  stage.className = "wg-stage";
  stage.innerHTML = `
    <div class="wg-ui">
      <div class="seg" role="group" aria-label="Gallery layout">
        <button type="button" aria-pressed="true" data-mode="fan">Fan</button>
        <button type="button" aria-pressed="false" data-mode="gallery">Gallery</button>
      </div>
      <span class="wg-hint">Drag to explore. Click a card to open it.</span>
    </div>
    <p class="wg-cap" aria-hidden="true"><b></b><span></span></p>
    <div class="cg"></div>
    <ul class="wg-keys" aria-label="Open a piece of work"></ul>`;
  section.querySelector(".sec-head").after(stage);
  const host = stage.querySelector(".cg"), cap = stage.querySelector(".wg-cap");
  const keys = stage.querySelector(".wg-keys");
  SBP.CONFIG.work.forEach((w, i) => {
    if (w.placeholder) return;
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.textContent = `Open ${w.type.toLowerCase()}: ${w.title}`;
    b.addEventListener("click", () => SBP.openMedia(i));
    li.append(b); keys.append(li);
  });

  /* renderer, scene, camera */
  const renderer = new THREE.WebGLRenderer({ alpha:true, antialias:!lite, powerPreference: lite ? "default" : "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lite ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setClearColor(0x000000, 0);
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.add(new THREE.AmbientLight(0xffffff, .55));
  const sun = new THREE.DirectionalLight(0xffffff, 1.3); sun.position.set(3, 6, 8); scene.add(sun);
  const cam = new THREE.PerspectiveCamera(35, 1, .1, 80); cam.position.set(0, 0, 9);

  /* shared card parts */
  const body = new THREE.ExtrudeGeometry(roundRect(W, H, RAD), { depth:.045, bevelEnabled:true, bevelThickness:.008, bevelSize:.008, bevelSegments:2, curveSegments:8 });
  body.translate(0, 0, -.0225);
  const bodyMat = new THREE.MeshStandardMaterial({ color: css("--card-metal", "#22262c"), metalness:.85, roughness:.3, envMapIntensity:1.1 });
  const shadow = new THREE.PlaneGeometry(W * 1.6, H * 1.45);
  const shadowMat = new THREE.MeshBasicMaterial({ map:shadowTex(), transparent:true, opacity:.38, depthWrite:false, toneMapped:false });
  const sheen = flatCard(W, H, RAD);
  const sheenMat = new THREE.MeshBasicMaterial({ map:sheenTex(), transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false });
  const full = flatCard(W, H, RAD);
  const plate = "#15181c";
  const faces = cards.map(c => c.fit === "contain" ? flatCard(W * .9, H * .9, RAD * .6) : flatCard(W, H, RAD));
  const faceMats = cards.map(() => new THREE.MeshBasicMaterial({ color:plate, toneMapped:false }));
  const backs = cards.map(c => c.fit === "contain" ? new THREE.MeshBasicMaterial({ color:plate, toneMapped:false }) : null);
  const videos = [];

  let loaded = 0, ready = false;
  const loader = new THREE.TextureLoader();
  cards.forEach((c, i) => {
    loader.load(c.image, tex => {
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const t = tex.clone();
      if (c.fit === "contain") {
        const a = tex.image.width / tex.image.height, box = (W * .9) / (H * .9);
        const fw = a > box ? W * .9 : H * .9 * a, fh = a > box ? W * .9 / a : H * .9;
        faces[i].dispose(); faces[i].copy(flatCard(fw, fh, W * .04));
        const blur = tex.clone(); cover(blur, W / H);
        backs[i].map = blur; backs[i].color.set("#3c4048"); backs[i].needsUpdate = true;
      } else cover(t, W / H);
      faceMats[i].map = t; faceMats[i].color.set("#ffffff"); faceMats[i].needsUpdate = true;
      if (++loaded === Math.min(4, cards.length)) onReady();
    }, undefined, () => { if (++loaded === Math.min(4, cards.length)) onReady(); });
    if (c.video && !lite) {
      const v = document.createElement("video");
      Object.assign(v, { src:c.video, muted:true, loop:true, playsInline:true, preload:"auto" });
      v.setAttribute("playsinline", "");
      v.addEventListener("playing", () => {
        const vt = new THREE.VideoTexture(v); vt.colorSpace = THREE.SRGBColorSpace; cover(vt, W / H);
        faceMats[i].map = vt; faceMats[i].color.set("#ffffff"); faceMats[i].needsUpdate = true;
      }, { once:true });
      videos.push(v);
    }
  });

  const groups = [], hits = [];
  for (let n = 0; n < N; n++) {
    const r = n % cards.length, g = new THREE.Group(); g.scale.setScalar(1e-4);
    const sh = new THREE.Mesh(shadow, shadowMat); sh.position.set(.1, -.16, -.32); sh.renderOrder = -1; sh.raycast = () => {};
    const b = new THREE.Mesh(body, bodyMat); b.userData.n = n; hits.push(b);
    g.add(sh, b);
    for (const side of [1, -1]) {
      const f = new THREE.Group(); f.rotation.y = side > 0 ? 0 : Math.PI; f.position.z = side * .0335;
      if (backs[r]) { const m = new THREE.Mesh(full, backs[r]); m.raycast = () => {}; f.add(m); }
      const face = new THREE.Mesh(faces[r], faceMats[r]); face.position.z = .002; face.raycast = () => {};
      const shn = new THREE.Mesh(sheen, sheenMat); shn.position.z = .004; shn.raycast = () => {};
      f.add(face, shn); g.add(f);
    }
    scene.add(g); groups.push(g);
  }

  /* state */
  const st = { p:0, drift:0, spin:0, hovered:-1, hv:new Float32Array(N) };
  const modeT = { m:0 }, open = { k:-1, e:0 };
  const drag = { vel:0, moved:0, x:0, down:false };
  const pointer = new THREE.Vector2(), ray = new THREE.Raycaster();
  const A = { pos:new THREE.Vector3(), rot:new THREE.Euler(), scale:1 }, B = { pos:new THREE.Vector3(), rot:new THREE.Euler(), scale:1 };
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), fwd = new THREE.Vector3(), front = new THREE.Vector3(), push = new THREE.Vector3();
  const c1 = { pos:new THREE.Vector3(), target:new THREE.Vector3(), fov:35 }, c2 = { pos:new THREE.Vector3(), target:new THREE.Vector3(), fov:35 }, look = new THREE.Vector3();

  /* small tweens, so nothing else needs loading */
  const tweens = new Set();
  function tween(obj, key, to, dur, ease, done){
    tweens.forEach(t => { if (t.obj === obj && t.key === key) tweens.delete(t); });
    if (calm || dur <= 0) { obj[key] = to; done && done(); return; }
    tweens.add({ obj, key, from:obj[key], to, dur, ease, t0:performance.now(), done });
  }
  const runTweens = now => tweens.forEach(t => {
    const k = clamp((now - t.t0) / (t.dur * 1000));
    t.obj[t.key] = mix(t.from, t.to, t.ease(k));
    if (k >= 1) { tweens.delete(t); t.done && t.done(); }
  });

  /* mode buttons */
  const modeBtns = stage.querySelectorAll("[data-mode]");
  modeBtns.forEach(b => b.addEventListener("click", () => {
    const m = b.dataset.mode;
    modeBtns.forEach(x => x.setAttribute("aria-pressed", x === b));
    tween(modeT, "m", m === "gallery" ? 1 : 0, 1.6, inOut3);
  }));

  /* pointer: hover, drag, click */
  let mouse = false;   /* hover effects only follow a real mouse, never a finger */
  const toPointer = e => { mouse = e.pointerType === "mouse"; const r = renderer.domElement.getBoundingClientRect(); pointer.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); };
  const pick = () => { ray.setFromCamera(pointer, cam); const h = ray.intersectObjects(hits, false)[0]; return h ? h.object.userData.n : -1; };
  host.addEventListener("pointerdown", e => { drag.down = true; drag.moved = 0; drag.x = e.clientX; });
  host.addEventListener("pointermove", e => {
    toPointer(e);
    if (!drag.down) return;
    const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx);
    if (drag.moved > 6) host.classList.add("dragging");
    drag.vel = clamp(drag.vel + dx * .0011, -.08, .08);
  });
  const up = () => { drag.down = false; host.classList.remove("dragging"); };
  host.addEventListener("pointerup", up); host.addEventListener("pointercancel", up);
  host.addEventListener("pointerleave", () => { up(); mouse = false; setHover(-1); });
  host.addEventListener("click", e => {
    toPointer(e);
    if (drag.moved > 6 || open.k >= 0) return;
    const n = pick(); if (n < 0) return;
    const c = cards[n % cards.length];
    open.k = n;
    tween(open, "e", 1, .65, inOut3, () => SBP.openMedia(c.work, c.slide));
  });
  function setHover(n){
    if (st.hovered === n) return;
    st.hovered = n; host.style.cursor = n >= 0 ? "pointer" : "";
    const c = n >= 0 ? cards[n % cards.length] : null;
    cap.classList.toggle("on", !!c);
    if (c) { cap.querySelector("b").textContent = c.title; cap.querySelector("span").textContent = c.sub; }
  }
  document.getElementById("lb")?.addEventListener("close", () => {
    if (open.k >= 0) tween(open, "e", 0, .7, outCubic, () => { open.k = -1; });
  });

  /* scroll progress: the fan rises as the stage comes up the screen */
  const progress = () => {
    if (calm) return 1;
    const r = stage.getBoundingClientRect();
    return clamp((innerHeight - r.top) / (innerHeight * .95));
  };

  /* size */
  let aspect = 1;
  const size = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); aspect = w / h; cam.aspect = aspect; cam.updateProjectionMatrix();
  };
  new ResizeObserver(size).observe(host); size();

  /* draw only while on screen */
  let visible = false, raf = 0, last = performance.now();
  const kick = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting; kick();
    videos.forEach(v => visible && !calm ? v.play().catch(() => {}) : v.pause());
  }).observe(stage);
  document.addEventListener("visibilitychange", () => { kick(); if (document.hidden) videos.forEach(v => v.pause()); });

  function frame(now){
    raf = 0;
    let dt = Math.min((now - last) / 1000, .05); last = now;
    runTweens(now);
    st.p = calm ? 1 : damp(st.p, progress(), 5, dt);
    const rise = calm ? 1 : smooth(.02, .4, st.p), spread = calm ? 1 : smooth(.42, .74, st.p), m = modeT.m;
    st.drift += (calm ? 0 : dt * .055 * spread) + drag.vel;
    st.spin += (calm ? 0 : dt * .09) + drag.vel * 1.6;
    drag.vel *= .04 ** dt;

    fanCamera(c1, spread, aspect); ringCamera(c2, spread, aspect);
    const still = calm ? 0 : 1;
    cam.position.lerpVectors(c1.pos, c2.pos, m);
    cam.position.x += pointer.x * .35 * still; cam.position.y += pointer.y * .22 * still;
    look.lerpVectors(c1.target, c2.target, m);
    const lift = (aspect < 1 ? .3 : .75) * (1 - m);   /* centre the fan in the frame */
    cam.position.y += lift; look.y += lift;
    const fov = mix(c1.fov, c2.fov, m);
    if (Math.abs(cam.fov - fov) > .01) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.lookAt(look); cam.updateMatrixWorld();
    const dist = H * 1.02 / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) * .78);
    cam.getWorldDirection(fwd); front.copy(cam.position).addScaledVector(fwd, dist);

    if (mouse && !drag.down && open.k < 0) setHover(pick()); else if (!mouse || drag.moved > 6) setHover(-1);

    for (let i = 0; i < N; i++) {
      const g = groups[i];
      if (i < FAN) fanPose(A, i, FAN, rise, spread, st.drift, aspect); else A.scale = 1e-4;
      if (i < RING) ringPose(B, i, RING, rise, spread, st.spin); else B.scale = 1e-4;
      if (i >= FAN) A.pos.copy(B.pos);
      if (i >= RING) B.pos.copy(A.pos);
      g.position.lerpVectors(A.pos, B.pos, m);
      qa.setFromEuler(A.rot); qb.setFromEuler(B.rot); g.quaternion.slerpQuaternions(qa, qb, m);
      let s = mix(A.scale, B.scale, m);
      st.hv[i] = damp(st.hv[i], st.hovered === i && open.k < 0 ? 1 : 0, 9, dt);
      if (st.hv[i] > .001) { g.position.add(push.set(0, 0, .45 * st.hv[i]).applyQuaternion(g.quaternion)); s *= 1 + .07 * st.hv[i]; }
      if (open.k === i && open.e > 0) {
        g.position.lerp(front, open.e); g.quaternion.slerp(cam.quaternion, open.e); s = mix(s, 1, open.e); g.renderOrder = 10;
      } else { s *= smooth(1.1, 3.4, g.position.distanceTo(cam.position)); g.renderOrder = 0; }
      g.scale.setScalar(Math.max(s, 1e-4));
    }
    renderer.render(scene, cam);
    kick();
  }

  function onReady(){
    if (ready) return; ready = true;
    stage.classList.add("ready");
    section.classList.add("has-gallery");
  }
  renderer.domElement.addEventListener("webglcontextlost", e => {
    e.preventDefault(); console.warn("3D gallery stopped, showing the grid");
    stage.remove(); section.classList.remove("has-gallery");
  }, { once:true });
  setTimeout(() => { if (!ready) { stage.remove(); section.classList.remove("has-gallery"); } }, 12000);
}

if (section && SBP && webglOK()) {
  /* build when the section is close, so the page opens fast */
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); try { build(); } catch (err) { console.warn("3D gallery unavailable, showing the grid", err); } } }, { rootMargin:"900px 0px" });
  io.observe(section);
}
