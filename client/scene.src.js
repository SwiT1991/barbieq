// BarbieQ 3D background: glossy hearts, gems, stars and pearls rising like live-stream gifts,
// and a ring light behind the LIVE screen. Rebuild after editing:
//   npm i three@0.187.0 esbuild
//   npx esbuild client/scene.src.js --bundle --minify --format=esm --target=es2020 --outfile=scene.js
import {
  WebGLRenderer, Scene, PerspectiveCamera, Fog, Group, Mesh, Points, Shape,
  MeshPhysicalMaterial, MeshBasicMaterial, PointsMaterial, BufferGeometry, BufferAttribute,
  ExtrudeGeometry, OctahedronGeometry, SphereGeometry, TorusGeometry,
  HemisphereLight, DirectionalLight, PointLight, PMREMGenerator, SRGBColorSpace, ACESFilmicToneMapping
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const still = () => reduce || root.classList.contains("a11y-nomotion");
const host = document.querySelector(".bg-blobs");
const mouse = { x: 0, y: 0 };
addEventListener("pointermove", e => {
  if (e.pointerType === "touch") return;
  mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1;
}, { passive: true });

function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

function heartGeo() {
  const s = new Shape();
  s.moveTo(.5, .5); s.bezierCurveTo(.5, .5, .4, 0, 0, 0); s.bezierCurveTo(-.6, 0, -.6, .7, -.6, .7);
  s.bezierCurveTo(-.6, 1.1, -.3, 1.54, .5, 1.9); s.bezierCurveTo(1.2, 1.54, 1.6, 1.1, 1.6, .7);
  s.bezierCurveTo(1.6, .7, 1.6, 0, 1, 0); s.bezierCurveTo(.7, 0, .5, .5, .5, .5);
  const g = new ExtrudeGeometry(s, { depth: .32, bevelEnabled: true, bevelThickness: .22, bevelSize: .2, bevelSegments: 8, curveSegments: 24 });
  g.center(); g.rotateZ(Math.PI); g.scale(.62, .62, .62);
  return g;
}
function starGeo() {
  const s = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? .42 : 1;
    i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  const g = new ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelThickness: .12, bevelSize: .1, bevelSegments: 4 });
  g.center(); g.scale(.7, .7, .7);
  return g;
}

