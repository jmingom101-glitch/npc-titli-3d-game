// Wonder World 2027 v7.0 — Detailed Enterable Worlds, Animated GLSL Rivers, 3D Falling Petals/Leaves & Solar System Express
window.WWWorlds = (() => {
  'use strict';

  const P = window.WWPhysics;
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
      roughness: o.r ?? 0.72, metalness: o.m ?? 0.06,
      emissive: o.em ? new THREE.Color(o.em) : new THREE.Color(0x000000),
      emissiveIntensity: o.ei || 0,
      transparent: !!o.a, opacity: o.a ?? 1,
      side: o.dbl ? THREE.DoubleSide : THREE.FrontSide
    });
    matCache[k] = m; return m;
  }

  const C = (hex, r = 0.68, m = 0.08, em = 0, ei = 0, alpha = 1) => new THREE.MeshStandardMaterial({
    color: hex, roughness: r, metalness: m,
    emissive: em ? new THREE.Color(em) : new THREE.Color(0x000000), emissiveIntensity: ei,
    transparent: alpha < 1, opacity: alpha
  });

  const box = (p, mat, x, y, z, w, h, d, cast = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m;
  };
  const cyl = (p, mat, x, y, z, rt, rb, h, seg = 14, cast = true) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m;
  };
  const cone = (p, mat, x, y, z, r, h, seg = 14) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat);
    m.position.set(x, y, z); m.castShadow = true; p.add(m); return m;
  };

  // ---------- Animated GLSL Rippling Water Shader (Organic World-Space River / Lake / Pond!) ----------
  function makeAnimatedWater(w, d, colDeep, colShallow, colSpec = 0xfff5d6, alpha = 0.92, shape = 'plane') {
    const mat = new THREE.ShaderMaterial({
      transparent: alpha < 1,
      depthWrite: alpha >= 0.98,
      uniforms: {
        uTime: { value: 0 },
        uDeep: { value: new THREE.Color(colDeep) },
        uShallow: { value: new THREE.Color(colShallow) },
        uSpec: { value: new THREE.Color(colSpec) },
        uAlpha: { value: alpha }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWPos;
        uniform float uTime;
        void main() {
          vUv = uv;
          vec3 p = position;
          vec4 wp = modelMatrix * vec4(p, 1.0);
          float wave = sin(wp.x * 0.55 + uTime * 1.9 + wp.z * 0.3) * 0.04
                     + cos(wp.z * 0.72 - uTime * 1.5 - wp.x * 0.25) * 0.035;
          p.z += wave;
          vWPos = (modelMatrix * vec4(p, 1.0)).xyz;
          gl_Position = projectionMatrix * viewMatrix * vec4(vWPos, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        varying vec3 vWPos;
        uniform float uTime;
        uniform vec3 uDeep;
        uniform vec3 uShallow;
        uniform vec3 uSpec;
        uniform float uAlpha;
        void main() {
          vec2 p = vWPos.xz * 0.45;
          float w1 = sin(p.x * 2.1 + uTime * 1.35 + sin(p.y * 1.8 - uTime * 0.9));
          float w2 = cos(p.y * 2.6 - uTime * 1.15 + sin(p.x * 1.7 + uTime * 0.8));
          float w3 = sin((p.x + p.y) * 3.2 - uTime * 1.8);
          float ripple = (w1 + w2 + w3 * 0.7) / 2.7 * 0.5 + 0.5;
          float glint = pow(smoothstep(0.68, 1.0, ripple), 2.5);
          float edge = min(vUv.y, 1.0 - vUv.y);
          float foam = smoothstep(0.08, 0.0, edge + sin(p.x * 4.0 + uTime * 2.1) * 0.014);
          vec3 col = mix(uDeep, uShallow, ripple * 0.62 + (1.0 - smoothstep(0.0, 0.22, edge)) * 0.25);
          col += uSpec * glint * 0.68;
          col = mix(col, vec3(0.92, 0.97, 1.0), foam * 0.42);
          gl_FragColor = vec4(col, uAlpha);
        }
      `
    });
    const geo = shape === 'circle'
      ? new THREE.CircleGeometry(w * 0.5, 40)
      : new THREE.PlaneGeometry(w, d, 36, 18);
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    return mesh;
  }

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
          float band = exp(-pow((d.y - 0.16 * sin(d.x * 2.8 + uTime * 0.08)) * 3.4, 2.0));
          float swirl = 0.5 + 0.5 * sin(d.x * 4.5 + d.z * 3.5 + uTime * 0.12);
          vec3 deep = vec3(0.03, 0.04, 0.15);
          vec3 indigo = vec3(0.18, 0.08, 0.38);
          vec3 rose = vec3(0.68, 0.22, 0.56);
          vec3 cyan = vec3(0.12, 0.62, 0.78);
          vec3 col = mix(deep, indigo, smoothstep(0.0, 0.85, h));
          col += band * mix(rose, cyan, swirl) * 0.62;
          col += pow(max(0.0, band), 2.6) * vec3(1.0, 0.85, 0.55) * 0.30;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    return new THREE.Mesh(new THREE.SphereGeometry(180, 32, 24), mat);
  }

  function makeStarfield(n = 600, rad = 125, size = 1.25, col = 0xfff8dc) {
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

  // ---------- REAL 3D Tumbling Cherry Blossom Petals, Leaves & Snowflakes! ----------
  function makePetalSystem(count, cx, cz, spreadX, spreadZ, minY, maxY, palette, kind = 'petal') {
    let geo;
    if (kind === 'snow') {
      geo = new THREE.OctahedronGeometry(0.11, 0);
    } else if (kind === 'leaf') {
      const s = new THREE.Shape();
      s.moveTo(0, -0.22);
      s.quadraticCurveTo(0.20, -0.04, 0.08, 0.16);
      s.lineTo(0, 0.25);
      s.lineTo(-0.08, 0.16);
      s.quadraticCurveTo(-0.20, -0.04, 0, -0.22);
      geo = new THREE.ShapeGeometry(s);
    } else {
      // Delicate curved heart-tipped sakura cherry petal!
      const s = new THREE.Shape();
      s.moveTo(0, -0.18);
      s.bezierCurveTo(0.22, -0.06, 0.20, 0.18, 0.05, 0.18);
      s.lineTo(0, 0.12);
      s.lineTo(-0.05, 0.18);
      s.bezierCurveTo(-0.20, 0.18, -0.22, -0.06, 0, -0.18);
      geo = new THREE.ShapeGeometry(s);
    }
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: kind === 'snow' ? 0.92 : 0.95
    });
    const inst = new THREE.InstancedMesh(geo, mat, count);
    inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const items = [];
    const col = new THREE.Color();
    for (let i = 0; i < count; i++) {
      col.setHex(palette[i % palette.length]);
      inst.setColorAt(i, col);
      items.push({
        x: cx + (Math.random() - 0.5) * spreadX,
        y: minY + Math.random() * (maxY - minY),
        z: cz + (Math.random() - 0.5) * spreadZ,
        rx: Math.random() * 6.28, ry: Math.random() * 6.28, rz: Math.random() * 6.28,
        vy: kind === 'snow' ? (1.1 + Math.random() * 0.9) : (0.75 + Math.random() * 0.65),
        swayA: 0.4 + Math.random() * 0.7,
        swayF: 0.9 + Math.random() * 1.1,
        spin: 1.2 + Math.random() * 2.2,
        scale: (kind === 'snow' ? 0.75 : 0.85) + Math.random() * 0.65,
        ph: Math.random() * 6.28
      });
    }
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.userData = { items, cx, cz, spreadX, spreadZ, minY, maxY, kind };
    return inst;
  }

  const _dummy = new THREE.Object3D();
  function updatePetalSystem(inst, t, dt) {
    const u = inst.userData;
    const arr = u.items;
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i];
      p.y -= p.vy * dt;
      p.x += Math.sin(t * p.swayF + p.ph) * p.swayA * dt;
      p.z += Math.cos(t * p.swayF * 0.7 + p.ph) * (p.swayA * 0.55) * dt;
      p.rx += p.spin * dt;
      p.ry += p.spin * 0.75 * dt;
      p.rz += Math.sin(t * 2 + p.ph) * dt;
      if (p.y < u.minY) {
        p.y = u.maxY;
        p.x = u.cx + (Math.random() - 0.5) * u.spreadX;
        p.z = u.cz + (Math.random() - 0.5) * u.spreadZ;
      }
      _dummy.position.set(p.x, p.y, p.z);
      _dummy.rotation.set(p.rx, p.ry, p.rz);
      _dummy.scale.setScalar(p.scale);
      _dummy.updateMatrix();
      inst.setMatrixAt(i, _dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }

  function makeSign(text, bg, border, fg, w = 512, h = 140, fs = 54) {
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
    g.font = '900 84px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = glow; g.shadowBlur = 28; g.fillStyle = color; g.fillText(text, 256, 84);
    g.shadowBlur = 0; g.fillText(text, 256, 84);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
    s.scale.set(scaleW, scaleH, 1); return s;
  }

  // ---------- Cute Detailed Environment Props ----------
  function addCuteBench(p, phys, x, z, rotY = 0, label = 'SIT', id = 'bench') {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY;
    const oak = M('oak_bevel', { r: 0.62 });
    const iron = C(0x3a4254, 0.42, 0.62);
    const gold = C(0xffd466, 0.3, 0.72);
    // Seat slats
    for (const dz of [-0.26, 0, 0.26]) box(g, oak, 0, 0.54, dz, 3.8, 0.14, 0.22);
    // Curved-look backrest
    box(g, oak, 0, 0.92, -0.40, 3.8, 0.22, 0.12);
    box(g, oak, 0, 1.24, -0.44, 3.8, 0.22, 0.12);
    // Ornate iron legs & armrests
    for (const sx of [-1.62, 1.62]) {
      box(g, iron, sx, 0.27, 0, 0.18, 0.54, 0.78);
      box(g, iron, sx, 0.92, -0.38, 0.14, 0.85, 0.14);
      box(g, oak, sx, 0.78, 0, 0.18, 0.08, 0.76);
      box(g, gold, sx, 1.38, -0.38, 0.18, 0.12, 0.18);
    }
    p.add(g);
    if (phys) {
      P.addBoxCollider(phys, x, z, Math.abs(Math.cos(rotY)) > 0.5 ? 3.8 : 1.0, Math.abs(Math.cos(rotY)) > 0.5 ? 1.0 : 3.8, 0, 1.5);
      P.addInteract(phys, id, x, z, 3.4, label, '🪑', 'bench', { bx: x, bz: z, rotY });
    }
    return g;
  }

  function addVoxelSakura(p, phys, x, z, h = 4.2, scale = 1, leanX = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale);
    const log = M('wood_grain');
    // Curved lush trunk
    for (let i = 0; i < h; i++) {
      box(g, log, (i / h) * leanX * 1.1, i + 0.5, 0, 0.92 - i * 0.06, 1.05, 0.92 - i * 0.06);
    }
    // Sweeping side branches
    box(g, log, leanX + 0.9, h + 0.1, 0.2, 1.2, 0.55, 0.55);
    box(g, log, leanX - 0.8, h - 0.2, -0.3, 1.0, 0.5, 0.5);
    const sk = M('sakura_voxel', { pixel: true, r: 0.78, em: 0xff9ec7, ei: 0.10 });
    const skLight = C(0xffd2e8, 0.75, 0, 0xff9ec7, 0.14);
    box(g, sk, leanX + 0.2, h + 0.85, 0, 5.4, 1.2, 4.9);
    box(g, skLight, leanX + 0.2, h + 1.85, 0, 4.2, 1.05, 3.9);
    box(g, sk, leanX + 0.1, h + 2.65, 0, 2.3, 0.85, 2.2);
    for (const [dx, dz] of [[-2.3, 2.0], [2.5, 1.9], [-2.1, -2.0], [2.4, -1.9]]) {
      box(g, skLight, leanX + dx, h + 0.15, dz, 1.1, 0.9, 1.0);
    }
    p.add(g);
    if (phys) P.addCircleCollider(phys, x, z, 0.75 * scale, 8);
    return g;
  }

  function addFullTree(p, phys, x, z, leafMat, trunkH = 3.5, pine = false, scale = 1, leanX = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale);
    for (let i = 0; i < Math.ceil(trunkH); i++) {
      box(g, M('wood_grain'), (i / trunkH) * leanX, i + 0.5, 0, 0.78, 1.02, 0.78);
    }
    const lm = M(leafMat, { r: 0.76 });
    if (pine) {
      box(g, lm, leanX, trunkH + 0.4, 0, 4.4, 1.4, 4.4);
      box(g, lm, leanX, trunkH + 1.7, 0, 3.3, 1.4, 3.3);
      box(g, lm, leanX, trunkH + 2.9, 0, 2.2, 1.2, 2.2);
      box(g, lm, leanX, trunkH + 3.9, 0, 1.1, 1.0, 1.1);
    } else {
      box(g, lm, leanX, trunkH + 0.75, 0, 4.8, 1.65, 4.6);
      box(g, lm, leanX, trunkH + 2.05, 0, 3.2, 1.25, 3.1);
      box(g, lm, leanX + 1.8, trunkH - 0.1, 1.4, 1.3, 0.9, 1.3);
      box(g, lm, leanX - 1.7, trunkH - 0.1, -1.2, 1.3, 0.9, 1.3);
    }
    p.add(g);
    if (phys) P.addCircleCollider(phys, x, z, 0.68 * scale, 8);
    return g;
  }

  function addFlowerPatch(p, cx, cz, count, radius, palette = [0xff7eb6, 0xffd43b, 0xffffff, 0xff9ec7, 0xa8e0ff], baseY = 0) {
    const stemMat = C(0x3b9e4b, 0.8);
    const centerMat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
    for (let i = 0; i < count; i++) {
      const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * radius;
      const fx = cx + Math.cos(a) * d, fz = cz + Math.sin(a) * d;
      const h = 0.26 + Math.random() * 0.24;
      box(p, stemMat, fx, baseY + h * 0.5, fz, 0.06, h, 0.06, false);
      const headCol = palette[i % palette.length];
      const fMat = C(headCol, 0.42, 0, headCol, 0.22);
      const fg = new THREE.Group(); fg.position.set(fx, baseY + h + 0.07, fz);
      for (let pi = 0; pi < 5; pi++) {
        const pa = (pi / 5) * Math.PI * 2;
        const pet = new THREE.Mesh(new THREE.SphereGeometry(0.095, 6, 6), fMat);
        pet.scale.set(1.0, 0.55, 1.0);
        pet.position.set(Math.cos(pa) * 0.11, 0, Math.sin(pa) * 0.11);
        fg.add(pet);
      }
      const ctr = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), centerMat);
      ctr.position.y = 0.03; fg.add(ctr);
      p.add(fg);
    }
  }

  function addBambooCluster(p, phys, x, z, count = 6) {
    const bm = M('bamboo', { rx: 1, ry: 3, r: 0.6 });
    const leaf = C(0x4cb050, 0.72);
    for (let i = 0; i < count; i++) {
      const ox = (Math.random() - 0.5) * 2.2, oz = (Math.random() - 0.5) * 2.2;
      const h = 5 + Math.random() * 3.5;
      cyl(p, bm, x + ox, h * 0.5, z + oz, 0.14, 0.18, h, 7);
      box(p, leaf, x + ox + 0.4, h - 0.6, z + oz, 0.9, 0.28, 0.35, false);
    }
    if (phys) P.addCircleCollider(phys, x, z, 1.1, 8);
  }

  function addToroLantern(p, phys, x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const st = M('plaza_stone');
    box(g, st, 0, 0.25, 0, 1.1, 0.5, 1.1);
    box(g, st, 0, 1.1, 0, 0.5, 1.2, 0.5);
    box(g, C(0xffe082, 0.25, 0, 0xffaa33, 1.8), 0, 2.0, 0, 0.68, 0.68, 0.68, false);
    box(g, st, 0, 2.55, 0, 1.35, 0.35, 1.35);
    box(g, st, 0, 2.85, 0, 0.48, 0.3, 0.48);
    p.add(g);
    if (phys) P.addCircleCollider(phys, x, z, 0.62, 4);
  }

  function addLotus(p, x, y, z, s = 1) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s);
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 16), C(0x2ea85c, 0.7)));
    const pMat = C(0xff84bc, 0.42, 0.05, 0xd83278, 0.48);
    const pMat2 = C(0xffd2e6, 0.42, 0.05, 0xe86ca4, 0.36);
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

  function addRiverRocks(p, x0, x1, z, count = 12) {
    const rMat = C(0x5b6475, 0.85);
    const mossMat = C(0x4b8a50, 0.85);
    for (let i = 0; i < count; i++) {
      const rx = x0 + Math.random() * (x1 - x0);
      const rz = z + (Math.random() - 0.5) * 1.4;
      const rs = 0.35 + Math.random() * 0.55;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), i % 3 === 0 ? mossMat : rMat);
      rock.scale.set(1.2, 0.6, 1.0);
      rock.position.set(rx, rs * 0.2, rz);
      rock.castShadow = true; rock.receiveShadow = true; p.add(rock);
    }
  }

  function addFloatingLantern(p, x, y, z, col = 0xffbe55) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    box(g, M('oak_bevel'), 0, 0.04, 0, 0.72, 0.08, 0.72, false);
    box(g, C(col, 0.3, 0, col, 1.8), 0, 0.32, 0, 0.44, 0.48, 0.44, false);
    p.add(g);
    g.userData = { baseY: y, baseX: x, baseZ: z, ph: Math.random() * 6.28 };
    return g;
  }

  function addSkyLantern(p, x, y, z, col = 0xffbe55) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    cyl(g, C(col, 0.4, 0, col, 1.7), 0, 0, 0, 0.36, 0.28, 0.78, 10, false);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfff8cc }));
    core.position.y = -0.18; g.add(core);
    p.add(g);
    g.userData = { baseY: y, ph: Math.random() * 6.28, speed: 0.9 + Math.random() * 0.7 };
    return g;
  }

  function addCollectible(p, x, y, z, color, kind = 'orb') {
    const g = new THREE.Group(); g.position.set(x, y, z);
    let mesh;
    if (kind === 'star') mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.46), C(color, 0.18, 0.25, color, 1.6));
    else if (kind === 'tulip') {
      mesh = new THREE.Group();
      cyl(mesh, C(0x2f9e44), 0, -0.16, 0, 0.05, 0.06, 0.48, 6, false);
      cone(mesh, C(color, 0.3, 0, color, 1.3), 0, 0.16, 0, 0.28, 0.48, 6);
    } else if (kind === 'lantern') {
      mesh = new THREE.Group();
      cyl(mesh, C(color, 0.3, 0, color, 1.7), 0, 0, 0, 0.34, 0.34, 0.56, 10, false);
      cyl(mesh, C(0x2d1d16), 0, 0.32, 0, 0.24, 0.36, 0.1, 8, false);
      cyl(mesh, C(0x2d1d16), 0, -0.32, 0, 0.34, 0.22, 0.1, 8, false);
    } else if (kind === 'diya') {
      mesh = new THREE.Group();
      cyl(mesh, C(0xc96b34), 0, -0.05, 0, 0.36, 0.22, 0.18, 10, false);
      cone(mesh, new THREE.MeshBasicMaterial({ color: 0xffe066 }), 0, 0.24, 0, 0.14, 0.42, 6);
    } else if (kind === 'tea') {
      mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.38), C(0x52c41a, 0.28, 0.1, 0x8ce99a, 1.4));
    } else if (kind === 'wheel') {
      mesh = new THREE.Group();
      cyl(mesh, M('gold_marble', { em: 0xffd268, ei: 0.7 }), 0, 0, 0, 0.38, 0.38, 0.65, 12, false);
      cyl(mesh, C(0x8c2323), 0, 0.36, 0, 0.44, 0.44, 0.1, 12, false);
      cyl(mesh, C(0x8c2323), 0, -0.36, 0, 0.44, 0.44, 0.1, 12, false);
    } else {
      mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.42), C(color, 0.2, 0.2, color, 1.5));
    }
    g.add(mesh);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.88, 22).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.68, side: THREE.DoubleSide })
    );
    ring.position.y = -y + 0.09; g.add(ring);
    g.userData = { collected: false, baseY: y, ring }; p.add(g); return g;
  }

  function addMountainRange(p, count, radius, bodyMat, capMat, baseH = 24) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + 0.12;
      const dist = radius + (i % 2) * 10;
      const h = baseH + (i % 3) * 9;
      const r = 15 + (i % 2) * 6;
      const g = new THREE.Group(); g.position.set(Math.cos(a) * dist, 0, Math.sin(a) * dist);
      cone(g, bodyMat, 0, h * 0.45, 0, r, h, 8);
      if (capMat) cone(g, capMat, 0, h * 0.80, 0, r * 0.44, h * 0.36, 8);
      p.add(g);
    }
  }

  // ---------- SUPER CUTE ROUNDED EXPRESS TRAIN (with Heart Steam, Spinning Wheels & NPC+Titli inside!) ----------
  function createCuteExpressTrain() {
    const g = new THREE.Group();
    const cream = C(0xfff6e5, 0.32, 0.12);
    const coral = C(0xe84a68, 0.28, 0.28);
    const mint = C(0x3bc9db, 0.3, 0.25);
    const gold = M('gold_marble', { r: 0.20, m: 0.85, em: 0xffc857, ei: 0.22 });
    const dark = C(0x2a2f44, 0.35, 0.65);
    const win = new THREE.MeshBasicMaterial({ color: 0xffefc2 });

    // Locomotive body (cute rounded pastel-crimson & cream!)
    box(g, coral, 0, 1.38, 2.2, 2.56, 2.1, 4.4);
    box(g, cream, 0, 2.2, 1.1, 2.6, 1.2, 2.2);
    // Rounded cylindrical boiler
    const boiler = cyl(g, coral, 0, 1.55, 3.65, 1.08, 1.08, 2.9, 18);
    boiler.rotation.x = Math.PI / 2;
    // Cute brass nose plate & smiling glowing headlight!
    const nose = cyl(g, gold, 0, 1.55, 5.1, 1.06, 1.06, 0.24, 18);
    nose.rotation.x = Math.PI / 2;
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), new THREE.MeshBasicMaterial({ color: 0xfff8cc }));
    hl.position.set(0, 1.68, 5.22); g.add(hl);
    // Cute rosy cheeks beside headlight!
    for (const sx of [-0.58, 0.58]) {
      const ch = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff94c2 }));
      ch.position.set(sx, 1.32, 5.18); g.add(ch);
    }
    // Flared chimney with golden rim!
    cyl(g, dark, 0, 2.92, 4.15, 0.42, 0.26, 1.15, 14);
    cyl(g, gold, 0, 3.48, 4.15, 0.48, 0.42, 0.16, 14);
    // Gold cowcatcher front
    cone(g, gold, 0, 0.52, 5.1, 1.2, 0.78, 4).rotation.set(Math.PI / 2, Math.PI / 4, 0);
    // Roof trim
    box(g, gold, 0, 2.86, 1.1, 2.8, 0.22, 2.5);
    // Cute cab windows
    box(g, win, 0, 2.05, 1.1, 2.66, 0.85, 1.65, false);

    // Passenger Observation Coach (cream + mint + glowing windows!)
    box(g, cream, 0, 1.4, -3.1, 2.52, 2.1, 5.2);
    box(g, mint, 0, 0.72, -3.1, 2.56, 0.75, 5.24);
    box(g, gold, 0, 2.54, -3.1, 2.74, 0.24, 5.42);
    box(g, coral, 0, 2.74, -3.1, 2.4, 0.18, 5.0);
    for (const wz of [-4.6, -3.1, -1.6]) {
      box(g, win, -1.29, 1.68, wz, 0.08, 0.88, 1.08, false);
      box(g, win, 1.29, 1.68, wz, 0.08, 0.88, 1.08, false);
    }
    // Glowing fairy-light bulbs draped along coach!
    const bulbCols = [0xffd43b, 0xff85bc, 0x6ef5d2, 0xffffff];
    for (let i = 0; i < 6; i++) {
      const bz = -5.2 + i * 1.9;
      for (const sx of [-1.36, 1.36]) {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: bulbCols[i % 4] }));
        bulb.position.set(sx, 2.48, bz); g.add(bulb);
      }
    }
    // Cute glowing heart lantern on the back of caboose!
    const hLantern = window.WWChars.createHeartMesh(0xff4d88, 0.55);
    hLantern.position.set(0, 1.75, -5.85); g.add(hLantern);

    // Spinning golden wheels!
    const wheels = [];
    for (const wz of [-4.6, -1.8, 0.9, 3.6]) {
      for (const wx of [-1.32, 1.32]) {
        const wg = new THREE.Group(); wg.position.set(wx, 0.44, wz);
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.22, 14), dark);
        tire.rotation.z = Math.PI / 2; wg.add(tire);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.26, 8), gold);
        hub.rotation.z = Math.PI / 2; wg.add(hub);
        g.add(wg); wheels.push(wg);
      }
    }

    // Animated puffy steam & tiny hearts from chimney!
    const puffs = [];
    for (let i = 0; i < 8; i++) {
      const p = i % 3 === 0
        ? window.WWChars.createHeartMesh(0xffa6d1, 0.36)
        : new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78 }));
      p.position.set(0, 3.6 + i * 0.4, 4.15 - i * 0.35);
      p.userData = { t: i / 8 };
      g.add(p); puffs.push(p);
    }

    g.userData = { wheels, puffs };
    return g;
  }

  function updateCuteTrain(train, dt, speed = 1) {
    const u = train.userData;
    if (!u) return;
    u.wheels.forEach(w => { w.rotation.x += dt * 4.5 * speed; });
    u.puffs.forEach(p => {
      p.userData.t = (p.userData.t + dt * 0.85 * Math.max(0.35, speed)) % 1;
      const k = p.userData.t;
      p.position.set(Math.sin(k * 6.28) * 0.22, 3.55 + k * 2.8, 4.15 - k * 3.4 * Math.max(0.2, speed));
      const sc = 0.55 + k * 1.15;
      p.scale.setScalar(sc);
      if (p.material && p.material.transparent) p.material.opacity = (1 - k) * 0.72;
    });
  }

  // Helper: build a mini-planet orb for Solar System view & Station sky!
  function buildSolarSystem(parent, sunPos = [0, 3.5, 0], scale = 1) {
    const sys = new THREE.Group();
    sys.position.set(sunPos[0], sunPos[1], sunPos[2]);
    sys.scale.setScalar(scale);

    // Blazing Glowing GOLDEN SUN right in the center (vibrant animated plasma shader!)
    const sunMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        varying vec3 vN; varying vec3 vP; uniform float uTime;
        void main() {
          float f = 0.5 + 0.5 * sin(vP.x * 1.4 + uTime * 2.0) * cos(vP.y * 1.6 - uTime * 1.7) * sin(vP.z * 1.3 + uTime * 1.3);
          float rim = pow(1.0 - max(0.0, abs(vN.z)), 2.2);
          vec3 core = vec3(1.0, 0.88, 0.24);
          vec3 edge = vec3(1.0, 0.42, 0.04);
          vec3 hot  = vec3(1.0, 0.98, 0.68);
          vec3 col = mix(core, edge, rim * 0.85) + hot * (f * 0.28);
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    const sun = new THREE.Mesh(new THREE.SphereGeometry(5.2, 32, 24), sunMat);
    sys.add(sun);
    const corona1 = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('sparkle'), color: 0xffb326, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false }));
    corona1.scale.set(20, 20, 1); sys.add(corona1);
    const sunLight = new THREE.PointLight(0xffdd88, 3.0, 95); sys.add(sunLight);

    const defs = [
      { id: 'japan', name: 'JAPAN', r: 10.5, sz: 1.55, col: 0xff85b8, ring: 0xffd1e5, sp: 0.34, ang: 0.3 },
      { id: 'lapland', name: 'LAPLAND', r: 15.0, sz: 1.65, col: 0x6ef0d2, ring: 0xb28dff, sp: 0.28, ang: 1.4 },
      { id: 'kazakhstan', name: 'KAZAKH', r: 19.5, sz: 1.5, col: 0x52c46b, ring: 0xfff3a8, sp: 0.24, ang: 2.5 },
      { id: 'kashmir', name: 'KASHMIR', r: 24.0, sz: 1.65, col: 0xffa94d, ring: 0xff7b9c, sp: 0.20, ang: 3.6 },
      { id: 'ladakh', name: 'LADAKH', r: 28.5, sz: 1.6, col: 0x22b8cf, ring: 0xe6a85c, sp: 0.17, ang: 4.5 },
      { id: 'darjeeling', name: 'DARJEELING', r: 33.0, sz: 1.55, col: 0x51cf66, ring: 0xffd43b, sp: 0.14, ang: 5.4 },
      { id: 'planet2027', name: '2027 ★', r: 38.5, sz: 2.4, col: 0xffd43b, ring: 0xff85b8, sp: 0.11, ang: 0.9 }
    ];
    const orbitPlanets = [];
    for (const d of defs) {
      // Glowing orbital ring
      const orb = new THREE.Mesh(
        new THREE.RingGeometry(d.r - 0.08, d.r + 0.08, 64).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: d.col, transparent: true, opacity: 0.36, side: THREE.DoubleSide })
      );
      sys.add(orb);

      const pg = new THREE.Group();
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(d.sz, 24, 18),
        C(d.col, 0.42, 0.12, d.col, 0.42)
      );
      pg.add(sphere);
      const pring = new THREE.Mesh(
        new THREE.RingGeometry(d.sz * 1.28, d.sz * 1.72, 28).rotateX(-1.2),
        new THREE.MeshBasicMaterial({ color: d.ring, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
      );
      pg.add(pring);
      // Cute tiny moon!
      const moon = new THREE.Mesh(new THREE.SphereGeometry(d.sz * 0.24, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff8e2 }));
      moon.position.set(d.sz * 1.65, d.sz * 0.3, 0); pg.add(moon);
      const lb = makeTextSprite(d.name, '#ffffff', '#' + d.col.toString(16).padStart(6, '0'), 4.8, 1.3);
      lb.position.y = d.sz + 1.4; pg.add(lb);
      sys.add(pg);
      orbitPlanets.push({ group: pg, moon, def: d, angle: d.ang });
    }
    parent.add(sys);
    return { sys, sun, corona1, orbitPlanets };
  }

  // ---------- 1. INTRO: Moonlit Pond + Golden Round Moon + Sakura + Owl + Pigeon ----------
  function buildIntroPond(scene) {
    scene.background = new THREE.Color(0x06091a);
    scene.fog = new THREE.FogExp2(0x0e1432, 0.015);
    const g = new THREE.Group(); scene.add(g);
    g.add(makeStarfield(520, 96, 1.25));

    const moon = new THREE.Mesh(new THREE.SphereGeometry(5.2, 28, 24), new THREE.MeshBasicMaterial({ color: 0xffdf88 }));
    moon.position.set(0, 13.8, -34); g.add(moon);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('sparkle'), color: 0xffcb5c, transparent: true, opacity: 0.68, blending: THREE.AdditiveBlending }));
    halo.position.copy(moon.position); halo.scale.set(26, 26, 1); g.add(halo);

    const water = makeAnimatedWater(36, 36, 0x0c2448, 0x1e5c8e, 0xffdf99, 0.96, 'circle');
    g.add(water);
    const bank = new THREE.Mesh(new THREE.RingGeometry(11.2, 46, 42).rotateX(-Math.PI / 2), M('sakura_grass', { rx: 12, ry: 12 }));
    bank.position.y = 0.22; bank.receiveShadow = true; g.add(bank);

    const lotuses = [
      addLotus(g, -3.5, 0.08, 1.8, 1.2), addLotus(g, 3.8, 0.08, 1.2, 1.1),
      addLotus(g, -1.2, 0.08, -2.8, 1.15), addLotus(g, 2.2, 0.08, -3.6, 1.0),
      addLotus(g, 0.1, 0.08, 4.2, 1.25), addLotus(g, -5.2, 0.08, -1.6, 0.95)
    ];

    addVoxelSakura(g, null, -8.5, -9.5, 4.2, 1.2);
    addVoxelSakura(g, null, 8.2, -9.2, 4.0, 1.15);
    addVoxelSakura(g, null, -12.5, -2.0, 3.8, 1.05);
    addVoxelSakura(g, null, 12.0, -2.5, 3.8, 1.05);
    addToroLantern(g, null, -6.2, -5.2); addToroLantern(g, null, 6.2, -5.2);

    const petals = makePetalSystem(140, 0, -2, 34, 34, 0.25, 14, [0xffb6d8, 0xffd6e8, 0xff85bc, 0xffffff], 'petal');
    g.add(petals);
    const owl = window.WWChars.createOwl(); owl.position.set(-8.2, 5.8, -8.6); g.add(owl);
    const pigeon = window.WWChars.createPigeon(); pigeon.position.set(16, 12, -16); pigeon.visible = false; g.add(pigeon);
    return { group: g, owl, pigeon, lotuses, petalSystems: [petals], waters: [water], moon };
  }

  // ---------- 2. DISNEY-STYLE FAIRY-TALE CASTLE INTRO ----------
  function buildCastleIntro(scene) {
    scene.background = new THREE.Color(0x132056);
    scene.fog = new THREE.FogExp2(0x1e2c6b, 0.01);
    const g = new THREE.Group(); scene.add(g);
    const dome = makeFantasySpaceDome(); g.add(dome);
    g.add(makeStarfield(560, 110, 1.3));

    const moat = makeAnimatedWater(120, 120, 0x0f2550, 0x2462a6, 0xffe49e, 0.96, 'plane');
    g.add(moat);
    cyl(g, M('plaza_stone', { rx: 4, ry: 2 }), 0, 0.6, -12, 13.5, 14.5, 1.4, 24);
    box(g, M('oak_bevel'), 0, 0.7, 3.5, 4.6, 0.4, 10);

    const iv = M('castle_ivory', { rx: 2, ry: 2, r: 0.48 });
    const bl = M('castle_blue', { rx: 2, ry: 2, r: 0.3, m: 0.28 });
    const gd = M('gold_marble', { r: 0.2, m: 0.85, em: 0xffc857, ei: 0.32 });
    const sg = M('stained_glass', { em: 0xffcc66, ei: 1.35 });

    box(g, iv, 0, 6.2, -12, 12.4, 11, 8.2);
    box(g, C(0x281834), 0, 3.1, -7.8, 3.3, 4.8, 0.4, false);
    box(g, gd, 0, 5.65, -7.75, 3.9, 0.45, 0.5);
    cyl(g, sg, 0, 8.2, -7.8, 1.7, 1.7, 0.22, 20).rotation.x = Math.PI / 2;

    const towers = [[0,14.8,-12,2.2,13.4,7.8],[-4.4,11.6,-10.5,1.45,10,5.4],[4.4,11.6,-10.5,1.45,10,5.4],[-6.9,8.4,-9.2,1.35,8,4.6],[6.9,8.4,-9.2,1.35,8,4.6],[-7.8,6.8,-14.2,1.25,6.4,4.2],[7.8,6.8,-14.2,1.25,6.4,4.2]];
    for (const [tx, ty, tz, tr, th, sh] of towers) {
      cyl(g, iv, tx, ty - th * 0.45, tz, tr, tr * 1.05, th, 16);
      cone(g, bl, tx, ty + sh * 0.35, tz, tr * 1.28, sh, 16);
      cyl(g, gd, tx, ty + sh * 0.85, tz, 0.08, 0.22, 1.9, 8);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.36), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
      star.position.set(tx, ty + sh * 0.85 + 1.05, tz); g.add(star);
      box(g, sg, tx, ty - 1.5, tz + tr * 0.96, 0.62, 1.2, 0.14, false);
    }

    const arcPts = [];
    for (let i = 0; i < 65; i++) { const t = i / 64; arcPts.push(new THREE.Vector3(-18 + t * 36, 9.5 + Math.sin(t * Math.PI) * 14, -7.5)); }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPts), new THREE.LineBasicMaterial({ color: 0xffe066 })));
    const comet = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('sparkle'), color: 0xfff3a8, transparent: true, blending: THREE.AdditiveBlending }));
    comet.scale.set(6.0, 6.0, 1); g.add(comet);
    const fx = makePetalSystem(110, 0, -10, 42, 30, 4, 26, [0xffe066, 0xffa6d1, 0xffffff], 'snow'); g.add(fx);
    const light = new THREE.PointLight(0xffcf6e, 3.2, 48); light.position.set(0, 12, 2); g.add(light);
    return { group: g, arcPts, comet, petalSystems: [fx], waters: [moat], dome };
  }

  // ---------- 3. GRAND STARLIGHT STATION (with Orbiting Solar System Sky, Waiting Bench, WC & Cute Express Train!) ----------
  function buildSpaceHub(scene) {
    const phys = P.createWorld();
    phys.baseY = 0.24;
    phys.bounds = { minX: -9.8, maxX: 9.8, minZ: -2.0, maxZ: 5.4 };

    const g = new THREE.Group(); scene.add(g);
    const dome = makeFantasySpaceDome(); g.add(dome);
    g.add(makeStarfield(840, 150, 1.45));

    // Nebulas
    const nebCols = [0xc06bff, 0x22e8ff, 0xff62b2, 0xffd268];
    for (let i = 0; i < 8; i++) {
      const n = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('nebula_glow'), color: nebCols[i % 4], transparent: true, opacity: 0.36, blending: THREE.AdditiveBlending, depthWrite: false }));
      const a = (i / 8) * Math.PI * 2;
      n.position.set(Math.cos(a) * 68, 16 + (i % 3) * 14, Math.sin(a) * 68 - 22);
      n.scale.set(66, 46, 1); g.add(n);
    }

    // Mini Solar System glowing vividly behind the station!
    const solar = buildSolarSystem(g, [0, 17, -56], 0.85);

    // Checkered Marble Platform + Safety Edge
    box(g, M('station_steel', { rx: 4, ry: 1 }), 0, -0.45, 0.8, 22, 1.0, 13.5);
    box(g, M('station_marble', { rx: 7, ry: 4 }), 0, 0.12, 0.8, 21.6, 0.24, 13.0);
    box(g, M('safety_strip', { rx: 14, ry: 1 }), 0, 0.25, -2.55, 21.4, 0.04, 0.72, false);
    box(g, C(0xffe082, 0.2, 0.2, 0xffcb5c, 1.8), 0, -0.05, -5.9, 21.4, 0.16, 0.2, false);

    // Vaulted Glass & Gold Canopy
    const steel = C(0x4b556a, 0.38, 0.42);
    const gold = M('gold_marble', { r: 0.25, m: 0.65, em: 0xffd27a, ei: 0.16 });
    for (const px of [-9.4, -3.2, 3.2, 9.4]) {
      box(g, steel, px, 3.2, -1.7, 0.38, 6.2, 0.38);
      P.addBoxCollider(phys, px, -1.7, 0.55, 0.55, 0, 6);
      if (Math.abs(px) > 5) {
        box(g, steel, px, 3.2, 5.2, 0.38, 6.2, 0.38);
        P.addBoxCollider(phys, px, 5.2, 0.55, 0.55, 0, 6);
      }
      const arch = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.13, 8, 24, Math.PI), gold);
      arch.position.set(px, 6.1, 1.8); arch.rotation.y = Math.PI / 2; g.add(arch);
      const lp = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe6a0 }));
      lp.position.set(px, 5.45, 1.8); g.add(lp);
      const pl = new THREE.PointLight(0xffd27a, 0.9, 13); pl.position.copy(lp.position); g.add(pl);
    }
    box(g, new THREE.MeshStandardMaterial({ color: 0x9cd0ff, transparent: true, opacity: 0.20, roughness: 0.12 }), 0, 7.35, 1.8, 20, 0.18, 7.2, false);

    // Waiting Bench facing +Z!
    addCuteBench(g, phys, -4.8, 1.8, 0, 'SIT TOGETHER', 'bench');
    // Chai table next to bench
    box(g, M('oak_bevel'), -2.1, 0.62, 1.8, 0.95, 0.18, 0.95);
    box(g, steel, -2.1, 0.34, 1.8, 0.22, 0.56, 0.22);
    box(g, C(0xfff8e8), -2.1, 0.85, 1.8, 0.28, 0.28, 0.28);
    P.addBoxCollider(phys, -2.1, 1.8, 1.0, 1.0, 0, 2);

    // Cozy Flower planters at station!
    for (const fx of [-8.0, 4.2]) {
      box(g, M('oak_bevel'), fx, 0.45, 3.8, 1.6, 0.45, 1.2);
      addFlowerPatch(g, fx, 3.8, 10, 0.55, [0xff7eb6, 0xffd43b, 0xffffff, 0xff9ec7, 0x74c0fc], 0.66);
      P.addBoxCollider(phys, fx, 3.8, 1.65, 1.25, 0, 2);
    }

    // Restroom / Washroom (`WC`) Booth
    const wc = new THREE.Group(); wc.position.set(7.4, 0.24, 1.2);
    box(wc, M('castle_ivory'), 0, 1.75, 0, 3.6, 3.5, 2.8);
    box(wc, M('pagoda_roof'), 0, 3.8, 0, 4.1, 0.65, 3.3);
    box(wc, M('oak_bevel'), 0, 1.15, 1.42, 1.32, 2.3, 0.14);
    box(wc, C(0xffd43b, 0.3, 0.7), 0.42, 1.15, 1.52, 0.12, 0.12, 0.1);
    const wcPlaque = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.95, 0.12), new THREE.MeshBasicMaterial({ map: tex('wc_sign') }));
    wcPlaque.position.set(0, 2.82, 1.46); wc.add(wcPlaque);
    g.add(wc);
    P.addBoxCollider(phys, 7.4, 1.2, 3.7, 2.9, 0, 5);
    P.addInteract(phys, 'wc', 7.4, 3.1, 3.0, 'FRESHEN UP', '🚻', 'wc');

    // Overhead Departure Board
    const dep = new THREE.Group(); dep.position.set(0, 4.6, -1.65);
    box(dep, steel, -2.2, 0.95, 0, 0.16, 1.1, 0.16); box(dep, steel, 2.2, 0.95, 0, 0.16, 1.1, 0.16);
    const dTex = makeSign('NEXT: JAPAN  ★  23:55', '#101830', '#f6c453', '#ffe388', 640, 140, 42);
    box(dep, new THREE.MeshBasicMaterial({ map: dTex }), 0, 0, 0, 5.6, 1.15, 0.22, false);
    g.add(dep);

    // Waiting Cute Express Train on glowing golden rails!
    for (const rz of [-4.9, -3.5]) box(g, M('gold_marble', { em: 0xffd27a, ei: 0.72 }), 0, 0.02, rz, 120, 0.16, 0.2, false);
    const train = createCuteExpressTrain();
    train.position.set(-1.0, 0.16, -4.2); train.rotation.y = Math.PI / 2;
    g.add(train);
    P.addInteract(phys, 'train', 0, -1.8, 3.2, 'BOARD TRAIN', '🚂', 'train');

    return {
      group: g, phys, train, solar, dome,
      benchPos: { x: -4.8, z: 1.8, rotY: 0 },
      wcPos: { x: 7.4, z: 3.1 }
    };
  }

  // ---------- 4. CUTE SOLAR SYSTEM EXPRESS TRAIN RIDE (SUN IN THE MIDDLE + ALL 7 PLANETS ORBITING!) ----------
  function buildTrainRide(scene) {
    const g = new THREE.Group(); scene.add(g);
    const dome = makeFantasySpaceDome(); g.add(dome);
    g.add(makeStarfield(950, 165, 1.55));

    // Swirling nebula clouds
    const nebCols = [0xc06bff, 0x22e8ff, 0xff62b2, 0xffd268];
    for (let i = 0; i < 10; i++) {
      const n = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('nebula_glow'), color: nebCols[i % 4], transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false }));
      const a = (i / 10) * Math.PI * 2;
      n.position.set(Math.cos(a) * 84, 8 + (i % 3) * 14, Math.sin(a) * 84);
      n.scale.set(72, 50, 1); g.add(n);
    }

    // THE SOLAR SYSTEM — BLAZING GOLDEN SUN IN THE CENTER + ALL 7 TEXTURED ORBITING PLANETS!
    const solar = buildSolarSystem(g, [0, 0, 0], 1.0);

    // Grand Glowing Circular Starlight Viaduct Rail surrounding the Solar System at radius 26.5 (tilted slightly for dramatic view!)
    const railR = 26.5;
    for (const dr of [-0.95, 0.95]) {
      const rail = new THREE.Mesh(
        new THREE.TorusGeometry(railR + dr, 0.16, 10, 128).rotateX(Math.PI / 2),
        M('gold_marble', { em: 0xffd27a, ei: 1.05 })
      );
      rail.position.y = 4.2;
      g.add(rail);
    }
    // Glowing starlight rail ties
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const tie = box(g, C(0xfff1a8, 0.3, 0.2, 0xffc857, 0.8), Math.cos(a) * railR, 4.08, Math.sin(a) * railR, 2.2, 0.12, 0.28, false);
      tie.rotation.y = -a + Math.PI / 2;
    }

    // Cute sparkling floating comet dust
    const sparkles = makePetalSystem(150, 0, 0, 82, 82, -8, 22, [0xffe066, 0xff94c2, 0x6ef5d2, 0xffffff], 'snow');
    g.add(sparkles);

    const train = createCuteExpressTrain();
    train.scale.setScalar(1.15);
    g.add(train);

    return { group: g, train, solar, railR, petalSystems: [sparkles], dome };
  }

  // Helper: create a Hollow Enterable Building with real open front doorway!
  function buildHollowWalls(g, phys, cx, cz, floorY, w, d, h, wallT, wallMat, innerMat, doorW = 2.8, doorH = 3.1) {
    const hw = w * 0.5, hd = d * 0.5;
    // Floor
    box(g, innerMat, cx, floorY - 0.1, cz, w, 0.2, d, false);
    // Back wall
    box(g, wallMat, cx, floorY + h * 0.5, cz - hd + wallT * 0.5, w, h, wallT);
    // Left wall
    box(g, wallMat, cx - hw + wallT * 0.5, floorY + h * 0.5, cz, wallT, h, d);
    // Right wall
    box(g, wallMat, cx + hw - wallT * 0.5, floorY + h * 0.5, cz, wallT, h, d);
    // Front wall split around doorway!
    const segW = (w - doorW) * 0.5;
    box(g, wallMat, cx - doorW * 0.5 - segW * 0.5, floorY + h * 0.5, cz + hd - wallT * 0.5, segW, h, wallT);
    box(g, wallMat, cx + doorW * 0.5 + segW * 0.5, floorY + h * 0.5, cz + hd - wallT * 0.5, segW, h, wallT);
    // Lintel above doorway
    if (h > doorH) {
      box(g, wallMat, cx, floorY + doorH + (h - doorH) * 0.5, cz + hd - wallT * 0.5, doorW, h - doorH, wallT);
    }
    if (phys) {
      P.addHollowRoom(phys, cx, cz, w, d, wallT, floorY, h, '+z', doorW);
    }
  }

  // ---------- 5. ALL 7 DETAILED ENTERABLE PLANETS ----------
  function buildPlanet(scene, id) {
    const phys = P.createWorld();
    const g = new THREE.Group(); scene.add(g);
    const meta = {
      phys, collectibles: [], animals: [], petalSystems: [], waters: [],
      floatingLanterns: [], skyLanterns: [], special: {}, group: g,
      taskIcon: '⭐', taskVerb: 'COLLECT', taskTitle: 'Collect Stars', bgm: 'india_hills'
    };
    const WS = 190;

    if (id === 'japan') {
      scene.background = new THREE.Color(0xffcfe0);
      scene.fog = new THREE.FogExp2(0xffe5ef, 0.0085);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(WS, WS).rotateX(-Math.PI / 2), M('sakura_grass', { rx: 34, ry: 34 }));
      gr.receiveShadow = true; g.add(gr);

      // Seamless iconic snow-capped Mt. Fuji!
      const fj = new THREE.Group(); fj.position.set(0, 0, -82); fj.scale.set(0.76, 0.6, 0.76);
      cyl(fj, C(0x3f5488, 0.85), 0, 10, 0, 34, 56, 20, 28, false);
      cyl(fj, C(0x52699e, 0.82), 0, 25, 0, 21, 34, 12, 28, false);
      cyl(fj, M('snow_crystal'), 0, 37, 0, 10, 21, 13, 28, false);
      cyl(fj, M('snow_crystal'), 0, 44.5, 0, 6.2, 10, 2.6, 24, false);
      g.add(fj);

      // Gorgeous Animated Koi River + Real Walkable Arched Crimson Drum Bridge!
      const river = makeAnimatedWater(190, 11.5, 0x104c6e, 0x2ca8b8, 0xffe4ed, 0.94, 'plane');
      river.position.set(0, 0.08, -12.5); g.add(river); meta.waters.push(river);
      P.addWater(phys, 0, -12.5, 190, 11.0, 0.08);
      addRiverRocks(g, -28, 28, -6.8, 16);
      addRiverRocks(g, -28, 28, -18.2, 14);
      addLotus(g, -6.5, 0.14, -10.5, 1.1); addLotus(g, 8.2, 0.14, -13.8, 1.05);

      // Swimming animated Koi fish under the bridge!
      const koiColors = [[0xff6b2b, 0xffffff], [0xffd43b, 0xff5a1f], [0xffffff, 0xe03131], [0xff8787, 0xfff4e6]];
      for (let i = 0; i < 6; i++) {
        const koi = window.WWChars.createKoi(koiColors[i % 4][0], koiColors[i % 4][1]);
        koi.position.set(-10 + i * 4, 0.04, -12.5);
        koi.userData.cx = -6 + i * 2.5; koi.userData.cz = -12.5;
        koi.userData.rx = 3.2 + (i % 3); koi.userData.rz = 2.6;
        koi.userData.speed = 0.45 + (i % 3) * 0.14; koi.userData.kind = 'koi';
        g.add(koi); meta.animals.push(koi);
      }

      // Arched Crimson Drum Bridge with handrails & REAL walk-over physics!
      const bridgePeak = 1.95;
      const bMinZ = -19.0, bMaxZ = -6.0;
      for (let bz = -6.5; bz <= 6.5; bz += 0.65) {
        const u = (bz + 6.5) / 13.0;
        const archY = Math.sin(u * Math.PI) * bridgePeak;
        box(g, M('oak_bevel'), 0, archY + 0.12, -12.5 + bz, 4.4, 0.24, 0.72);
        // Crimson side handrails
        box(g, M('torii_red'), -2.15, archY + 0.85, -12.5 + bz, 0.22, 0.18, 0.72);
        box(g, M('torii_red'), 2.15, archY + 0.85, -12.5 + bz, 0.22, 0.18, 0.72);
        if (Math.abs(Math.round(bz * 2) % 3) === 0) {
          box(g, M('torii_red'), -2.15, archY + 0.5, -12.5 + bz, 0.24, 0.9, 0.24);
          box(g, M('torii_red'), 2.15, archY + 0.5, -12.5 + bz, 0.24, 0.9, 0.24);
        }
      }
      P.addArchBridge(phys, 0, -12.5, 4.4, bMaxZ - bMinZ, 'z', 0, bridgePeak + 0.24);
      P.addBoxCollider(phys, -2.3, -12.5, 0.3, 12.2, 0, 4);
      P.addBoxCollider(phys, 2.3, -12.5, 0.3, 12.2, 0, 4);

      // ENTERABLE 5-STORY JAPANESE PAGODA TEMPLE (open south doorway + glowing interior + Bell!)
      const pgX = 14.5, pgZ = -26.5, pgFloor = 0.85;
      box(g, M('plaza_stone'), pgX, 0.42, pgZ, 11.2, 0.85, 11.2);
      // Stone steps going up to Pagoda floor!
      for (let s = 0; s < 4; s++) box(g, M('plaza_stone'), pgX, 0.1 + s * 0.21, pgZ + 5.7 + (3 - s) * 0.5, 4.2, 0.22, 0.65);
      P.addRamp(phys, pgX, pgZ + 6.4, 4.4, 2.6, 'z', pgFloor, 0);
      buildHollowWalls(g, phys, pgX, pgZ, pgFloor, 8.6, 8.6, 3.6, 0.55, M('shoji', { em: 0xffd27a, ei: 0.35 }), M('oak_bevel'), 3.2, 3.1);
      // Warm glowing interior altar & hanging temple bell!
      box(g, M('torii_red'), pgX, pgFloor + 0.6, pgZ - 2.9, 3.6, 1.2, 1.2);
      cyl(g, M('gold_marble', { em: 0xffd268, ei: 1.2 }), pgX, pgFloor + 1.8, pgZ - 2.9, 0.45, 0.65, 1.1, 14);
      const bell = cyl(g, M('gold_marble', { em: 0xffc857, ei: 0.45 }), pgX, pgFloor + 2.6, pgZ + 0.5, 0.45, 0.68, 1.0, 16);
      const pLight = new THREE.PointLight(0xffcb6b, 2.4, 18); pLight.position.set(pgX, pgFloor + 2.8, pgZ); g.add(pLight);
      meta.special.bell = bell;
      P.addInteract(phys, 'jp_bell', pgX, pgZ + 0.8, 3.4, 'RING BELL', '🔔', 'bell', { target: bell });
      // Upper 4 tiered pagoda stories + golden finial!
      for (let i = 0; i < 5; i++) {
        const w = 8.6 - i * 1.05, y = pgFloor + (i === 0 ? 3.6 : 3.6 + i * 2.9);
        if (i > 0) {
          box(g, M('shoji', { em: 0xffd27a, ei: 0.45 }), pgX, y - 1.2, pgZ, w, 2.4, w);
          box(g, M('torii_red'), pgX, y - 2.3, pgZ, w + 0.35, 0.28, w + 0.35);
        }
        box(g, M('pagoda_roof', { rx: 2, ry: 1 }), pgX, y + 0.15, pgZ, w + 3.2, 0.58, w + 3.2);
        for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          box(g, M('gold_marble'), pgX + cx * (w * 0.5 + 1.45), y - 0.1, pgZ + cz * (w * 0.5 + 1.45), 0.32, 0.48, 0.32);
        }
      }
      cyl(g, M('gold_marble', { em: 0xffd268, ei: 0.4 }), pgX, 20.5, pgZ, 0.15, 0.58, 5.2, 10);

      // ENTERABLE SHINTO SHRINE (open doorway + tatami floor + cushions + wishing altar!)
      const shX = -14, shZ = -26, shFloor = 0.7;
      box(g, M('plaza_stone'), shX, 0.35, shZ, 10.2, 0.7, 8.2);
      for (let s = 0; s < 3; s++) box(g, M('plaza_stone'), shX, 0.1 + s * 0.22, shZ + 4.3 + (2 - s) * 0.55, 3.8, 0.24, 0.7);
      P.addRamp(phys, shX, shZ + 4.9, 4.0, 2.2, 'z', shFloor, 0);
      buildHollowWalls(g, phys, shX, shZ, shFloor, 8.2, 6.4, 3.6, 0.48, M('shoji', { em: 0xffd27a, ei: 0.35 }), M('oak_bevel'), 3.0, 3.0);
      box(g, M('pagoda_roof'), shX, shFloor + 4.1, shZ, 10.6, 1.15, 8.2);
      box(g, M('torii_red'), shX, shFloor + 1.9, shZ - 2.3, 4.0, 0.9, 1.0);
      // Red meditation cushions inside shrine!
      for (const sx of [-1.8, 1.8]) box(g, C(0xd9384a, 0.8), shX + sx, shFloor + 0.16, shZ, 1.2, 0.18, 1.2);
      const sLight = new THREE.PointLight(0xffcb6b, 2.2, 16); sLight.position.set(shX, shFloor + 2.6, shZ); g.add(sLight);
      P.addInteract(phys, 'jp_wish', shX, shZ - 0.5, 3.2, 'MAKE WISH', '🏮', 'shrine_wish');

      // 4-gate Torii Avenue
      for (const tz of [4, -1, -21, -24.8]) {
        const tm = M('torii_red');
        box(g, tm, -3.5, 3.4, tz, 0.72, 6.8, 0.72); box(g, tm, 3.5, 3.4, tz, 0.72, 6.8, 0.72);
        box(g, tm, 0, 6.8, tz, 9.8, 0.72, 1.0); box(g, tm, 0, 5.4, tz, 7.8, 0.46, 0.6);
        P.addBoxCollider(phys, -3.5, tz, 0.85, 0.85, 0, 7);
        P.addBoxCollider(phys, 3.5, tz, 0.85, 0.85, 0, 7);
      }
      // Stone path & glowing Toro lanterns
      for (let z = 8; z >= -24; z -= 2.3) {
        if (z > -19 && z < -6) continue;
        box(g, M('plaza_stone'), 0, 0.05, z, 3.0, 0.1, 1.8, false);
      }
      addToroLantern(g, phys, -4.6, 2.2); addToroLantern(g, phys, 4.6, 2.2);
      addToroLantern(g, phys, -5.0, -4.8); addToroLantern(g, phys, 5.0, -4.8);

      // COZY SAKURA RIVER BENCH right under an overhanging cherry blossom tree!
      addCuteBench(g, phys, -8.5, -4.2, Math.PI, 'SIT & WATCH', 'jp_bench');
      addVoxelSakura(g, phys, -11.4, -4.5, 4.4, 1.25, 1.2);
      addBambooCluster(g, phys, 14, 2.5, 8);
      addBambooCluster(g, phys, -16, 4.5, 7);

      // Rich sakura grove around Japan!
      const treeCoords = [[-19, -4], [19, -3], [-21, -24], [24, -22], [10, 6], [-12, 8], [16, 9], [-24, 10], [22, 10]];
      treeCoords.forEach(([tx, tz], i) => addVoxelSakura(g, phys, tx, tz, 3.8 + (i % 2) * 0.6, 1.05 + (i % 2) * 0.15));
      addFlowerPatch(g, -9, 3, 22, 5.0, [0xff85bc, 0xffd1e5, 0xffffff, 0xffb3d4]);
      addFlowerPatch(g, 9, 3, 22, 5.0, [0xff85bc, 0xffd1e5, 0xffffff, 0xffe066]);

      // Animated Shiba Inu + Bees + Butterflies!
      const shiba = window.WWChars.createShiba(); shiba.position.set(5.5, 0, 2.5);
      shiba.userData.homeX = 6.5; shiba.userData.homeZ = 3.2; shiba.userData.wanderR = 3.2;
      g.add(shiba); meta.animals.push(shiba);
      for (let i = 0; i < 4; i++) {
        const bf = window.WWChars.createButterfly(i % 2 ? 0xff85bc : 0xffe066, 0xffffff);
        bf.userData = { ...bf.userData, kind: 'butterfly', cx: (i - 1.5) * 6, cy: 2.0 + (i % 2) * 0.6, cz: 2.0, r: 3.5 };
        g.add(bf); meta.animals.push(bf);
      }
      for (let i = 0; i < 3; i++) {
        const bee = window.WWChars.createBee();
        bee.userData = { ...bee.userData, kind: 'bee', cx: -8 + i * 8, cy: 1.5, cz: 3.0, r: 2.2 };
        g.add(bee); meta.animals.push(bee);
      }

      // REAL 3D TUMBLING CHERRY BLOSSOM PETALS EVERYWHERE + dense shower over the river bench!
      meta.petalSystems.push(
        makePetalSystem(170, 0, -4, 52, 52, 0.15, 13, [0xff9ec7, 0xffcde3, 0xff70a6, 0xffffff], 'petal'),
        makePetalSystem(65, -8.8, -4.2, 6.5, 6.5, 0.15, 6.8, [0xff9ec7, 0xffd6e8, 0xff70a6], 'petal')
      );
      meta.petalSystems.forEach(ps => g.add(ps));

      // Floating river lanterns task (0/5)!
      [[-7, 1.5], [7, 2.2], [-14, -22], [14, -21], [0, -12.5]].forEach(([x, z]) => {
        const cy = z === -12.5 ? bridgePeak + 1.5 : 1.3;
        meta.collectibles.push(addCollectible(g, x, cy, z, 0xff9ec7, 'lantern'));
      });
      meta.taskIcon = '🏮'; meta.taskVerb = 'WISH'; meta.taskTitle = 'Light Wish Lanterns'; meta.bgm = 'japan';

    } else if (id === 'lapland') {
      scene.background = new THREE.Color(0x091638);
      scene.fog = new THREE.FogExp2(0x10224e, 0.0095);
      const dome = makeFantasySpaceDome(); g.add(dome); meta.dome = dome;
      g.add(makeStarfield(580, 115, 1.35));
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(WS, WS).rotateX(-Math.PI / 2), M('snow_crystal', { rx: 28, ry: 28 }));
      gr.receiveShadow = true; g.add(gr);

      // Frozen Ice Crystal Lake (GLIDE on ice!)
      const ice = new THREE.Mesh(new THREE.CircleGeometry(12, 34).rotateX(-Math.PI / 2), M('ice_crystal', { rx: 6, ry: 6, r: 0.08, m: 0.55 }));
      ice.position.set(-14, 0.06, -9); g.add(ice);
      P.addIce(phys, -14, -9, 11.5);

      // Multi-layer billowing Aurora Borealis!
      const auroras = [];
      for (let i = 0; i < 3; i++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(150, 20, 36, 1), new THREE.MeshBasicMaterial({ color: [0x38f5b8, 0x38c9ff, 0xc96bff][i], transparent: true, opacity: 0.50, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
        m.position.set(0, 14 + i * 4.0, -38 - i * 8); g.add(m); auroras.push(m);
      }
      meta.special.auroras = auroras;

      // ENTERABLE MAIN COZY TIMBER CABIN (with roaring Fireplace & Hot Cocoa table!)
      const cx = -3, cz = -16, cf = 0.25;
      buildHollowWalls(g, phys, cx, cz, cf, 9.2, 7.2, 4.0, 0.5, M('cabin_log'), M('oak_bevel'), 3.0, 3.0);
      box(g, M('snow_crystal'), cx, cf + 4.4, cz, 10.6, 1.1, 8.6);
      box(g, M('plaza_stone'), cx + 2.8, cf + 5.7, cz - 1.5, 1.3, 2.4, 1.3);
      // Warm glowing interior fireplace!
      box(g, M('plaza_stone'), cx, cf + 0.9, cz - 2.9, 2.4, 1.8, 0.9);
      const fire = cone(g, new THREE.MeshBasicMaterial({ color: 0xff8c2b }), cx, cf + 0.72, cz - 2.4, 0.55, 1.1, 8);
      const fLight = new THREE.PointLight(0xff9f40, 2.8, 18); fLight.position.set(cx, cf + 1.8, cz - 1.2); g.add(fLight);
      meta.special.fire = fire;
      // Cozy rug & Hot Cocoa table inside cabin!
      box(g, C(0xd64550, 0.9), cx, cf + 0.04, cz + 0.2, 4.2, 0.06, 2.8, false);
      box(g, M('oak_bevel'), cx, cf + 0.55, cz + 0.2, 1.6, 0.14, 1.1);
      P.addInteract(phys, 'lp_cocoa', cx, cz + 0.3, 3.2, 'HOT COCOA', '☕', 'cocoa');

      // Decorative glowing background cabins
      for (const [bx, bz] of [[13, -18], [-16, -24]]) {
        box(g, M('cabin_log'), bx, 2.2, bz, 7.4, 4.4, 5.4);
        box(g, M('snow_crystal'), bx, 4.7, bz, 8.4, 1.1, 6.4);
        box(g, C(0xffe066, 0.2, 0, 0xffaa00, 1.9), bx - 1.6, 2.2, bz + 2.75, 1.3, 1.2, 0.1, false);
        box(g, C(0xffe066, 0.2, 0, 0xffaa00, 1.9), bx + 1.6, 2.2, bz + 2.75, 1.3, 1.2, 0.1, false);
        P.addBoxCollider(phys, bx, bz, 7.6, 5.6, 0, 6);
      }

      // Cute Snowman with carrot nose, eyes, buttons & red scarf!
      const sm = new THREE.Group(); sm.position.set(5.5, 0, -2.5);
      const sb1 = new THREE.Mesh(new THREE.SphereGeometry(0.92, 14, 12), C(0xf8fbff)); sb1.position.y = 0.85; sb1.castShadow = true; sm.add(sb1);
      const sb2 = new THREE.Mesh(new THREE.SphereGeometry(0.66, 14, 12), C(0xf8fbff)); sb2.position.y = 2.02; sb2.castShadow = true; sm.add(sb2);
      const sb3 = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), C(0xf8fbff)); sb3.position.y = 2.92; sb3.castShadow = true; sm.add(sb3);
      for (const sx of [-0.16, 0.16]) {
        const ey = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1a1a22 }));
        ey.position.set(sx, 3.02, 0.42); sm.add(ey);
      }
      cyl(sm, C(0xd6336c), 0, 2.52, 0, 0.5, 0.5, 0.22, 12);
      cone(sm, C(0xff7b29), 0, 2.92, 0.52, 0.11, 0.45, 8).rotation.x = Math.PI / 2;
      g.add(sm); P.addCircleCollider(phys, 5.5, -2.5, 1.0, 4);

      // Festive Nordic Pine + fairy lights + Cozy bench!
      addFullTree(g, phys, 7.5, -10, 'leaf_spruce', 2.4, true, 1.8);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshBasicMaterial({ color: [0xff4d6d, 0xffd43b, 0x38f5b8, 0x74c0fc][i % 4] }));
        orb.position.set(7.5 + Math.cos(a) * 2.8, 5.0 + (i % 3) * 1.4, -10 + Math.sin(a) * 2.8); g.add(orb);
      }
      addCuteBench(g, phys, -5.5, -1.5, Math.PI, 'WATCH AURORA', 'lp_bench');
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2, d = 22 + (i % 3) * 6;
        const tx = Math.cos(a) * d, tz = Math.sin(a) * d - 2;
        if (tz > 4 && Math.abs(tx) < 12) continue;
        addFullTree(g, phys, tx, tz, 'leaf_spruce', 3.2, true, 1.3);
      }

      const deer = window.WWChars.createReindeer(); deer.position.set(-1.5, 0, -3.5);
      deer.userData.homeX = -1.5; deer.userData.homeZ = -5.5; deer.userData.wanderR = 3.2;
      const fox = window.WWChars.createArcticFox(); fox.position.set(4.5, 0, 2.5);
      fox.userData.homeX = 5.5; fox.userData.homeZ = 3.0; fox.userData.wanderR = 2.8;
      g.add(deer, fox); meta.animals.push(deer, fox);

      const snow = makePetalSystem(220, 0, -4, 54, 54, 0.2, 16, [0xffffff, 0xdcf4ff, 0xffeef8], 'snow');
      g.add(snow); meta.petalSystems.push(snow);
      [[-6, 4], [8, 2], [-14, -9], [12, -6], [1, -9]].forEach(([x, z]) => meta.collectibles.push(addCollectible(g, x, 1.5, z, 0x6ef5d2, 'star')));
      meta.taskIcon = '⭐'; meta.taskVerb = 'CATCH'; meta.taskTitle = 'Catch Aurora Stars'; meta.bgm = 'lapland';

    } else if (id === 'kazakhstan') {
      scene.background = new THREE.Color(0x6ebdf8);
      scene.fog = new THREE.FogExp2(0xb8e0ff, 0.0085);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(WS, WS).rotateX(-Math.PI / 2), M('steppe_grass', { rx: 28, ry: 28 }));
      gr.receiveShadow = true; g.add(gr);
      addMountainRange(g, 16, 56, M('roof_slate'), M('snow_crystal'), 26);

      const lake = makeAnimatedWater(28, 28, 0x0e6ba8, 0x3ec5db, 0xffffff, 0.94, 'circle');
      lake.position.set(-12, 0.08, -12); g.add(lake); meta.waters.push(lake);
      P.addWater(phys, -12, -12, 23, 23, 0.08);

      // ENTERABLE MAIN PATTERNED YURT (with open doorway, woven rug, hearth & tea!)
      const yx = 10, yz = -12, yf = 0.16;
      buildHollowWalls(g, phys, yx, yz, yf, 7.2, 7.2, 3.2, 0.4, M('yurt_felt', { rx: 2, ry: 1 }), C(0xc93b42, 0.9), 2.6, 2.7);
      cone(g, M('yurt_felt'), yx, yf + 4.3, yz, 5.2, 2.4, 18);
      box(g, M('oak_bevel'), yx, yf + 0.45, yz, 1.5, 0.16, 1.5);
      box(g, C(0xffb703, 0.3, 0, 0xff922b, 1.4), yx, yf + 0.72, yz, 0.42, 0.42, 0.42);
      const yLight = new THREE.PointLight(0xffcb6b, 2.0, 14); yLight.position.set(yx, yf + 2.4, yz); g.add(yLight);
      P.addInteract(phys, 'kz_tea', yx, yz + 0.5, 3.0, 'STEPPE TEA', '🍵', 'tea');

      for (const [ox, oz] of [[18, -16], [14, -1]]) {
        cyl(g, M('yurt_felt', { rx: 2, ry: 1 }), ox, 1.6, oz, 3.3, 3.3, 3.2, 18);
        cone(g, M('yurt_felt'), ox, 4.1, oz, 3.5, 2.0, 18);
        box(g, M('torii_red'), ox, 1.1, oz + 3.2, 1.3, 2.2, 0.25);
        P.addCircleCollider(phys, ox, oz, 3.6, 6);
      }

      addCuteBench(g, phys, -2, -2, Math.PI, 'RELAX', 'kz_bench');
      addFlowerPatch(g, 0, 3, 28, 7.0, [0xffd43b, 0xff6b8b, 0xffffff, 0x74c0fc]);
      const h1 = window.WWChars.createHorse(), h2 = window.WWChars.createHorse();
      h1.position.set(-4, 0, 2); h1.userData.homeX = -4; h1.userData.homeZ = 2; h1.userData.wanderR = 3.5;
      h2.position.set(4, 0, 5); h2.userData.homeX = 4; h2.userData.homeZ = 5; h2.userData.wanderR = 3.0;
      g.add(h1, h2); meta.animals.push(h1, h2);

      for (let i = 0; i < 3; i++) {
        const bird = window.WWChars.createBird(0xffffff);
        bird.userData = { ...bird.userData, kind: 'bird', cx: 0, cy: 11 + i * 2, cz: -8, r: 10 + i * 3 };
        g.add(bird); meta.animals.push(bird);
      }
      const leaves = makePetalSystem(90, 0, -2, 48, 48, 0.2, 12, [0xfff3a8, 0xffe066, 0x99e9f2], 'leaf');
      g.add(leaves); meta.petalSystems.push(leaves);

      [[-2, 5], [7, -3], [16, -9], [1, -14], [-8, 3]].forEach(([x, z]) => meta.collectibles.push(addCollectible(g, x, 1.3, z, 0xffd43b, 'star')));
      meta.taskIcon = '🔥'; meta.taskVerb = 'LIGHT'; meta.taskTitle = 'Light Steppe Beacons'; meta.bgm = 'india_hills';

    } else if (id === 'kashmir') {
      scene.background = new THREE.Color(0xffb48e);
      scene.fog = new THREE.FogExp2(0xffcfb8, 0.0085);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(WS, WS).rotateX(-Math.PI / 2), M('steppe_grass', { rx: 28, ry: 28 }));
      gr.receiveShadow = true; g.add(gr);
      addMountainRange(g, 16, 58, M('roof_slate'), M('snow_crystal'), 24);

      const lake = makeAnimatedWater(160, 26, 0x164a78, 0x3b8ec4, 0xffcf99, 0.94, 'plane');
      lake.position.set(0, 0.08, -19.5); g.add(lake); meta.waters.push(lake);
      P.addWater(phys, 0, -19.5, 160, 25.0, 0.08);

      // Walkable Wooden Pier + Enterable Ornate Kashmiri Houseboat!
      box(g, M('oak_bevel'), 0, 0.28, -9.5, 4.2, 0.25, 7.6);
      P.addPlatform(phys, 0, -9.5, 4.4, 8.0, 0.42);
      const hbX = 0, hbZ = -18.5, hbF = 0.72;
      box(g, M('wood_grain'), hbX, 0.36, hbZ, 13.0, 0.72, 6.4);
      P.addPlatform(phys, hbX, hbZ, 13.2, 6.8, hbF);
      P.addRamp(phys, 0, -14.2, 4.2, 3.0, 'z', hbF, 0.42);
      buildHollowWalls(g, phys, hbX, hbZ, hbF, 10.0, 5.2, 3.4, 0.38, M('oak_bevel'), C(0x8c233a, 0.85), 3.0, 2.8);
      box(g, M('pagoda_roof'), hbX, hbF + 3.6, hbZ, 11.2, 0.55, 6.2);
      const hbL = new THREE.PointLight(0xffcf70, 2.2, 16); hbL.position.set(hbX, hbF + 2.2, hbZ); g.add(hbL);
      P.addInteract(phys, 'km_float', hbX, hbZ + 0.5, 3.2, 'FLOAT LANTERN', '🪷', 'float_lantern');

      // Mughal Garden central water channel & tiered fountain!
      box(g, M('plaza_stone'), 0, 0.14, 2, 4.2, 0.24, 15);
      cyl(g, M('castle_ivory'), 0, 0.85, 2, 0.65, 0.95, 1.4, 12);
      P.addCircleCollider(phys, 0, 2, 1.1, 3);

      // Cute floating Shikaras
      for (const [bx, col] of [[-9, 0xff5e7e], [9, 0xffb703]]) {
        const sh = new THREE.Group(); sh.position.set(bx, 0.2, -13);
        box(sh, M('wood_grain'), 0, 0.2, 0, 4.6, 0.45, 1.5);
        box(sh, C(col, 0.5), 0, 1.15, 0, 2.6, 0.9, 1.4); g.add(sh);
      }

      // Lush Plump Rainbow Tulip Gardens!
      const tCols = [0xff3b6b, 0xff922b, 0xffd43b, 0xff85c0, 0xb197fc];
      const stemM = C(0x2f9e44, 0.8);
      for (let r = 0; r < 5; r++) {
        const cupM = C(tCols[r], 0.35, 0, tCols[r], 0.28);
        for (let x = -14; x <= 14; x += 2.2) {
          if (Math.abs(x) < 3.2) continue;
          const tz = -1 + r * 2.4;
          cyl(g, stemM, x, 0.3, tz, 0.055, 0.065, 0.6, 5, false);
          const cup = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), cupM);
          cup.scale.set(0.95, 1.32, 0.95); cup.position.set(x, 0.66, tz); g.add(cup);
          const lf = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.06), stemM);
          lf.position.set(x + 0.14, 0.22, tz); lf.rotation.z = -0.45; g.add(lf);
        }
      }
      addCuteBench(g, phys, -7.2, -4.5, Math.PI, 'ENJOY LAKE', 'km_bench');
      addFullTree(g, phys, -10.5, -4.2, 'leaf_chinar', 4.2, false, 1.35, 1.0);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2, d = 22 + (i % 2) * 6;
        addFullTree(g, phys, Math.cos(a) * d, Math.sin(a) * d + 2, 'leaf_chinar', 4.0, false, 1.3);
      }

      const swan = window.WWChars.createSwan(); swan.position.set(5, 0.2, -13); swan.userData.homeX = 5; swan.userData.homeZ = -13;
      g.add(swan); meta.animals.push(swan);
      for (let i = 0; i < 4; i++) {
        const bf = window.WWChars.createButterfly(0xff85c0, 0xffd43b);
        bf.userData = { ...bf.userData, kind: 'butterfly', cx: (i % 2 ? -8 : 8), cy: 1.8, cz: 2 + i, r: 3.0 };
        g.add(bf); meta.animals.push(bf);
      }
      const leaves = makePetalSystem(130, 0, -2, 48, 44, 0.18, 12, [0xff7043, 0xffb74d, 0xffd54f, 0xe53935], 'leaf');
      g.add(leaves); meta.petalSystems.push(leaves);

      [[-9, 2], [9, 2], [0, 9], [-12, 8], [12, 8]].forEach(([x, z]) => meta.collectibles.push(addCollectible(g, x, 1.3, z, 0xff6fa8, 'tulip')));
      meta.taskIcon = '🌷'; meta.taskVerb = 'PICK'; meta.taskTitle = 'Gift Tulip Bouquet'; meta.bgm = 'india_hills';

    } else if (id === 'ladakh') {
      scene.background = new THREE.Color(0x2878ef);
      scene.fog = new THREE.FogExp2(0x74b2fa, 0.008);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(WS, WS).rotateX(-Math.PI / 2), M('sandstone_strata', { rx: 24, ry: 24 }));
      gr.receiveShadow = true; g.add(gr);
      addMountainRange(g, 16, 58, M('sandstone_strata'), M('snow_crystal'), 26);

      const lake = makeAnimatedWater(170, 28, 0x0a6c8e, 0x1fc4d9, 0xe6fcff, 0.94, 'plane');
      lake.position.set(0, 0.08, -23); g.add(lake); meta.waters.push(lake);
      P.addWater(phys, 0, -23, 170, 26, 0.08);

      // ENTERABLE WHITEWASHED & CRIMSON GOMPA MONASTERY!
      const gx = -11, gz = -5, gf = 0.55;
      box(g, M('plaza_stone'), gx, 0.28, gz, 11.2, 0.55, 8.8);
      for (let s = 0; s < 3; s++) box(g, M('plaza_stone'), gx, 0.08 + s * 0.18, gz + 4.6 + (2 - s) * 0.5, 4.0, 0.2, 0.65);
      P.addRamp(phys, gx, gz + 5.2, 4.2, 2.2, 'z', gf, 0);
      buildHollowWalls(g, phys, gx, gz, gf, 9.6, 7.2, 4.2, 0.5, M('gompa_wall', { rx: 2, ry: 1 }), M('oak_bevel'), 3.2, 3.2);
      box(g, M('gompa_wall', { rx: 2, ry: 1 }), gx, gf + 5.6, gz, 6.6, 2.8, 5.2);
      cyl(g, M('gold_marble', { em: 0xffd268, ei: 0.45 }), gx, gf + 8.4, gz, 0.42, 1.35, 2.8, 12);
      // Golden shrine altar inside Gompa!
      cyl(g, M('gold_marble', { em: 0xffd268, ei: 1.25 }), gx, gf + 1.6, gz - 2.3, 0.55, 0.85, 1.8, 14);
      const gmL = new THREE.PointLight(0xffcf6b, 2.4, 16); gmL.position.set(gx, gf + 2.8, gz); g.add(gmL);
      P.addInteract(phys, 'ld_pray', gx, gz + 0.5, 3.4, 'SPIN WHEEL', '🎡', 'prayer_wheel');

      // fluttering prayer flags
      const flags = [];
      const fCols = [0x339af0, 0xffffff, 0xff4f4f, 0x38b000, 0xffd43b];
      box(g, C(0x3a2a20), 0.6, 6.82, -4, 29, 0.08, 0.08, false);
      for (let i = 0; i < 18; i++) flags.push(box(g, C(fCols[i % 5]), -13 + i * 1.6, 6.2, -4, 0.9, 1.1, 0.08, false));
      meta.special.flags = flags;

      addCuteBench(g, phys, 4, -7.2, Math.PI, 'LAKE VIEW', 'ld_bench');
      const yak = window.WWChars.createYak(); yak.position.set(8.5, 0, -1.5);
      yak.userData.homeX = 8.5; yak.userData.homeZ = 0; yak.userData.wanderR = 3.0;
      g.add(yak); meta.animals.push(yak);
      [[-3, 3], [-18, -2], [-11, -5], [6, 2], [11, -4]].forEach(([x, z]) => meta.collectibles.push(addCollectible(g, x, (x === -11 && z === -5) ? gf + 1.4 : 1.4, z, 0xffd43b, 'wheel')));
      meta.taskIcon = '🎡'; meta.taskVerb = 'SPIN'; meta.taskTitle = 'Spin Prayer Wheels'; meta.bgm = 'india_hills';

    } else if (id === 'darjeeling') {
      scene.background = new THREE.Color(0x88ccff);
      scene.fog = new THREE.FogExp2(0xc4e6ff, 0.009);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(WS, WS).rotateX(-Math.PI / 2), M('tea_rows', { rx: 22, ry: 22 }));
      gr.receiveShadow = true; g.add(gr);
      addMountainRange(g, 16, 62, M('roof_slate'), M('snow_crystal'), 28);

      for (let r = -2; r <= 2; r++) {
        if (Math.abs(r) === 0) continue;
        box(g, M('tea_rows', { rx: 8, ry: 1 }), r * 12, 0.95, -13 - Math.abs(r) * 2, 10, 1.9, 3.2);
        P.addBoxCollider(phys, r * 12, -13 - Math.abs(r) * 2, 10, 3.2, 0, 2.5);
      }

      // Cute Steaming Toy Train on raised stone ring!
      const tt = createCuteExpressTrain(); tt.scale.setScalar(0.68); g.add(tt); meta.special.toyTrain = tt;
      const trackRing = new THREE.Mesh(new THREE.RingGeometry(10.8, 12.6, 48).rotateX(-Math.PI / 2), M('plaza_stone'));
      trackRing.position.set(0, 0.06, -4); g.add(trackRing);

      // ENTERABLE COLONIAL TEA BUNGALOW!
      const bx = 0, bz = -24, bf = 0.5;
      box(g, M('plaza_stone'), bx, 0.25, bz, 11.6, 0.5, 8.2);
      P.addRamp(phys, bx, bz + 4.9, 4.0, 2.0, 'z', bf, 0);
      buildHollowWalls(g, phys, bx, bz, bf, 10.2, 6.4, 4.2, 0.45, M('castle_ivory'), M('oak_bevel'), 3.2, 3.2);
      cone(g, M('torii_red'), bx, bf + 5.7, bz, 8.2, 3.0, 4).rotation.y = Math.PI / 4;
      box(g, M('oak_bevel'), bx, bf + 0.65, bz - 1.6, 3.8, 1.1, 1.0);
      const tLight = new THREE.PointLight(0xffcf70, 2.0, 16); tLight.position.set(bx, bf + 2.6, bz); g.add(tLight);
      P.addInteract(phys, 'dj_chai', bx, bz + 0.2, 3.2, 'BREW CHAI', '🍵', 'chai');

      addCuteBench(g, phys, -6.5, 6.5, Math.PI, 'TEA VIEW', 'dj_bench');
      addFlowerPatch(g, 6, 4, 18, 4.5, [0xffe066, 0xffffff, 0xff9ec7]);
      const leaves = makePetalSystem(95, 0, -2, 46, 46, 0.2, 11, [0x94d82d, 0x51cf66, 0xffe066], 'leaf');
      g.add(leaves); meta.petalSystems.push(leaves);

      [[-7.5, 1], [7.5, 1], [-5.5, -9], [5.5, -9], [0, -17]].forEach(([x, z]) => meta.collectibles.push(addCollectible(g, x, 1.4, z, 0xffe066, 'tea')));
      meta.taskIcon = '🍵'; meta.taskVerb = 'HARVEST'; meta.taskTitle = 'Harvest Golden Tea'; meta.bgm = 'india_hills';

    } else {
      // ---------- PLANET 2027 — HEARTFELT RAMAKRISHNA MANDIR RIVERSIDE FINALE! ----------
      scene.background = new THREE.Color(0x060c28);
      scene.fog = new THREE.FogExp2(0x111a40, 0.0085);
      const dome = makeFantasySpaceDome(); g.add(dome); meta.dome = dome;
      g.add(makeStarfield(680, 120, 1.35));
      const moon = new THREE.Mesh(new THREE.SphereGeometry(5.2, 28, 22), new THREE.MeshBasicMaterial({ color: 0xffeba8 }));
      moon.position.set(16, 18.5, -42); g.add(moon);
      const mHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('sparkle'), color: 0xffd466, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending }));
      mHalo.position.copy(moon.position); mHalo.scale.set(22, 22, 1); g.add(mHalo);

      const gr = new THREE.Mesh(new THREE.PlaneGeometry(WS, WS).rotateX(-Math.PI / 2), M('steppe_grass', { rx: 28, ry: 28 }));
      gr.receiveShadow = true; g.add(gr);

      // STUNNING DETAILED ANIMATED RIVER right in front of the bench!
      const river = makeAnimatedWater(190, 26, 0x0c244c, 0x1d6896, 0xffe69c, 0.96, 'plane');
      river.position.set(0, 0.08, -16.5); g.add(river); meta.waters.push(river);
      P.addWater(phys, 0, -16.5, 190, 24.5, 0.08);
      addRiverRocks(g, -30, 30, -4.0, 20);
      addRiverRocks(g, -30, 30, -28.8, 16);
      // Glowing lotus flowers & floating wish diyas drifting softly on the river!
      addLotus(g, -5.5, 0.16, -9.2, 1.2); addLotus(g, 4.8, 0.16, -10.5, 1.15);
      addLotus(g, 0.2, 0.16, -13.4, 1.25); addLotus(g, -10, 0.16, -14.2, 1.0);
      for (let i = 0; i < 8; i++) {
        meta.floatingLanterns.push(addFloatingLantern(g, -14 + i * 4.2, 0.16, -8.5 - (i % 3) * 3.8, i % 2 ? 0xffcb5c : 0xff85bc));
      }

      // Stone riverside promenade & low ornamental iron fence (with open gap in front of bench view!)
      for (let z = 6; z >= -3; z -= 1.8) box(g, M('plaza_stone'), 0, 0.05, z, 28, 0.1, 1.6, false);
      const rail = C(0x525c70, 0.45, 0.65);
      for (let x = -22; x <= 22; x += 2.6) {
        if (Math.abs(x) < 2.8) continue; // clear view in front of bench!
        box(g, rail, x, 0.72, -3.5, 0.18, 1.44, 0.18);
      }
      box(g, rail, -12.6, 1.25, -3.5, 19.6, 0.12, 0.12);
      box(g, rail, 12.6, 1.25, -3.5, 19.6, 0.12, 0.12);

      // Ornate riverside bridge leading across river to the Enterable Mandir!
      const brPeak = 1.65;
      for (let bz = -13; bz <= 13; bz += 1.0) {
        const u = (bz + 13) / 26.0;
        const ay = Math.sin(u * Math.PI) * brPeak;
        box(g, M('plaza_stone'), -13.5, ay + 0.12, -16.5 + bz, 4.2, 0.24, 1.1);
        box(g, C(0x525c70), -15.5, ay + 0.78, -16.5 + bz, 0.18, 0.14, 1.1);
        box(g, C(0x525c70), -11.5, ay + 0.78, -16.5 + bz, 0.18, 0.14, 1.1);
      }
      P.addArchBridge(phys, -13.5, -16.5, 4.2, 26.0, 'z', 0, brPeak + 0.24);

      // ENTERABLE CARVED TERRACOTTA RAMAKRISHNA MANDIR across the river!
      const mx = -13.5, mz = -34.5, mf = 0.75;
      box(g, M('plaza_stone'), mx, 0.38, mz, 14.5, 0.75, 10.6);
      buildHollowWalls(g, phys, mx, mz, mf, 11.2, 7.6, 4.6, 0.55, M('terracotta_carved'), M('plaza_stone'), 3.4, 3.6);
      box(g, M('terracotta_carved'), mx, mf + 5.6, mz, 6.8, 3.0, 5.0);
      cone(g, M('terracotta_carved'), mx, mf + 9.4, mz, 3.4, 5.0, 12);
      for (const sx of [-4.2, 4.2]) {
        cyl(g, M('terracotta_carved'), mx + sx, mf + 5.6, mz, 1.3, 1.6, 2.0, 12);
        cone(g, M('terracotta_carved'), mx + sx, mf + 7.6, mz, 1.5, 2.2, 12);
      }
      cyl(g, M('gold_marble', { em: 0xffd268, ei: 1.6 }), mx, mf + 12.6, mz, 0.26, 0.55, 1.9, 8);
      // Warm glowing interior sanctum diya lamp!
      const mdLight = new THREE.PointLight(0xffcb5c, 2.8, 22); mdLight.position.set(mx, mf + 2.8, mz); g.add(mdLight);
      cone(g, new THREE.MeshBasicMaterial({ color: 0xffe066 }), mx, mf + 1.5, mz - 2.4, 0.32, 0.85, 8);
      P.addInteract(phys, 'ny_mandir', mx, mz + 0.5, 3.8, 'PRAY & DIYA', '🪔', 'diya_shrine');

      // ⭐ THE SPECIAL RIVERSIDE BENCH UNDER A BLOOMING OVERHANG TREE! ⭐
      // Bench sits facing the shimmering river (-z)!
      addCuteBench(g, phys, 0, -1.6, Math.PI, 'SIT FOR 2027 ✨', 'finale_bench');
      // Grand flowering overhang tree right next to the bench dropping real 3D pink petals & golden leaves!
      addVoxelSakura(g, phys, 4.4, -1.2, 4.6, 1.35, -1.4);
      addFullTree(g, phys, -10.5, 0.8, 'leaf_oak', 4.3, false, 1.25);
      addFullTree(g, phys, 11.5, 0.8, 'leaf_oak', 4.2, false, 1.2);
      addToroLantern(g, phys, -3.5, -1.5); addToroLantern(g, phys, 3.5, -1.5);
      addFlowerPatch(g, 0, 2.5, 28, 7.0, [0xffd43b, 0xff85bc, 0xffffff, 0xffb3d4]);

      // Floating rising sky lanterns over the river!
      for (let i = 0; i < 12; i++) {
        meta.skyLanterns.push(addSkyLantern(g, (i - 5.5) * 3.8, 5 + (i % 4) * 3.5, -18 - (i % 3) * 5, i % 2 ? 0xffd466 : 0xff9ec7));
      }

      // Continuous dreamy tumbling leaves & petals right over the bench + golden sparks!
      const benchPetals = makePetalSystem(110, 0.4, -1.6, 10.5, 7.5, 0.12, 7.4, [0xff9ec7, 0xffd466, 0xffe09e, 0xffb6d8], 'petal');
      const worldLeaves = makePetalSystem(140, 0, -14, 48, 44, 0.15, 16, [0xffd466, 0xffb6d8, 0xffe8a8, 0xff922b], 'leaf');
      g.add(benchPetals, worldLeaves);
      meta.petalSystems.push(benchPetals, worldLeaves);

      // Glowing 2026 -> 2027 floating text over the river!
      const s26 = makeTextSprite('2026', '#ffe8a8', '#f6c453', 14, 4.4); s26.position.set(2.0, 9.2, -21); g.add(s26);
      const s27 = makeTextSprite('2027', '#ffd95e', '#ffaa00', 17, 5.4); s27.position.set(2.0, 10.2, -21); s27.visible = false; g.add(s27);
      meta.special.s26 = s26; meta.special.s27 = s27;
      meta.benchPos = { x: 0, z: -1.6, rotY: Math.PI };

      // Brass Diya wishes task (0/5)!
      [[-4.5, 1.5], [4.5, 1.8], [-8.5, -0.5], [8.5, -0.5], [0, 3.8]].forEach(([x, z]) => {
        meta.collectibles.push(addCollectible(g, x, 1.15, z, 0xffd43b, 'diya'));
      });
      meta.taskIcon = '🪔'; meta.taskVerb = 'LIGHT'; meta.taskTitle = 'Light New Year Diyas'; meta.bgm = 'newyear_2027';
    }
    return meta;
  }

  return {
    M, C, buildIntroPond, buildCastleIntro, buildSpaceHub, buildTrainRide, buildPlanet,
    updatePetalSystem, updateCuteTrain
  };
})();
