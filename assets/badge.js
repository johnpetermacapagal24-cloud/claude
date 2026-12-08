/* About page: Peter's ID pass hanging on a lanyard. It drops in, swings, follows a drag and
   flips over on a click. A few glossy shapes float behind it. If 3D can't run, the flat pass
   drawn in the page stays where it is. */
import * as THREE from "./vendor/three/three.module.min.js";
import { RoomEnvironment } from "./vendor/three/RoomEnvironment.js";

const hero = document.querySelector(".ah");
const host = hero && hero.querySelector(".ah-3d");
const hint = hero && hero.querySelector(".ah-hint");
const calm = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) { return false; } })();
const coarse = (() => { try { return matchMedia("(pointer: coarse)").matches || innerWidth < 720; } catch (_) { return false; } })();

const PASS = {
  brand: "Social by Peter", name: "Peter",
  role: ["Social media manager", "& virtual assistant"],
  backTitle: ["Social media,", "content & admin"], backNote: "UK & US business hours",
  photo: new URL("../about/peter-id.jpg", import.meta.url).href
};

const css = (name, fallback) => { try { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback; } catch (_) { return fallback; } };
const clamp = THREE.MathUtils.clamp, damp = THREE.MathUtils.damp;
const backOut = t => { const c1 = 1.6, c3 = c1 + 1; return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2; };
const backOut17 = t => { const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2; };

/* ---------- the lanyard: a chain of points, solved a few times a frame ---------- */
class Rope {
  constructor(anchor, n = 12, seg = .17, cardLen = 2.3){
    this.n = n; this.seg = seg; this.cardLen = cardLen; this.anchor = { ...anchor }; this.grab = null;
    this.pts = []; this.prev = [];
    for (let i = 0; i <= n + 1; i++) {
      const y = anchor.y - (i <= n ? i * seg : n * seg + cardLen);
      this.pts.push({ x:anchor.x, y }); this.prev.push({ x:anchor.x, y });
    }
  }
  shift(dx, dy){ for (let i = 0; i < this.pts.length; i++) { this.pts[i].x += dx; this.pts[i].y += dy; this.prev[i].x += dx; this.prev[i].y += dy; } }
  kick(dx, dy = 0){ const p = this.prev[this.n + 1]; p.x -= dx; p.y -= dy; }
  step(dt, gravity = 26, drag = .988, iters = 18){
    const g = gravity * dt * dt, last = this.pts.length - 1;
    for (let i = 1; i <= last; i++) {
      const p = this.pts[i], q = this.prev[i], vx = (p.x - q.x) * drag, vy = (p.y - q.y) * drag;
      q.x = p.x; q.y = p.y; p.x += vx; p.y += vy - g * (i === last ? 1.4 : 1);
    }
    for (let k = 0; k < iters; k++) {
      this.pts[0].x = this.anchor.x; this.pts[0].y = this.anchor.y;
      for (let i = 0; i < last; i++) {
        const a = this.pts[i], b = this.pts[i + 1], len = i === this.n ? this.cardLen : this.seg;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6;
        if (i !== this.n && d < len) continue;            /* the strap can go slack, the card can't */
        const f = (d - len) / d, wa = i === 0 ? 0 : .5, wb = i === 0 ? 1 : .5;
        a.x += dx * f * wa; a.y += dy * f * wa; b.x -= dx * f * wb; b.y -= dy * f * wb;
      }
      if (this.grab) {
        const a = this.pts[this.n], b = this.pts[last], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        const dx = this.grab.x - mx, dy = this.grab.y - my;
        a.x += dx; a.y += dy; b.x += dx; b.y += dy;
      }
    }
  }
  angle(){ const a = this.pts[this.n], b = this.pts[this.n + 1]; return Math.atan2(b.x - a.x, a.y - b.y); }
  velocity(){ const p = this.pts[this.n + 1], q = this.prev[this.n + 1]; return { x:p.x - q.x, y:p.y - q.y }; }
}

/* ---------- textures drawn on canvases ---------- */
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.closePath(); };
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

