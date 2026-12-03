/* 3D Kaz: "What if you never slept?" — 19 shots, 71.9 s, 9:16.
   Voiceover: voice.wav (generated with edge-tts, en-IN-PrabhatNeural).
   Cut points from tools/timing.py. */
const K = KAZ, T = K.THREE, PI = Math.PI;
K.config({ leftLabel: 'HOURS AWAKE', rightLabel: 'STATE', prefix: '', capIn: .08, capOut: .18 });

const B = [0.0, 2.83, 6.81, 10.66, 14.85, 18.44, 22.55, 27.05, 30.64, 33.8, 38.57, 42.28, 44.97, 47.84, 52.4, 57.03, 59.79, 63.89, 68.32, 71.94];
let n = 0;
const S = o => { const i = n++; K.shot(Object.assign({ dur: (Math.round(B[i + 1] * 30) - Math.round(B[i] * 30)) / 30 }, o)); };
const CORAL = '#ff7a66', GOLD = '#e8c56a';

// ---------- helpers ----------
function starfield(scene, seed = 42, N = 1200) {
  const r = K.rng(seed), sp = [];
  for (let i = 0; i < N; i++) {
    const v = new T.Vector3(r() - .5, r() - .5, r() - .5).normalize().multiplyScalar(70 + r() * 30);
    sp.push(v.x, v.y, v.z);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
  const p = new T.Points(g, new T.PointsMaterial({ color: 0xdfe6ff, size: .32, sizeAttenuation: true, transparent: true, opacity: .9 }));
  scene.add(p); return p;
}
function lift(sc, a = .9) { sc.add(new T.AmbientLight(0x9fb0e0, a)); }
function fill(sc, x, y, z, i = 8, c = 0xffd9a0, d = 10) { const p = new T.PointLight(c, i, d); p.position.set(x, y, z); sc.add(p); return p; }
function glowTex(col) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, col); gr.addColorStop(.25, col.replace('1)', '.35)')); gr.addColorStop(1, col.replace('1)', '0)'));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
function brain(x, y, z, r = .5) {
  const g = new T.Group();
  const b = K.ball(r, 0xd98ab0, 0, 0, 0, 1, { emissive: 0xff5f9e, emissiveIntensity: .5 });
  g.add(b);
  const gl = new T.Sprite(new T.SpriteMaterial({ map: glowTex('rgba(255,120,170,1)'), transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .5 }));
  gl.scale.set(r * 5, r * 5, 1); g.add(gl);
  g.position.set(x, y, z); g.brain = b; g.glow = gl; return g;
}
function dna(x, y, z) {
  const g = new T.Group(), cols = [0x6fb0ff, 0xe8c56a];
  const pts = [[], []];
  for (let i = 0; i < 22; i++) {
    const t = i / 21, a = t * PI * 4, yy = (t - .5) * 4.4;
    for (let s = 0; s < 2; s++) {
      const xx = Math.cos(a + s * PI) * .55, zz = Math.sin(a + s * PI) * .55;
      const m = K.ball(.11, cols[(i + s) % 2], xx, yy, zz, 0, { emissive: cols[(i + s) % 2], emissiveIntensity: .5 });
      g.add(m); pts[s].push(m);
      const rung = K.box(.06, .06, .06, 0x9fb0d0, xx / 2, yy, zz / 2); rung.castShadow = false; if (s === 0) g.add(rung);
    }
  }
  g.position.set(x, y, z); return g;
}
function chartBars(scene, labels, colors) {
  const bars = [];
  labels.forEach((lab, i) => {
    const bx = (i - (labels.length - 1) / 2) * .9;
    const track = K.box(.7, 3, .3, 0x2a3350, bx, 1.5, 0); track.castShadow = false; scene.add(track);
    const bar = K.box(.7, 3, .32, colors[i], bx, 0, 0); bar.castShadow = false; scene.add(bar);
    const gl = K.glow(colors[i], 1.2); bar.material = gl;
    const l = K.label(lab, .7, '#f3ead8'); l.position.set(bx, -.6, .3); scene.add(l);
    bars.push(bar);
  });
  return bars;
}

