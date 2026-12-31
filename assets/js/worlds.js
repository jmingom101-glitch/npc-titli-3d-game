// Wonder World 2027 v6.0 — High-Detail Minecraft-Crafted Planets, Grand Starlight Station & Star-Fantasy Space
window.WWWorlds = (() => {
  'use strict';

  const loader = new THREE.TextureLoader();
  const matCache = {};
  function tex(name, rx = 1, ry = 1, pixel = false) {
    const t = loader.load(window.WW_TEX[name]);
    t.colorSpace = THREE.SRGBColorSpace;
    if (pixel) t.magFilter = THREE.NearestFilter;
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    return t;
  }
  function M(name, o = {}) {
    const k = name + JSON.stringify(o);
    if (matCache[k]) return matCache[k];
    const m = new THREE.MeshStandardMaterial({
      map: tex(name, o.rx || 1, o.ry || 1, !!o.pixel),
      roughness: o.r ?? 0.78, metalness: o.m ?? 0.05,
      emissive: o.em ? new THREE.Color(o.em) : new THREE.Color(0x000000),
      emissiveIntensity: o.ei || 0,
      transparent: !!o.a, opacity: o.a ?? 1,
      side: o.dbl ? THREE.DoubleSide : THREE.FrontSide
    });
    matCache[k] = m; return m;
  }
  const C = (hex, r = 0.72, m = 0.06, em = 0, ei = 0) => new THREE.MeshStandardMaterial({
    color: hex, roughness: r, metalness: m,
    emissive: em ? new THREE.Color(em) : new THREE.Color(0x000000), emissiveIntensity: ei
  });

  const box = (p, mat, x, y, z, w, h, d, cast = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m;
  };
  const cyl = (p, mat, x, y, z, rt, rb, h, seg = 12, cast = true) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m;
  };
  const cone = (p, mat, x, y, z, r, h, seg = 14) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat);
    m.position.set(x, y, z); m.castShadow = true; p.add(m); return m;
  };

  // ---------- Glowing Star-Fantasy Galaxy Sky Dome ----------
  function makeFantasySpaceDome() {
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: { uTime: { value: 0 } },
      vertexShader: `varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        varying vec3 vPos;
        uniform float uTime;
        void main() {
          vec3 d = normalize(vPos);
          float h = d.y * 0.5 + 0.5;
          float band = exp(-pow((d.y - 0.15 * sin(d.x * 3.0 + uTime * 0.08)) * 3.6, 2.0));
          float swirl = 0.5 + 0.5 * sin(d.x * 4.5 + d.z * 3.5 + uTime * 0.12);
          vec3 deep = vec3(0.03, 0.04, 0.14);
          vec3 indigo = vec3(0.16, 0.08, 0.36);
          vec3 rose = vec3(0.55, 0.16, 0.48);
          vec3 cyan = vec3(0.10, 0.56, 0.72);
          vec3 col = mix(deep, indigo, smoothstep(0.0, 0.85, h));
          col += band * mix(rose, cyan, swirl) * 0.58;
          col += pow(max(0.0, band), 2.5) * vec3(0.95, 0.82, 0.55) * 0.25;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(165, 32, 24), mat);
    return dome;
  }

  function makeStarfield(n = 520, rad = 115, size = 1.2, col = 0xfff8dc) {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = Math.random() * Math.PI * 2, v = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = Math.sin(v) * Math.cos(u) * rad;
      pos[i * 3 + 1] = Math.abs(Math.cos(v)) * rad * 0.88 + 1;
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
    p.userData = { spread, minY, maxY, cz }; return p;
  }

  function makeSign(text, bg, border, fg, w = 512, h = 140, fs = 58) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border) { g.strokeStyle = border; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); }
    g.fillStyle = fg; g.font = `900 ${fs}px 'Courier New', monospace`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeTextSprite(text, color = '#ffe388', glow = '#f5a623', scaleW = 7, scaleH = 2.2) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 160;
    const g = c.getContext('2d');
    g.font = '900 96px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = glow; g.shadowBlur = 28; g.fillStyle = color; g.fillText(text, 256, 84);
    g.shadowBlur = 0; g.fillText(text, 256, 84);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
    s.scale.set(scaleW, scaleH, 1); return s;
  }

  // Detailed Minecraft-crafted layered voxel Sakura Tree!
  function addVoxelSakura(p, x, z, h = 4, scale = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale);
    const log = M('wood_grain');
    for (let i = 0; i < h; i++) box(g, log, 0, i + 0.5, 0, 0.9, 1.0, 0.9);
    // Angled upper branch!
    box(g, log, 0.7, h + 0.1, 0, 0.7, 0.7, 0.7);
    const sk = M('sakura_voxel', { pixel: true, r: 0.8 });
    // Multi-tier wide drooping Minecraft blossom crown
    box(g, sk, 0.2, h + 0.8, 0, 5.2, 1.1, 4.8);
    box(g, sk, 0.2, h + 1.8, 0, 4.0, 1.0, 3.8);
    box(g, sk, 0.1, h + 2.6, 0, 2.2, 0.8, 2.2);
    // Drooping blossom clusters
    for (const [dx, dz] of [[-2.2, 2.0], [2.4, 2.0], [-2.0, -2.0], [2.3, -1.9]]) {
      box(g, sk, dx, h + 0.1, dz, 0.9, 0.8, 0.9);
    }
    p.add(g); return g;
  }

  function addFullTree(p, x, z, leafMat, trunkH = 3.4, pine = false, scale = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale);
    box(g, M('wood_grain'), 0, trunkH / 2, 0, 0.75, trunkH, 0.75);
    const lm = M(leafMat, { r: 0.78 });
    if (pine) {
      box(g, lm, 0, trunkH + 0.4, 0, 4.2, 1.4, 4.2);
      box(g, lm, 0, trunkH + 1.7, 0, 3.1, 1.4, 3.1);
      box(g, lm, 0, trunkH + 2.9, 0, 2.0, 1.2, 2.0);
      box(g, lm, 0, trunkH + 3.9, 0, 1.0, 1.0, 1.0);
    } else {
      box(g, lm, 0, trunkH + 0.7, 0, 4.4, 1.6, 4.4);
      box(g, lm, 0, trunkH + 2.0, 0, 2.8, 1.2, 2.8);
    }
    p.add(g); return g;
  }

  function addToroLantern(p, x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const st = M('plaza_stone');
    box(g, st, 0, 0.25, 0, 1.1, 0.5, 1.1);
    box(g, st, 0, 1.1, 0, 0.5, 1.2, 0.5);
    box(g, C(0xffe082, 0.3, 0, 0xffaa33, 1.6), 0, 2.0, 0, 0.65, 0.65, 0.65, false);
    box(g, st, 0, 2.55, 0, 1.25, 0.35, 1.25);
    box(g, st, 0, 2.85, 0, 0.45, 0.28, 0.45);
    p.add(g);
  }

  function addLotus(p, x, y, z, s = 1) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s);
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 16), C(0x289958, 0.7)));
    const pMat = C(0xff84bc, 0.42, 0.05, 0xd83278, 0.5);
    const pMat2 = C(0xffd0e5, 0.42, 0.05, 0xe86ca4, 0.38);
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
    core.position.y = 0.32; g.add(core); p.add(g); return g;
  }

  function addCollectible(p, x, y, z, color, kind = 'orb') {
    const g = new THREE.Group(); g.position.set(x, y, z);
    const geo = kind === 'star' ? new THREE.OctahedronGeometry(0.46) : (kind === 'tulip' ? new THREE.ConeGeometry(0.32, 0.65, 6) : new THREE.BoxGeometry(0.5, 0.65, 0.5));
    g.add(new THREE.Mesh(geo, C(color, 0.2, 0.2, color, 1.5)));
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.65, 0.85, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.58, side: THREE.DoubleSide }));
    ring.position.y = -y + 0.08; g.add(ring);
    g.add(new THREE.PointLight(color, 1.2, 7));
    g.userData = { collected: false, baseY: y }; p.add(g); return g;
  }

  function addMountainRange(p, count, radius, bodyMat, capMat, baseH = 22) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + 0.12;
      const dist = radius + (i % 2) * 9;
      const h = baseH + (i % 3) * 9;
      const r = 14 + (i % 2) * 6;
      const g = new THREE.Group(); g.position.set(Math.cos(a) * dist, 0, Math.sin(a) * dist);
      cone(g, bodyMat, 0, h * 0.45, 0, r, h, 7);
      if (capMat) cone(g, capMat, 0, h * 0.8, 0, r * 0.44, h * 0.36, 7);
      p.add(g);
    }
  }

  function createExpressTrain() {
    const g = new THREE.Group();
    const red = M('train_steel', { r: 0.26, m: 0.72 });
    const gold = M('gold_marble', { r: 0.22, m: 0.85 });
    const dark = M('station_steel', { r: 0.32, m: 0.75 });
    const win = new THREE.MeshBasicMaterial({ color: 0xffebb0 });

    // Detailed locomotive
    box(g, red, 0, 1.4, 2.4, 2.5, 2.3, 4.8);
    cyl(g, dark, 0, 1.65, 3.85, 1.0, 1.0, 2.8, 14).rotation.x = Math.PI / 2;
    box(g, gold, 0, 0.38, 2.4, 2.7, 0.28, 5.0);
    box(g, gold, 0, 2.6, 1.1, 2.65, 0.22, 2.3);
    box(g, win, 0, 1.9, 1.2, 2.58, 0.8, 1.6, false);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfff8cc }));
    hl.position.set(0, 1.65, 5.3); g.add(hl);
    cyl(g, dark, 0, 3.0, 4.1, 0.34, 0.24, 1.0, 10);
    // Passenger coach with glowing cabin windows & gold trim
    box(g, red, 0, 1.4, -3.4, 2.5, 2.2, 5.4);
    box(g, gold, 0, 2.56, -3.4, 2.68, 0.24, 5.56);
    for (const wz of [-5.0, -3.4, -1.8]) {
      box(g, win, -1.28, 1.55, wz, 0.08, 0.9, 1.05, false);
      box(g, win, 1.28, 1.55, wz, 0.08, 0.9, 1.05, false);
    }
    for (const wz of [-4.8, -2.0, 0.9, 3.7]) {
      for (const wx of [-1.25, 1.25]) cyl(g, dark, wx, 0.4, wz, 0.4, 0.4, 0.22, 12).rotation.z = Math.PI / 2;
    }
    return g;
  }

  // ---------- 1. INTRO: Moonlit Pond + Golden Round Moon + Sakura + Owl + Pigeon ----------
  function buildIntroPond(scene) {
    scene.background = new THREE.Color(0x06091a);
    scene.fog = new THREE.FogExp2(0x0e1432, 0.017);
    const g = new THREE.Group(); scene.add(g);
    g.add(makeStarfield(460, 92, 1.15));

    const moon = new THREE.Mesh(new THREE.SphereGeometry(5.0, 28, 24), new THREE.MeshBasicMaterial({ color: 0xffd978 }));
    moon.position.set(0, 13.5, -34); g.add(moon);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('sparkle'), color: 0xffcb5c, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending }));
    halo.position.copy(moon.position); halo.scale.set(24, 24, 1); g.add(halo);

    const water = new THREE.Mesh(new THREE.CircleGeometry(18, 40).rotateX(-Math.PI / 2), M('water_pond', { rx: 5, ry: 5, r: 0.12, m: 0.48 }));
    water.receiveShadow = true; g.add(water);
    const bank = new THREE.Mesh(new THREE.RingGeometry(11.5, 44, 40).rotateX(-Math.PI / 2), M('sakura_grass', { rx: 12, ry: 12 }));
    bank.position.y = 0.22; bank.receiveShadow = true; g.add(bank);

    const lotuses = [
      addLotus(g, -3.5, 0.05, 1.8, 1.2), addLotus(g, 3.8, 0.05, 1.2, 1.1),
      addLotus(g, -1.2, 0.05, -2.8, 1.15), addLotus(g, 2.2, 0.05, -3.6, 1.0),
      addLotus(g, 0.1, 0.05, 4.2, 1.25), addLotus(g, -5.2, 0.05, -1.6, 0.95)
    ];

    addVoxelSakura(g, -8.5, -9.5, 4.2, 1.2);
    addVoxelSakura(g, 8.2, -9.2, 4.0, 1.15);
    addVoxelSakura(g, -12.5, -2.0, 3.8, 1.05);
    addVoxelSakura(g, 12.0, -2.5, 3.8, 1.05);
    addToroLantern(g, -6.2, -5.2); addToroLantern(g, 6.2, -5.2);

    const petals = makeFalling(200, 34, 0.2, 13, 0xffb3d4, 0.42, -2); g.add(petals);
    const owl = window.WWChars.createOwl(); owl.position.set(-8.2, 5.8, -8.6); g.add(owl);
    const pigeon = window.WWChars.createPigeon(); pigeon.position.set(16, 12, -16); pigeon.visible = false; g.add(pigeon);
    return { group: g, owl, pigeon, lotuses, petals, moon, water };
  }

  // ---------- 2. DISNEY-STYLE FAIRY-TALE CASTLE INTRO ----------
  function buildCastleIntro(scene) {
    scene.background = new THREE.Color(0x132056);
    scene.fog = new THREE.FogExp2(0x1e2c6b, 0.011);
    const g = new THREE.Group(); scene.add(g);
    const dome = makeFantasySpaceDome(); g.add(dome);
    g.add(makeStarfield(520, 105, 1.25));

    const moat = new THREE.Mesh(new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), M('water_pond', { rx: 12, ry: 12, r: 0.12, m: 0.5 }));
    g.add(moat);
    cyl(g, M('plaza_stone', { rx: 4, ry: 2 }), 0, 0.6, -12, 13.5, 14.5, 1.4, 24);
    box(g, M('oak_bevel'), 0, 0.7, 3.5, 4.6, 0.4, 10);

    const iv = M('castle_ivory', { rx: 2, ry: 2, r: 0.48 });
    const bl = M('castle_blue', { rx: 2, ry: 2, r: 0.3, m: 0.28 });
    const gd = M('gold_marble', { r: 0.2, m: 0.85, em: 0xffc857, ei: 0.3 });
    const sg = M('stained_glass', { em: 0xffcc66, ei: 1.3 });

    box(g, iv, 0, 6.2, -12, 12.4, 11, 8.2);
    box(g, C(0x281834), 0, 3.1, -7.8, 3.3, 4.8, 0.4, false);
    box(g, gd, 0, 5.65, -7.75, 3.9, 0.45, 0.5);
    cyl(g, sg, 0, 8.2, -7.8, 1.7, 1.7, 0.22, 20).rotation.x = Math.PI / 2;

    const towers = [[0,14.8,-12,2.2,13.4,7.8],[-4.4,11.6,-10.5,1.45,10,5.4],[4.4,11.6,-10.5,1.45,10,5.4],[-6.9,8.4,-9.2,1.35,8,4.6],[6.9,8.4,-9.2,1.35,8,4.6],[-7.8,6.8,-14.2,1.25,6.4,4.2],[7.8,6.8,-14.2,1.25,6.4,4.2]];
    for (const [tx, ty, tz, tr, th, sh] of towers) {
      cyl(g, iv, tx, ty - th * 0.45, tz, tr, tr * 1.05, th, 16);
      cone(g, bl, tx, ty + sh * 0.35, tz, tr * 1.28, sh, 16);
      cyl(g, gd, tx, ty + sh * 0.85, tz, 0.08, 0.22, 1.9, 8);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.35), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
      star.position.set(tx, ty + sh * 0.85 + 1.05, tz); g.add(star);
      box(g, sg, tx, ty - 1.5, tz + tr * 0.96, 0.62, 1.2, 0.14, false);
    }

    const arcPts = [];
    for (let i = 0; i < 65; i++) { const t = i / 64; arcPts.push(new THREE.Vector3(-18 + t * 36, 9.5 + Math.sin(t * Math.PI) * 14, -7.5)); }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPts), new THREE.LineBasicMaterial({ color: 0xffe066 })));
    const comet = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('sparkle'), color: 0xfff3a8, transparent: true, blending: THREE.AdditiveBlending }));
    comet.scale.set(5.8, 5.8, 1); g.add(comet);
    const fx = makeFalling(180, 44, 4, 26, 0xffe066, 0.55, -12); g.add(fx);
    const light = new THREE.PointLight(0xffcf6e, 3.2, 48); light.position.set(0, 12, 2); g.add(light);
    return { group: g, arcPts, comet, fx, dome };
  }

  // ---------- 3. UPGRADED GRAND STARLIGHT TRAIN STATION (with Waiting Bench, Restroom/WC, Departure Board & Star-Fantasy Sky!) ----------
  function buildSpaceHub(scene) {
    const g = new THREE.Group(); scene.add(g);
    const dome = makeFantasySpaceDome(); g.add(dome);
    g.add(makeStarfield(820, 145, 1.4));

    // Swirling luminous Star-Fantasy nebula sprites
    const nebCols = [0xc06bff, 0x22e8ff, 0xff62b2, 0xffd268];
    for (let i = 0; i < 10; i++) {
      const n = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('nebula_glow'), color: nebCols[i % 4], transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }));
      const a = (i / 10) * Math.PI * 2;
      n.position.set(Math.cos(a) * 62, 12 + (i % 3) * 14, Math.sin(a) * 62 - 12);
      n.scale.set(66, 46, 1); g.add(n);
    }

    // Grand Checkered Marble Platform + Yellow Safety Edge!
    box(g, M('station_steel', { rx: 4, ry: 1 }), 0, -0.5, 0.5, 22, 1.0, 13);
    box(g, M('station_marble', { rx: 7, ry: 4 }), 0, 0.08, 0.5, 21.6, 0.16, 12.6);
    box(g, M('safety_strip', { rx: 14, ry: 1 }), 0, 0.17, -2.55, 21.4, 0.05, 0.72, false);
    // Glowing golden platform underglow
    box(g, C(0xffe082, 0.2, 0.2, 0xffcb5c, 1.8), 0, -0.1, -5.9, 21.4, 0.16, 0.2, false);

    // Ornate Vaulted Glass-and-Iron Canopy Pillars & Hanging Lanterns (brightened brushed steel, clear sightlines!)
    const steel = C(0x4b556a, 0.38, 0.42);
    const gold = M('gold_marble', { r: 0.25, m: 0.65, em: 0xffd27a, ei: 0.14 });
    for (const px of [-9.4, -3.2, 3.2, 9.4]) {
      box(g, steel, px, 3.1, -1.6, 0.38, 6.2, 0.38);
      if (Math.abs(px) > 5) box(g, steel, px, 3.1, 5.2, 0.38, 6.2, 0.38);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.13, 8, 24, Math.PI), gold);
      arch.position.set(px, 6.1, 1.8); arch.rotation.y = Math.PI / 2; g.add(arch);
      const lp = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe6a0 }));
      lp.position.set(px, 5.45, 1.8); g.add(lp);
      const pl = new THREE.PointLight(0xffd27a, 0.9, 13); pl.position.copy(lp.position); g.add(pl);
    }
    // Overhead frosted canopy roof beam
    box(g, new THREE.MeshStandardMaterial({ color: 0x9cd0ff, transparent: true, opacity: 0.22, roughness: 0.12 }), 0, 7.35, 1.8, 20, 0.18, 7.2, false);

    // Cozy Waiting Bench facing +Z (camera sees happy/love faces side-by-side with Express Train & galaxy behind!)
    const bench = new THREE.Group(); bench.position.set(-4.6, 0.18, 1.8);
    box(bench, M('oak_bevel'), 0, 0.52, 0, 3.6, 0.22, 0.96);
    box(bench, M('oak_bevel'), 0, 1.04, -0.42, 3.6, 0.86, 0.16);
    box(bench, steel, -1.5, 0.26, 0, 0.22, 0.52, 0.82);
    box(bench, steel, 1.5, 0.26, 0, 0.22, 0.52, 0.82);
    g.add(bench);
    // Small tea table next to bench with warm chai cup
    box(g, M('oak_bevel'), -2.1, 0.55, 1.8, 0.9, 0.18, 0.9);
    box(g, steel, -2.1, 0.28, 1.8, 0.22, 0.56, 0.22);
    box(g, C(0xfff8e8), -2.1, 0.78, 1.8, 0.28, 0.28, 0.28);

    // Restroom / Washroom (`WC`) Booth on right side facing +Z toward the platform & camera!
    const wc = new THREE.Group(); wc.position.set(7.4, 0.18, 1.2);
    box(wc, M('castle_ivory'), 0, 1.75, 0, 3.6, 3.5, 2.8);
    box(wc, M('pagoda_roof'), 0, 3.8, 0, 4.1, 0.65, 3.3);
    box(wc, M('oak_bevel'), 0, 1.15, 1.42, 1.32, 2.3, 0.14);
    box(wc, C(0xffd43b, 0.3, 0.7), 0.42, 1.15, 1.52, 0.12, 0.12, 0.1);
    const wcPlaque = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.95, 0.12), new THREE.MeshBasicMaterial({ map: tex('wc_sign') }));
    wcPlaque.position.set(0, 2.82, 1.46); wc.add(wcPlaque);
    g.add(wc);

    // Overhead Railway Departure Board hanging cleanly from canopy (unobstructed view of characters & train!)
    const dep = new THREE.Group(); dep.position.set(0, 4.55, -1.6);
    box(dep, steel, -2.2, 0.95, 0, 0.16, 1.1, 0.16); box(dep, steel, 2.2, 0.95, 0, 0.16, 1.1, 0.16);
    const dTex = makeSign('NEXT: JAPAN  ★  23:55', '#101830', '#f6c453', '#ffe388', 640, 140, 42);
    box(dep, new THREE.MeshBasicMaterial({ map: dTex }), 0, 0, 0, 5.5, 1.15, 0.22, false);
    g.add(dep);

    // Express Train Rails & Waiting Train!
    for (const rz of [-4.9, -3.5]) box(g, M('gold_marble', { em: 0xffd27a, ei: 0.7 }), 0, -0.02, rz, 120, 0.16, 0.2, false);
    const train = createExpressTrain();
    train.position.set(-1.0, 0.12, -4.2); train.rotation.y = Math.PI / 2;
    g.add(train);

    // Glowing Floating 3D Planets around our Star-Fantasy Galaxy!
    const defs = [
      { id: 'japan', col: 0xff85b8, x: -24, y: 7, z: -22, r: 3.6, ring: 0xffd1e5 },
      { id: 'lapland', col: 0x6ef0d2, x: 24, y: 8, z: -20, r: 3.4, ring: 0xb28dff },
      { id: 'kazakhstan', col: 0x52c46b, x: -34, y: 4, z: -4, r: 3.0, ring: 0xfff3a8 },
      { id: 'kashmir', col: 0xffa94d, x: 34, y: 5, z: -2, r: 3.2, ring: 0xff7b9c },
      { id: 'ladakh', col: 0x22b8cf, x: -16, y: 14, z: -36, r: 3.1, ring: 0xe6a85c },
      { id: 'darjeeling', col: 0x3ec456, x: 18, y: 14, z: -34, r: 3.1, ring: 0xffd43b },
      { id: 'planet2027', col: 0xffd43b, x: 0, y: 17, z: -44, r: 4.3, ring: 0xff85b8 }
    ];
    const planets = [];
    for (const pd of defs) {
      const pg = new THREE.Group(); pg.position.set(pd.x, pd.y, pd.z);
      pg.add(new THREE.Mesh(new THREE.SphereGeometry(pd.r, 24, 20), C(pd.col, 0.5, 0.1, pd.col, 0.35)));
      pg.add(new THREE.Mesh(new THREE.RingGeometry(pd.r * 1.25, pd.r * 1.68, 28).rotateX(-1.25), new THREE.MeshBasicMaterial({ color: pd.ring, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })));
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.2, -4.2), new THREE.Vector3(pd.x * 0.5, pd.y * 0.5 + 4, pd.z * 0.5), new THREE.Vector3(pd.x, pd.y, pd.z));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.14, 6, false), new THREE.MeshBasicMaterial({ color: pd.col, transparent: true, opacity: 0.55 })));
      const lb = makeTextSprite(pd.id === 'planet2027' ? '2027 ★' : pd.id.toUpperCase(), '#fff', '#' + pd.col.toString(16).padStart(6, '0'), 5.8, 1.5);
      lb.position.y = pd.r + 1.9; pg.add(lb);
      g.add(pg); planets.push({ mesh: pg, id: pd.id });
    }
    return { group: g, planets, train, dome, benchPos: { x: -4.6, z: 1.8 }, wcPos: { x: 7.4, z: 3.1 } };
  }

  // ---------- 4. STAR-FANTASY SPACE TRAIN RIDE ----------
  function buildTrainRide(scene) {
    const g = new THREE.Group(); scene.add(g);
    const dome = makeFantasySpaceDome(); g.add(dome);
    g.add(makeStarfield(760, 130, 1.7));
    const neb = makeFalling(160, 48, -10, 26, 0xa855f7, 2.8, -10); g.add(neb);
    const neb2 = makeFalling(130, 44, -8, 22, 0x22e8ff, 2.4, -15); g.add(neb2);
    for (const rx of [-0.95, 0.95]) box(g, M('gold_marble', { em: 0xffd27a, ei: 1.0 }), rx, 0, -10, 0.24, 0.2, 110, false);
    const train = createExpressTrain(); train.position.set(0, 0.1, 0); g.add(train);
    return { group: g, train, neb, neb2, dome };
  }

  // ---------- 5. HIGH-DETAIL MINECRAFT-INSPIRED PLANETS ----------
  function buildPlanet(scene, id) {
    const g = new THREE.Group(); scene.add(g);
    const meta = { collectibles: [], animals: [], particles: [], special: {}, group: g };
    const WS = 190;

    if (id === 'japan') {
      scene.background = new THREE.Color(0xffc9dc);
      scene.fog = new THREE.FogExp2(0xffe2ee, 0.0095);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(WS, WS).rotateX(-Math.PI / 2), M('sakura_grass', { rx: 32, ry: 32 }));
      gr.receiveShadow = true; g.add(gr);

      // GRAND ICONIC MT. FUJI (seamless sweeping volcanic frustums + crisp snow cap & crater!)
      const fj = new THREE.Group(); fj.position.set(0, 0, -82); fj.scale.set(0.72, 0.56, 0.72);
      cyl(fj, C(0x3f5080, 0.85), 0, 10, 0, 34, 54, 20, 28, false);
      cyl(fj, C(0x526598, 0.82), 0, 25, 0, 21, 34, 12, 28, false);
      cyl(fj, M('snow_crystal'), 0, 37, 0, 10, 21, 13, 28, false);
      cyl(fj, M('snow_crystal'), 0, 44.5, 0, 6.2, 10, 2.6, 24, false); // iconic flat summit crater!
      g.add(fj);

      // Sprawling Koi River + Arched Crimson Drum Bridge + Stone Toro Lanterns!
      const river = new THREE.Mesh(new THREE.PlaneGeometry(190, 14).rotateX(-Math.PI / 2), M('water_lake', { rx: 28, ry: 3, r: 0.1, m: 0.5 }));
      river.position.set(0, 0.06, -13); g.add(river);
      for (let bx = -1; bx <= 1; bx++) {
        for (let bz = -6; bz <= 6; bz++) {
          const arch = Math.cos((bz / 6) * Math.PI * 0.5) * 1.45;
          box(g, M('torii_red'), bx * 1.4, arch + 0.3, -13 + bz, 1.45, 0.32, 1.15);
        }
      }
      addLotus(g, -6, 0.08, -11, 1.1); addLotus(g, 7, 0.08, -14, 1.0);

      // DETAILED 5-STORY JAPANESE PAGODA TEMPLE!
      const pg = new THREE.Group(); pg.position.set(14.5, 0, -25);
      box(pg, M('plaza_stone'), 0, 0.6, 0, 10.5, 1.2, 10.5);
      for (let i = 0; i < 5; i++) {
        const w = 7.4 - i * 0.85, y = 1.2 + i * 3.2;
        box(pg, M('shoji', { em: 0xffd27a, ei: 0.5 }), 0, y + 1.1, 0, w, 2.2, w);
        box(pg, M('torii_red'), 0, y + 0.1, 0, w + 0.4, 0.3, w + 0.4);
        box(pg, M('pagoda_roof', { rx: 2, ry: 1 }), 0, y + 2.4, 0, w + 3.0, 0.55, w + 3.0);
        for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          box(pg, M('gold_marble'), cx * (w * 0.5 + 1.3), y + 2.15, cz * (w * 0.5 + 1.3), 0.3, 0.45, 0.3);
        }
      }
      cyl(pg, M('gold_marble', { em: 0xffd268, ei: 0.4 }), 0, 19.6, 0, 0.15, 0.55, 5.2, 10);
      g.add(pg);

      // GRAND SHINTO SHRINE + 4-GATE TORII AVENUE!
      const sh = new THREE.Group(); sh.position.set(-14, 0, -26);
      box(sh, M('plaza_stone'), 0, 0.6, 0, 9, 1.2, 7);
      box(sh, M('shoji', { em: 0xffd27a, ei: 0.55 }), 0, 2.8, 0, 7.2, 3.2, 5.2);
      box(sh, M('pagoda_roof'), 0, 4.9, 0, 9.6, 1.2, 7.4);
      box(sh, M('torii_red'), 0, 1.6, 2.7, 2.2, 2.2, 0.3);
      g.add(sh);

      for (const tz of [4, -1, -21, -25]) {
        const tm = M('torii_red');
        box(g, tm, -3.4, 3.4, tz, 0.7, 6.8, 0.7); box(g, tm, 3.4, 3.4, tz, 0.7, 6.8, 0.7);
        box(g, tm, 0, 6.8, tz, 9.6, 0.72, 1.0); box(g, tm, 0, 5.4, tz, 7.6, 0.46, 0.6);
      }
      // Stone stepping path & Toro lanterns
      for (let z = 6; z >= -24; z -= 2.4) box(g, M('plaza_stone'), 0, 0.06, z, 2.8, 0.12, 1.8, false);
      addToroLantern(g, -4.4, 2.5); addToroLantern(g, 4.4, 2.5); addToroLantern(g, -4.8, -5.2); addToroLantern(g, 4.8, -5.2);

      // Rich Layered Minecraft Sakura Trees (keep spawn camera corridor clear!)
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2, d = 16 + (i % 3) * 8;
        const tx = Math.cos(a) * d, tz = Math.sin(a) * d - 4;
        if (tz > 4 && Math.abs(tx) < 11) continue;
        addVoxelSakura(g, tx, tz, 3.8 + (i % 2), 1.02 + (i % 2) * 0.18);
      }
      const shiba = window.WWChars.createShiba(); shiba.position.set(4.5, 0, 2); g.add(shiba); meta.animals.push(shiba);
      meta.particles.push({ pts: makeFalling(260, 56, 0.2, 15, 0xffb6d8, 0.48), fall: true });
      [[-8, 2], [9, 5], [-13, -22], [13, -22], [0, -24]].forEach(([x, z]) => meta.collectibles.push(addCollectible(g, x, 1.4, z, 0xff9ec7, 'lantern')));
      meta.taskIcon = '🏮'; meta.bgm = 'japan';
    } else if (id === 'lapland') {
      scene.background = new THREE.Color(0x091638);
      scene.fog = new THREE.FogExp2(0x10224e, 0.01);
      const dome = makeFantasySpaceDome(); g.add(dome); meta.dome = dome;
      g.add(makeStarfield(560, 110, 1.3));
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(WS, WS).rotateX(-Math.PI / 2), M('snow_crystal', { rx: 28, ry: 28 }));
      gr.receiveShadow = true; g.add(gr);
      // Frozen Ice Crystal Lake
      const ice = new THREE.Mesh(new THREE.CircleGeometry(14, 32).rotateX(-Math.PI / 2), M('ice_crystal', { rx: 6, ry: 6, r: 0.12, m: 0.45 }));
      ice.position.set(-14, 0.06, -12); g.add(ice);
      // Huge billowing multi-layer Aurora Borealis framed clearly in the sky!
      const auroras = [];
      for (let i = 0; i < 3; i++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(145, 18, 36, 1), new THREE.MeshBasicMaterial({ color: [0x38f5b8, 0x38c9ff, 0xc96bff][i], transparent: true, opacity: 0.48, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
        m.position.set(0, 14 + i * 3.8, -36 - i * 8); g.add(m); auroras.push(m);
      }
      meta.special.auroras = auroras;
      // 3 Cozy Timber Cabins with glowing windows & snow roofs!
      for (const [cx, cz] of [[-8, -16], [10, -18], [0, -24]]) {
        box(g, M('cabin_log'), cx, 2.2, cz, 7.6, 4.4, 5.6);
        box(g, M('snow_crystal'), cx, 4.7, cz, 8.6, 1.1, 6.6);
        box(g, M('plaza_stone'), cx + 2.4, 6.0, cz - 1.2, 1.2, 2.4, 1.2); // stone chimney
        box(g, C(0xffe066, 0.2, 0, 0xffaa00, 1.9), cx - 1.8, 2.2, cz + 2.86, 1.4, 1.3, 0.1, false);
        box(g, C(0xffe066, 0.2, 0, 0xffaa00, 1.9), cx + 1.8, 2.2, cz + 2.86, 1.4, 1.3, 0.1, false);
      }
      // Grand Nordic Pine Tree with glowing fairy lights!
      addFullTree(g, 0, -11, 'leaf_spruce', 2.4, true, 1.85);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshBasicMaterial({ color: [0xff4d6d, 0xffd43b, 0x38f5b8, 0x74c0fc][i % 4] }));
        orb.position.set(Math.cos(a) * 2.8, 5.0 + (i % 3) * 1.4, -11 + Math.sin(a) * 2.8); g.add(orb);
      }
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2, d = 20 + (i % 3) * 7;
        const tx = Math.cos(a) * d, tz = Math.sin(a) * d - 2;
        if (tz > 4 && Math.abs(tx) < 12) continue;
        addFullTree(g, tx, tz, 'leaf_spruce', 3.2, true, 1.35);
      }
      const deer = window.WWChars.createReindeer(); deer.position.set(-4.5, 0, -2); g.add(deer); meta.animals.push(deer);
      const fox = window.WWChars.createArcticFox(); fox.position.set(5.5, 0, 3); g.add(fox); meta.animals.push(fox);
      meta.particles.push({ pts: makeFalling(280, 56, 0.2, 16, 0xffffff, 0.44), fall: true });
      [[-6, 4], [8, 2], [-14, -8], [14, -8], [0, -18]].forEach(([x, z]) => meta.collectibles.push(addCollectible(g, x, 1.5, z, 0x6ef5d2, 'star')));
      meta.taskIcon = '⭐'; meta.bgm = 'lapland';
    } else if (id === 'kazakhstan') {
      scene.background = new THREE.Color(0x6ebdf8);
      scene.fog = new THREE.FogExp2(0xb8e0ff, 0.009);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(WS, WS).rotateX(-Math.PI / 2), M('steppe_grass', { rx: 28, ry: 28 }));
      gr.receiveShadow = true; g.add(gr);
      addMountainRange(g, 16, 56, M('roof_slate'), M('snow_crystal'), 26);
      const lake = new THREE.Mesh(new THREE.CircleGeometry(15, 32).rotateX(-Math.PI / 2), M('water_turq', { rx: 5, ry: 5, r: 0.12, m: 0.48 }));
      lake.position.set(-10, 0.07, -14); g.add(lake);
      for (const [yx, yz] of [[8, -10], [16, -15], [12, -2]]) {
        cyl(g, M('yurt_felt', { rx: 2, ry: 1 }), yx, 1.6, yz, 3.3, 3.3, 3.2, 18);
        cone(g, M('yurt_felt'), yx, 4.1, yz, 3.5, 2.0, 18);
        box(g, M('torii_red'), yx, 1.1, yz + 3.2, 1.3, 2.2, 0.25);
      }
      meta.animals.push(window.WWChars.createHorse(), window.WWChars.createHorse());
      meta.animals[0].position.set(-5, 0, -1); meta.animals[1].position.set(-9, 0, 5);
      g.add(meta.animals[0], meta.animals[1]);
      [[-4, -6], [6, -4], [14, -9], [-12, 4], [2, -16]].forEach(([x, z]) => meta.collectibles.push(addCollectible(g, x, 1.3, z, 0xffd43b, 'star')));
      meta.taskIcon = '🔥'; meta.bgm = 'india_hills';
    } else if (id === 'kashmir') {
      scene.background = new THREE.Color(0xffb48e);
      scene.fog = new THREE.FogExp2(0xffcfb8, 0.0095);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(WS, WS).rotateX(-Math.PI / 2), M('steppe_grass', { rx: 28, ry: 28 }));
      gr.receiveShadow = true; g.add(gr);
      addMountainRange(g, 16, 58, M('roof_slate'), M('snow_crystal'), 24);
      const lake = new THREE.Mesh(new THREE.PlaneGeometry(150, 28).rotateX(-Math.PI / 2), M('water_lake', { rx: 14, ry: 4, r: 0.12, m: 0.48 }));
      lake.position.set(0, 0.07, -18); g.add(lake);
      // Mughal Garden central stone water channel & fountain!
      box(g, M('plaza_stone'), 0, 0.15, 2, 4.2, 0.25, 16);
      box(g, M('water_turq', { r: 0.1 }), 0, 0.29, 2, 2.2, 0.08, 15, false);
      cyl(g, M('castle_ivory'), 0, 0.8, 2, 0.6, 0.9, 1.2, 12);
      // Ornate Houseboat + Shikaras
      const hb = new THREE.Group(); hb.position.set(0, 0.25, -21);
      box(hb, M('wood_grain'), 0, 0.5, 0, 12, 1.0, 4.2);
      box(hb, M('oak_bevel'), 0, 2.0, 0, 9.2, 2.0, 3.6);
      box(hb, C(0xffe066, 0.3, 0, 0xffaa00, 1.4), 0, 2.0, 1.85, 6.2, 0.85, 0.1, false);
      g.add(hb);
      for (const [bx, col] of [[-7, 0xff5e7e], [7, 0xffb703]]) {
        const sh = new THREE.Group(); sh.position.set(bx, 0.2, -13);
        box(sh, M('wood_grain'), 0, 0.2, 0, 4.6, 0.45, 1.5);
        box(sh, C(col, 0.5), 0, 1.15, 0, 2.6, 0.9, 1.4); g.add(sh); meta.animals.push(sh);
      }
      const tCols = [0xff3b6b, 0xff922b, 0xffd43b, 0xff85c0, 0xb197fc];
      for (let r = 0; r < 5; r++) for (let x = -14; x <= 14; x += 2.2) {
        if (Math.abs(x) < 3) continue;
        const f = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 6), C(tCols[r], 0.4, 0, tCols[r], 0.22));
        f.position.set(x, 0.45, -1 + r * 2.4); g.add(f);
      }
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2, d = 20 + (i % 2) * 8;
        addFullTree(g, Math.cos(a) * d, Math.sin(a) * d + 2, 'leaf_chinar', 4.0, false, 1.35);
      }
      const swan = window.WWChars.createSwan(); swan.position.set(0, 0.22, -11); g.add(swan); meta.animals.push(swan);
      [[-9, 2], [9, 2], [0, 8], [-12, 8], [12, 8]].forEach(([x, z]) => meta.collectibles.push(addCollectible(g, x, 1.3, z, 0xff6fa8, 'tulip')));
      meta.taskIcon = '🌷'; meta.bgm = 'india_hills';
    } else if (id === 'ladakh') {
      scene.background = new THREE.Color(0x2878ef);
      scene.fog = new THREE.FogExp2(0x74b2fa, 0.0085);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(WS, WS).rotateX(-Math.PI / 2), M('sandstone_strata', { rx: 24, ry: 24 }));
      gr.receiveShadow = true; g.add(gr);
      addMountainRange(g, 16, 58, M('sandstone_strata'), M('snow_crystal'), 26);
      const lake = new THREE.Mesh(new THREE.PlaneGeometry(170, 30).rotateX(-Math.PI / 2), M('water_turq', { rx: 16, ry: 4, r: 0.1, m: 0.5 }));
      lake.position.set(0, 0.08, -20); g.add(lake);
      // Detailed Multi-Level Whitewashed & Crimson Ladakh Gompa Monastery + Chorten Stupa!
      const gm = new THREE.Group(); gm.position.set(-12, 0, -6);
      box(gm, M('gompa_wall', { rx: 2, ry: 1 }), 0, 2.2, 0, 9.5, 4.4, 7.2);
      box(gm, M('gompa_wall', { rx: 2, ry: 1 }), 0, 5.8, 0, 6.4, 3.0, 5.0);
      cyl(gm, M('gold_marble', { em: 0xffd268, ei: 0.35 }), 0, 8.6, 0, 0.4, 1.3, 2.8, 12);
      box(gm, M('torii_red'), 0, 1.4, 3.65, 2.0, 2.8, 0.2);
      g.add(gm);
      const flags = [];
      const fCols = [0x339af0, 0xffffff, 0xff4f4f, 0x38b000, 0xffd43b];
      box(g, C(0x3a2a20), 0.6, 6.82, -4, 29, 0.08, 0.08, false);
      for (let i = 0; i < 18; i++) flags.push(box(g, C(fCols[i % 5]), -13 + i * 1.6, 6.2, -4, 0.9, 1.1, 0.08, false));
      meta.special.flags = flags;
      const yak = window.WWChars.createYak(); yak.position.set(7.5, 0, -1.5); g.add(yak); meta.animals.push(yak);
      [[-5, 2], [-18, -2], [-12, 5]].forEach(([x, z]) => meta.collectibles.push(addCollectible(g, x, 1.4, z, 0xffd43b, 'star')));
      meta.taskIcon = '🎡'; meta.bgm = 'india_hills';
    } else if (id === 'darjeeling') {
      scene.background = new THREE.Color(0x88ccff);
      scene.fog = new THREE.FogExp2(0xc4e6ff, 0.01);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(WS, WS).rotateX(-Math.PI / 2), M('tea_rows', { rx: 22, ry: 22 }));
      gr.receiveShadow = true; g.add(gr);
      addMountainRange(g, 16, 62, M('roof_slate'), M('snow_crystal'), 28);
      for (let r = -2; r <= 2; r++) box(g, M('tea_rows', { rx: 8, ry: 1 }), r * 12, 0.95, -13 - Math.abs(r) * 2, 10, 1.9, 3.2);
      const tt = createExpressTrain(); tt.scale.setScalar(0.68); g.add(tt); meta.special.toyTrain = tt;
      const trackRing = new THREE.Mesh(new THREE.RingGeometry(11, 12.4, 42).rotateX(-Math.PI / 2), M('plaza_stone'));
      trackRing.position.set(0, 0.06, -4); g.add(trackRing);
      // Colonial Tea Bungalow
      box(g, M('castle_ivory'), 0, 2.4, -24, 10, 4.8, 6.2);
      cone(g, M('torii_red'), 0, 6.0, -24, 7.6, 2.8, 4).rotation.y = Math.PI / 4;
      [[-8, 0], [8, 0], [-6, -12], [6, -12], [0, -17]].forEach(([x, z]) => meta.collectibles.push(addCollectible(g, x, 1.4, z, 0xffe066, 'star')));
      meta.taskIcon = '🍵'; meta.bgm = 'india_hills';
    } else {
      // PLANET 2027 — Detailed Ramakrishna Mandir Riverside!
      scene.background = new THREE.Color(0x060b24);
      scene.fog = new THREE.FogExp2(0x10183a, 0.011);
      const dome = makeFantasySpaceDome(); g.add(dome); meta.dome = dome;
      g.add(makeStarfield(580, 115, 1.25));
      const moon = new THREE.Mesh(new THREE.SphereGeometry(4.6, 24, 20), new THREE.MeshBasicMaterial({ color: 0xffe8a8 }));
      moon.position.set(16, 18, -38); g.add(moon);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(WS, WS).rotateX(-Math.PI / 2), M('steppe_grass', { rx: 24, ry: 24 }));
      gr.receiveShadow = true; g.add(gr);
      const river = new THREE.Mesh(new THREE.PlaneGeometry(190, 28).rotateX(-Math.PI / 2), M('water_pond', { rx: 22, ry: 4, r: 0.12, m: 0.5 }));
      river.position.set(0, 0.08, -16); g.add(river);
      // Detailed Multi-Tier Carved Terracotta Ramakrishna Mandir framed gently beside 2027 over the river!
      const m = new THREE.Group(); m.position.set(-10.5, 0, -32);
      box(m, M('plaza_stone'), 0, 0.6, 0, 14, 1.2, 10);
      box(m, M('terracotta_carved'), 0, 3.8, 0, 10.6, 5.6, 7.2);
      box(m, M('terracotta_carved'), 0, 8.2, 0, 6.2, 3.2, 4.8);
      cone(m, M('terracotta_carved'), 0, 12.2, 0, 3.2, 4.8, 12);
      for (const sx of [-4.2, 4.2]) { cyl(m, M('terracotta_carved'), sx, 7.6, 0, 1.3, 1.6, 2.0, 12); cone(m, M('terracotta_carved'), sx, 9.6, 0, 1.5, 2.2, 12); }
      cyl(m, M('gold_marble', { em: 0xffd268, ei: 1.6 }), 0, 15.2, 0, 0.25, 0.52, 1.8, 8);
      g.add(m);
      const rail = C(0x464d5e, 0.5, 0.6);
      for (let x = -22; x <= 22; x += 2.5) box(g, rail, x, 0.9, -3.2, 0.22, 1.8, 0.22);
      box(g, rail, 0, 1.5, -3.2, 46, 0.16, 0.16); box(g, rail, 0, 0.9, -3.2, 46, 0.16, 0.16);
      box(g, M('oak_bevel'), 0, 0.65, -1.2, 4.2, 0.25, 1.0);
      box(g, M('wood_grain'), -1.6, 0.32, -1.2, 0.28, 0.65, 0.8); box(g, M('wood_grain'), 1.6, 0.32, -1.2, 0.28, 0.65, 0.8);
      addFullTree(g, 8.2, 1.4, 'leaf_oak', 4.5, false, 1.3);
      addFullTree(g, -11, -1.5, 'leaf_oak', 4.0, false, 1.2); addFullTree(g, 13.5, -1.8, 'leaf_oak', 4.0, false, 1.2);
      const s26 = makeTextSprite('2026', '#ffe8a8', '#f6c453', 14, 4.4); s26.position.set(1.5, 8.2, -18); g.add(s26);
      const s27 = makeTextSprite('2027', '#ffd95e', '#ffaa00', 16, 5.0); s27.position.set(1.5, 9.2, -18); s27.visible = false; g.add(s27);
      const goldSparks = makeFalling(300, 26, 0.3, 18, 0xffd95e, 0.52, -18); g.add(goldSparks);
      meta.special.s26 = s26; meta.special.s27 = s27; meta.particles.push({ pts: goldSparks, fall: true });
      meta.taskIcon = '🎆'; meta.bgm = 'newyear_2027';
    }
    return meta;
  }

  return { M, C, buildIntroPond, buildCastleIntro, buildSpaceHub, buildTrainRide, buildPlanet };
})();