function start() {
  const canvas = document.createElement("canvas");
  canvas.className = "gl"; canvas.setAttribute("aria-hidden", "true");
  let renderer;
  try { renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" }); }
  catch (e) { return; }
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  host.append(canvas); root.classList.add("has-gl");

  const scene = new Scene();
  scene.fog = new Fog(0xfff5f9, 12, 30);
  const pm = new PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  const camera = new PerspectiveCamera(46, 1, 0.1, 60); camera.position.z = 12;
  scene.add(new HemisphereLight(0xffffff, 0xffc2da, 1.2));
  const sun = new DirectionalLight(0xffffff, 2.2); sun.position.set(-5, 8, 8); scene.add(sun);
  const glow = new PointLight(0xff4f9a, 60, 24); glow.position.set(0, 0, 6); scene.add(glow);

  const candy = c => new MeshPhysicalMaterial({ color: c, roughness: .18, metalness: .05, clearcoat: 1, clearcoatRoughness: .12 });
  const mats = { hot: candy(0xff3d8f), deep: candy(0xc2185b), soft: candy(0xff9cc4), lilac: candy(0xb99aff), pearl: candy(0xfff3f8),
    gold: new MeshPhysicalMaterial({ color: 0xffc24a, roughness: .22, metalness: .85, clearcoat: .6 }),
    gem: new MeshPhysicalMaterial({ color: 0xff7fb6, roughness: .04, metalness: .3, clearcoat: 1, flatShading: true }) };
  const heart = heartGeo(), star = starGeo(), gem = new OctahedronGeometry(.7, 0); gem.scale(1, 1.35, 1);
  const pearl = new SphereGeometry(.45, 28, 20);
  const kinds = [[heart, "hot"], [heart, "soft"], [gem, "gem"], [heart, "deep"], [star, "gold"], [pearl, "pearl"], [heart, "lilac"], [gem, "gem"], [heart, "hot"], [pearl, "soft"]];

  const r = rng(19), world = new Group(); scene.add(world);
  const items = [], COUNT = 38;
  for (let i = 0; i < COUNT; i++) {
    const [g, m] = kinds[i % kinds.length];
    const obj = new Mesh(g, mats[m]);
    const z = -13 + r() * 14;
    obj.position.z = z; obj.scale.setScalar(.55 + r() * .85);
    obj.rotation.set((r() - .5) * .8, r() * 6.3, (r() - .5) * .8);
    world.add(obj);
    // keep the middle column (where the text is) free: shapes live on the two sides
    items.push({ obj, fx: (i % 2 ? 1 : -1) * (.5 + r() * .62), fy: r() * 2 - 1, up: .05 + r() * .09, sway: .2 + r() * .5, ph: r() * 6.3, spin: (r() - .5) * .9, par: .25 + (z + 13) / 14 * .55 });
  }

  const N = 260, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (r() - .5) * 44; pos[i * 3 + 1] = (r() - .5) * 26; pos[i * 3 + 2] = -18 + r() * 24; }
  const pg = new BufferGeometry(); pg.setAttribute("position", new BufferAttribute(pos, 3));
  const sparkle = new Points(pg, new PointsMaterial({ color: 0xff7fb6, size: .09, transparent: true, opacity: .7 }));
  scene.add(sparkle);

  // ring light behind the LIVE screen in the hero
  const visual = document.querySelector(".hero-visual");
  const ring = new Group();
  ring.add(new Mesh(new TorusGeometry(1, .022, 20, 140), new MeshBasicMaterial({ color: 0xff4f9a })));
  ring.add(new Mesh(new TorusGeometry(1, .055, 20, 140), new MeshBasicMaterial({ color: 0xff8fbd, transparent: true, opacity: .35 })));
  ring.add(new Mesh(new TorusGeometry(1.1, .009, 12, 140), new MeshBasicMaterial({ color: 0xffc24a })));
  ring.position.z = -2; scene.add(ring);

  let halfH = 1, halfW = 1, W = 1, H = 1;
  function resize() {
    W = innerWidth; H = innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.fov = W < 700 ? 60 : 46; camera.updateProjectionMatrix();
    halfH = Math.tan(camera.fov * Math.PI / 360); halfW = halfH * camera.aspect;
    draw();
  }

  let t = 0, last = 0, mx = 0, my = 0, raf = 0;
  function draw() {
    const sc = scrollY / Math.max(H, 1);
    for (const it of items) {
      const d = 12 - it.obj.position.z, hh = halfH * d + 1.6;
      let y = it.fy * hh + t * it.up * hh + sc * it.par * hh;   // rise slowly, and faster while scrolling
      y = ((y + hh) % (2 * hh) + 2 * hh) % (2 * hh) - hh;
      it.obj.position.y = y;
      it.obj.position.x = it.fx * halfW * d + Math.sin(t * it.sway + it.ph) * .5;
      it.obj.rotation.y = it.ph + t * it.spin;
    }
    world.rotation.y = mx * .12; world.rotation.x = my * .07;
    sparkle.rotation.y = t * .015 + mx * .05; sparkle.position.y = (sc * 1.5) % 6;
    glow.position.set(mx * 8, -my * 5, 6);
    if (visual) {
      const b = visual.getBoundingClientRect(), d = 14;                         // ring sits at z = -2
      ring.visible = b.bottom > -200 && b.top < H + 200;
      ring.position.x = ((b.left + b.width / 2) / W * 2 - 1) * halfW * d;
      ring.position.y = -((b.top + b.height / 2) / H * 2 - 1) * halfH * d;
      ring.scale.setScalar(b.width * .56 / W * 2 * halfW * d);
      ring.rotation.set(-.12 + my * .18, mx * .28, t * .1);
    }
    renderer.render(scene, camera);
  }
  function frame(now) {
    raf = 0; if (document.hidden) return;
    const dt = Math.min((now - last) / 1000 || 0, .05); last = now;
    if (!still()) { t += dt; mx += (mouse.x - mx) * .05; my += (mouse.y - my) * .05; draw(); }
    raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  addEventListener("resize", resize);
  addEventListener("scroll", () => { if (still()) draw(); }, { passive: true }); // keep the ring attached to the screen when motion is off
  document.addEventListener("visibilitychange", kick);
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); root.classList.remove("has-gl"); canvas.remove(); });
  resize(); kick();

  // the LIVE screen tilts in 3D with the pointer
  if (visual && matchMedia("(hover: hover)").matches) {
    let rx = 0, ry = 0;
    (function tilt() {
      if (!still()) {
        rx += (-mouse.y * 7 - rx) * .08; ry += (mouse.x * 11 - ry) * .08;
        visual.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      }
      requestAnimationFrame(tilt);
    })();
  }
}
if (host) start();