// bedroom: reuse for shots 1, 2, 19
function bedroom({ mood = 'night', lamp = true } = {}) {
  const sc = K.indoor({ mood });
  const bed = K.bed(0x2f5fb0); bed.position.set(0, 0, 0); sc.add(bed);
  sc.add(K.box(1.2, .5, 1.2, 0x6b4a2f, -1.5, .25, -1.6));
  if (lamp) {
    const shade = K.mesh(new T.ConeGeometry(.34, .45, 10), K.mat(0xf0d9a8), -1.5, 1.35, -1.6);
    sc.add(shade, K.cyl(.04, .04, 1.1, 0x3a2f2a, -1.5, .55, -1.6, 6));
    const pl = new T.PointLight(0xffcf8a, lamp ? 9 : 0, 7); pl.position.set(-1.4, 1.3, -1.4); sc.add(pl); sc.userData = { pl };
  }
  const wm = sc.children.find(o => o.isMesh && o.material && o.material.emissive && o.material.color && o.material.color.getHex() === 0xbfe0f2);
  return { sc, bed, win: wm, top: .57 };
}
function lyingHero(sc, x, z) {
  const h = K.person({ shirt: 0x2f9c8c, pants: 0xb9a57c }); h.rotation.x = -PI / 2; h.position.set(x, .58, z); sc.add(h); return h;
}

// ================= SHOTS =================

// 1. awake in bed, eyes open
S({
  value: '0', status: 'ALERT', sub: 'DAY 0',
  caption: 'Socho agar tumhe<br>kabhi neend na aaye.',
  setup() {
    const R = bedroom({ mood: 'night' }), cam = K.camera(38);
    lift(R.sc, .75); fill(R.sc, .8, 1.7, 1.6, 6);
    const hero = lyingHero(R.sc, 0, .35); hero.parts.head.rotation.x = .35;
    return {
      scene: R.sc, camera: cam, update(t, k) {
        R.sc.userData && (R.sc.userData.pl.intensity = 8 + Math.sin(t * 3) * 1.5);
        const e = K.smooth(k);
        cam.position.set(K.lerp(1.9, 1.3, e), K.lerp(1.75, 1.4, e), K.lerp(3.1, 2.5, e));
        cam.lookAt(0, .85, -.3);
      }
    };
  }
});

// 2. sits up, buzzing with energy
S({
  value: '0', status: 'NON-STOP', sub: 'DAY 0',
  caption: 'Na thakan, na aalas —<br>bas non-stop energy.',
  setup() {
    const R = bedroom({ mood: 'night' }), cam = K.camera(40);
    lift(R.sc, .75); fill(R.sc, .9, 1.7, 1.7, 6);
    const hero = K.person({ shirt: 0x2f9c8c, pants: 0xb9a57c }); K.sit(hero);
    hero.position.set(0, .25, -.2); hero.rotation.y = -.3; R.sc.add(hero);
    const ring = new T.Mesh(new T.TorusGeometry(.8, .05, 8, 48), new T.MeshBasicMaterial({ color: 0x5fe0c0, transparent: true, opacity: .7 }));
    ring.rotation.x = PI / 2; ring.position.set(0, .6, -.2); R.sc.add(ring);
    const gl = new T.Sprite(new T.SpriteMaterial({ map: glowTex('rgba(90,230,200,1)'), transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .45 }));
    gl.position.set(0, .8, -.2); gl.scale.set(3, 3, 1); R.sc.add(gl);
    return {
      scene: R.sc, camera: cam, update(t, k) {
        const up = K.ramp(t, .3, 1.0);
        hero.parts.armL.rotation.z = -1.1 - .1 * Math.sin(t * 6); hero.parts.armR.rotation.z = 1.1 + .1 * Math.sin(t * 6);
        ring.position.y = .6 + up * .5 + Math.sin(t * 4) * .05; ring.material.opacity = .7 * up; ring.rotation.z = t * 1.5;
        gl.material.opacity = (.3 + .15 * Math.sin(t * 6)) * up;
        cam.position.set(1.5, K.lerp(1.55, 1.35, K.smooth(k)), 3.5); cam.lookAt(0, 1.05, -.2);
      }
    };
  }
});

