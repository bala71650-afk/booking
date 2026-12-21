import * as THREE from 'three';
import { THEATER_DIMS, getSeatArcPosition } from '../data/arenaData';
import type { LightingMood, ShowDate } from '../types/booking';
import {
  createAcousticWoodTexture,
  createCarpetTexture,
  createExitSignTexture,
  createRibbonTexture,
} from './textures';

export interface ArenaShell {
  group: THREE.Group;
  updateRibbons: (dt: number) => void;
  setRibbonAccent: (hex: string) => void;
  applyMood: (mood: LightingMood) => void;
  applyShow: (show: ShowDate, mood: LightingMood) => void;
}

/**
 * Helper to create a curved horizontal seating step deck matching the seat arc.
 */
function createCurvedStepGeometry(
  width: number,
  depth: number,
  height: number,
  curveFactor: number,
  segX = 28
): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(width, height, depth, segX, 1, 1);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setZ(i, z - x * x * curveFactor);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildArenaShell(): ArenaShell {
  const group = new THREE.Group();
  group.name = 'TheaterShell';

  const carpetTex = createCarpetTexture();
  const carpetMat = new THREE.MeshStandardMaterial({
    map: carpetTex,
    roughness: 0.92,
    metalness: 0.04,
  });

  const riserFaceMat = new THREE.MeshStandardMaterial({
    color: 0x1a1317,
    roughness: 0.85,
    metalness: 0.08,
  });

  const woodTex = createAcousticWoodTexture();
  const woodWallMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.68,
    metalness: 0.08,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x141013,
    roughness: 0.72,
    metalness: 0.25,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd0a25a,
    roughness: 0.28,
    metalness: 0.82,
  });

  const amberStepGlowMat = new THREE.MeshBasicMaterial({
    color: 0xffb866,
  });

  const halfW = THEATER_DIMS.halfW;
  const fullW = halfW * 2;
  const lengthZ = THEATER_DIMS.zRearWall - THEATER_DIMS.zFrontWall;
  const centerZ = (THEATER_DIMS.zRearWall + THEATER_DIMS.zFrontWall) * 0.5;

  // 1. Main base auditorium floor slab
  const baseFloor = new THREE.Mesh(new THREE.BoxGeometry(fullW + 0.8, 0.4, lengthZ + 0.8), carpetMat);
  baseFloor.position.set(0, -0.2, centerZ);
  baseFloor.receiveShadow = true;
  group.add(baseFloor);

  // Subtle brass cross-aisle divider runner between Front Stalls (Silver) & Prime Circle (Gold)
  const crossAisleStrip = new THREE.Mesh(
    new THREE.BoxGeometry(fullW - 2.0, 0.03, 0.08),
    amberStepGlowMat
  );
  crossAisleStrip.position.set(0, 0.46, -2.55);
  group.add(crossAisleStrip);

  // 2. Build Stepped Seating Risers for Silver, Gold, Platinum
  const buildTierRisers = (
    cfg: typeof THEATER_DIMS.silver,
    extraBottomDepth = 0.08
  ) => {
    for (let r = 0; r < cfg.rows; r++) {
      const zCenter = cfg.zStart + r * cfg.rowStep;
      const yTop = cfg.yStart + r * cfg.rowRise;
      if (yTop <= 0.01) continue; // Row A sits flush on base floor

      const stepH = yTop + extraBottomDepth;
      const stepGeo = createCurvedStepGeometry(
        fullW - 0.1,
        cfg.rowStep + 0.08,
        stepH,
        cfg.curveFactor
      );
      const stepMesh = new THREE.Mesh(stepGeo, carpetMat);
      stepMesh.position.set(0, yTop - stepH * 0.5, zCenter);
      stepMesh.receiveShadow = true;
      group.add(stepMesh);

      // Crisp warm amber recessed step light nosing along both main vertical aisles
      for (const side of [-1, 1]) {
        const aisleX = side * THEATER_DIMS.aisleCenterX;
        const { x, z, rotY } = getSeatArcPosition(
          aisleX,
          zCenter - cfg.rowStep * 0.5,
          cfg.curveFactor
        );
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.045, 0.05), amberStepGlowMat);
        led.position.set(x, yTop - 0.01, z - 0.02);
        led.rotation.y = rotY;
        group.add(led);
      }
    }
  };

  buildTierRisers(THEATER_DIMS.silver);
  buildTierRisers(THEATER_DIMS.gold);
  buildTierRisers(THEATER_DIMS.platinum);

  // Back landing platform extending behind Platinum Row Q to rear wall under balcony
  const platEndZ =
    THEATER_DIMS.platinum.zStart +
    (THEATER_DIMS.platinum.rows - 1) * THEATER_DIMS.platinum.rowStep +
    0.55;
  const platEndY =
    THEATER_DIMS.platinum.yStart +
    (THEATER_DIMS.platinum.rows - 1) * THEATER_DIMS.platinum.rowRise;
  const backFloorDepth = THEATER_DIMS.zRearWall - platEndZ;
  if (backFloorDepth > 0.2) {
    const backDeck = new THREE.Mesh(
      new THREE.BoxGeometry(fullW - 0.05, platEndY, backFloorDepth),
      riserFaceMat
    );
    backDeck.position.set(0, platEndY * 0.5, platEndZ + backFloorDepth * 0.5);
    group.add(backDeck);
  }

  // Subtle divider wall & low brass railing between Gold (Row L) & Platinum (Row M)
  const goldEndZ =
    THEATER_DIMS.gold.zStart + (THEATER_DIMS.gold.rows - 1) * THEATER_DIMS.gold.rowStep + 0.78;
  const platFrontY = THEATER_DIMS.platinum.yStart;
  for (const [xStart, xEnd] of [
    [-10.4, -5.65],
    [-4.35, 4.35],
    [5.65, 10.4],
  ]) {
    const segW = xEnd - xStart;
    const midX = (xStart + xEnd) * 0.5;
    const zCurve = goldEndZ - midX * midX * THEATER_DIMS.platinum.curveFactor;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(segW, 0.06, 0.08), brassMat);
    rail.position.set(midX, platFrontY + 0.48, zCurve + 0.16);
    group.add(rail);
  }

  // 3. Elevated Royal Balcony Mezzanine Structure (curved front lip, soffit, fascia & glass balustrade)
  const bal = THEATER_DIMS.balcony;
  const balFrontZ = bal.zStart - 0.78;
  const balSlabThickness = 0.36;

  for (let r = 0; r < bal.rows; r++) {
    const zCenter = bal.zStart + r * bal.rowStep;
    const yTop = bal.yStart + r * bal.rowRise;
    const stepH = r === 0 ? balSlabThickness : bal.rowRise + balSlabThickness;

    const stepGeo = createCurvedStepGeometry(
      fullW - 0.05,
      bal.rowStep + 0.1,
      stepH,
      bal.curveFactor
    );
    const stepMesh = new THREE.Mesh(stepGeo, carpetMat);
    stepMesh.position.set(0, yTop - stepH * 0.5, zCenter);
    stepMesh.receiveShadow = true;
    group.add(stepMesh);

    // Amber aisle step lights on balcony steps
    for (const side of [-1, 1]) {
      const aisleX = side * THEATER_DIMS.aisleCenterX;
      const { x, z, rotY } = getSeatArcPosition(
        aisleX,
        zCenter - bal.rowStep * 0.5,
        bal.curveFactor
      );
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.045, 0.05), amberStepGlowMat);
      led.position.set(x, yTop - 0.01, z - 0.02);
      led.rotation.y = rotY;
      group.add(led);
    }
  }

  // Balcony rear landing slab connecting last row to rear wall
  const balLastZ = bal.zStart + (bal.rows - 1) * bal.rowStep + 0.52;
  const balLastY = bal.yStart + (bal.rows - 1) * bal.rowRise;
  const balBackDepth = THEATER_DIMS.zRearWall - balLastZ;
  if (balBackDepth > 0.1) {
    const balRear = new THREE.Mesh(
      new THREE.BoxGeometry(fullW, balLastY - 4.2, balBackDepth),
      darkTrimMat
    );
    balRear.position.set(0, balLastY - (balLastY - 4.2) * 0.5, balLastZ + balBackDepth * 0.5);
    group.add(balRear);
  }

  // Structural front apron / curved balcony lip fascia
  const fasciaHeight = 0.64;
  const fasciaGeo = createCurvedStepGeometry(fullW - 0.05, 0.34, fasciaHeight, bal.curveFactor);
  const fasciaMesh = new THREE.Mesh(fasciaGeo, darkTrimMat);
  fasciaMesh.position.set(0, bal.yStart - fasciaHeight * 0.5 + 0.14, balFrontZ);
  group.add(fasciaMesh);

  // Brass + sleek tinted glass balustrade along front of Royal Balcony
  const glassBalGeo = createCurvedStepGeometry(fullW - 0.4, 0.06, 0.52, bal.curveFactor);
  const glassBalMat = new THREE.MeshStandardMaterial({
    color: 0xe6c18a,
    roughness: 0.2,
    metalness: 0.55,
    transparent: true,
    opacity: 0.22,
  });
  const glassBal = new THREE.Mesh(glassBalGeo, glassBalMat);
  glassBal.position.set(0, bal.yStart + 0.40, balFrontZ + 0.02);
  group.add(glassBal);

  const brassTopRailGeo = createCurvedStepGeometry(fullW - 0.2, 0.11, 0.07, bal.curveFactor);
  const brassTopRail = new THREE.Mesh(brassTopRailGeo, brassMat);
  brassTopRail.position.set(0, bal.yStart + 0.68, balFrontZ + 0.02);
  group.add(brassTopRail);

  // Thin scrolling LED marquee ribbon across the front face of the balcony!
  const ribbonTex = createRibbonTexture(
    'PRIYAN MOVIES – CHENNAI  ·  558 SEATS  ·  4K LASER  ·  DOLBY ATMOS  ·  ROYAL BALCONY FROM ₹420',
    '#ffbd69',
    '#140c10'
  );
  const ribbonMat = new THREE.MeshBasicMaterial({
    map: ribbonTex,
    side: THREE.FrontSide,
  });
  const ribbonPlaneGeo = new THREE.PlaneGeometry(fullW - 0.9, 0.38, 28, 1);
  // Flip plane first so FrontSide faces -Z (toward main stalls & stage), then curve to match balcony fascia
  ribbonPlaneGeo.rotateY(Math.PI);
  const rp = ribbonPlaneGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < rp.count; i++) {
    const x = rp.getX(i);
    rp.setZ(i, -x * x * bal.curveFactor);
  }
  ribbonPlaneGeo.computeVertexNormals();
  const ribbonMesh = new THREE.Mesh(ribbonPlaneGeo, ribbonMat);
  ribbonMesh.position.set(0, bal.yStart - 0.2, balFrontZ - 0.20);
  group.add(ribbonMesh);

  // Support side pilasters beneath balcony corners
  for (const side of [-1, 1]) {
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.65, bal.yStart, 0.7), darkTrimMat);
    pilaster.position.set(side * (halfW - 0.35), bal.yStart * 0.5, balFrontZ - 0.1);
    group.add(pilaster);
  }

  // 4. Auditorium Side Walls (Fluted Walnut Wood Slats + Wainscot + Acoustic Baffles)
  for (const side of [-1, 1]) {
    const wallX = side * halfW;
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, THEATER_DIMS.wallHeightFront, lengthZ),
      woodWallMat
    );
    wall.position.set(wallX + side * 0.22, THEATER_DIMS.wallHeightFront * 0.5, centerZ);
    wall.receiveShadow = true;
    group.add(wall);

    // Lower dark velvet wainscot dado along side walls
    const wainscot = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.85, lengthZ - 1.2),
      new THREE.MeshStandardMaterial({ color: 0x241318, roughness: 0.9, metalness: 0.04 })
    );
    wainscot.position.set(wallX - side * 0.03, 0.92, centerZ);
    group.add(wainscot);

    // Top horizontal brass architectural cornice molding
    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.22, lengthZ),
      brassMat
    );
    cornice.position.set(wallX - side * 0.12, THEATER_DIMS.wallHeightFront - 0.2, centerZ);
    group.add(cornice);
  }

  // 5. Rear Wall & Glowing Projection Booth Window behind Balcony
  const rearWall = new THREE.Mesh(
    new THREE.BoxGeometry(fullW + 0.6, THEATER_DIMS.wallHeightRear, 0.5),
    woodWallMat
  );
  rearWall.position.set(0, THEATER_DIMS.wallHeightRear * 0.5, THEATER_DIMS.zRearWall + 0.25);
  group.add(rearWall);

  // Front wall behind screen
  const frontWall = new THREE.Mesh(
    new THREE.BoxGeometry(fullW + 0.6, THEATER_DIMS.wallHeightFront, 0.5),
    darkTrimMat
  );
  frontWall.position.set(0, THEATER_DIMS.wallHeightFront * 0.5, THEATER_DIMS.zFrontWall - 0.25);
  group.add(frontWall);

  // Projection booth dark glass portal & warm inner lens glow
  const boothFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.15, 0.22), brassMat);
  boothFrame.position.set(0, 10.2, THEATER_DIMS.zRearWall - 0.02);
  group.add(boothFrame);

  const boothLens = new THREE.Mesh(
    new THREE.BoxGeometry(2.28, 0.86, 0.14),
    new THREE.MeshBasicMaterial({ color: 0xffe4b8 })
  );
  boothLens.position.set(0, 10.2, THEATER_DIMS.zRearWall - 0.09);
  group.add(boothLens);

  // 6. Art Deco Warm Wall Sconces + Dolby Atmos Side Surround Speakers
  const sconceGlowMat = new THREE.MeshBasicMaterial({ color: 0xffc97d });
  const sconceLights: THREE.PointLight[] = [];
  const speakerMat = new THREE.MeshStandardMaterial({
    color: 0x15151a,
    roughness: 0.6,
    metalness: 0.5,
  });

  const sconceZList = [-7.2, -2.6, 2.2, 7.0, 11.8];
  for (const side of [-1, 1]) {
    const wallX = side * halfW;
    sconceZList.forEach((sz, idx) => {
      const sy = sz > 8.5 ? 7.6 : sz > 4.0 ? 5.8 : 4.7;

      // Brass fluted wall sconce housing
      const backplate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 0.28), brassMat);
      backplate.position.set(wallX - side * 0.08, sy, sz);
      group.add(backplate);

      // Warm glowing glass diffuser tube
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.68, 10), sconceGlowMat);
      tube.position.set(wallX - side * 0.16, sy + 0.04, sz);
      group.add(tube);

      // Place real PointLights on alternate sconces for warm cozy ambiance without heavy shader cost
      if (idx === 1 || idx === 3) {
        const pt = new THREE.PointLight(0xffb86a, 14, 15, 1.8);
        pt.position.set(wallX - side * 0.75, sy + 0.2, sz);
        sconceLights.push(pt);
        group.add(pt);
      }

      // Adjacent Dolby Atmos wall surround speaker
      if (idx < 4) {
        const spk = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.68, 0.44), speakerMat);
        spk.position.set(wallX - side * 0.18, sy + 1.55, sz + 2.2);
        spk.rotation.z = side * 0.18;
        group.add(spk);
      }
    });
  }

  // 7. Full Enclosed Acoustic Coffered Ceiling + Recessed Cove Lighting + Dolby Atmos Overhead Speakers
  const ceilingY = THEATER_DIMS.wallHeightFront + 0.05;
  const ceilingMat = new THREE.MeshStandardMaterial({
    color: 0x110d11,
    roughness: 0.92,
    metalness: 0.12,
  });
  const ceilingSlab = new THREE.Mesh(
    new THREE.BoxGeometry(fullW + 0.8, 0.5, lengthZ + 0.8),
    ceilingMat
  );
  ceilingSlab.position.set(0, ceilingY + 0.25, centerZ);
  group.add(ceilingSlab);

  // Side recessed acoustic soffit drops along both walls
  const soffitGeo = new THREE.BoxGeometry(2.0, 0.36, lengthZ);
  for (const side of [-1, 1]) {
    const soffit = new THREE.Mesh(soffitGeo, darkTrimMat);
    soffit.position.set(side * (halfW - 1.0), ceilingY - 0.18, centerZ);
    group.add(soffit);

    // Subtle warm linear cove glow running along inner edge of ceiling soffit
    const coveStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.06, lengthZ - 2.6),
      sconceGlowMat
    );
    coveStrip.position.set(side * (halfW - 2.02), ceilingY - 0.26, centerZ);
    group.add(coveStrip);
  }

  // Transverse architectural acoustic ribs & brass accents across the ceiling
  const ribZPositions = [-8.2, -3.6, 1.0, 5.6, 10.2, 14.6];
  for (const rz of ribZPositions) {
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(fullW - 3.6, 0.24, 0.52),
      darkTrimMat
    );
    rib.position.set(0, ceilingY - 0.12, rz);
    group.add(rib);

    const ribTrim = new THREE.Mesh(
      new THREE.BoxGeometry(fullW - 4.0, 0.04, 0.12),
      brassMat
    );
    ribTrim.position.set(0, ceilingY - 0.25, rz);
    group.add(ribTrim);
  }

  // Overhead Dolby Atmos ceiling speaker arrays (2 rows × 4 pods)
  for (const ax of [-4.4, 4.4]) {
    for (const az of [-4.5, 0.5, 5.5, 10.5]) {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.72), speakerMat);
      pod.position.set(ax, ceilingY - 0.11, az);
      pod.rotation.x = 0.08;
      group.add(pod);
    }
  }

  // Subtle recessed warm ceiling pin-lights between ribs
  for (const rz of [-5.9, -1.3, 3.3, 7.9, 12.4]) {
    for (const px of [-6.8, -2.4, 2.4, 6.8]) {
      const puck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.05, 12),
        sconceGlowMat
      );
      puck.position.set(px, ceilingY - 0.03, rz);
      group.add(puck);
    }
  }

  // 8. Illuminated Green EXIT Signs & Doors on Front/Rear Side Walls
  const exitTex = createExitSignTexture();
  const exitMat = new THREE.MeshBasicMaterial({ map: exitTex });
  for (const side of [-1, 1]) {
    const wallX = side * halfW;
    // Front exit near stage cross-aisle
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.35, 1.35), darkTrimMat);
    door.position.set(wallX - side * 0.06, 1.35, -8.35);
    group.add(door);

    const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.24), exitMat);
    sign.position.set(wallX - side * 0.14, 2.8, -8.35);
    sign.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    group.add(sign);

    // Mid-rear exit near balcony steps
    const exitSign2 = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.24), exitMat);
    exitSign2.position.set(wallX - side * 0.14, 5.15, 7.6);
    exitSign2.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    group.add(exitSign2);
  }

  const updateRibbons = (dt: number) => {
    ribbonTex.offset.x += dt * 0.025;
  };

  const setRibbonAccent = (hex: string) => {
    const col = new THREE.Color(hex);
    sconceGlowMat.color.copy(col).lerp(new THREE.Color('#ffe2b8'), 0.45);
  };

  const applyMood = (mood: LightingMood) => {
    const baseColor = new THREE.Color(mood.primary).lerp(new THREE.Color('#ffd394'), 0.35);
    sconceGlowMat.color.copy(baseColor).multiplyScalar(0.35 + mood.sconceIntensity * 0.65);
    amberStepGlowMat.color.set('#ffb866').multiplyScalar(0.65 + mood.sconceIntensity * 0.35);
    for (const pt of sconceLights) {
      pt.color.copy(baseColor);
      pt.intensity = 14 * mood.sconceIntensity;
    }
  };

  const applyShow = (show: ShowDate, mood: LightingMood) => {
    const nextTex = createRibbonTexture(
      `${show.venue.toUpperCase()} ${show.city.toUpperCase()}  ·  558 SEATS  ·  ${show.eventTitle}  ·  ${show.format.toUpperCase()}  ·  BALCONY ₹420+`,
      mood.primary,
      '#140c10'
    );
    const oldTex = ribbonMat.map;
    ribbonMat.map = nextTex;
    ribbonMat.needsUpdate = true;
    oldTex?.dispose();
    // Update scrolling reference inside updateRibbons by pointing directly to mat.map
  };

  const updateRibbonsLive = (dt: number) => {
    if (ribbonMat.map) {
      ribbonMat.map.offset.x += dt * 0.024;
    }
  };
  void updateRibbons;

  return {
    group,
    updateRibbons: updateRibbonsLive,
    setRibbonAccent,
    applyMood,
    applyShow,
  };
}
