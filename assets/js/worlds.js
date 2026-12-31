// Wonder World 2027 — Full-Horizon 3D Environments, Castle, Space Station, Express Train & 7 Planets
window.WWWorlds = (() => {
  'use strict';

  const loader = new THREE.TextureLoader();
  const matCache = {};

  function tex(name, rx = 1, ry = 1) {
    const t = loader.load(window.WW_TEX[name]);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    return t;
  }
  function M(name, o = {}) {
    const k = name + JSON.stringify(o);
    if (matCache[k]) return matCache[k];
    const m = new THREE.MeshStandardMaterial({
      map: tex(name, o.rx || 1, o.ry || 1),
      roughness: o.r ?? 0.78,
      metalness: o.m ?? 0.06,
      emissive: o.em ? new THREE.Color(o.em) : new THREE.Color(0x000000),
      emissiveIntensity: o.ei || 0,
      transparent: !!o.a, opacity: o.a ?? 1,
      side: o.dbl ? THREE.DoubleSide : THREE.FrontSide
    });
    matCache[k] = m; return m;
  }
  const C = (hex, r = 0.7, m = 0.05, em = 0, ei = 0) => new THREE.MeshStandardMaterial({
    color: hex, roughness: r, metalness: m,
    emissive: em ? new THREE.Color(em) : new THREE.Color(0x000000), emissiveIntensity: ei
  });

  function box(p, mat, x, y, z, w, h, d, cast = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z); mesh.castShadow = cast; mesh.receiveShadow = true;
    p.add(mesh); return mesh;
  }
  function cyl(p, mat, x, y, z, rt, rb, h, seg = 12, cast = true) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    mesh.position.set(x, y, z); mesh.castShadow = cast; mesh.receiveShadow = true;
    p.add(mesh); return mesh;
  }
  function cone(p, mat, x, y, z, r, h, seg = 14) {
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat);
    mesh.position.set(x, y, z); mesh.castShadow = true; p.add(mesh); return mesh;
  }

  function makeStarfield(n = 420, rad = 110, size = 1.1, col = 0xfff8dc) {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = Math.sin(v) * Math.cos(u) * rad;
      pos[i * 3 + 1] = Math.abs(Math.cos(v)) * rad * 0.85 + 2;
      pos[i * 3 + 2] = Math.sin(v) * Math.sin(u) * rad;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return new THREE.Points(g, new THREE.PointsMaterial({ color: col, size, map: tex('sparkle'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  }

  function makeFalling(n, spread, minY, maxY, col, sz = 0.42, cz = 0) {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spread;
      pos[i * 3 + 1] = minY + Math.random() * (maxY - minY);
      pos[i * 3 + 2] = cz + (Math.random() - 0.5) * spread;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ color: col, size: sz, map: tex('sparkle'), transparent: true, depthWrite: false }));
    p.userData = { spread, minY, maxY, cz };
    return p;
  }

  function makeTextSprite(text, color = '#ffe388', glow = '#f5a623', scaleW = 7, scaleH = 2.2) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 160;
    const g = c.getContext('2d');
    g.font = '900 104px system-ui, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = glow; g.shadowBlur = 32; g.fillStyle = color;
    g.fillText(text, 256, 84);
    g.shadowBlur = 0; g.fillText(text, 256, 84);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
    s.scale.set(scaleW, scaleH, 1);
    return s;
  }

  function addLotus(p, x, y, z, s = 1) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 16), C(0x289958, 0.7));
    g.add(pad);
    const pMat = C(0xff84bc, 0.45, 0.05, 0xd83278, 0.45);
    const pMat2 = C(0xffcce2, 0.45, 0.05, 0xe86ca4, 0.35);
    for (let ring = 0; ring < 2; ring++) {
      const cnt = ring === 0 ? 8 : 6;
      for (let i = 0; i < cnt; i++) {
        const a = (i / cnt) * Math.PI * 2 + ring * 0.35;
        const pet = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.56, 6), ring === 0 ? pMat : pMat2);
        pet.position.set(Math.cos(a) * (ring === 0 ? 0.36 : 0.2), 0.24 + ring * 0.08, Math.sin(a) * (ring === 0 ? 0.36 : 0.2));
        pet.rotation.z = -Math.cos(a) * (ring === 0 ? 0.95 : 0.52);
        pet.rotation.x = Math.sin(a) * (ring === 0 ? 0.95 : 0.52);
        g.add(pet);
      }
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
    core.position.y = 0.32; g.add(core);
    p.add(g); return g;
  }

  function addFullTree(p, x, z, leafMat, trunkH = 3.2, pine = false, scale = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale);
    cyl(g, M('wood_grain'), 0, trunkH / 2, 0, 0.28, 0.42, trunkH, 8);
    if (pine) {
      cone(g, M(leafMat), 0, trunkH + 1.2, 0, 2.3, 3.0, 9);
      cone(g, M(leafMat), 0, trunkH + 2.6, 0, 1.7, 2.6, 9);
      cone(g, M(leafMat), 0, trunkH + 3.9, 0, 1.0, 2.0, 9);
    } else {
      const m = M(leafMat, { r: 0.72 });
      const s1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.05, 1), m); s1.position.set(0, trunkH + 1.2, 0); s1.castShadow = true; g.add(s1);
      const s2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4, 1), m); s2.position.set(-1.3, trunkH + 0.6, 0.6); g.add(s2);
      const s3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3, 1), m); s3.position.set(1.25, trunkH + 0.7, -0.5); g.add(s3);
    }
    p.add(g); return g;
  }

  function addCollectible(p, x, y, z, color, kind = 'orb') {
    const g = new THREE.Group(); g.position.set(x, y, z);
    const geo = kind === 'star' ? new THREE.OctahedronGeometry(0.45) : (kind === 'tulip' ? new THREE.ConeGeometry(0.32, 0.65, 6) : new THREE.BoxGeometry(0.5, 0.65, 0.5));
    const core = new THREE.Mesh(geo, C(color, 0.2, 0.2, color, 1.4));
    g.add(core);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.65, 0.85, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
    ring.position.y = -y + 0.08; g.add(ring);
    const pl = new THREE.PointLight(color, 1.2, 7); g.add(pl);
    g.userData = { collected: false, baseY: y };
    p.add(g); return g;
  }

  function addMountainRange(p, count, radius, bodyMat, capMat, baseH = 18) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + 0.15;
      const dist = radius + (i % 2) * 10;
      const h = baseH + (i % 3) * 9;
      const r = 14 + (i % 2) * 5;
      const g = new THREE.Group();
      g.position.set(Math.cos(a) * dist, 0, Math.sin(a) * dist);
      cone(g, bodyMat, 0, h * 0.45, 0, r, h, 7);
      if (capMat) cone(g, capMat, 0, h * 0.8, 0, r * 0.42, h * 0.36, 7);
      p.add(g);
    }
  }

  function addFlowers(p, count, radius, colors) {
    const stem = C(0x289942);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, d = 4 + Math.random() * radius;
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      cyl(p, stem, x, 0.2, z, 0.04, 0.05, 0.4, 5, false);
      const col = colors[i % colors.length];
      const f = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), C(col, 0.5, 0, col, 0.15));
      f.position.set(x, 0.46, z); p.add(f);
    }
  }

  // ---------- Express Train Model (Interplanetary!) ----------
  function createExpressTrain() {
    const g = new THREE.Group();
    const red = M('train_steel', { r: 0.3, m: 0.72 });
    const gold = M('gold_marble', { r: 0.25, m: 0.8 });
    const dark = M('station_steel', { r: 0.35, m: 0.75 });
    const win = new THREE.MeshBasicMaterial({ color: 0xffe9a6 });

    // Locomotive
    box(g, red, 0, 1.3, 2.2, 2.4, 2.2, 4.6);
    cyl(g, dark, 0, 1.5, 3.6, 0.95, 0.95, 2.8, 12).rotation.x = Math.PI / 2;
    box(g, gold, 0, 0.35, 2.2, 2.6, 0.24, 4.8);
    // Bright headlight beam
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfff8cc }));
    hl.position.set(0, 1.5, 5.05); g.add(hl);
    // Chimney
    cyl(g, dark, 0, 2.8, 3.9, 0.32, 0.24, 1.0, 10);
    // Passenger coach
    box(g, red, 0, 1.3, -3.2, 2.4, 2.1, 5.2);
    box(g, gold, 0, 2.42, -3.2, 2.55, 0.22, 5.35);
    for (const wz of [-4.8, -3.2, -1.6]) {
      box(g, win, -1.23, 1.5, wz, 0.08, 0.85, 1.0, false);
      box(g, win, 1.23, 1.5, wz, 0.08, 0.85, 1.0, false);
    }
    // Wheels
    for (const wz of [-4.6, -2.0, 0.8, 3.5]) {
      for (const wx of [-1.2, 1.2]) {
        const w = cyl(g, dark, wx, 0.38, wz, 0.38, 0.38, 0.2, 10);
        w.rotation.z = Math.PI / 2;
      }
    }
    return g;
  }

  // ---------- 1. INTRO: Moonlit Lotus Pond + Golden Round Moon + Sakura + Owl + Pigeon ----------
  function buildIntroPond(scene) {
    scene.background = new THREE.Color(0x06091a);
    scene.fog = new THREE.FogExp2(0x0e1432, 0.018);
    const g = new THREE.Group(); scene.add(g);
    g.add(makeStarfield(420, 88, 1.1));

    // Round glowing GOLDEN moon!
    const moon = new THREE.Mesh(new THREE.SphereGeometry(4.8, 28, 24), new THREE.MeshBasicMaterial({ color: 0xffd978 }));
    moon.position.set(0, 13, -34); g.add(moon);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('sparkle'), color: 0xffcb5c, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending }));
    halo.position.copy(moon.position); halo.scale.set(22, 22, 1); g.add(halo);

    // Glossy pond water
    const water = new THREE.Mesh(new THREE.CircleGeometry(18, 40).rotateX(-Math.PI / 2), M('water_pond', { rx: 5, ry: 5, r: 0.14, m: 0.45 }));
    water.receiveShadow = true; g.add(water);
    // Shoreline meadow ring & mossy rocks
    const bank = new THREE.Mesh(new THREE.RingGeometry(11.5, 42, 40).rotateX(-Math.PI / 2), M('sakura_grass', { rx: 10, ry: 10 }));
    bank.position.y = 0.22; bank.receiveShadow = true; g.add(bank);

    // Detailed glowing pink lotuses
    const lotuses = [
      addLotus(g, -3.5, 0.05, 1.8, 1.2), addLotus(g, 3.8, 0.05, 1.2, 1.1),
      addLotus(g, -1.2, 0.05, -2.8, 1.15), addLotus(g, 2.2, 0.05, -3.6, 1.0),
      addLotus(g, 0.1, 0.05, 4.2, 1.25), addLotus(g, -5.2, 0.05, -1.6, 0.95)
    ];

    // Japanese Cherry Blossom trees framing the pond & owl perch tree behind shore!
    addFullTree(g, -8.5, -9.5, 'leaf_sakura', 4.2, false, 1.2);
    addFullTree(g, 8.2, -9.2, 'leaf_sakura', 4.0, false, 1.15);
    addFullTree(g, -12.5, -2.0, 'leaf_sakura', 3.8, false, 1.1);
    addFullTree(g, 12.0, -2.5, 'leaf_sakura', 3.8, false, 1.1);

    // Swirling wind-blown sakura petals
    const petals = makeFalling(180, 32, 0.2, 13, 0xffb3d4, 0.42, -2); g.add(petals);
    const owl = window.WWChars.createOwl(); owl.position.set(-8.2, 5.2, -8.6); g.add(owl);
    const pigeon = window.WWChars.createPigeon(); pigeon.position.set(16, 12, -16); pigeon.visible = false; g.add(pigeon);

    return { group: g, owl, pigeon, lotuses, petals, moon, water };
  }

  // ---------- 2. DISNEY-STYLE FAIRY-TALE CASTLE INTRO ----------
  function buildCastleIntro(scene) {
    scene.background = new THREE.Color(0x132056);
    scene.fog = new THREE.FogExp2(0x1e2c6b, 0.012);
    const g = new THREE.Group(); scene.add(g);
    g.add(makeStarfield(480, 100, 1.2));

    // Reflecting moat
    const moat = new THREE.Mesh(new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), M('water_pond', { rx: 12, ry: 12, r: 0.12, m: 0.5 }));
    g.add(moat);
    // Stone castle island & drawbridge
    cyl(g, M('plaza_stone', { rx: 4, ry: 2 }), 0, 0.6, -12, 13, 14, 1.4, 24);
    box(g, M('wood_grain'), 0, 0.7, 3.5, 4.4, 0.4, 10);

    // Grand Ivory Castle with Sapphire Conical Turrets, Gold Spires & Glowing Stained Glass!
    const iv = M('castle_ivory', { rx: 2, ry: 2, r: 0.5 });
    const bl = M('castle_blue', { rx: 2, ry: 2, r: 0.35, m: 0.25 });
    const gd = M('gold_marble', { r: 0.2, m: 0.85, em: 0xffc857, ei: 0.25 });
    const sg = M('stained_glass', { em: 0xffcc66, ei: 1.2 });

    // Main Keep
    box(g, iv, 0, 6.2, -12, 12, 11, 8);
    // Central grand archway gate
    box(g, C(0x281834), 0, 3.1, -7.9, 3.2, 4.8, 0.4, false);
    box(g, gd, 0, 5.6, -7.85, 3.8, 0.45, 0.5);
    // Big stained glass rose window!
    cyl(g, sg, 0, 8.2, -7.9, 1.6, 1.6, 0.2, 20).rotation.x = Math.PI / 2;

    // 7 Towering Turrets & Sapphire Spires!
    const towers = [
      [0, 14.5, -12, 2.2, 13, 7.5],
      [-4.2, 11.5, -10.5, 1.4, 10, 5.4],
      [4.2, 11.5, -10.5, 1.4, 10, 5.4],
      [-6.8, 8.2, -9.2, 1.3, 8, 4.4],
      [6.8, 8.2, -9.2, 1.3, 8, 4.4],
      [-7.6, 6.5, -14.2, 1.2, 6, 4.0],
      [7.6, 6.5, -14.2, 1.2, 6, 4.0]
    ];
    for (const [tx, ty, tz, tr, th, sh] of towers) {
      cyl(g, iv, tx, ty - th * 0.45, tz, tr, tr * 1.05, th, 16);
      cone(g, bl, tx, ty + sh * 0.35, tz, tr * 1.28, sh, 16);
      cyl(g, gd, tx, ty + sh * 0.85, tz, 0.08, 0.22, 1.8, 8);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.32), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
      star.position.set(tx, ty + sh * 0.85 + 1.0, tz); g.add(star);
      // Warm glowing castle windows
      box(g, sg, tx, ty - 1.5, tz + tr * 0.96, 0.6, 1.15, 0.14, false);
    }

    // Sweeping Golden Disney-Style Shooting-Star Arc!
    const arcPts = [];
    for (let i = 0; i < 65; i++) {
      const t = i / 64;
      arcPts.push(new THREE.Vector3(-18 + t * 36, 9 + Math.sin(t * Math.PI) * 14, -7.5));
    }
    const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPts);
    const arcLine = new THREE.Line(arcGeo, new THREE.LineBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.9 }));
    g.add(arcLine);
    const comet = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('sparkle'), color: 0xfff3a8, transparent: true, blending: THREE.AdditiveBlending }));
    comet.scale.set(5.5, 5.5, 1); g.add(comet);

    // Celebratory sparkles & ambient glow
    const fx = makeFalling(160, 42, 4, 26, 0xffe066, 0.55, -12); g.add(fx);
    const light = new THREE.PointLight(0xffcf6e, 3.2, 45); light.position.set(0, 12, 2); g.add(light);

    return { group: g, arcPts, comet, fx };
  }

  // ---------- 3. SPACE STATION & PLANETARY SYSTEM HUB ----------
  function buildSpaceHub(scene, onSelect) {
    scene.background = new THREE.Color(0x030616);
    scene.fog = new THREE.FogExp2(0x060a22, 0.005);
    const g = new THREE.Group(); scene.add(g);
    g.add(makeStarfield(720, 150, 1.35));

    // Swirling colorful nebula clouds
    const nebCols = [0x9b4dff, 0x22d3ee, 0xff5ca8, 0x4361ee];
    for (let i = 0; i < 8; i++) {
      const n = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('nebula_glow'), color: nebCols[i % 4], transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
      const a = (i / 8) * Math.PI * 2;
      n.position.set(Math.cos(a) * 58, 12 + (i % 3) * 14, Math.sin(a) * 58 - 10);
      n.scale.set(62, 44, 1); g.add(n);
    }

    // Grand Starlight Central Train Station Platform!
    cyl(g, M('station_steel', { rx: 4, ry: 4, m: 0.55, r: 0.4 }), 0, -0.5, 0, 13, 14, 1.2, 24);
    box(g, M('plaza_stone', { rx: 4, ry: 4 }), 0, 0.12, 0, 16, 0.24, 12);
    // Glowing arched roof trusses
    for (const ax of [-6, -2, 2, 6]) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.2, 8, 24, Math.PI), M('gold_marble', { m: 0.8 }));
      arch.position.set(ax, 0.2, 0); arch.rotation.y = Math.PI / 2; g.add(arch);
    }
    const stSign = makeTextSprite('STARLIGHT STATION', '#ffe388', '#4361ee', 8.5, 2.0);
    stSign.position.set(0, 6.8, -4.5); g.add(stSign);

    // Waiting Interplanetary Express Train at platform!
    const train = createExpressTrain();
    train.position.set(-1.5, 0.25, -4.0); train.rotation.y = Math.PI / 2;
    g.add(train);

    // Floating 3D Planets orbiting around Space Station!
    const planetDefs = [
      { id: 'japan', col: 0xff85b8, x: -24, y: 5, z: -20, r: 3.4, ring: 0xffd1e5 },
      { id: 'lapland', col: 0x6ef0d2, x: 24, y: 7, z: -18, r: 3.2, ring: 0xb28dff },
      { id: 'kazakhstan', col: 0x52c46b, x: -30, y: -1, z: 6, r: 3.0, ring: 0xfff3a8 },
      { id: 'kashmir', col: 0xffa94d, x: 30, y: 1, z: 8, r: 3.1, ring: 0xff7b9c },
      { id: 'ladakh', col: 0x22b8cf, x: -16, y: 11, z: -34, r: 3.0, ring: 0xe6a85c },
      { id: 'darjeeling', col: 0x3ec456, x: 18, y: 12, z: -32, r: 3.1, ring: 0xffd43b },
      { id: 'planet2027', col: 0xffd43b, x: 0, y: 14, z: -42, r: 4.0, ring: 0xff85b8 }
    ];
    const planets = [];
    for (const pd of planetDefs) {
      const pg = new THREE.Group(); pg.position.set(pd.x, pd.y, pd.z);
      const sp = new THREE.Mesh(new THREE.SphereGeometry(pd.r, 24, 20), C(pd.col, 0.55, 0.1, pd.col, 0.25));
      pg.add(sp);
      const ring = new THREE.Mesh(new THREE.RingGeometry(pd.r * 1.25, pd.r * 1.65, 28).rotateX(-1.25), new THREE.MeshBasicMaterial({ color: pd.ring, side: THREE.DoubleSide, transparent: true, opacity: 0.58 }));
      pg.add(ring);
      // Glowing rail beam from station to planet!
      const pts = [new THREE.Vector3(0, 0.4, -4), new THREE.Vector3(pd.x * 0.5, pd.y * 0.5 + 3, pd.z * 0.5), new THREE.Vector3(pd.x, pd.y, pd.z)];
      const curve = new THREE.QuadraticBezierCurve3(...pts);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.12, 6, false), new THREE.MeshBasicMaterial({ color: pd.col, transparent: true, opacity: 0.45 }));
      g.add(tube);
      const lbl = makeTextSprite(pd.id === 'planet2027' ? '2027 ★' : pd.id.toUpperCase(), '#ffffff', '#' + pd.col.toString(16).padStart(6, '0'), 6.0, 1.5);
      lbl.position.y = pd.r + 1.9; pg.add(lbl);
      g.add(pg); planets.push({ mesh: pg, id: pd.id });
    }
    return { group: g, planets, train };
  }

  // ---------- 4. INTERPLANETARY SPACE TRAIN RIDE ----------
  function buildTrainRide(scene) {
    scene.background = new THREE.Color(0x030516);
    scene.fog = new THREE.FogExp2(0x090826, 0.008);
    const g = new THREE.Group(); scene.add(g);
    g.add(makeStarfield(650, 120, 1.6));
    const neb = makeFalling(140, 48, -10, 26, 0x8a5cf6, 2.8, -10); g.add(neb);
    const neb2 = makeFalling(100, 44, -8, 22, 0x22d3ee, 2.4, -15); g.add(neb2);

    // Glowing rainbow-gold rail stretching into cosmos
    for (const rx of [-0.9, 0.9]) box(g, M('gold_marble', { em: 0xffd27a, ei: 0.9 }), rx, 0, -10, 0.22, 0.2, 95, false);
    const train = createExpressTrain();
    train.position.set(0, 0.1, 0);
    g.add(train);
    return { group: g, train, neb, neb2 };
  }

  // ---------- 5. FULL-HORIZON PLANET ENVIRONMENTS ----------
  function buildPlanet(scene, id) {
    const g = new THREE.Group(); scene.add(g);
    const meta = { collectibles: [], animals: [], particles: [], special: {} };
    const worldSize = 180;

    if (id === 'japan') {
      scene.background = new THREE.Color(0xffd6e6);
      scene.fog = new THREE.FogExp2(0xffe6f0, 0.011);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(worldSize, worldSize).rotateX(-Math.PI / 2), M('sakura_grass', { rx: 28, ry: 28 }));
      gr.receiveShadow = true; g.add(gr);
      // Giant snow-capped Mt. Fuji towering over the whole horizon!
      cone(g, C(0x4b5c8a, 0.8), 0, 26, -68, 42, 54, 18);
      cone(g, M('snow_crystal'), 0, 43, -68, 17, 22, 18);
      // Koi river + crimson bridge
      const river = new THREE.Mesh(new THREE.PlaneGeometry(180, 12).rotateX(-Math.PI / 2), M('water_lake', { rx: 24, ry: 2, r: 0.12, m: 0.45 }));
      river.position.set(0, 0.06, -12); g.add(river);
      box(g, M('torii_red'), 0, 0.9, -12, 4.4, 0.35, 13.5);
      // 5-story Japanese Pagoda!
      for (let i = 0; i < 5; i++) {
        box(g, M('shoji', { em: 0xffd27a, ei: 0.45 }), 12, 2.0 + i * 3.0, -24, 6.2 - i * 0.7, 2.0, 6.2 - i * 0.7);
        box(g, M('roof_slate'), 12, 3.2 + i * 3.0, -24, 8.2 - i * 0.8, 0.65, 8.2 - i * 0.8);
      }
      cone(g, M('gold_marble'), 12, 18.2, -24, 0.45, 3.8, 8);
      // Grand Torii Gate Avenue!
      for (const tz of [4, -2, -20]) {
        const tm = M('torii_red');
        box(g, tm, -3.2, 3.2, tz, 0.65, 6.4, 0.65); box(g, tm, 3.2, 3.2, tz, 0.65, 6.4, 0.65);
        box(g, tm, 0, 6.4, tz, 8.8, 0.65, 0.9); box(g, tm, 0, 5.1, tz, 7.0, 0.42, 0.55);
      }
      // Sakura forest & bamboo grove
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2, d = 14 + (i % 3) * 8;
        addFullTree(g, Math.cos(a) * d, Math.sin(a) * d - 4, 'leaf_sakura', 3.4, false, 1.15);
      }
      for (let i = 0; i < 12; i++) cyl(g, M('bamboo'), -15 - (i % 4) * 1.4, 4, 4 + Math.floor(i / 4) * 2, 0.22, 0.26, 8, 6);
      addFlowers(g, 45, 22, [0xff85c0, 0xffffff, 0xffb3d4]);
      const shiba = window.WWChars.createShiba(); shiba.position.set(4, 0, 2); g.add(shiba); meta.animals.push(shiba);
      meta.particles.push({ pts: makeFalling(220, 52, 0.2, 14, 0xffb6d8, 0.48), fall: true });
      [[-8, 2], [9, 6], [-12, -22], [11, -18], [0, -24]].forEach(([x, z]) => meta.collectibles.push(addCollectible(g, x, 1.4, z, 0xff9ec7, 'lantern')));
      meta.taskIcon = '🏮'; meta.bg = 0xffd6e6; meta.bgm = 'japan';
    } else if (id === 'lapland') {
      scene.background = new THREE.Color(0x091638);
      scene.fog = new THREE.FogExp2(0x10224e, 0.011);
      g.add(makeStarfield(520, 105, 1.2));
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(worldSize, worldSize).rotateX(-Math.PI / 2), M('snow_crystal', { rx: 28, ry: 28 }));
      gr.receiveShadow = true; g.add(gr);
      // Huge billowing multi-color Aurora Borealis spanning the whole sky!
      const auroras = [];
      for (let i = 0; i < 3; i++) {
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(140, 22, 36, 1), new THREE.MeshBasicMaterial({ color: [0x38f5b8, 0x38c9ff, 0xc96bff][i], transparent: true, opacity: 0.42, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
        mesh.position.set(0, 24 + i * 5, -36 - i * 8); g.add(mesh); auroras.push(mesh);
      }
      meta.special.auroras = auroras;
      // Timber log cabin village with glowing windows!
      for (const [cx, cz] of [[-8, -14], [9, -18]]) {
        box(g, M('cabin_log'), cx, 2.2, cz, 7.2, 4.4, 5.4);
        cone(g, M('snow_crystal'), cx, 5.6, cz, 5.6, 3.0, 4).rotation.y = Math.PI / 4;
        box(g, C(0xffe066, 0.3, 0, 0xffaa00, 1.8), cx - 1.8, 2.2, cz + 2.75, 1.4, 1.3, 0.12, false);
        box(g, C(0xffe066, 0.3, 0, 0xffaa00, 1.8), cx + 1.8, 2.2, cz + 2.75, 1.4, 1.3, 0.12, false);
      }
      // Glowing festive pine tree
      addFullTree(g, 0, -14, 'leaf_spruce', 2.0, true, 1.8);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2, d = 16 + (i % 3) * 8;
        addFullTree(g, Math.cos(a) * d, Math.sin(a) * d - 2, 'leaf_spruce', 3.0, true, 1.35);
      }
      // Reindeer & Arctic Fox!
      const deer = window.WWChars.createReindeer(); deer.position.set(-4.5, 0, -2); g.add(deer); meta.animals.push(deer);
      const fox = window.WWChars.createArcticFox(); fox.position.set(5.5, 0, 3); g.add(fox); meta.animals.push(fox);
      meta.particles.push({ pts: makeFalling(260, 56, 0.2, 16, 0xffffff, 0.44), fall: true });
      [[-6, 4], [8, 2], [-14, -8], [14, -8], [0, -20]].forEach(([x, z]) => meta.collectibles.push(addCollectible(g, x, 1.5, z, 0x6ef5d2, 'star')));
      meta.taskIcon = '⭐'; meta.bg = 0x091638; meta.bgm = 'lapland';
    } else if (id === 'kazakhstan') {
      scene.background = new THREE.Color(0x6ebdf8);
      scene.fog = new THREE.FogExp2(0xb8e0ff, 0.009);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(worldSize, worldSize).rotateX(-Math.PI / 2), M('steppe_grass', { rx: 28, ry: 28 }));
      gr.receiveShadow = true; g.add(gr);
      addMountainRange(g, 14, 56, M('roof_slate'), M('snow_crystal'), 24);
      const lake = new THREE.Mesh(new THREE.CircleGeometry(14, 32).rotateX(-Math.PI / 2), M('water_turq', { rx: 5, ry: 5, r: 0.14, m: 0.45 }));
      lake.position.set(-10, 0.07, -14); g.add(lake);
      // Traditional Yurt village!
      for (const [yx, yz] of [[8, -10], [16, -15], [12, -2]]) {
        cyl(g, M('yurt_felt', { rx: 2, ry: 1 }), yx, 1.6, yz, 3.2, 3.2, 3.2, 18);
        cone(g, M('yurt_felt'), yx, 4.1, yz, 3.4, 2.0, 18);
        box(g, M('torii_red'), yx, 1.1, yz + 3.15, 1.3, 2.2, 0.25);
      }
      addFlowers(g, 60, 26, [0xffd43b, 0x74c0fc, 0xffffff, 0xff8787]);
      const h1 = window.WWChars.createHorse(); h1.position.set(-5, 0, -1); g.add(h1); meta.animals.push(h1);
      const h2 = window.WWChars.createHorse(); h2.position.set(-8, 0, 5); g.add(h2); meta.animals.push(h2);
      [[-4, -6], [6, -4], [14, -9], [-12, 4], [2, -16]].forEach(([x, z]) => meta.collectibles.push(addCollectible(g, x, 1.3, z, 0xffd43b, 'star')));
      meta.taskIcon = '🔥'; meta.bg = 0x6ebdf8; meta.bgm = 'india_hills';
    } else if (id === 'kashmir') {
      scene.background = new THREE.Color(0xffb48e);
      scene.fog = new THREE.FogExp2(0xffcfb8, 0.01);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(worldSize, worldSize).rotateX(-Math.PI / 2), M('steppe_grass', { rx: 28, ry: 28 }));
      gr.receiveShadow = true; g.add(gr);
      addMountainRange(g, 14, 58, M('roof_slate'), M('snow_crystal'), 22);
      const lake = new THREE.Mesh(new THREE.PlaneGeometry(140, 26).rotateX(-Math.PI / 2), M('water_lake', { rx: 14, ry: 4, r: 0.14, m: 0.45 }));
      lake.position.set(0, 0.07, -18); g.add(lake);
      // Detailed Shikara boats & Houseboat!
      for (const [bx, col] of [[-6, 0xff5e7e], [6, 0xffb703]]) {
        const sh = new THREE.Group(); sh.position.set(bx, 0.2, -14);
        box(sh, M('wood_grain'), 0, 0.2, 0, 4.4, 0.45, 1.5);
        box(sh, C(col, 0.5), 0, 1.1, 0, 2.5, 0.9, 1.4);
        g.add(sh); meta.animals.push(sh);
      }
      // Massive terraced rainbow tulip gardens!
      const tCols = [0xff3b6b, 0xff922b, 0xffd43b, 0xff85c0, 0xb197fc];
      for (let r = 0; r < 5; r++) {
        for (let x = -12; x <= 12; x += 2.2) {
          const f = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 6), C(tCols[r], 0.4, 0, tCols[r], 0.2));
          f.position.set(x, 0.45, -1 + r * 2.4); g.add(f);
        }
      }
      // Golden autumn Chinar trees!
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2, d = 20 + (i % 2) * 8;
        addFullTree(g, Math.cos(a) * d, Math.sin(a) * d + 2, 'leaf_chinar', 4.0, false, 1.35);
      }
      const swan = window.WWChars.createSwan(); swan.position.set(0, 0.22, -12); g.add(swan); meta.animals.push(swan);
      [[-9, 2], [9, 2], [0, 6], [-11, 8], [11, 8]].forEach(([x, z]) => meta.collectibles.push(addCollectible(g, x, 1.3, z, 0xff6fa8, 'tulip')));
      meta.taskIcon = '🌷'; meta.bg = 0xffb48e; meta.bgm = 'india_hills';
    } else if (id === 'ladakh') {
      scene.background = new THREE.Color(0x2d7ef2);
      scene.fog = new THREE.FogExp2(0x78b4f8, 0.009);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(worldSize, worldSize).rotateX(-Math.PI / 2), M('sandstone_strata', { rx: 24, ry: 24 }));
      gr.receiveShadow = true; g.add(gr);
      addMountainRange(g, 14, 58, M('sandstone_strata'), M('snow_crystal'), 24);
      // Vast crystal-turquoise Pangong Lake!
      const lake = new THREE.Mesh(new THREE.PlaneGeometry(160, 28).rotateX(-Math.PI / 2), M('water_turq', { rx: 16, ry: 4, r: 0.12, m: 0.48 }));
      lake.position.set(0, 0.08, -20); g.add(lake);
      // Detailed White & Gold Buddhist Gompa / Stupa
      const st = new THREE.Group(); st.position.set(-10, 0, -4);
      box(st, M('snow_crystal'), 0, 1.4, 0, 6.2, 2.8, 6.2);
      box(st, M('snow_crystal'), 0, 3.8, 0, 4.2, 2.4, 4.2);
      cyl(st, M('gold_marble'), 0, 6.2, 0, 0.35, 1.2, 3.2, 12);
      g.add(st);
      // Fluttering rainbow prayer flags!
      const fCols = [0x339af0, 0xffffff, 0xff4f4f, 0x38b000, 0xffd43b];
      const flags = [];
      for (let i = 0; i < 16; i++) {
        const fl = box(g, C(fCols[i % 5]), -12 + i * 1.6, 5.8, -6, 0.9, 1.1, 0.08, false);
        flags.push(fl);
      }
      meta.special.flags = flags;
      const yak = window.WWChars.createYak(); yak.position.set(7, 0, -2); g.add(yak); meta.animals.push(yak);
      [[-5, -2], [-15, -2], [-10, 4]].forEach(([x, z]) => meta.collectibles.push(addCollectible(g, x, 1.4, z, 0xffd43b, 'star')));
      meta.taskIcon = '🎡'; meta.bg = 0x2d7ef2; meta.bgm = 'india_hills';
    } else if (id === 'darjeeling') {
      scene.background = new THREE.Color(0x88ccff);
      scene.fog = new THREE.FogExp2(0xc4e6ff, 0.011);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(worldSize, worldSize).rotateX(-Math.PI / 2), M('tea_rows', { rx: 22, ry: 22 }));
      gr.receiveShadow = true; g.add(gr);
      addMountainRange(g, 14, 62, M('roof_slate'), M('snow_crystal'), 26); // Kanchenjunga!
      // Terraced rolling tea ridges
      for (let r = -2; r <= 2; r++) box(g, M('tea_rows', { rx: 8, ry: 1 }), r * 12, 0.9, -12 - Math.abs(r) * 2, 10, 1.8, 3.2);
      // Moving colorful Darjeeling Himalayan Toy Train!
      const tt = createExpressTrain(); tt.scale.setScalar(0.68); g.add(tt); meta.special.toyTrain = tt;
      const trackRing = new THREE.Mesh(new THREE.RingGeometry(11, 12.2, 40).rotateX(-Math.PI / 2), M('plaza_stone'));
      trackRing.position.set(0, 0.06, -4); g.add(trackRing);
      // Cozy tea bungalow
      box(g, M('castle_ivory'), 0, 2.2, -24, 9, 4.4, 6);
      cone(g, M('torii_red'), 0, 5.5, -24, 7.2, 2.6, 4).rotation.y = Math.PI / 4;
      addFlowers(g, 50, 24, [0xff4d6d, 0xffd43b, 0xff922b]);
      [[-8, 0], [8, 0], [-6, -12], [6, -12], [0, -17]].forEach(([x, z]) => meta.collectibles.push(addCollectible(g, x, 1.4, z, 0xffe066, 'star')));
      meta.taskIcon = '🍵'; meta.bg = 0x88ccff; meta.bgm = 'india_hills';
    } else {
      // PLANET 2027 — Ramakrishna Mandir Riverside New Year Finale!
      scene.background = new THREE.Color(0x060b24);
      scene.fog = new THREE.FogExp2(0x10183a, 0.012);
      g.add(makeStarfield(560, 110, 1.25));
      const moon = new THREE.Mesh(new THREE.SphereGeometry(4.4, 24, 20), new THREE.MeshBasicMaterial({ color: 0xffe8a8 }));
      moon.position.set(16, 18, -38); g.add(moon);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(worldSize, worldSize).rotateX(-Math.PI / 2), M('steppe_grass', { rx: 24, ry: 24 }));
      gr.receiveShadow = true; g.add(gr);
      const river = new THREE.Mesh(new THREE.PlaneGeometry(180, 26).rotateX(-Math.PI / 2), M('water_pond', { rx: 22, ry: 4, r: 0.14, m: 0.5 }));
      river.position.set(0, 0.08, -16); g.add(river);
      // Modest Ramakrishna Mandir silhouette!
      const m = new THREE.Group(); m.position.set(0, 0, -32);
      box(m, M('terracotta_carved'), 0, 3.2, 0, 9.0, 6.4, 6.5);
      box(m, M('terracotta_carved'), 0, 7.6, 0, 5.8, 3.2, 4.4);
      cone(m, M('terracotta_carved'), 0, 11.4, 0, 2.8, 4.6, 8);
      cyl(m, M('gold_marble', { em: 0xffd268, ei: 1.4 }), 0, 14.2, 0, 0.25, 0.5, 1.6, 8);
      g.add(m);
      // Barricade fence along riverside
      const rail = C(0x464d5e, 0.5, 0.6);
      for (let x = -22; x <= 22; x += 2.5) box(g, rail, x, 0.9, -3.2, 0.22, 1.8, 0.22);
      box(g, rail, 0, 1.5, -3.2, 46, 0.16, 0.16);
      box(g, rail, 0, 0.9, -3.2, 46, 0.16, 0.16);
      // Modest sitting bench + shade tree + side trees!
      box(g, M('wood_grain'), 0, 0.65, -1.2, 4.2, 0.25, 1.0);
      box(g, M('wood_grain'), -1.6, 0.32, -1.2, 0.28, 0.65, 0.8);
      box(g, M('wood_grain'), 1.6, 0.32, -1.2, 0.28, 0.65, 0.8);
      addFullTree(g, 5.6, 1.6, 'leaf_oak', 4.5, false, 1.3);
      addFullTree(g, -9, -1.5, 'leaf_oak', 4.0, false, 1.2);
      addFullTree(g, 11, -1.8, 'leaf_oak', 4.0, false, 1.2);
      // Giant glowing 2026 -> dissolve -> 2027!
      const s26 = makeTextSprite('2026', '#ffe8a8', '#f6c453', 14, 4.4); s26.position.set(0, 9.5, -18); g.add(s26);
      const s27 = makeTextSprite('2027', '#ffd95e', '#ffaa00', 16, 5.0); s27.position.set(0, 10.5, -18); s27.visible = false; g.add(s27);
      const goldSparks = makeFalling(280, 26, 0.3, 18, 0xffd95e, 0.52, -18); g.add(goldSparks);
      meta.special.s26 = s26; meta.special.s27 = s27; meta.particles.push({ pts: goldSparks, fall: true });
      meta.taskIcon = '🎆'; meta.bg = 0x060b24; meta.bgm = 'newyear_2027';
    }

    meta.group = g;
    return meta;
  }

  return {
    M, C, makeTextSprite, buildIntroPond, buildCastleIntro, buildSpaceHub, buildTrainRide, buildPlanet
  };
})();