// 3. 24 hours: wired, clock spins night to day
S({
  value: '24', status: 'WIRED', sub: 'DAY 1',
  caption: 'Pehle 24 ghante?<br>Full maza.',
  setup() {
    const sc = K.indoor({ mood: 'night' }); const cam = K.camera(40);
    lift(sc, .8); fill(sc, .6, 1.9, 1.6, 7);
    const tb = K.table({ w: 2.4 }); tb.position.set(0, 0, -1.7); sc.add(tb);
    const ch = K.chair(); ch.position.set(0, 0, -.7); sc.add(ch);
    const hero = K.person(); K.sit(hero); hero.position.set(0, -.32, -.7); hero.rotation.y = .2; sc.add(hero);
    sc.add(K.mug(-.6, tb.top, -1.6), K.plate(.6, tb.top, -1.7));
    const clock = new T.Group(); clock.position.set(-2.6, 2.5, -3.85);
    const cface = K.cyl(.55, .55, .08, 0xf3ead8, 0, 0, 0, 20); cface.rotation.x = PI / 2; clock.add(cface);
    const p1 = new T.Group(), p2 = new T.Group(); clock.add(p1, p2);
    const h1 = K.box(.05, .42, .05, 0x1c1c22, 0, .21, .06); p1.add(h1);
    const h2 = K.box(.04, .3, .04, 0x8a3b3b, 0, .15, .07); p2.add(h2);
    sc.add(clock);
    const lamp = sc.children.find(o => o.isMesh && o.material && o.material.emissive && o.material.color && o.material.color.getHex() === 0xbfe0f2);
    return {
      scene: sc, camera: cam, update(t, k) {
        p1.rotation.z = -t * .5; p2.rotation.z = -t * 3;
        const day = K.ramp(t, .8, 2.2);
        if (lamp) { lamp.material.emissiveIntensity = .6 + 1.4 * day; lamp.material.emissive.setRGB(.4 + .5 * day, .6 + .35 * day, .9 - .2 * day); }
        K.dolly(cam, k, [2.7, 1.7, 3.1], [2.0, 1.5, 2.5], [.2, 1.2, -1.4]);
      }
    };
  }
});

// 4. the world sleeps, you don't
S({
  value: '24', status: 'AWAKE ALONE', sub: 'DAY 1',
  caption: 'Tum woh sab karte ho jo duniya<br>sapne mein dekhti hai.',
  setup() {
    const sc = K.outdoor({ mood: 'night', grass: 0x2c5238, fogNear: 30, fogFar: 130, sunPos: [-15, 30, -40], range: 30 });
    sc.background = K.skyGradient('#03061a', '#2a3a6e'); sc.fog.color.set(0x1a2448);
    sc.add(new T.AmbientLight(0x9fb0e0, 1.8));
    sc.add(K.ball(1.4, 0xdfe6ff, -9, 11, -30, 1, { emissive: 0xdfe6ff, emissiveIntensity: 1.4 }));
    fill(sc, -3, 4.5, 4.0, 18, 0x9fb4ff, 14);
    fill(sc, 2, 3, 6, 10, 0xffd9a0, 16);
    starfield(sc, 7, 1200);
    const walls = [0x6a6f88, 0x5a6078, 0x707690], roofs = [0x2a3350, 0x3a2f4a, 0x2f3a50];
    for (let i = 0; i < 10; i++) {
      const h = K.house((i % 2 ? -1 : 1) * (7 + (i % 3) * 3), -6 - i * 7, { wall: walls[i % 3], roof: roofs[i % 3], rot: i % 2 ? PI / 2 : -PI / 2 });
      h.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === 0xa9cfe6) { o.material = K.mat(0x14203a); o.material.emissive = new T.Color(0x0a1430); o.material.emissiveIntensity = .3; } });
      sc.add(h);
    }
    const one = K.house(7, -6, { wall: 0x6a6f88, roof: 0x2a3350, rot: -PI / 2 });
    one.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === 0xa9cfe6) { o.material = K.glow(0xffcf8a, 1.4); } });
    sc.add(one);
    const roof = K.box(4.5, .3, 4, 0x3a3f55, -3, 3, 1.5); sc.add(roof);
    const hero = K.person({ shirt: 0x2f9c8c }); hero.baseY = 3.15; hero.position.set(-3, 3.15, 1.5); hero.rotation.y = -.4; sc.add(hero);
    const cam = K.camera(46);
    return {
      scene: sc, camera: cam, update(t, k) {
        K.idle(hero, t); hero.parts.head.rotation.x = -.15;
        K.dolly(cam, k, [-3.5, 5.5, 8.6], [-3.1, 5.3, 7.7], [-3, 3.9, 1.5]);
      }
    };
  }
});

