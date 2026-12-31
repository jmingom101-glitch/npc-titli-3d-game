// Wonder World 2027 — Detailed Roblox-meets-Animated-Film 3D Characters & Animals
window.WWChars = (() => {
  'use strict';

  const makeFaceCanvas = () => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { c, g, tex };
  };

  function drawExpression(fc, isTitli, expr, blink) {
    const { g, tex } = fc;
    g.fillStyle = isTitli ? '#f9d5b8' : '#f4c6a4';
    g.fillRect(0, 0, 256, 256);

    // Subtle soft bangs shadow
    g.fillStyle = 'rgba(70, 38, 28, 0.14)';
    g.fillRect(0, 0, 256, 48);

    // Eyebrows (expressive!)
    g.strokeStyle = isTitli ? '#2c192d' : '#241c17';
    g.lineWidth = 10; g.lineCap = 'round';
    const drawBrow = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    if (expr === 'surprised') {
      drawBrow(44, 72, 92, 62); drawBrow(164, 62, 212, 72);
    } else if (expr === 'love' || expr === 'happy') {
      drawBrow(46, 82, 92, 74); drawBrow(164, 74, 210, 82);
    } else if (expr === 'shy') {
      drawBrow(46, 88, 92, 78); drawBrow(164, 78, 210, 88);
    } else {
      drawBrow(48, 86, 94, 82); drawBrow(162, 82, 208, 86);
    }

    // Rosy cheeks
    const blushA = (expr === 'love' || expr === 'shy') ? 0.68 : 0.40;
    g.fillStyle = `rgba(255, 112, 148, ${blushA})`;
    g.beginPath(); g.ellipse(54, 158, 24, 14, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(202, 158, 24, 14, 0, 0, Math.PI * 2); g.fill();

    // Eyes
    const drawEye = (cx) => {
      if (expr === 'love') {
        g.fillStyle = '#ff3868';
        g.beginPath();
        g.arc(cx - 10, 118, 12, 0, Math.PI * 2);
        g.arc(cx + 10, 118, 12, 0, Math.PI * 2);
        g.fill();
        g.beginPath(); g.moveTo(cx - 21, 122); g.lineTo(cx, 148); g.lineTo(cx + 21, 122); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx - 8, 114, 4, 0, Math.PI * 2); g.fill();
      } else if (expr === 'happy' || expr === 'celebrate') {
        g.strokeStyle = '#1f1526'; g.lineWidth = 12; g.beginPath();
        g.arc(cx, 134, 22, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      } else if (blink) {
        g.strokeStyle = '#1f1526'; g.lineWidth = 10; g.beginPath();
        g.moveTo(cx - 20, 128); g.lineTo(cx + 20, 128); g.stroke();
      } else {
        // Big lively stylized glossy eyes
        g.fillStyle = '#ffffff';
        g.beginPath(); g.ellipse(cx, 126, 22, expr === 'surprised' ? 28 : 24, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = isTitli ? '#3c2454' : '#26324d';
        g.beginPath(); g.ellipse(cx, 128, 15, expr === 'surprised' ? 18 : 19, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#120d1a';
        g.beginPath(); g.arc(cx, 130, 9, 0, Math.PI * 2); g.fill();
        // Double sparkle highlight
        g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(cx - 6, 119, 6, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(cx + 6, 135, 3, 0, Math.PI * 2); g.fill();
        // Eyelashes for Titli
        if (isTitli) {
          g.strokeStyle = '#1d1024'; g.lineWidth = 6;
          g.beginPath(); g.moveTo(cx - 22, 114); g.lineTo(cx - 10, 106); g.stroke();
          g.beginPath(); g.moveTo(cx + 22, 114); g.lineTo(cx + 10, 106); g.stroke();
        }
      }
    };
    drawEye(76);
    drawEye(180);

    // Cute subtle nose
    g.fillStyle = 'rgba(182, 112, 86, 0.45)';
    g.beginPath(); g.arc(128, 154, 5, 0, Math.PI * 2); g.fill();

    // Mouth
    g.strokeStyle = '#8b3e42'; g.lineWidth = 9; g.lineCap = 'round';
    if (expr === 'surprised') {
      g.fillStyle = '#d95b70';
      g.beginPath(); g.ellipse(128, 192, 14, 18, 0, 0, Math.PI * 2); g.fill();
    } else if (expr === 'happy' || expr === 'love' || expr === 'celebrate') {
      g.fillStyle = '#ff6b8b';
      g.beginPath(); g.arc(128, 178, 28, 0.1, Math.PI - 0.1); g.closePath(); g.fill();
      g.stroke();
      g.fillStyle = '#ffffff';
      g.fillRect(108, 180, 40, 8);
    } else if (expr === 'shy') {
      g.beginPath(); g.arc(128, 184, 16, 0.25, Math.PI - 0.25); g.stroke();
    } else {
      g.beginPath(); g.arc(128, 178, 22, 0.2, Math.PI - 0.2); g.stroke();
    }
    tex.needsUpdate = true;
  }

  function makeRoundedBox(w, h, d, r = 0.08, seg = 2) {
    // Clean beveled-look cylinder/box combo via scaled box (fast on mobile GPU!)
    return new THREE.BoxGeometry(w, h, d, seg, seg, seg);
  }

  function createCharacter(who) {
    const isTitli = who === 'titli';
    const root = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: isTitli ? 0xf9d5b8 : 0xf4c6a4, roughness: 0.62 });
    const hairMat = new THREE.MeshStandardMaterial({ color: isTitli ? 0x26172d : 0x221b18, roughness: 0.72 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: isTitli ? 0xfafbff : 0xc94a48, roughness: 0.58 });
    const trimMat = new THREE.MeshStandardMaterial({ color: isTitli ? 0xff9ec7 : 0x992e30, roughness: 0.5 });
    const pantMat = new THREE.MeshStandardMaterial({ color: isTitli ? 0x3b4466 : 0x2a4068, roughness: 0.75 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: isTitli ? 0xff85b8 : 0x242834, roughness: 0.5 });
    const soleMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });

    // Articulated Legs + sneakers
    const makeLeg = (sx) => {
      const hip = new THREE.Group(); hip.position.set(sx, 0.92, 0);
      const thigh = new THREE.Mesh(makeRoundedBox(0.36, 0.44, 0.36), pantMat); thigh.position.y = -0.22; thigh.castShadow = true; hip.add(thigh);
      const knee = new THREE.Group(); knee.position.y = -0.44;
      const shin = new THREE.Mesh(makeRoundedBox(0.33, 0.34, 0.33), pantMat); shin.position.y = -0.17; shin.castShadow = true; knee.add(shin);
      const shoe = new THREE.Mesh(makeRoundedBox(0.38, 0.16, 0.52), shoeMat); shoe.position.set(0, -0.39, 0.08); shoe.castShadow = true; knee.add(shoe);
      const sole = new THREE.Mesh(makeRoundedBox(0.4, 0.06, 0.54), soleMat); sole.position.set(0, -0.48, 0.08); knee.add(sole);
      hip.add(knee);
      return { hip, knee };
    };
    const legL = makeLeg(-0.22), legR = makeLeg(0.22);
    root.add(legL.hip, legR.hip);

    // Layered Torso
    const torso = new THREE.Mesh(makeRoundedBox(0.88, 1.02, 0.5), shirtMat);
    torso.position.y = 1.44; torso.castShadow = true; root.add(torso);

    // Collar & Outfit Details
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.54), isTitli ? trimMat : new THREE.MeshStandardMaterial({ color: 0xffffff }));
    collar.position.set(0, 1.92, 0); root.add(collar);

    if (isTitli) {
      // Subtle pink heart emblem on white T-shirt
      const emb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.06), new THREE.MeshStandardMaterial({ color: 0xff6fa8, emissive: 0xff4585, emissiveIntensity: 0.3 }));
      emb.position.set(0.2, 1.6, 0.25); root.add(emb);
      // Pleated hem accent
      const hem = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.28, 0.56), pantMat);
      hem.position.set(0, 0.96, 0); root.add(hem);
      // Detailed School Bag Backpack with straps, buckle & glowing charm!
      const bag = new THREE.Group(); bag.position.set(0, 1.46, -0.4);
      const bagBody = new THREE.Mesh(makeRoundedBox(0.76, 0.86, 0.36), new THREE.MeshStandardMaterial({ color: 0x4b5f8e, roughness: 0.72 }));
      bagBody.castShadow = true; bag.add(bagBody);
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.28, 0.4), new THREE.MeshStandardMaterial({ color: 0x3b4d78 }));
      flap.position.y = 0.32; bag.add(flap);
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.34, 0.14), new THREE.MeshStandardMaterial({ color: 0xff9ec7 }));
      pocket.position.set(0, -0.18, -0.2); bag.add(pocket);
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.08), new THREE.MeshStandardMaterial({ color: 0xffd43b, metalness: 0.7, roughness: 0.2 }));
      clasp.position.set(0, 0.18, -0.21); bag.add(clasp);
      // Cute dangling star charm
      const charm = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
      charm.position.set(0.38, -0.22, -0.22); bag.add(charm);
      root.add(bag);
      for (const sx of [-0.28, 0.28]) {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.96, 0.56), new THREE.MeshStandardMaterial({ color: 0x3b4d78 }));
        strap.position.set(sx, 1.48, 0.0); root.add(strap);
      }
    } else {
      // NPC layered reddish jacket lapel + buttons + watch
      const inner = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.98, 0.06), new THREE.MeshStandardMaterial({ color: 0xf4f4f8 }));
      inner.position.set(0, 1.42, 0.25); root.add(inner);
      for (const by of [1.65, 1.42, 1.18]) {
        const btn = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.04), new THREE.MeshStandardMaterial({ color: 0xffd43b }));
        btn.position.set(0.16, by, 0.27); root.add(btn);
      }
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.52), new THREE.MeshStandardMaterial({ color: 0x2c1e16 }));
      belt.position.set(0, 0.96, 0); root.add(belt);
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.06), new THREE.MeshStandardMaterial({ color: 0xffd43b, metalness: 0.7 }));
      buckle.position.set(0, 0.96, 0.26); root.add(buckle);
    }

    // Articulated Arms + elbows + hands
    const makeArm = (sx) => {
      const sh = new THREE.Group(); sh.position.set(sx, 1.84, 0);
      const up = new THREE.Mesh(makeRoundedBox(0.32, 0.42, 0.34), shirtMat); up.position.y = -0.2; up.castShadow = true; sh.add(up);
      const elb = new THREE.Group(); elb.position.y = -0.4;
      const fore = new THREE.Mesh(makeRoundedBox(0.28, 0.4, 0.28), skinMat); fore.position.y = -0.2; fore.castShadow = true; elb.add(fore);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), skinMat); hand.position.y = -0.44; elb.add(hand);
      sh.add(elb);
      return { sh, elb };
    };
    const armL = makeArm(-0.58), armR = makeArm(0.58);
    root.add(armL.sh, armR.sh);

    // Sculpted Head + Dynamic Emotion Canvas!
    const fc = makeFaceCanvas();
    drawExpression(fc, isTitli, 'normal', false);
    const faceMat = new THREE.MeshStandardMaterial({ map: fc.tex, roughness: 0.55 });
    const headMats = [skinMat, skinMat, hairMat, skinMat, faceMat, hairMat];
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.9, 0.88), headMats);
    head.position.y = 2.42; head.castShadow = true; root.add(head);

    // Layered 3D Hair Volume
    const topHair = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.28, 0.96), hairMat);
    topHair.position.set(0, 2.86, -0.02); root.add(topHair);
    const bangs = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.2, 0.22), hairMat);
    bangs.position.set(0, 2.74, 0.38); root.add(bangs);
    if (isTitli) {
      // Flowing long dark hair + animated glowing butterfly hairpin!
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.06, 0.28), hairMat);
      back.position.set(0, 2.18, -0.38); root.add(back);
      for (const sx of [-0.46, 0.46]) {
        const strand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 0.24), hairMat);
        strand.position.set(sx, 2.14, 0.24); root.add(strand);
      }
      const pin = new THREE.Group(); pin.position.set(0.36, 2.78, 0.48);
      const pwL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.06), new THREE.MeshBasicMaterial({ color: 0xff85c0 }));
      pwL.position.x = -0.09; pin.add(pwL);
      const pwR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.06), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
      pwR.position.x = 0.09; pin.add(pwR);
      root.add(pin);
    } else {
      const tuft = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 0.36), hairMat);
      tuft.position.set(0.1, 2.98, 0.16); tuft.rotation.z = -0.2; root.add(tuft);
    }

    root.userData = {
      isTitli, fc, head, legL, legR, armL, armR,
      expr: 'normal', blinkT: Math.random() * 3, waveT: 0
    };
    return root;
  }

  function updateCharacter(char, dt, walk, expr, holdDir = 0, waving = false) {
    const u = char.userData;
    u.blinkT += dt;
    const isBlink = (u.blinkT % 3.6) < 0.14;
    if (u.expr !== expr || u.lastBlink !== isBlink) {
      u.expr = expr; u.lastBlink = isBlink;
      drawExpression(u.fc, u.isTitli, expr, isBlink);
    }
    const swing = walk > 0.02 ? Math.sin(walk * 9.5) * 0.62 : 0;
    u.legL.hip.rotation.x = swing; u.legR.hip.rotation.x = -swing;
    u.legL.knee.rotation.x = Math.max(0, -swing * 0.55);
    u.legR.knee.rotation.x = Math.max(0, swing * 0.55);

    u.armL.sh.rotation.x = -swing * 0.9; u.armR.sh.rotation.x = swing * 0.9;
    u.armL.sh.rotation.z = holdDir === -1 ? -0.58 : (waving ? 0 : 0.06);
    u.armR.sh.rotation.z = holdDir === 1 ? 0.58 : (waving ? -2.4 + Math.sin(performance.now() * 0.012) * 0.45 : -0.06);
    u.head.rotation.z = Math.sin(performance.now() * 0.002 + (u.isTitli ? 1 : 0)) * 0.04;
  }

  // ---------- Detailed Feathered Owl (Intro: launches from tree → sky!) ----------
  function createOwl() {
    const g = new THREE.Group();
    const brown = new THREE.MeshStandardMaterial({ color: 0x6b5240, roughness: 0.8 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xf4ead6, roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 12), brown);
    body.scale.set(0.95, 1.15, 0.85); body.castShadow = true; g.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), cream);
    belly.position.set(0, -0.08, 0.28); g.add(belly);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), brown);
    head.position.set(0, 0.72, 0.06); g.add(head);
    for (const sx of [-0.28, 0.28]) {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 6), brown);
      tuft.position.set(sx, 1.12, 0.06); tuft.rotation.z = sx > 0 ? -0.25 : 0.25; g.add(tuft);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
      eye.position.set(sx * 0.65, 0.78, 0.42); g.add(eye);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), new THREE.MeshBasicMaterial({ color: 0x160e0a }));
      pup.position.set(0, 0, 0.1); eye.add(pup);
    }
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 6), new THREE.MeshStandardMaterial({ color: 0xf59f00 }));
    beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.66, 0.56); g.add(beak);
    const wingL = new THREE.Group(); wingL.position.set(-0.52, 0.26, 0);
    const wingR = new THREE.Group(); wingR.position.set(0.52, 0.26, 0);
    const wGeo = new THREE.BoxGeometry(1.15, 0.14, 0.75);
    const wlM = new THREE.Mesh(wGeo, brown); wlM.position.x = -0.58; wingL.add(wlM);
    const wrM = new THREE.Mesh(wGeo, brown); wrM.position.x = 0.58; wingR.add(wrM);
    g.add(wingL, wingR);
    g.userData = { wingL, wingR };
    return g;
  }

  // ---------- Detailed Messenger Pigeon (Fourth-Wall Break close-up holding Wax-Sealed Letter!) ----------
  function createPigeon() {
    const g = new THREE.Group();
    const pearl = new THREE.MeshStandardMaterial({ color: 0xeaf0f6, roughness: 0.6 });
    const wingC = new THREE.MeshStandardMaterial({ color: 0xbfc9d6, roughness: 0.65 });
    const neck = new THREE.MeshStandardMaterial({ color: 0x86c9b8, metalness: 0.35, roughness: 0.35 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.56, 14, 12), pearl);
    body.scale.set(0.92, 0.88, 1.25); g.add(body);
    const ruff = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), neck);
    ruff.position.set(0, 0.34, 0.34); g.add(ruff);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), pearl);
    head.position.set(0, 0.64, 0.48); g.add(head);
    const eyes = [];
    for (const sx of [-0.19, 0.19]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), new THREE.MeshBasicMaterial({ color: 0x16121f }));
      e.position.set(sx, 0.72, 0.74);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      gl.position.set(0.02, 0.03, 0.07); e.add(gl);
      g.add(e); eyes.push(e);
    }
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 6), new THREE.MeshStandardMaterial({ color: 0xff8c42 }));
    beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.58, 0.86); g.add(beak);
    const wingL = new THREE.Group(); wingL.position.set(-0.48, 0.18, -0.05);
    const wingR = new THREE.Group(); wingR.position.set(0.48, 0.18, -0.05);
    const wg = new THREE.BoxGeometry(0.98, 0.12, 0.64);
    const wlm = new THREE.Mesh(wg, wingC); wlm.position.x = -0.49; wingL.add(wlm);
    const wrm = new THREE.Mesh(wg, wingC); wrm.position.x = 0.49; wingR.add(wrm);
    g.add(wingL, wingR);

    // Glowing wax-sealed envelope in beak!
    const env = new THREE.Group(); env.position.set(0, 0.28, 1.04);
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.58, 0.08), new THREE.MeshStandardMaterial({ color: 0xfff8e2, emissive: 0xffd27a, emissiveIntensity: 0.45 }));
    env.add(paper);
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 14), new THREE.MeshBasicMaterial({ color: 0xe02850 }));
    seal.rotation.x = Math.PI / 2; seal.position.z = 0.04; env.add(seal);
    g.add(env);
    g.userData = { wingL, wingR, head, eyes, env };
    return g;
  }

  // ---------- Planet Animals ----------
  function createQuadruped(bodyCol, legCol, opts = {}) {
    const g = new THREE.Group();
    const bm = new THREE.MeshStandardMaterial({ color: bodyCol, roughness: 0.82 });
    const lm = new THREE.MeshStandardMaterial({ color: legCol, roughness: 0.85 });
    const s = opts.scale || 1;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.85 * s, 0.62 * s, 1.5 * s), bm);
    body.position.y = 0.9 * s; body.castShadow = true; g.add(body);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.45 * s, 0.65 * s, 0.45 * s), bm);
    neck.position.set(0, 1.25 * s, 0.68 * s); g.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5 * s, 0.44 * s, 0.64 * s), bm);
    head.position.set(0, 1.52 * s, 0.92 * s); g.add(head);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.18 * s, 0.14 * s, 0.14 * s), new THREE.MeshBasicMaterial({ color: opts.nose || 0x1b1514 }));
    nose.position.set(0, 1.48 * s, 1.25 * s); g.add(nose);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.2 * s, 0.5 * s, 0.22 * s), new THREE.MeshStandardMaterial({ color: opts.tailCol || legCol }));
    tail.position.set(0, 1.05 * s, -0.82 * s); tail.rotation.x = opts.tailUp ? -0.9 : 0.4; g.add(tail);
    const legs = [];
    for (const [lx, lz] of [[-0.28, 0.52], [0.28, 0.52], [-0.28, -0.52], [0.28, -0.52]]) {
      const lg = new THREE.Mesh(new THREE.BoxGeometry(0.22 * s, 0.68 * s, 0.22 * s), lm);
      lg.position.set(lx * s, 0.34 * s, lz * s); lg.castShadow = true; g.add(lg); legs.push(lg);
    }
    if (opts.antlers) {
      const am = new THREE.MeshStandardMaterial({ color: 0xe6d5b8 });
      for (const sx of [-0.24, 0.24]) {
        const a1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.08), am);
        a1.position.set(sx * s, 1.98 * s, 0.85 * s); a1.rotation.z = sx > 0 ? -0.35 : 0.35; g.add(a1);
        const a2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.08), am);
        a2.position.set(sx * 1.4 * s, 2.08 * s, 0.85 * s); g.add(a2);
      }
    }
    if (opts.horns) {
      const hm = new THREE.MeshStandardMaterial({ color: 0xf4ead8 });
      for (const sx of [-0.34, 0.34]) {
        const h = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.1), hm);
        h.position.set(sx * s, 1.72 * s, 0.9 * s); g.add(h);
      }
    }
    g.userData = { legs };
    return g;
  }

  return {
    createCharacter, updateCharacter, createOwl, createPigeon,
    createShiba: () => createQuadruped(0xe89b48, 0xf6e6cc, { scale: 0.62, tailUp: true, tailCol: 0xf6e6cc }),
    createReindeer: () => createQuadruped(0x9c6d48, 0x5c3e28, { scale: 1.0, antlers: true, nose: 0xe63946 }),
    createArcticFox: () => createQuadruped(0xf6f9ff, 0xdfe8f2, { scale: 0.56, tailUp: true, tailCol: 0xffffff }),
    createHorse: () => createQuadruped(0x8c5230, 0x472816, { scale: 1.15, tailCol: 0x26140c }),
    createYak: () => createQuadruped(0x2b2422, 0x1c1614, { scale: 1.1, horns: true }),
    createSwan: () => {
      const g = new THREE.Group();
      const wm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), wm); b.scale.set(0.85, 0.7, 1.3); g.add(b);
      const n = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.72, 8), wm); n.position.set(0, 0.42, 0.45); n.rotation.x = 0.25; g.add(n);
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), wm); h.position.set(0, 0.76, 0.56); g.add(h);
      const bk = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 6), new THREE.MeshBasicMaterial({ color: 0xff8c42 }));
      bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.74, 0.74); g.add(bk);
      return g;
    }
  };
})();
