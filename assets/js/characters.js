// Wonder World 2027 v7.0 — Adorable Roblox-meets-Minecraft Animated Characters, Wildlife & Hearts
window.WWChars = (() => {
  'use strict';

  const makeFaceCanvas = () => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { c, g, tex };
  };

  function drawExpression(fc, isTitli, expr, blink) {
    const { g, tex } = fc;
    // Soft warm skin base with subtle cheek/forehead shading
    const bg = g.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0, isTitli ? '#f9d4b4' : '#f3c29c');
    bg.addColorStop(0.5, isTitli ? '#fde0c6' : '#f8d0b0');
    bg.addColorStop(1, isTitli ? '#f5c7a6' : '#edb692');
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 512);

    // Soft bangs shadow at top
    const bGrad = g.createLinearGradient(0, 0, 0, 120);
    bGrad.addColorStop(0, 'rgba(72, 34, 42, 0.22)');
    bGrad.addColorStop(1, 'rgba(72, 34, 42, 0)');
    g.fillStyle = bGrad;
    g.fillRect(0, 0, 512, 120);

    // Cute expressive eyebrows
    g.strokeStyle = isTitli ? '#2e1830' : '#261a14';
    g.lineWidth = 18; g.lineCap = 'round';
    const brow = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    if (expr === 'surprised') {
      brow(92, 140, 188, 122); brow(324, 122, 420, 140);
    } else if (expr === 'love' || expr === 'happy' || expr === 'celebrate') {
      brow(96, 160, 186, 144); brow(326, 144, 416, 160);
    } else if (expr === 'shy') {
      brow(94, 178, 186, 152); brow(326, 152, 418, 178);
    } else {
      brow(98, 168, 188, 160); brow(324, 160, 414, 168);
    }

    // Soft glowing rosy cheeks
    const blushA = (expr === 'love' || expr === 'shy' || expr === 'celebrate') ? 0.62 : 0.36;
    const drawBlush = (cx, cy) => {
      const rg = g.createRadialGradient(cx, cy, 8, cx, cy, 62);
      rg.addColorStop(0, `rgba(255, 102, 148, ${blushA})`);
      rg.addColorStop(1, 'rgba(255, 102, 148, 0)');
      g.fillStyle = rg;
      g.beginPath(); g.ellipse(cx, cy, 62, 36, 0, 0, Math.PI * 2); g.fill();
      if (expr === 'love' || expr === 'shy') {
        g.strokeStyle = 'rgba(255, 82, 128, 0.45)'; g.lineWidth = 6;
        for (let i = -1; i <= 1; i++) {
          g.beginPath(); g.moveTo(cx + i * 16 - 4, cy + 8); g.lineTo(cx + i * 16 + 4, cy - 8); g.stroke();
        }
      }
    };
    drawBlush(102, 314);
    drawBlush(410, 314);

    // Expressive big glossy eyes!
    const drawEye = (cx) => {
      const cy = 256;
      if (expr === 'love') {
        // Plump sparkling heart eyes
        g.save();
        g.translate(cx, cy);
        g.fillStyle = '#ff2e6e';
        g.beginPath();
        g.moveTo(0, 48);
        g.bezierCurveTo(-68, 8, -74, -52, -26, -52);
        g.bezierCurveTo(-8, -52, 0, -34, 0, -24);
        g.bezierCurveTo(0, -34, 8, -52, 26, -52);
        g.bezierCurveTo(74, -52, 68, 8, 0, 48);
        g.fill();
        g.fillStyle = '#ff85b3';
        g.beginPath(); g.arc(-20, -24, 12, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(-24, -28, 8, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(20, -8, 5, 0, Math.PI * 2); g.fill();
        g.restore();
      } else if (expr === 'happy' || expr === 'celebrate' || expr === 'peaceful') {
        // Cute curved smiling eyes
        g.strokeStyle = '#201324'; g.lineWidth = 22; g.lineCap = 'round';
        g.beginPath(); g.arc(cx, cy + 26, 42, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
        if (isTitli) {
          g.lineWidth = 10;
          g.beginPath(); g.moveTo(cx + 38, cy + 6); g.lineTo(cx + 52, cy - 6); g.stroke();
          g.beginPath(); g.moveTo(cx - 38, cy + 6); g.lineTo(cx - 52, cy - 6); g.stroke();
        }
      } else if (blink) {
        g.strokeStyle = '#201324'; g.lineWidth = 18; g.lineCap = 'round';
        g.beginPath(); g.moveTo(cx - 40, cy + 8); g.quadraticCurveTo(cx, cy + 20, cx + 40, cy + 8); g.stroke();
      } else {
        // Crisp glossy Roblox/anime style iris
        g.fillStyle = '#ffffff';
        g.beginPath(); g.ellipse(cx, cy, 46, expr === 'surprised' ? 58 : 50, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#201324'; g.lineWidth = 8;
        g.beginPath(); g.ellipse(cx, cy, 46, expr === 'surprised' ? 58 : 50, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();

        const ig = g.createLinearGradient(cx, cy - 40, cx, cy + 40);
        if (isTitli) { ig.addColorStop(0, '#361a52'); ig.addColorStop(0.6, '#6e3c8a'); ig.addColorStop(1, '#d882c8'); }
        else { ig.addColorStop(0, '#1c2b4a'); ig.addColorStop(0.6, '#355c96'); ig.addColorStop(1, '#79a8e8'); }
        g.fillStyle = ig;
        g.beginPath(); g.ellipse(cx, cy + 4, 33, expr === 'surprised' ? 38 : 40, 0, 0, Math.PI * 2); g.fill();

        g.fillStyle = '#120b1a';
        g.beginPath(); g.arc(cx, cy + 8, 18, 0, Math.PI * 2); g.fill();

        // Catchlights
        g.fillStyle = '#ffffff';
        g.beginPath(); g.ellipse(cx - 14, cy - 16, 13, 10, -0.35, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(cx + 14, cy + 20, 6, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(cx - 2, cy - 26, 4, 0, Math.PI * 2); g.fill();

        if (isTitli) {
          g.strokeStyle = '#1e1026'; g.lineWidth = 11; g.lineCap = 'round';
          g.beginPath(); g.moveTo(cx - 46, cy - 24); g.lineTo(cx - 26, cy - 38); g.stroke();
          g.beginPath(); g.moveTo(cx + 46, cy - 24); g.lineTo(cx + 26, cy - 38); g.stroke();
        }
      }
    };
    drawEye(152);
    drawEye(360);

    // Tiny button nose
    g.fillStyle = 'rgba(182, 102, 82, 0.38)';
    g.beginPath(); g.ellipse(256, 306, 9, 6, 0, 0, Math.PI * 2); g.fill();

    // Cute expressive mouth
    g.strokeStyle = '#923a48'; g.lineWidth = 14; g.lineCap = 'round';
    if (expr === 'surprised') {
      g.fillStyle = '#e0627e';
      g.beginPath(); g.ellipse(256, 384, 24, 34, 0, 0, Math.PI * 2); g.fill();
      g.stroke();
    } else if (expr === 'happy' || expr === 'love' || expr === 'celebrate') {
      g.fillStyle = '#ff6b90';
      g.beginPath(); g.arc(256, 350, 52, 0.12, Math.PI - 0.12); g.closePath(); g.fill();
      g.stroke();
      g.fillStyle = '#ffffff';
      g.fillRect(216, 354, 80, 14);
      g.fillStyle = '#ff9cb5';
      g.beginPath(); g.ellipse(256, 392, 26, 12, 0, 0, Math.PI * 2); g.fill();
    } else if (expr === 'shy') {
      // Adorable tiny cat smile
      g.beginPath(); g.arc(240, 368, 16, 0.1, Math.PI - 0.1); g.stroke();
      g.beginPath(); g.arc(272, 368, 16, 0.1, Math.PI - 0.1); g.stroke();
    } else {
      g.beginPath(); g.arc(256, 348, 38, 0.25, Math.PI - 0.25); g.stroke();
    }
    tex.needsUpdate = true;
  }

  // Smooth rounded box look via cylinder-capped capsule-like box or slight chamfer
  function cuteBox(w, h, d) {
    return new THREE.BoxGeometry(w, h, d, 2, 2, 2);
  }

  function createHeartMesh(color = 0xff4d88, scale = 1) {
    const s = new THREE.Shape();
    s.moveTo(0, 0.12);
    s.bezierCurveTo(0, 0.34, -0.36, 0.34, -0.36, 0.08);
    s.bezierCurveTo(-0.36, -0.18, 0, -0.36, 0, -0.46);
    s.bezierCurveTo(0, -0.36, 0.36, -0.18, 0.36, 0.08);
    s.bezierCurveTo(0.36, 0.34, 0, 0.34, 0, 0.12);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
    geo.center();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      color, emissive: color, emissiveIntensity: 0.72, roughness: 0.25, metalness: 0.1
    }));
    m.scale.setScalar(scale);
    return m;
  }

  function createCharacter(who) {
    const isTitli = who === 'titli';
    const root = new THREE.Group();
    const body = new THREE.Group(); // inner pivot for squash & stretch, lean, bounce!
    root.add(body);

    const skinMat = new THREE.MeshStandardMaterial({ color: isTitli ? 0xfad7b8 : 0xf4c5a0, roughness: 0.56 });
    const hairMat = new THREE.MeshStandardMaterial({ color: isTitli ? 0x261530 : 0x211917, roughness: 0.65 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: isTitli ? 0xfffafc : 0xd64550, roughness: 0.5 });
    const trimMat = new THREE.MeshStandardMaterial({ color: isTitli ? 0xff94c2 : 0xa32638, roughness: 0.45 });
    const pantMat = new THREE.MeshStandardMaterial({ color: isTitli ? 0x3b4870 : 0x263d66, roughness: 0.7 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: isTitli ? 0xff7eb6 : 0x262a3a, roughness: 0.42 });
    const soleMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });

    // Ground soft contact shadow blob (crisp grounding even without real-time shadows!)
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.68, 20).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x0a0d1c, transparent: true, opacity: 0.30, depthWrite: false })
    );
    shadow.position.y = 0.03;
    root.add(shadow);

    // Articulated cute legs + rounded sneakers
    const makeLeg = (sx) => {
      const hip = new THREE.Group(); hip.position.set(sx, 0.88, 0);
      const thigh = new THREE.Mesh(cuteBox(0.35, 0.42, 0.35), pantMat); thigh.position.y = -0.21; thigh.castShadow = true; hip.add(thigh);
      const knee = new THREE.Group(); knee.position.y = -0.42;
      const shin = new THREE.Mesh(cuteBox(0.32, 0.31, 0.32), isTitli ? soleMat : pantMat); shin.position.y = -0.15; shin.castShadow = true; knee.add(shin);
      if (isTitli) {
        const sockBand = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.34), trimMat);
        sockBand.position.y = -0.05; knee.add(sockBand);
      }
      const shoe = new THREE.Mesh(cuteBox(0.38, 0.16, 0.52), shoeMat); shoe.position.set(0, -0.36, 0.08); shoe.castShadow = true; knee.add(shoe);
      const sole = new THREE.Mesh(cuteBox(0.41, 0.07, 0.55), soleMat); sole.position.set(0, -0.45, 0.08); knee.add(sole);
      hip.add(knee);
      return { hip, knee };
    };
    const legL = makeLeg(-0.21), legR = makeLeg(0.21);
    body.add(legL.hip, legR.hip);

    // Cute slightly chibi Roblox torso
    const torsoPivot = new THREE.Group(); torsoPivot.position.y = 0.90;
    body.add(torsoPivot);

    const torso = new THREE.Mesh(cuteBox(0.88, 0.96, 0.52), shirtMat);
    torso.position.y = 0.48; torso.castShadow = true; torsoPivot.add(torso);

    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.55), isTitli ? trimMat : soleMat);
    collar.position.set(0, 0.95, 0); torsoPivot.add(collar);

    let charmPivot = null, backHair = null, butterflyPin = null;
    if (isTitli) {
      // Cute pink heart patch on shirt
      const emb = createHeartMesh(0xff6ba8, 0.24);
      emb.position.set(0.20, 0.62, 0.28); torsoPivot.add(emb);
      // Pleated skirt hem
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.62, 0.36, 12), pantMat);
      skirt.position.y = 0.06; skirt.castShadow = true; torsoPivot.add(skirt);
      const sTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.63, 0.06, 12), trimMat);
      sTrim.position.y = -0.09; torsoPivot.add(sTrim);

      // Cute School Backpack + straps + swaying golden star charm!
      const bag = new THREE.Group(); bag.position.set(0, 0.46, -0.38);
      const bagBody = new THREE.Mesh(cuteBox(0.76, 0.80, 0.36), new THREE.MeshStandardMaterial({ color: 0x4b6298, roughness: 0.62 }));
      bagBody.castShadow = true; bag.add(bagBody);
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.26, 0.40), new THREE.MeshStandardMaterial({ color: 0x3b4e7d }));
      flap.position.y = 0.30; bag.add(flap);
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.32, 0.14), trimMat);
      pocket.position.set(0, -0.18, -0.20); bag.add(pocket);
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.08), new THREE.MeshStandardMaterial({ color: 0xffd43b, metalness: 0.72, roughness: 0.2 }));
      clasp.position.set(0, 0.17, -0.21); bag.add(clasp);
      charmPivot = new THREE.Group(); charmPivot.position.set(0.40, 0.0, -0.18);
      const charmCord = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.03), soleMat);
      charmCord.position.y = -0.11; charmPivot.add(charmCord);
      const charmStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.13), new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffc83b, emissiveIntensity: 0.6 }));
      charmStar.position.y = -0.26; charmPivot.add(charmStar);
      bag.add(charmPivot);
      torsoPivot.add(bag);
      for (const sx of [-0.28, 0.28]) {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.92, 0.57), new THREE.MeshStandardMaterial({ color: 0x3b4e7d }));
        strap.position.set(sx, 0.52, 0); torsoPivot.add(strap);
      }
    } else {
      // NPC layered crimson jacket + white tee + golden badge + belt + scarf!
      const inner = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.92, 0.06), soleMat);
      inner.position.set(0, 0.46, 0.26); torsoPivot.add(inner);
      const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.18, 0.58), new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.7 }));
      scarf.position.set(0, 0.92, 0.02); torsoPivot.add(scarf);
      const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.08), new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.7 }));
      scarfTail.position.set(0.24, 0.68, 0.30); scarfTail.rotation.z = -0.18; torsoPivot.add(scarfTail);
      for (const by of [0.68, 0.44, 0.20]) {
        const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 8), new THREE.MeshStandardMaterial({ color: 0xffd43b, metalness: 0.7 }));
        btn.rotation.x = Math.PI / 2; btn.position.set(0.18, by, 0.28); torsoPivot.add(btn);
      }
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.12, 0.54), new THREE.MeshStandardMaterial({ color: 0x2c1c14 }));
      belt.position.set(0, 0.04, 0); torsoPivot.add(belt);
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.06), new THREE.MeshStandardMaterial({ color: 0xffd43b, metalness: 0.75 }));
      buckle.position.set(0, 0.04, 0.28); torsoPivot.add(buckle);
    }

    // Articulated Cute Arms + hands
    const makeArm = (sx) => {
      const sh = new THREE.Group(); sh.position.set(sx, 0.86, 0);
      const up = new THREE.Mesh(cuteBox(0.30, 0.38, 0.32), shirtMat); up.position.y = -0.18; up.castShadow = true; sh.add(up);
      const elb = new THREE.Group(); elb.position.y = -0.36;
      const fore = new THREE.Mesh(cuteBox(0.26, 0.36, 0.26), skinMat); fore.position.y = -0.18; fore.castShadow = true; elb.add(fore);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), skinMat); hand.position.y = -0.40; elb.add(hand);
      sh.add(elb);
      return { sh, elb };
    };
    const armL = makeArm(-0.56), armR = makeArm(0.56);
    torsoPivot.add(armL.sh, armR.sh);

    // Oversized Adorable Head (Roblox-cute ratio!)
    const headPivot = new THREE.Group(); headPivot.position.y = 1.02;
    torsoPivot.add(headPivot);

    const fc = makeFaceCanvas();
    drawExpression(fc, isTitli, 'happy', false);
    const faceMat = new THREE.MeshStandardMaterial({ map: fc.tex, roughness: 0.48 });
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.98, 0.94), [skinMat, skinMat, hairMat, skinMat, faceMat, hairMat]);
    head.position.y = 0.50; head.castShadow = true; headPivot.add(head);

    // Cute side ears!
    for (const ex of [-0.53, 0.53]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), skinMat);
      ear.position.set(ex, 0.46, -0.02); headPivot.add(ear);
    }

    // Layered 3D Hair Volume
    const topHair = new THREE.Mesh(cuteBox(1.12, 0.30, 1.04), hairMat);
    topHair.position.set(0, 0.97, -0.02); headPivot.add(topHair);
    const bangs = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.24, 0.24), hairMat);
    bangs.position.set(0, 0.84, 0.42); headPivot.add(bangs);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.96), hairMat);
    sideL.position.set(-0.52, 0.68, -0.02); headPivot.add(sideL);
    const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.96), hairMat);
    sideR.position.set(0.52, 0.68, -0.02); headPivot.add(sideR);

    if (isTitli) {
      // Swaying long dark hair!
      backHair = new THREE.Group(); backHair.position.set(0, 0.72, -0.44);
      const bhMesh = new THREE.Mesh(cuteBox(1.08, 1.12, 0.28), hairMat);
      bhMesh.position.y = -0.50; bhMesh.castShadow = true; backHair.add(bhMesh);
      headPivot.add(backHair);
      for (const sx of [-0.49, 0.49]) {
        const strand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.66, 0.22), hairMat);
        strand.position.set(sx, 0.24, 0.28); headPivot.add(strand);
      }
      // Animated glowing Butterfly Hairpin!
      butterflyPin = new THREE.Group(); butterflyPin.position.set(0.42, 0.96, 0.48);
      butterflyPin.rotation.z = -0.25;
      const wL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.05), new THREE.MeshStandardMaterial({ color: 0xff85c0, emissive: 0xff4d9a, emissiveIntensity: 0.5 }));
      wL.position.x = -0.11; butterflyPin.add(wL);
      const wR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.05), new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffc83b, emissiveIntensity: 0.45 }));
      wR.position.x = 0.11; butterflyPin.add(wR);
      butterflyPin.userData = { wL, wR };
      headPivot.add(butterflyPin);
    } else {
      // Cute spiky tuft on NPC's hair
      const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.34), hairMat);
      t1.position.set(0.12, 1.12, 0.18); t1.rotation.z = -0.22; headPivot.add(t1);
      const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.28), hairMat);
      t2.position.set(-0.22, 1.08, 0.22); t2.rotation.z = 0.28; headPivot.add(t2);
    }

    root.userData = {
      isTitli, fc, body, torsoPivot, headPivot, head, shadow,
      legL, legR, armL, armR, charmPivot, backHair, butterflyPin,
      expr: 'happy', lastBlink: false, blinkT: Math.random() * 3,
      squash: 1, squashVel: 0, phase: Math.random() * Math.PI * 2
    };
    return root;
  }

  function updateCharacter(char, dt, walk, expr, holdDir = 0, waving = false, opts = {}) {
    const u = char.userData;
    const now = performance.now() * 0.001;
    u.blinkT += dt;
    const isBlink = (u.blinkT % 3.4) < 0.13;
    if (u.expr !== expr || u.lastBlink !== isBlink) {
      u.expr = expr; u.lastBlink = isBlink;
      drawExpression(u.fc, u.isTitli, expr, isBlink);
    }

    // Springy squash & stretch
    if (opts.squash !== undefined) u.squash = opts.squash;
    else u.squash += (1 - u.squash) * Math.min(1, dt * 11);
    const sxz = 1 / Math.sqrt(Math.max(0.7, u.squash));
    u.body.scale.set(sxz, u.squash, sxz);

    if (opts.sitting) {
      // Adorable seated bench pose with gentle swinging legs & loving lean!
      const sway = Math.sin(now * 1.9 + (u.isTitli ? 0.6 : 0)) * 0.05;
      u.body.position.y = -0.34;
      u.torsoPivot.rotation.x = -0.06;
      u.torsoPivot.rotation.z = opts.leanDir ? opts.leanDir * 0.12 : sway * 0.4;
      u.legL.hip.rotation.x = -1.48; u.legR.hip.rotation.x = -1.48;
      u.legL.knee.rotation.x = 1.25 + Math.sin(now * 2.4 + (u.isTitli ? 1.5 : 0)) * 0.18;
      u.legR.knee.rotation.x = 1.25 - Math.sin(now * 2.4 + (u.isTitli ? 1.5 : 0)) * 0.18;
      u.armL.sh.rotation.x = -0.45; u.armR.sh.rotation.x = -0.45;
      u.armL.sh.rotation.z = holdDir === -1 ? -0.48 : 0.12;
      u.armR.sh.rotation.z = holdDir === 1 ? 0.48 : -0.12;
      u.armL.elb.rotation.x = -0.35; u.armR.elb.rotation.x = -0.35;
      u.headPivot.rotation.y = opts.lookY || Math.sin(now * 0.9) * 0.12;
      u.headPivot.rotation.z = opts.leanDir ? opts.leanDir * 0.16 : sway;
      u.headPivot.rotation.x = -0.04 + Math.sin(now * 1.4) * 0.03;
      u.shadow.visible = false;
    } else {
      u.shadow.visible = true;
      const isWalk = walk > 0.02;
      const wSpeed = isWalk ? 10.5 : 0;
      const swing = isWalk ? Math.sin(walk * wSpeed) * 0.72 : 0;
      const bounce = isWalk ? Math.abs(Math.sin(walk * wSpeed)) * 0.14 : Math.sin(now * 2.5 + u.phase) * 0.025;
      u.body.position.y = bounce;
      u.torsoPivot.rotation.x = isWalk ? 0.11 : 0;
      u.torsoPivot.rotation.z = isWalk ? Math.sin(walk * wSpeed) * 0.05 : Math.sin(now * 1.8 + u.phase) * 0.015;

      if (opts.airborne) {
        u.legL.hip.rotation.x = -0.32; u.legR.hip.rotation.x = 0.25;
        u.legL.knee.rotation.x = 0.45; u.legR.knee.rotation.x = 0.35;
        u.armL.sh.rotation.z = 0.65; u.armR.sh.rotation.z = -0.65;
        u.armL.sh.rotation.x = -0.4; u.armR.sh.rotation.x = -0.4;
      } else {
        u.legL.hip.rotation.x = swing; u.legR.hip.rotation.x = -swing;
        u.legL.knee.rotation.x = Math.max(0, -swing * 0.68);
        u.legR.knee.rotation.x = Math.max(0, swing * 0.68);

        u.armL.sh.rotation.x = -swing * 0.92; u.armR.sh.rotation.x = swing * 0.92;
        u.armL.elb.rotation.x = isWalk ? -Math.abs(swing) * 0.55 - 0.15 : -0.08;
        u.armR.elb.rotation.x = waving ? -0.4 : (isWalk ? -Math.abs(swing) * 0.55 - 0.15 : -0.08);
        u.armL.sh.rotation.z = holdDir === -1 ? -0.58 : (waving ? 0.08 : 0.10);
        u.armR.sh.rotation.z = holdDir === 1 ? 0.58 : (waving ? -2.45 + Math.sin(now * 12) * 0.42 : -0.10);
        if (waving) u.armR.sh.rotation.x = -0.2;
      }
      u.headPivot.rotation.y = Math.sin(now * 1.1 + u.phase) * 0.05;
      u.headPivot.rotation.z = Math.sin(now * 2.2 + u.phase) * 0.04;
      u.headPivot.rotation.x = isWalk ? -0.06 : 0;
    }

    // Swaying secondary motion! (Titli's hair, butterfly pin & star charm)
    if (u.backHair) {
      u.backHair.rotation.x = opts.sitting ? 0.08 : (walk > 0.02 ? 0.28 + Math.sin(walk * 10.5) * 0.12 : 0.04 + Math.sin(now * 2.2) * 0.03);
    }
    if (u.charmPivot) {
      u.charmPivot.rotation.z = Math.sin(now * 4.5 + walk * 12) * (walk > 0.02 ? 0.35 : 0.12);
    }
    if (u.butterflyPin) {
      const flap = Math.sin(now * 9.5) * 0.35;
      u.butterflyPin.userData.wL.rotation.y = flap;
      u.butterflyPin.userData.wR.rotation.y = -flap;
    }
  }

  // ---------- Cute Animated Bumblebee ----------
  function createBee() {
    const g = new THREE.Group();
    const yellow = new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.5 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x261d18, roughness: 0.7 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.20, 0.32), yellow); g.add(body);
    const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.21, 0.08), dark); s1.position.z = -0.02; g.add(s1);
    const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.21, 0.07), dark); s2.position.z = -0.14; g.add(s2);
    for (const sx of [-0.07, 0.07]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), new THREE.MeshBasicMaterial({ color: 0x111111 }));
      e.position.set(sx, 0.03, 0.17); g.add(e);
    }
    const wingMat = new THREE.MeshBasicMaterial({ color: 0xf0fbff, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    const wL = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.14), wingMat);
    wL.position.set(-0.14, 0.13, 0.02); wL.rotation.x = -Math.PI / 2; g.add(wL);
    const wR = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.14), wingMat);
    wR.position.set(0.14, 0.13, 0.02); wR.rotation.x = -Math.PI / 2; g.add(wR);
    g.userData = { wL, wR, phase: Math.random() * 6.28 };
    return g;
  }

  // ---------- Cute Fluttering Butterfly ----------
  function createButterfly(c1 = 0xff85c0, c2 = 0xffe066) {
    const g = new THREE.Group();
    const m1 = new THREE.MeshBasicMaterial({ color: c1, side: THREE.DoubleSide });
    const m2 = new THREE.MeshBasicMaterial({ color: c2, side: THREE.DoubleSide });
    const wL = new THREE.Group(), wR = new THREE.Group();
    const wlA = new THREE.Mesh(new THREE.CircleGeometry(0.16, 8), m1); wlA.position.set(-0.14, 0.05, 0); wL.add(wlA);
    const wlB = new THREE.Mesh(new THREE.CircleGeometry(0.11, 8), m2); wlB.position.set(-0.11, -0.09, 0); wL.add(wlB);
    const wrA = new THREE.Mesh(new THREE.CircleGeometry(0.16, 8), m1); wrA.position.set(0.14, 0.05, 0); wR.add(wrA);
    const wrB = new THREE.Mesh(new THREE.CircleGeometry(0.11, 8), m2); wrB.position.set(0.11, -0.09, 0); wR.add(wrB);
    g.add(wL, wR);
    g.userData = { wL, wR, phase: Math.random() * 6.28 };
    return g;
  }

  // ---------- Swimming Koi Fish (Japan River!) ----------
  function createKoi(bodyCol = 0xff6b2b, spotCol = 0xffffff) {
    const g = new THREE.Group();
    const bMat = new THREE.MeshStandardMaterial({ color: bodyCol, emissive: bodyCol, emissiveIntensity: 0.22, roughness: 0.4 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), bMat);
    body.scale.set(0.75, 0.55, 1.8); g.add(body);
    const spot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: spotCol }));
    spot.position.set(0, 0.08, 0.08); spot.scale.set(0.85, 0.4, 1.2); g.add(spot);
    const tail = new THREE.Group(); tail.position.z = -0.38;
    const tf = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 4), new THREE.MeshBasicMaterial({ color: spotCol, transparent: true, opacity: 0.85 }));
    tf.rotation.x = Math.PI / 2; tf.position.z = -0.14; tail.add(tf);
    g.add(tail);
    g.userData = { tail, phase: Math.random() * 6.28 };
    return g;
  }

  // ---------- Cute Songbird ----------
  function createBird(col = 0x74c0fc) {
    const g = new THREE.Group();
    const bm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), bm); body.scale.set(0.8, 0.85, 1.3); g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), bm); head.position.set(0, 0.16, 0.2); g.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 5), new THREE.MeshBasicMaterial({ color: 0xffb703 }));
    beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.15, 0.36); g.add(beak);
    const wL = new THREE.Group(); wL.position.set(-0.16, 0.06, 0);
    const wR = new THREE.Group(); wR.position.set(0.16, 0.06, 0);
    const wm = new THREE.MeshStandardMaterial({ color: col });
    const wl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.22), wm); wl.position.x = -0.21; wL.add(wl);
    const wr = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.22), wm); wr.position.x = 0.21; wR.add(wr);
    g.add(wL, wR);
    g.userData = { wL, wR, phase: Math.random() * 6.28 };
    return g;
  }

  // ---------- Detailed Feathered Owl (Intro) ----------
  function createOwl() {
    const g = new THREE.Group();
    const brown = new THREE.MeshStandardMaterial({ color: 0x735642, roughness: 0.78 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xf7eee0, roughness: 0.82 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 12), brown);
    body.scale.set(0.95, 1.15, 0.85); body.castShadow = true; g.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), cream);
    belly.position.set(0, -0.08, 0.28); g.add(belly);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), brown);
    head.position.set(0, 0.72, 0.06); g.add(head);
    for (const sx of [-0.28, 0.28]) {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 6), brown);
      tuft.position.set(sx, 1.12, 0.06); tuft.rotation.z = sx > 0 ? -0.25 : 0.25; g.add(tuft);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
      eye.position.set(sx * 0.65, 0.78, 0.42); g.add(eye);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: 0x160e0a }));
      pup.position.set(0, 0, 0.1); eye.add(pup);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      gl.position.set(-0.03, 0.04, 0.14); eye.add(gl);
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

  // ---------- Detailed Messenger Pigeon (Fourth-Wall Break!) ----------
  function createPigeon() {
    const g = new THREE.Group();
    const pearl = new THREE.MeshStandardMaterial({ color: 0xf0f4fa, roughness: 0.52 });
    const wingC = new THREE.MeshStandardMaterial({ color: 0xc2cddb, roughness: 0.6 });
    const neck = new THREE.MeshStandardMaterial({ color: 0x86d2be, metalness: 0.35, roughness: 0.3 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.56, 14, 12), pearl);
    body.scale.set(0.92, 0.88, 1.25); g.add(body);
    const ruff = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), neck);
    ruff.position.set(0, 0.34, 0.34); g.add(ruff);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 12), pearl);
    head.position.set(0, 0.65, 0.48); g.add(head);
    const eyes = [];
    for (const sx of [-0.19, 0.19]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), new THREE.MeshBasicMaterial({ color: 0x16121f }));
      e.position.set(sx, 0.72, 0.74);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      gl.position.set(0.02, 0.03, 0.07); e.add(gl);
      g.add(e); eyes.push(e);
    }
    // Cute rosy cheeks on pigeon!
    for (const sx of [-0.25, 0.25]) {
      const ch = new THREE.Mesh(new THREE.CircleGeometry(0.07, 10), new THREE.MeshBasicMaterial({ color: 0xff8cb8, transparent: true, opacity: 0.6 }));
      ch.position.set(sx, 0.60, 0.77); g.add(ch);
    }
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 6), new THREE.MeshStandardMaterial({ color: 0xff9248 }));
    beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.58, 0.86); g.add(beak);
    const wingL = new THREE.Group(); wingL.position.set(-0.48, 0.18, -0.05);
    const wingR = new THREE.Group(); wingR.position.set(0.48, 0.18, -0.05);
    const wg = new THREE.BoxGeometry(0.98, 0.12, 0.64);
    const wlm = new THREE.Mesh(wg, wingC); wlm.position.x = -0.49; wingL.add(wlm);
    const wrm = new THREE.Mesh(wg, wingC); wrm.position.x = 0.49; wingR.add(wrm);
    g.add(wingL, wingR);

    // Glowing wax-sealed envelope in beak!
    const env = new THREE.Group(); env.position.set(0, 0.28, 1.04);
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.58, 0.08), new THREE.MeshStandardMaterial({ color: 0xfff8e2, emissive: 0xffd27a, emissiveIntensity: 0.5 }));
    env.add(paper);
    const seal = createHeartMesh(0xe62958, 0.28);
    seal.position.z = 0.06; env.add(seal);
    g.add(env);
    g.userData = { wingL, wingR, head, eyes, env };
    return g;
  }

  // ---------- Cute Animated Quadrupeds ----------
  function createQuadruped(bodyCol, legCol, opts = {}) {
    const g = new THREE.Group();
    const bm = new THREE.MeshStandardMaterial({ color: bodyCol, roughness: 0.78 });
    const lm = new THREE.MeshStandardMaterial({ color: legCol, roughness: 0.8 });
    const s = opts.scale || 1;
    const body = new THREE.Mesh(cuteBox(0.86 * s, 0.62 * s, 1.48 * s), bm);
    body.position.y = 0.90 * s; body.castShadow = true; g.add(body);
    const neck = new THREE.Mesh(cuteBox(0.48 * s, 0.62 * s, 0.48 * s), bm);
    neck.position.set(0, 1.24 * s, 0.62 * s); g.add(neck);
    const head = new THREE.Group(); head.position.set(0, 1.50 * s, 0.82 * s);
    const hm = new THREE.Mesh(cuteBox(0.56 * s, 0.48 * s, 0.66 * s), bm); hm.castShadow = true; head.add(hm);
    // Cute glossy eyes + blush!
    for (const ex of [-0.21, 0.21]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.065 * s, 8, 8), new THREE.MeshBasicMaterial({ color: 0x16121c }));
      e.position.set(ex * s, 0.06 * s, 0.34 * s); head.add(e);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.024 * s, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      gl.position.set(ex * 0.1 * s, 0.08 * s, 0.39 * s); head.add(gl);
    }
    // Cute ears!
    for (const ex of [-0.22, 0.22]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11 * s, 0.24 * s, 4), bm);
      ear.position.set(ex * s, 0.32 * s, -0.06 * s); ear.rotation.z = ex > 0 ? -0.25 : 0.25; head.add(ear);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.095 * s, 8, 8), new THREE.MeshBasicMaterial({ color: opts.nose || 0x201616 }));
    nose.position.set(0, -0.04 * s, 0.36 * s); head.add(nose);
    if (opts.antlers) {
      const am = new THREE.MeshStandardMaterial({ color: 0xe6d5b8 });
      for (const sx of [-0.24, 0.24]) {
        const a1 = new THREE.Mesh(new THREE.BoxGeometry(0.08 * s, 0.62 * s, 0.08 * s), am);
        a1.position.set(sx * s, 0.44 * s, -0.04 * s); a1.rotation.z = sx > 0 ? -0.32 : 0.32; head.add(a1);
        const a2 = new THREE.Mesh(new THREE.BoxGeometry(0.28 * s, 0.08 * s, 0.08 * s), am);
        a2.position.set(sx * 1.4 * s, 0.56 * s, -0.04 * s); head.add(a2);
      }
    }
    if (opts.horns) {
      const hMat = new THREE.MeshStandardMaterial({ color: 0xf4ead8 });
      for (const sx of [-0.34, 0.34]) {
        const h = new THREE.Mesh(new THREE.BoxGeometry(0.24 * s, 0.1 * s, 0.1 * s), hMat);
        h.position.set(sx * s, 0.18 * s, -0.04 * s); head.add(h);
      }
    }
    g.add(head);

    const tail = new THREE.Group(); tail.position.set(0, 1.04 * s, -0.74 * s);
    const tMesh = new THREE.Mesh(cuteBox(0.20 * s, 0.48 * s, 0.22 * s), new THREE.MeshStandardMaterial({ color: opts.tailCol || legCol }));
    tMesh.position.y = 0.2 * s; tMesh.rotation.x = opts.tailUp ? -0.7 : 0.5; tail.add(tMesh);
    g.add(tail);

    const legs = [];
    for (const [lx, lz] of [[-0.28, 0.48], [0.28, 0.48], [-0.28, -0.48], [0.28, -0.48]]) {
      const lp = new THREE.Group(); lp.position.set(lx * s, 0.66 * s, lz * s);
      const lg = new THREE.Mesh(cuteBox(0.22 * s, 0.66 * s, 0.22 * s), lm);
      lg.position.y = -0.33 * s; lg.castShadow = true; lp.add(lg);
      g.add(lp); legs.push(lp);
    }
    g.userData = {
      legs, head, tail, homeX: 0, homeZ: 0, wanderR: 4.5,
      ang: Math.random() * 6.28, speed: 0.9 + Math.random() * 0.5,
      happyT: 0, kind: 'quad', scale: s
    };
    return g;
  }

  function updateAnimal(a, t, dt) {
    const u = a.userData;
    if (!u) return;
    if (u.kind === 'quad') {
      if (u.happyT > 0) {
        u.happyT -= dt;
        a.position.y = Math.abs(Math.sin(t * 14)) * 0.42;
        u.tail.rotation.z = Math.sin(t * 22) * 0.55;
        u.legs.forEach(l => l.rotation.x = 0);
        return;
      }
      u.ang += dt * 0.38;
      const tx = u.homeX + Math.cos(u.ang) * u.wanderR;
      const tz = u.homeZ + Math.sin(u.ang * 1.1) * (u.wanderR * 0.72);
      const dx = tx - a.position.x, dz = tz - a.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.1) {
        const sp = u.speed * dt;
        a.position.x += (dx / dist) * Math.min(dist, sp);
        a.position.z += (dz / dist) * Math.min(dist, sp);
        a.rotation.y = Math.atan2(dx, dz);
      }
      a.position.y = 0;
      const sw = Math.sin(t * 7.5 + u.ang) * 0.42;
      u.legs[0].rotation.x = sw; u.legs[1].rotation.x = -sw;
      u.legs[2].rotation.x = -sw; u.legs[3].rotation.x = sw;
      u.tail.rotation.z = Math.sin(t * 6.5) * 0.32;
      u.head.rotation.x = Math.sin(t * 2.2) * 0.1;
    } else if (u.kind === 'swan') {
      a.position.x = u.homeX + Math.sin(t * 0.35 + u.phase) * 3.8;
      a.position.z = u.homeZ + Math.cos(t * 0.25 + u.phase) * 2.0;
      a.position.y = (u.baseY || 0.16) + Math.sin(t * 2.2 + u.phase) * 0.05;
      a.rotation.y = Math.atan2(Math.cos(t * 0.35 + u.phase) * 3.8 * 0.35, -Math.sin(t * 0.25 + u.phase) * 2.0 * 0.25);
    } else if (u.kind === 'koi') {
      const a0 = t * (u.speed || 0.55) + u.phase;
      const nx = u.cx + Math.cos(a0) * u.rx;
      const nz = u.cz + Math.sin(a0 * 2.0) * u.rz;
      a.rotation.y = Math.atan2(nx - a.position.x, nz - a.position.z);
      a.position.x = nx; a.position.z = nz;
      u.tail.rotation.y = Math.sin(t * 14 + u.phase) * 0.48;
    } else if (u.kind === 'bee') {
      const a0 = t * 1.9 + u.phase;
      const nx = u.cx + Math.sin(a0) * u.r;
      const nz = u.cz + Math.sin(a0 * 2) * (u.r * 0.65);
      a.rotation.y = Math.atan2(nx - a.position.x, nz - a.position.z);
      a.position.set(nx, u.cy + Math.sin(t * 5 + u.phase) * 0.22, nz);
      u.wL.rotation.z = Math.sin(t * 48) * 0.55;
      u.wR.rotation.z = -Math.sin(t * 48) * 0.55;
    } else if (u.kind === 'butterfly') {
      const a0 = t * 0.85 + u.phase;
      const nx = u.cx + Math.cos(a0) * u.r;
      const nz = u.cz + Math.sin(a0 * 1.5) * u.r;
      a.rotation.y = Math.atan2(nx - a.position.x, nz - a.position.z);
      a.position.set(nx, u.cy + Math.sin(t * 3.8 + u.phase) * 0.45, nz);
      const fl = Math.sin(t * 16 + u.phase) * 1.05;
      u.wL.rotation.y = fl; u.wR.rotation.y = -fl;
    } else if (u.kind === 'bird') {
      const a0 = t * 0.55 + u.phase;
      const nx = u.cx + Math.cos(a0) * u.r;
      const nz = u.cz + Math.sin(a0) * u.r;
      a.rotation.y = Math.atan2(nx - a.position.x, nz - a.position.z);
      a.position.set(nx, u.cy + Math.sin(t * 2.5 + u.phase) * 0.7, nz);
      const fl = Math.sin(t * 12 + u.phase) * 0.68;
      u.wL.rotation.z = fl; u.wR.rotation.z = -fl;
    }
  }

  return {
    createCharacter, updateCharacter, createHeartMesh,
    createBee, createButterfly, createKoi, createBird,
    createOwl, createPigeon, updateAnimal,
    createShiba: () => createQuadruped(0xeb9b44, 0xf7e7ce, { scale: 0.68, tailUp: true, tailCol: 0xf7e7ce }),
    createReindeer: () => createQuadruped(0x9c6b46, 0x5c3c26, { scale: 1.04, antlers: true, nose: 0xff3b5c }),
    createArcticFox: () => createQuadruped(0xf8fbff, 0xdfe8f5, { scale: 0.62, tailUp: true, tailCol: 0xffffff }),
    createHorse: () => createQuadruped(0x8e5230, 0x452614, { scale: 1.15, tailCol: 0x24130b }),
    createYak: () => createQuadruped(0x362d2b, 0x1d1614, { scale: 1.12, horns: true }),
    createSwan: () => {
      const g = new THREE.Group();
      const wm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), wm); b.scale.set(0.85, 0.7, 1.32); g.add(b);
      const n = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.74, 8), wm); n.position.set(0, 0.42, 0.45); n.rotation.x = 0.25; g.add(n);
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), wm); h.position.set(0, 0.78, 0.58); g.add(h);
      const bk = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 6), new THREE.MeshBasicMaterial({ color: 0xff8c42 }));
      bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.76, 0.76); g.add(bk);
      g.userData = { kind: 'swan', homeX: 0, homeZ: -11, baseY: 0.18, phase: Math.random() * 6 };
      return g;
    }
  };
})();