// 5. superhuman strength
S({
  value: '48', status: 'SUPERHUMAN', sub: 'DAY 2',
  caption: 'Do din baad tum<br>superhuman lagte ho.',
  setup() {
    const sc = K.indoor({ mood: 'night' }); const cam = K.camera(40);
    lift(sc, .9); fill(sc, .5, 2.2, 2.2, 9);
    const hero = K.person(); hero.position.set(0, 0, 0); sc.add(hero);
    const wt = K.box(1.5, .7, .7, 0x707888, 0, 2.15, .1); sc.add(wt);
    const bar = K.cyl(.09, .09, 2.1, 0x9aa4ae, 0, 1.85, 0, 10); bar.rotation.z = PI / 2; sc.add(bar);
    const gl = new T.Sprite(new T.SpriteMaterial({ map: glowTex('rgba(232,197,106,1)'), transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .4 }));
    gl.position.set(0, 2.5, 0); gl.scale.set(3.4, 3.4, 1); sc.add(gl);
    return {
      scene: sc, camera: cam, update(t, k) {
        hero.parts.armL.rotation.z = -2.6; hero.parts.armR.rotation.z = 2.6;
        hero.parts.armL.rotation.x = -.25; hero.parts.armR.rotation.x = -.25;
        hero.parts.legL.rotation.x = .12; hero.parts.legR.rotation.x = -.12;
        hero.position.y = .02 * Math.sin(t * 2);
        gl.material.opacity = .3 + .18 * Math.sin(t * 4);
        K.dolly(cam, k, [1.8, 1.6, 4.8], [1.2, 1.5, 4.0], [0, 1.5, 0]);
      }
    };
  }
});

// 6. 3 AM work, morning gym
S({
  value: '48', status: 'FULL THROTTLE', sub: 'DAY 2',
  caption: 'Raat 3 baje kaam, subah gym —<br>sab possible.',
  setup() {
    const sc = K.indoor({ mood: 'night' }); const cam = K.camera(42);
    lift(sc, .85); fill(sc, 1.0, 1.8, 2.2, 8);
    const clock = new T.Group(); clock.position.set(-1.7, 2.6, -3.85);
    const cf = K.cyl(.6, .6, .1, 0xf3ead8, 0, 0, 0, 24); cf.rotation.x = PI / 2; clock.add(cf);
    const p1 = new T.Group(), p2 = new T.Group(); clock.add(p1, p2);
    p1.add(K.box(.05, .44, .05, 0x1c1c22, 0, .22, .07)); p2.add(K.box(.04, .3, .04, 0x8a3b3b, 0, .15, .08));
    sc.add(clock);
    const hero = K.person(); hero.position.set(1.4, 0, 1.2); hero.rotation.y = -.5; sc.add(hero);
    const desk = K.table({ w: 2.2 }); desk.position.set(-2.6, 0, -1.2); desk.rotation.y = .5; sc.add(desk);
    return {
      scene: sc, camera: cam, update(t, k) {
        p1.rotation.z = -t * .9; p2.rotation.z = -t * 5;
        const gym = K.ramp(t, 2.2, 1.2);
        hero.parts.legL.rotation.x = K.lerp(0, .7, gym) * Math.sin(t * 8); hero.parts.legR.rotation.x = -hero.parts.legL.rotation.x;
        hero.parts.armL.rotation.x = -hero.parts.legL.rotation.x; hero.parts.armR.rotation.x = -hero.parts.legR.rotation.x;
        hero.position.y = K.lerp(0, Math.abs(Math.sin(t * 8)) * .12, gym);
        K.dolly(cam, k, [2.2, 1.6, 4.6], [1.5, 1.6, 4.0], [1.0, 1.3, 0]);
      }
    };
  }
});

// 7. 72 hours: the brain glitches
S({
  value: '72', status: 'GLITCHING', sub: 'DAY 3',
  caption: 'Lekin 72 ghante par dimaag<br>gadbad karne lagta hai.',
  setup() {
    const sc = K.indoor({ mood: 'night' }); const cam = K.camera(38);
    lift(sc, .85); fill(sc, .6, 2.4, 2.0, 8);
    const hero = K.person(); hero.position.set(0, 0, 0); sc.add(hero);
    const br = brain(0, 2.4, 0, .38); sc.add(br);
    const bars = []; for (let i = 0; i < 5; i++) { const b = K.box(.5, .08, .1, 0x5fe0c0, (i - 2) * .5, 1.9 + (i % 2) * .25, -.4, { emissive: 0x5fe0c0, emissiveIntensity: 1, transparent: true }); b.castShadow = false; sc.add(b); bars.push(b); }
    return {
      scene: sc, camera: cam, update(t, k) {
        br.rotation.y = t * .6; br.brain.material.emissiveIntensity = .4 + .5 * Math.abs(Math.sin(t * 7));
        br.glow.material.opacity = .35 + .2 * Math.sin(t * 9);
        bars.forEach((b, i) => { b.position.x = (i - 2) * .5 + Math.sin(t * 12 + i) * .1; b.material.opacity = .5 + .5 * Math.abs(Math.sin(t * 10 + i)); });
        hero.parts.head.rotation.z = .12 * Math.sin(t * 9);
        K.dolly(cam, k, [1.4, 1.9, 4.0], [1.0, 1.95, 3.4], [0, 1.8, 0]);
      }
    };
  }
});