async function passTextures(aspect, res){
  try { await document.fonts.ready; } catch (_) {}
  const photo = await loadImg(PASS.photo);
  const W = 1024, H = Math.round(W / aspect), k = res / W;
  const ink = css("--ink", "#14213D"), muted = css("--muted", "#4D5570"), dot = css("--lav-ink", "#5A55A6");
  const paper = "#FFFFFF", pill = css("--lav", "#D9D6F5"), accent = css("--yellow", "#FFC93C");
  const display = `'Bricolage Grotesque', system-ui, sans-serif`, body = `'Figtree', system-ui, sans-serif`;
  const sheet = () => { const c = document.createElement("canvas"); c.width = Math.round(W * k); c.height = Math.round(H * k);
    const g = c.getContext("2d"); g.scale(k, k); rr(g, 0, 0, W, H, 56); g.fillStyle = paper; g.fill(); g.save(); g.clip();
    g.fillStyle = pill; rr(g, W / 2 - 90, 44, 180, 30, 15); g.fill(); return [c, g]; };

  const [front, f] = sheet();
  f.fillStyle = muted; f.font = `500 44px ${body}`; f.textAlign = "left"; f.fillText(PASS.brand, 72, 150);
  f.fillStyle = accent; f.beginPath(); f.arc(938, 139, 14, 0, Math.PI * 2); f.fill();
  f.save(); rr(f, 72, 190, 880, 862, 28); f.clip();
  const s = Math.max(880 / photo.width, 862 / photo.height);
  f.drawImage(photo, 72 + (880 - photo.width * s) / 2, 190 + (862 - photo.height * s) / 2 - 10, photo.width * s, photo.height * s);
  f.restore();
  f.fillStyle = ink; f.font = `800 168px ${display}`; f.fillText(PASS.name, 64, 1236);
  f.fillStyle = muted; f.font = `500 52px ${body}`; PASS.role.forEach((l, i) => f.fillText(l, 72, 1332 + i * 66));
  f.restore();

  const [back, b] = sheet();
  const tiny = document.createElement("canvas"); tiny.width = 64; tiny.height = 55;
  const tg = tiny.getContext("2d", { willReadFrequently:true }), ts = Math.max(64 / photo.width, 55 / photo.height);
  tg.drawImage(photo, (64 - photo.width * ts) / 2, (55 - photo.height * ts) / 2 - 4.4, photo.width * ts, photo.height * ts);
  const px = tg.getImageData(0, 0, 64, 55).data, cell = 13.75;
  b.fillStyle = dot;                                         /* the photo again, as a halftone */
  for (let y = 0; y < 55; y++) for (let x = 0; x < 64; x++) {
    const i = (y * 64 + x) * 4, r = (1 - (px[i] * .3 + px[i + 1] * .59 + px[i + 2] * .11) / 255) * cell * .62;
    if (r > .6) { b.beginPath(); b.arc(72 + x * cell + cell / 2, 150 + y * cell + cell / 2, r, 0, Math.PI * 2); b.fill(); }
  }
  b.fillStyle = ink; b.font = `800 100px ${display}`; PASS.backTitle.forEach((l, i) => b.fillText(l, 72, 1047 + i * 112));
  b.fillStyle = muted; b.font = `500 46px ${body}`; b.fillText(PASS.backNote, 72, H - 72);
  b.restore();
  return { front:tex(front), back:tex(back) };
}
function softShadow(){
  const c = document.createElement("canvas"); c.width = 256; c.height = 320;
  const g = c.getContext("2d"); g.filter = "blur(26px)"; g.fillStyle = "rgba(20,33,61,1)"; g.beginPath(); g.roundRect(56, 56, 144, 208, 18); g.fill();
  return new THREE.CanvasTexture(c);
}
function strapTexture(text){
  const c = document.createElement("canvas"); c.width = 128; c.height = 1024;
  const g = c.getContext("2d");
  g.fillStyle = css("--ink", "#14213D"); g.fillRect(0, 0, 128, 1024);
  g.fillStyle = css("--yellow", "#FFC93C"); g.fillRect(0, 0, 10, 1024); g.fillRect(118, 0, 10, 1024);
  g.save(); g.translate(64, 0); g.rotate(Math.PI / 2); g.fillStyle = "#FFFFFF";
  g.font = `600 52px 'Figtree', system-ui, sans-serif`; g.textBaseline = "middle";
  for (let i = 0; i < 3; i++) g.fillText(text, 24 + i * 340, 0);
  g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
/* a box with rounded edges, for the card itself */
function roundedBox(w, h, d, r, smooth = 4){
  const e = 1e-5, s = new THREE.Shape(), rr2 = r - e;
  s.absarc(e, e, e, -Math.PI / 2, -Math.PI, true);
  s.absarc(e, h - rr2 * 2, e, Math.PI, Math.PI / 2, true);
  s.absarc(w - rr2 * 2, h - rr2 * 2, e, Math.PI / 2, 0, true);
  s.absarc(w - rr2 * 2, e, e, 0, -Math.PI / 2, true);
  const g = new THREE.ExtrudeGeometry(s, { depth:d - r * 2, bevelEnabled:true, bevelSegments:8, steps:1, bevelSize:r - e, bevelThickness:r, curveSegments:smooth });
  g.center(); g.computeVertexNormals(); return g;
}

/* ---------- the scene ---------- */
async function build(){
  const CW = 1.6, CH = 2.3, STRAP = .17, SEGS = 48;
  const renderer = new THREE.WebGLRenderer({ alpha:true, antialias:!coarse, powerPreference: coarse ? "default" : "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setClearColor(0x000000, 0);
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.add(new THREE.AmbientLight(0xffffff, .7));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.position.set(4, 6, 8); scene.add(sun);
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 60); cam.position.set(0, 0, 12);

  /* viewport in world units at z = 0 */
  const view = { w:1, h:1, narrow:false, scale:1, ax:0, top:0 };
  const measure = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    view.h = 2 * Math.tan(THREE.MathUtils.degToRad(15)) * 12; view.w = view.h * cam.aspect;
    view.narrow = w < 720; view.scale = view.narrow ? (h < 700 ? .42 : .5) : 1;
    view.ax = view.narrow ? view.w * .22 : view.w * .24; view.top = view.h / 2 + (view.narrow ? .95 : .35);
    rig.scale.setScalar(view.scale);
  };
  const rig = new THREE.Group(); scene.add(rig);
  measure();

  const rope = new Rope({ x:view.ax / view.scale, y:view.top / view.scale }, 12, .17, 2.58);

  /* strap ribbon */
  const ribbon = new THREE.BufferGeometry(), pos = new Float32Array(SEGS * 2 * 3), uv = new Float32Array(SEGS * 2 * 2), idx = [];
  for (let i = 0; i < SEGS; i++) {
    uv.set([0, i / (SEGS - 1) * 3, 1, i / (SEGS - 1) * 3], i * 4);
    if (i < SEGS - 1) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  ribbon.setAttribute("position", new THREE.BufferAttribute(pos, 3)); ribbon.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); ribbon.setIndex(idx);
  rig.add(new THREE.Mesh(ribbon, new THREE.MeshStandardMaterial({ map:strapTexture(PASS.brand), roughness:.75, metalness:0, side:THREE.DoubleSide })));
  const curve = new THREE.CatmullRomCurve3(rope.pts.slice(0, rope.n + 1).map(p => new THREE.Vector3(p.x, p.y, 0)));

  /* the metal clip */
  const clip = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.075, .018, 12, 32), new THREE.MeshStandardMaterial({ color:"#c9ccd2", metalness:1, roughness:.25 }));
  ring.rotation.y = Math.PI / 2;
  const tab = new THREE.Mesh(new THREE.BoxGeometry(.07, .2, .05), new THREE.MeshStandardMaterial({ color:"#b8bcc4", metalness:1, roughness:.3 }));
  tab.position.y = -.15; clip.add(ring, tab); rig.add(clip);

  /* the card */
  const hang = new THREE.Group(), drop = new THREE.Group(), card = new THREE.Group();
  drop.position.y = -1.43; hang.add(drop); drop.add(card); rig.add(hang);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(CW * 1.8, CH * 1.6), new THREE.MeshBasicMaterial({ map:softShadow(), transparent:true, opacity:.22, depthWrite:false }));
  shade.position.set(.18, -.2, -.5); shade.raycast = () => {}; card.add(shade);
  const slab = new THREE.Mesh(roundedBox(CW, CH, .03, .07), new THREE.MeshPhysicalMaterial({ color:"#fafafa", roughness:.35, clearcoat:1, clearcoatRoughness:.25 }));
  card.add(slab);

  /* floating shapes */
  const gloss = colour => new THREE.MeshPhysicalMaterial({ color:colour, roughness:.18, clearcoat:1, clearcoatRoughness:.15, metalness:.05 });
  let shapes = [
    { geo:new THREE.SphereGeometry(.5, 48, 48), colour:css("--yellow", "#FFC93C"), at:[.12, .74, -.6], size:.5, depth:.6, speed:.9, phase:0 },
    { geo:new THREE.TorusGeometry(.42, .16, 32, 64), colour:css("--lav", "#D9D6F5"), at:[.08, -.58, .3], size:.62, depth:1, speed:.7, phase:1.7 },
    { geo:new THREE.BoxGeometry(.8, .8, .24), colour:css("--lav-ink", "#5A55A6"), at:[.86, -.5, -1.2], size:.5, depth:.4, speed:1.1, phase:3.1 }
  ];
  if (view.narrow) shapes = [{ ...shapes[0], at:[-.6, .78, -.6], size:.4 }];
  shapes.forEach((s, i) => {
    s.mesh = new THREE.Mesh(s.geo, gloss(s.colour)); s.mesh.scale.setScalar(1e-4); s.mesh.userData.shape = i;
    s.hover = 0; s.hovered = false; s.show = { v: calm ? 1 : 0 }; scene.add(s.mesh);
  });

  /* textures, then the drop */
  const t = await passTextures(CW / CH, view.narrow ? 640 : 1024);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.MeshStandardMaterial({ map:t.front, transparent:true, roughness:.4 }));
  face.position.z = .017; face.raycast = () => {};
  const rear = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.MeshStandardMaterial({ map:t.back, transparent:true, roughness:.4 }));
  rear.position.z = -.017; rear.rotation.y = Math.PI; rear.raycast = () => {};
  card.add(face, rear);
  if (calm) for (let i = 0; i < 600; i++) rope.step(1 / 60);
  else { rope.shift(.6, 7); rope.kick(.05); }

  /* tweens */
  const tweens = new Set(), now0 = () => performance.now();
  const tween = (obj, key, to, dur, ease, delay = 0) => {
    tweens.forEach(x => { if (x.obj === obj && x.key === key) tweens.delete(x); });
    if (calm || dur <= 0) { obj[key] = to; return; }
    tweens.add({ obj, key, from:obj[key], to, dur, ease, t0:now0() + delay * 1000 });
  };
  shapes.forEach((s, i) => tween(s.show, "v", 1, 1.2, backOut17, .5 + i * .18));

  /* interaction */
  const st = { hover:0, hovered:false, yaw:0, pitch:0, flip:{ v:0 }, flipped:false, dragging:false, moved:0, lx:0, ly:0 };
  const pointer = new THREE.Vector2(), ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hitP = new THREE.Vector3();
  const canvas = renderer.domElement;
  const toPointer = e => { const r = canvas.getBoundingClientRect(); pointer.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); };
  const onCard = () => { ray.setFromCamera(pointer, cam); return ray.intersectObject(slab, false).length > 0; };
  const shapeAt = () => { ray.setFromCamera(pointer, cam); const h = ray.intersectObjects(shapes.map(s => s.mesh), false)[0]; return h ? h.object.userData.shape : -1; };
  const setHint = () => { if (hint) hint.textContent = st.flipped ? "Click the pass to turn it back." : "Drag the pass. Click to flip it."; };
  addEventListener("pointermove", e => {
    toPointer(e);
    if (st.dragging) { st.moved += Math.abs(e.clientX - st.lx) + Math.abs(e.clientY - st.ly); st.lx = e.clientX; st.ly = e.clientY; }
  }, { passive:true });
  canvas.addEventListener("pointerdown", e => {
    toPointer(e); if (!onCard()) return;
    st.dragging = true; st.moved = 0; st.lx = e.clientX; st.ly = e.clientY; canvas.style.cursor = "grabbing";
  });
  const release = () => {
    if (!st.dragging) return;
    st.dragging = false; rope.grab = null; canvas.style.cursor = st.hovered ? "grab" : "";
    if (st.moved < 6) { st.flipped = !st.flipped; tween(st.flip, "v", st.flipped ? Math.PI : 0, .9, backOut); setHint(); }
  };
  addEventListener("pointerup", release); addEventListener("pointercancel", release);
  const block = e => { if (st.dragging && e.cancelable) e.preventDefault(); };
  canvas.addEventListener("touchstart", block, { passive:false }); canvas.addEventListener("touchmove", block, { passive:false });

  /* scroll lifts the pass away with the page */
  const progress = () => { const r = hero.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height), 0, 1); };

  new ResizeObserver(() => { measure(); }).observe(host);
  let visible = true, raf = 0, last = performance.now();
  const kick = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(hero);
  document.addEventListener("visibilitychange", kick);

  const P = new THREE.Vector3(), T = new THREE.Vector3();
  const clock0 = performance.now();
  function frame(now){
    raf = 0;
    const dt = Math.min((now - last) / 1000, 1 / 30); last = now;
    const time = (now - clock0) / 1000, prog = progress(), move = calm ? 0 : 1;
    tweens.forEach(x => {
      if (now < x.t0) return;
      const k = clamp((now - x.t0) / (x.dur * 1000), 0, 1); x.obj[x.key] = x.from + (x.to - x.from) * x.ease(k);
      if (k >= 1) tweens.delete(x);
    });
    /* camera follows the pointer a little, and the scroll */
    cam.position.x = damp(cam.position.x, pointer.x * .25 * move, 3, dt);
    cam.position.y = damp(cam.position.y, pointer.y * .15 * move - prog * .6, 3, dt);
    cam.lookAt(0, -prog * .6, 0);

    /* hover */
    if (!st.dragging) { const h = onCard(); if (h !== st.hovered) { st.hovered = h; canvas.style.cursor = h ? "grab" : ""; } }
    const sh = shapeAt(); shapes.forEach((s, i) => { s.hovered = sh === i; });

    rope.anchor.x = view.ax / view.scale; rope.anchor.y = (view.top + prog * 3.2) / view.scale;
    if (st.dragging) {
      ray.setFromCamera(pointer, cam);
      if (ray.ray.intersectPlane(plane, hitP)) rope.grab = { x:hitP.x / view.scale, y:hitP.y / view.scale };
    }
    rope.step(dt / 2); rope.step(dt / 2);
    const pts = rope.pts;
    for (let i = 0; i <= rope.n; i++) curve.points[i].set(pts[i].x, pts[i].y, 0);
    curve.updateArcLengths();
    const pa = ribbon.attributes.position;
    for (let i = 0; i < SEGS; i++) {
      const u = i / (SEGS - 1); curve.getPointAt(u, P); curve.getTangentAt(u, T);
      const nx = -T.y * STRAP / 2, ny = T.x * STRAP / 2, z = Math.sin(u * Math.PI) * .05;
      pa.setXYZ(i * 2, P.x - nx, P.y - ny, z); pa.setXYZ(i * 2 + 1, P.x + nx, P.y + ny, z);
    }
    pa.needsUpdate = true; ribbon.computeVertexNormals(); ribbon.computeBoundingSphere();

    const ang = rope.angle(), vel = rope.velocity(), end = pts[rope.n];
    clip.position.set(end.x, end.y, 0); clip.rotation.z = ang;
    hang.position.set(end.x, end.y, 0); hang.rotation.z = ang;
    st.yaw = damp(st.yaw, clamp(vel.x * 9, -.7, .7) + pointer.x * .12 * move, 6, dt);
    st.pitch = damp(st.pitch, clamp(-vel.y * 6, -.3, .3) - pointer.y * .08 * move, 6, dt);
    st.hover = damp(st.hover, st.hovered || st.dragging ? 1 : 0, 8, dt);
    card.rotation.set(st.pitch, st.yaw + st.flip.v, 0);
    card.position.z = .35 * st.hover; card.scale.setScalar(1 + .04 * st.hover);

    shapes.forEach(s => {
      s.hover = damp(s.hover, s.hovered ? 1 : 0, 8, dt);
      const x = s.at[0] * view.w / 2, y = s.at[1] * view.h / 2, m = s.mesh;
      m.position.set(x + pointer.x * s.depth * .35 * move,
        y + Math.sin(time * s.speed + s.phase) * .14 * move + pointer.y * s.depth * .22 * move + prog * s.depth * 2.4,
        s.at[2] + s.hover * .8);
      m.rotation.x = damp(m.rotation.x, -pointer.y * .5 * move + Math.sin(time * .4 + s.phase) * .3 * move, 3, dt);
      m.rotation.y = damp(m.rotation.y, pointer.x * .6 * move + time * .25 * s.speed * move, 3, dt);
      m.rotation.z = Math.sin(time * .3 * s.speed + s.phase) * .2 * move;
      m.scale.setScalar(Math.max(1e-4, s.size * s.show.v * (1 + .18 * s.hover)));
    });
    renderer.render(scene, cam);
    kick();
  }
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); hero.classList.remove("ready"); }, { once:true });
  hero.classList.add("ready"); setHint();
  kick();
}

function webglOK(){
  try { const c = document.createElement("canvas"); const g = c.getContext("webgl2") || c.getContext("webgl");
    g?.getExtension("WEBGL_lose_context")?.loseContext(); return !!g; } catch (_) { return false; }
}
if (host && webglOK()) build().catch(err => { console.warn("ID pass 3D unavailable, keeping the flat one", err); hero.classList.remove("ready"); });
