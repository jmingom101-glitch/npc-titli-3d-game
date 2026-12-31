// Wonder World 2027 v7.0 — Real Ground/Bridge/Stair Height & Sliding Wall Collision Physics Engine
window.WWPhysics = (() => {
  'use strict';

  function createWorld() {
    return {
      colliders: [],   // solid AABBs { minX, maxX, minZ, maxZ, maxY, minY }
      circles: [],     // solid cylinders { x, z, r, maxY }
      platforms: [],   // flat elevated surfaces { minX, maxX, minZ, maxZ, y }
      arches: [],      // arched bridges { minX, maxX, minZ, maxZ, axis:'z'|'x', baseY, peakY }
      ramps: [],       // sloped ramps { minX, maxX, minZ, maxZ, axis:'z'|'x', y0, y1 }
      water: [],       // water hazards { minX, maxX, minZ, maxZ, y } (walkable only when arch/platform overrides!)
      ice: [],         // slippery ice zones { x, z, r }
      bounds: { minX: -36, maxX: 36, minZ: -36, maxZ: 36 },
      baseY: 0,
      interactables: [] // { id, x, z, r, label, icon, type, data }
    };
  }

  function addBoxCollider(phys, x, z, w, d, minY = 0, maxY = 10) {
    phys.colliders.push({
      minX: x - w * 0.5, maxX: x + w * 0.5,
      minZ: z - d * 0.5, maxZ: z + d * 0.5,
      minY, maxY
    });
  }

  // Add a hollow enterable room with an open doorway on one side!
  // doorSide: '+z' | '-z' | '+x' | '-x', doorW: doorway width
  function addHollowRoom(phys, cx, cz, w, d, wallT, floorY, wallH, doorSide = '+z', doorW = 2.6) {
    const hw = w * 0.5, hd = d * 0.5;
    // Floor platform (raised slightly)
    if (floorY > 0.01) {
      addPlatform(phys, cx, cz, w + 0.6, d + 0.6, floorY);
    }
    const sides = [
      { side: '-z', x: cx, z: cz - hd + wallT * 0.5, sw: w, sd: wallT, axis: 'x' },
      { side: '+z', x: cx, z: cz + hd - wallT * 0.5, sw: w, sd: wallT, axis: 'x' },
      { side: '-x', x: cx - hw + wallT * 0.5, z: cz, sw: wallT, sd: d, axis: 'z' },
      { side: '+x', x: cx + hw - wallT * 0.5, z: cz, sw: wallT, sd: d, axis: 'z' }
    ];
    for (const s of sides) {
      if (s.side !== doorSide) {
        addBoxCollider(phys, s.x, s.z, s.sw, s.sd, floorY, floorY + wallH);
      } else {
        if (s.axis === 'x') {
          const seg = (w - doorW) * 0.5;
          if (seg > 0.1) {
            addBoxCollider(phys, cx - doorW * 0.5 - seg * 0.5, s.z, seg, wallT, floorY, floorY + wallH);
            addBoxCollider(phys, cx + doorW * 0.5 + seg * 0.5, s.z, seg, wallT, floorY, floorY + wallH);
          }
        } else {
          const seg = (d - doorW) * 0.5;
          if (seg > 0.1) {
            addBoxCollider(phys, s.x, cz - doorW * 0.5 - seg * 0.5, wallT, seg, floorY, floorY + wallH);
            addBoxCollider(phys, s.x, cz + doorW * 0.5 + seg * 0.5, wallT, seg, floorY, floorY + wallH);
          }
        }
      }
    }
  }

  function addCircleCollider(phys, x, z, r, maxY = 10) {
    phys.circles.push({ x, z, r, maxY });
  }

  function addPlatform(phys, x, z, w, d, y) {
    phys.platforms.push({
      minX: x - w * 0.5, maxX: x + w * 0.5,
      minZ: z - d * 0.5, maxZ: z + d * 0.5, y
    });
  }

  function addArchBridge(phys, x, z, w, d, axis, baseY, peakY) {
    phys.arches.push({
      minX: x - w * 0.5, maxX: x + w * 0.5,
      minZ: z - d * 0.5, maxZ: z + d * 0.5,
      axis, baseY, peakY
    });
  }

  function addRamp(phys, x, z, w, d, axis, y0, y1) {
    phys.ramps.push({
      minX: x - w * 0.5, maxX: x + w * 0.5,
      minZ: z - d * 0.5, maxZ: z + d * 0.5,
      axis, y0, y1
    });
  }

  function addWater(phys, x, z, w, d, y = 0) {
    phys.water.push({
      minX: x - w * 0.5, maxX: x + w * 0.5,
      minZ: z - d * 0.5, maxZ: z + d * 0.5, y
    });
  }

  function addIce(phys, x, z, r) {
    phys.ice.push({ x, z, r });
  }

  function addInteract(phys, id, x, z, r, label, icon, type, data = {}) {
    phys.interactables.push({ id, x, z, r, label, icon, type, data, active: true });
  }

  // Returns exact ground surface height at (x, z) considering arched bridges, ramps, & raised temple floors
  function sampleGroundY(phys, x, z, curY = 0) {
    if (!phys) return 0;
    let best = phys.baseY;
    let onSupport = false;

    for (const a of phys.arches) {
      if (x >= a.minX && x <= a.maxX && z >= a.minZ && z <= a.maxZ) {
        const u = a.axis === 'z'
          ? (z - a.minZ) / Math.max(0.001, a.maxZ - a.minZ)
          : (x - a.minX) / Math.max(0.001, a.maxX - a.minX);
        const h = a.baseY + Math.sin(Math.max(0, Math.min(1, u)) * Math.PI) * (a.peakY - a.baseY);
        if (h > best) { best = h; onSupport = true; }
      }
    }

    for (const rm of phys.ramps) {
      if (x >= rm.minX && x <= rm.maxX && z >= rm.minZ && z <= rm.maxZ) {
        const u = rm.axis === 'z'
          ? (z - rm.minZ) / Math.max(0.001, rm.maxZ - rm.minZ)
          : (x - rm.minX) / Math.max(0.001, rm.maxX - rm.minX);
        const h = rm.y0 + Math.max(0, Math.min(1, u)) * (rm.y1 - rm.y0);
        if (h > best) { best = h; onSupport = true; }
      }
    }

    for (const p of phys.platforms) {
      if (x >= p.minX && x <= p.maxX && z >= p.minZ && z <= p.maxZ) {
        // Step up smoothly if within step height or above platform
        if (p.y <= curY + 0.95 && p.y >= best) { best = p.y; onSupport = true; }
      }
    }
    return best;
  }

  function isOnSupport(phys, x, z) {
    if (!phys) return false;
    for (const a of phys.arches) {
      if (x >= a.minX && x <= a.maxX && z >= a.minZ && z <= a.maxZ) return true;
    }
    for (const rm of phys.ramps) {
      if (x >= rm.minX && x <= rm.maxX && z >= rm.minZ && z <= rm.maxZ) return true;
    }
    for (const p of phys.platforms) {
      if (x >= p.minX && x <= p.maxX && z >= p.minZ && z <= p.maxZ) return true;
    }
    return false;
  }

  function isOnIce(phys, x, z) {
    if (!phys) return false;
    for (const ic of phys.ice) {
      if (Math.hypot(x - ic.x, z - ic.z) <= ic.r) return true;
    }
    return false;
  }

  // Smooth circle vs AABB / circle / water-bank / world-bounds resolution!
  function resolve(phys, x, z, y, radius = 0.45) {
    if (!phys) return { x, z, onWaterEdge: false };
    let nx = Math.max(phys.bounds.minX + radius, Math.min(phys.bounds.maxX - radius, x));
    let nz = Math.max(phys.bounds.minZ + radius, Math.min(phys.bounds.maxZ - radius, z));
    let onWaterEdge = false;

    // Water blocking (only when NOT standing on an arch bridge, ramp, pier, or houseboat deck!)
    if (!isOnSupport(phys, nx, nz)) {
      for (const w of phys.water) {
        const cx = Math.max(w.minX, Math.min(w.maxX, nx));
        const cz = Math.max(w.minZ, Math.min(w.maxZ, nz));
        const dx = nx - cx, dz = nz - cz;
        // Inside water box!
        if (nx > w.minX - radius && nx < w.maxX + radius && nz > w.minZ - radius && nz < w.maxZ + radius) {
          onWaterEdge = true;
          const dLeft = Math.abs(nx - (w.minX - radius));
          const dRight = Math.abs((w.maxX + radius) - nx);
          const dBack = Math.abs(nz - (w.minZ - radius));
          const dFront = Math.abs((w.maxZ + radius) - nz);
          const m = Math.min(dLeft, dRight, dBack, dFront);
          if (m === dLeft) nx = w.minX - radius;
          else if (m === dRight) nx = w.maxX + radius;
          else if (m === dBack) nz = w.minZ - radius;
          else nz = w.maxZ + radius;
        } else if (dx * dx + dz * dz < radius * radius) {
          onWaterEdge = true;
        }
      }
    }

    // Two passes for crisp sliding in corners
    for (let pass = 0; pass < 2; pass++) {
      for (const b of phys.colliders) {
        if (y >= b.maxY - 0.1 || y + 2.2 <= b.minY) continue;
        const cx = Math.max(b.minX, Math.min(b.maxX, nx));
        const cz = Math.max(b.minZ, Math.min(b.maxZ, nz));
        const dx = nx - cx, dz = nz - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 < radius * radius) {
          if (d2 > 1e-6) {
            const d = Math.sqrt(d2);
            const push = radius - d;
            nx += (dx / d) * push;
            nz += (dz / d) * push;
          } else {
            const dLeft = Math.abs(nx - (b.minX - radius));
            const dRight = Math.abs((b.maxX + radius) - nx);
            const dBack = Math.abs(nz - (b.minZ - radius));
            const dFront = Math.abs((b.maxZ + radius) - nz);
            const m = Math.min(dLeft, dRight, dBack, dFront);
            if (m === dLeft) nx = b.minX - radius;
            else if (m === dRight) nx = b.maxX + radius;
            else if (m === dBack) nz = b.minZ - radius;
            else nz = b.maxZ + radius;
          }
        }
      }
      for (const c of phys.circles) {
        if (y >= c.maxY - 0.1) continue;
        const dx = nx - c.x, dz = nz - c.z;
        const minD = c.r + radius;
        const d2 = dx * dx + dz * dz;
        if (d2 < minD * minD) {
          const d = Math.sqrt(Math.max(1e-6, d2));
          nx = c.x + (dx / d) * minD;
          nz = c.z + (dz / d) * minD;
        }
      }
    }
    return { x: nx, z: nz, onWaterEdge };
  }

  function findNearestInteract(phys, x, z) {
    if (!phys) return null;
    let best = null, bestD = Infinity;
    for (const it of phys.interactables) {
      if (!it.active) continue;
      const d = Math.hypot(x - it.x, z - it.z);
      if (d <= it.r && d < bestD) { best = it; bestD = d; }
    }
    return best;
  }

  return {
    createWorld, addBoxCollider, addHollowRoom, addCircleCollider,
    addPlatform, addArchBridge, addRamp, addWater, addIce, addInteract,
    sampleGroundY, isOnSupport, isOnIce, resolve, findNearestInteract
  };
})();