// 8. focus falling
S({
  value: '72', status: 'FOCUS FALLING', sub: 'DAY 3',
  caption: 'Focus tootta hai,<br>mood gir jaata hai.',
  card: '<h4>Focus</h4><b>-40%</b>',
  setup() {
    const sc = K.indoor({ mood: 'night' }); const cam = K.camera(40);
    lift(sc, .9); fill(sc, .6, 1.5, 1.8, 8);
    const win8 = sc.children.find(o => o.isMesh && o.material && o.material.emissive && o.material.color && o.material.color.getHex() === 0xbfe0f2);
    if (win8) win8.material.emissiveIntensity = .18;
    const hero = K.person(); K.sit(hero); hero.position.set(0, -.32, -2.0); hero.rotation.y = .15; sc.add(hero);
    const tb = K.table({ w: 2.4 }); tb.position.set(0, 0, -2.7); sc.add(tb);
    const bars = chartBars(sc, ['FOCUS', 'MOOD'], [0x5fe0c0, 0xe8c56a]);
    return {
      scene: sc, camera: cam, update(t, k) {
        const drop = K.ramp(t, .4, 2.4);
        bars.forEach((b, i) => { const h = K.lerp(2.6, .7, drop); b.scale.y = h / 3; b.position.y = h / 2; });
        hero.parts.head.rotation.x = .5 * drop;
        K.dolly(cam, k, [0, 1.7, 4.6], [0, 1.6, 4.0], [0, 1.2, -.4]);
      }
    };
  }
});

// 9. microsleep
S({
  value: '96', status: 'MICROSLEEP', sub: 'DAY 4',
  caption: 'Chaar din?<br>Microsleep.',
  setup() {
    const sc = K.indoor({ mood: 'night' }); const cam = K.camera(40);
    lift(sc, .9); fill(sc, .6, 1.6, 2.0, 8);
    const hero = K.person(); hero.position.set(0, 0, 0); hero.rotation.y = .2; sc.add(hero);
    const zs = []; for (let i = 0; i < 4; i++) { const z = K.label('z', .7, '#bfe6ff'); z.position.set(.4 + i * .25, 2.3 + i * .3, 0); sc.add(z); zs.push(z); }
    return {
      scene: sc, camera: cam, update(t, k) {
        K.idle(hero, t);
        hero.parts.eyes.forEach(e => e.scale.y = K.lerp(1, .15, Math.max(0, Math.sin(t * 1.6 - 1))));
        hero.parts.head.rotation.x = .3 * Math.max(0, Math.sin(t * 1.4 - .8));
        zs.forEach((z, i) => { const ph = (t * .8 + i * .25) % 1; z.position.y = 2.2 + ph * 1.2; z.pop(K.pop(t, .5 + i * .25) * (1 - ph)); });
        cam.position.set(.5, K.lerp(1.5, 1.35, K.smooth(k)), 3.6); cam.lookAt(0, 1.4, 0);
      }
    };
  }
});

// 10. eyes open, brain off
S({
  value: '96', status: 'EYES OPEN · BRAIN OFF', sub: 'DAY 4',
  caption: 'Aankhein khuli hoti hain, par dimaag<br>seconds ke liye so jaata hai.',
  setup() {
    const sc = K.indoor({ mood: 'night' }); const cam = K.camera(34);
    lift(sc, .95); fill(sc, .8, 1.8, 1.6, 8);
    const hero = K.person(); hero.position.set(0, 0, 0); sc.add(hero);
    const br = brain(-.45, 1.85, -.25, .3); sc.add(br);
    return {
      scene: sc, camera: cam, update(t, k) {
        const off = .5 + .5 * Math.sin(t * 1.2 - .5);
        br.brain.material.emissiveIntensity = .15 + .25 * off; br.glow.material.opacity = .15 + .25 * off;
        hero.parts.head.rotation.y = Math.sin(t * .5) * .1;
        cam.position.set(1.0, 1.6, 2.6); cam.lookAt(-.1, 1.45, -.1);
      }
    };
  }
});

// 11. hallucinations
S({
  value: '120', status: 'HALLUCINATING', sub: 'DAY 5',
  caption: 'Paanch se saat din mein<br>hallucinations shuru.',
  setup() {
    const sc = K.indoor({ mood: 'night' }); const cam = K.camera(46);
    lift(sc, .75); fill(sc, 0, 1.6, 2.6, 9);
    const hero = K.person(); hero.position.set(0, 0, 1.4); hero.rotation.y = PI; sc.add(hero);
    const shapes = []; const cols = [0xff7a66, 0xe8c56a, 0x5fe0c0, 0x8a6ff0, 0x6fb0ff];
    for (let i = 0; i < 12; i++) {
      let s; const x = (i % 4 - 1.5) * 1.4, y = 1 + (i % 3) * .7, z = -2.6 + (i % 2) * 1.2;
      if (i % 3 === 0) s = K.ball(.25, cols[i % 5], 0, 0, 0, 1, { emissive: cols[i % 5], emissiveIntensity: .7 });
      else if (i % 3 === 1) s = K.mesh(new T.ConeGeometry(.24, .5, 6), K.glow(cols[i % 5], .8), 0, 0, 0);
      else s = K.box(.3, .3, .3, cols[i % 5], 0, 0, 0, { emissive: cols[i % 5], emissiveIntensity: .7 });
      s.position.set(x, y, z); sc.add(s); shapes.push({ s, x, y, z });
    }
    const shadow = new T.Group(); shadow.position.set(-1.6, 0, -2.2);
    const sm = new T.MeshStandardMaterial({ color: 0x0a0a12, roughness: 1 });
    const body = K.mesh(new T.CapsuleGeometry(.35, 1.1, 6, 12), sm, 0, .9, 0); shadow.add(body);
    shadow.add(K.mesh(new T.SphereGeometry(.3, 14, 10), sm, 0, 2.0, 0));
    sc.add(shadow);
    return {
      scene: sc, camera: cam, update(t, k) {
        K.idle(hero, t); hero.parts.head.rotation.y = Math.sin(t * .7) * .3;
        shapes.forEach((o, i) => { o.s.position.y = o.y + Math.sin(t * 1.3 + i) * .18; o.s.rotation.x = t * (.4 + i * .05); o.s.rotation.y = t * .3; });
        shadow.position.x = -1.6 + Math.sin(t * .5) * .3;
        cam.position.set(0, 1.4, 4.4); cam.lookAt(0, 1.4, -1.5 + k * .4);
      }
    };
  }
});

// 12. the walls move
S({
  value: '120', status: 'WALLS MOVING', sub: 'DAY 5',
  caption: 'Deewarein hilne lagti hain.',
  setup() {
    const sc = K.indoor({ mood: 'night' }); const cam = K.camera(42);
    lift(sc, .8); fill(sc, .5, 1.6, 1.8, 8);
    const lines = []; for (let i = 0; i < 11; i++) { const l = K.box(.06, 2.6, .06, 0x5fe0c0, -3 + i * .6, 1.6, -3.7, { emissive: 0x2f9c8c, emissiveIntensity: .6 }); l.castShadow = false; sc.add(l); lines.push(l); }
    const hero = K.person(); hero.position.set(.7, 0, 0); hero.rotation.y = .3; sc.add(hero);
    return {
      scene: sc, camera: cam, update(t, k) {
        lines.forEach((l, i) => { l.position.x = -3 + i * .6 + Math.sin(t * 1.4 + i * .5) * .16; l.rotation.z = Math.sin(t * 1.1 + i * .4) * .09; });
        K.idle(hero, t); hero.parts.head.rotation.y = -.35;
        cam.position.set(.2, 1.6, 3.4); cam.lookAt(-.4, 1.5, -3.7);
      }
    };
  }
});

// 13. not just tired
S({
  value: '144', status: 'NOT JUST TIRED', sub: 'DAY 6',
  caption: 'Aur yeh sirf<br>thakan nahi hai.',
  card: '<h4>Sleep loss is</h4><b>Not just tired</b>',
  setup() {
    const sc = K.indoor({ mood: 'night' }); const cam = K.camera(42);
    lift(sc, .85); fill(sc, .5, 1.6, 2.2, 8);
    const hero = K.person(); hero.position.set(0, 0, 0); sc.add(hero);
    const ring = new T.Mesh(new T.TorusGeometry(1.05, .02, 8, 64), new T.MeshBasicMaterial({ color: 0x5fe0c0, transparent: true, opacity: .5 }));
    ring.rotation.x = PI / 2; ring.position.set(0, 1.05, 0); sc.add(ring);
    return {
      scene: sc, camera: cam, update(t, k) {
        ring.rotation.z = t * .6; ring.position.y = 1.05 + Math.sin(t * 2) * .08;
        K.idle(hero, t);
        K.dolly(cam, k, [1.8, 1.5, 4.2], [1.3, 1.4, 3.6], [0, 1.2, 0]);
      }
    };
  }
});

// 14. systems crashing
S({
  value: '144', status: 'SYSTEMS CRASHING', statusColor: CORAL, sub: 'DAY 6',
  caption: 'Immune system, hormones —<br>sab crash hone lagte hain.',
  setup() {
    const sc = K.indoor({ mood: 'night' }); const cam = K.camera(42);
    lift(sc, .85); fill(sc, .5, 1.6, 2.2, 8);
    const bars = chartBars(sc, ['IMMUNITY', 'HORMONES', 'FOCUS'], [0xff7a66, 0xe8c56a, 0x5fe0c0]);
    return {
      scene: sc, camera: cam, update(t, k) {
        const drop = K.ramp(t, .3, 2.6);
        bars.forEach((b, i) => { const h = K.lerp(2.7 - i * .25, .4, drop); b.scale.y = h / 3; b.position.y = h / 2; });
        K.dolly(cam, k, [0, 1.7, 5.2], [0, 1.6, 4.6], [0, 1.2, 0]);
      }
    };
  }
});

// 15. a genetic condition
S({
  value: '168', status: 'GENETIC', sub: 'DAY 7',
  caption: 'Kuch log ek genetic condition se<br>bilkul so nahi paate.',
  setup() {
    const sc = K.indoor({ mood: 'night' }); const cam = K.camera(40);
    lift(sc, .8); fill(sc, .5, 1.6, 2.2, 8);
    const d = dna(-1.2, 1.4, 0); sc.add(d);
    const fam = new T.Group(); fam.position.set(1.6, 2.2, 0);
    [[0, 0], [-.7, -.8], [.7, -.8], [-1.1, -1.6], [-.3, -1.6], [.3, -1.6], [1.1, -1.6]].forEach(([x, y], i) => {
      const n = K.ball(.13, i === 3 ? 0xff7a66 : 0xdfe6ff, x, y, 0, 1, { emissive: i === 3 ? 0xff7a66 : 0x6a80c0, emissiveIntensity: .5 }); fam.add(n);
    });
    [[0, .13, -.7, -.67], [0, .13, .7, -.67], [-.7, -.67, -1.05, -1.42], [.7, -.67, 1.05, -1.42], [-.7, -.67, -.35, -1.45], [-.35, -1.6, .3, -1.6], [.35, -1.6, 1.05, -1.6]].forEach(([x1, y1, x2, y2]) => {
      const L = Math.hypot(x2 - x1, y2 - y1), dx = (x2 - x1) / L, dy = (y2 - y1) / L;
      const bar = K.box(L, .03, .03, 0x6a80c0, (x1 + x2) / 2, (y1 + y2) / 2, 0); bar.rotation.z = Math.atan2(dy, dx); fam.add(bar);
    });
    sc.add(fam);
    d.rotation.y = 0;
    return {
      scene: sc, camera: cam, update(t, k) {
        d.rotation.y = t * .4;
        K.dolly(cam, k, [0, 1.6, 5.4], [0, 1.5, 4.7], [0, 1.2, 0]);
      }
    };
  }
});

// 16. fatal familial insomnia
S({
  value: '168', status: 'FFI', sub: 'DAY 7',
  caption: 'Fatal familial insomnia.',
  title: 'FATAL FAMILIAL INSOMNIA',
  setup() {
    const sc = new T.Scene(); sc.background = new T.Color(0x05060d);
    sc.add(new T.AmbientLight(0x4a5878, .5));
    const L = new T.DirectionalLight(0xfff2e0, 2); L.position.set(-6, 3, 6); sc.add(L);
    starfield(sc, 9, 900);
    const br = brain(0, .25, 0, .45); sc.add(br);
    const cam = K.camera(40);
    return {
      scene: sc, camera: cam, update(t, k) {
        br.rotation.y = t * .3; br.brain.material.emissiveIntensity = .2 + .2 * Math.abs(Math.sin(t * 1.5));
        K.dolly(cam, k, [0, .1, 4.4], [0, .15, 3.9], [0, .1, 0]);
      }
    };
  }
});

// 17. no food: weeks
S({
  value: '264', status: 'NO FOOD: WEEKS', sub: 'DAY 11',
  caption: 'Bina khaane ke insaan hafton tak<br>jee sakta hai.',
  setup() {
    const sc = K.indoor({ mood: 'night' }); const cam = K.camera(42);
    lift(sc, .85); fill(sc, .5, 1.6, 2.2, 8);
    const tb = K.table({ w: 2, h: .7 }); tb.position.set(-.9, 0, -.4); sc.add(tb);
    sc.add(K.plate(-.9, tb.top, -.4));
    for (let i = 0; i < 4; i++) sc.add(K.ball(.12, [0xd94a3a, 0x5fae44, 0xe8c56a, 0x8a6ff0][i], -.9 + (i % 2 - .5) * .3, tb.top + .12, -.4 + (i < 2 ? -.2 : .2), 0));
    const cal = new T.Group(); cal.position.set(1.6, 1.7, -.6);
    cal.add(K.box(1.8, 1.4, .12, 0xf3ead8, 0, 0, 0));
    for (let i = 0; i < 3; i++) cal.add(K.box(1.6, .16, .13, i === 2 ? 0x5fe0c0 : 0xcfd6d2, 0, .4 - i * .4, .01));
    sc.add(cal);
    return {
      scene: sc, camera: cam, update(t, k) {
        K.dolly(cam, k, [0, 1.6, 4.6], [0, 1.5, 4.0], [0, 1.2, -.4]);
      }
    };
  }
});

// 18. the record: 11 days
S({
  value: '264', status: 'RECORD', statusColor: GOLD, sub: '11 DAYS',
  caption: 'Bina neend ke?<br>Record sirf 11 din.',
  card: '<h4>Longest recorded, no sleep</h4><b>11 days</b><div>264 hours</div>',
  setup() {
    const sc = K.indoor({ mood: 'night' }); const cam = K.camera(42);
    lift(sc, .85); fill(sc, .5, 1.8, 2.2, 9);
    const trophy = new T.Group(); trophy.position.set(0, 1.1, -.6);
    trophy.add(K.cyl(.5, .32, .5, 0xe8c56a, 0, .55, 0, 8, { metalness: .5, roughness: .35 }));
    trophy.add(K.cyl(.28, .4, .18, 0xc9a84a, 0, .22, 0, 8, { metalness: .5, roughness: .4 }));
    trophy.add(K.box(.8, .18, .8, 0x3a2f2a, 0, .09, 0));
    sc.add(trophy);
    const gl = new T.Sprite(new T.SpriteMaterial({ map: glowTex('rgba(232,197,106,1)'), transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .4 }));
    gl.position.set(0, 1.8, -.6); gl.scale.set(4, 4, 1); sc.add(gl);
    return {
      scene: sc, camera: cam, update(t, k) {
        trophy.rotation.y = t * .5; gl.material.opacity = .3 + .15 * Math.sin(t * 3);
        K.dolly(cam, k, [1.8, 1.7, 3.6], [1.2, 1.5, 3.0], [0, 1.35, -.6]);
      }
    };
  }
});

// 19. back to bed
S({
  value: '0', status: 'ASLEEP', sub: 'DAY 0',
  caption: 'Toh agla all-nighter...<br>shayad skip kar do.',
  setup() {
    const R = bedroom({ mood: 'night' }), cam = K.camera(40);
    lift(R.sc, .7); fill(R.sc, .8, 1.7, 1.6, 6);
    const hero = lyingHero(R.sc, 0, .35); hero.parts.head.rotation.x = .1;
    const pl = R.sc.userData && R.sc.userData.pl;
    if (pl) pl.intensity = 9;
    return {
      scene: R.sc, camera: cam, update(t, k) {
        const sleep = K.ramp(t, .2, 1.6);
        hero.parts.eyes.forEach(e => e.scale.y = K.lerp(1, .12, sleep));
        if (pl) pl.intensity = K.lerp(9, 0, sleep);
        K.dolly(cam, k, [.9, 1.2, 2.6], [.5, 1.02, 2.0], [0, .9, -.1]);
      }
    };
  }
});
