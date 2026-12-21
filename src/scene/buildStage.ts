import * as THREE from 'three';
import { THEATER_DIMS } from '../data/arenaData';
import type { LightingMood, ShowDate } from '../types/booking';
import {
  createMainStageTexture,
  createStageWoodTexture,
  createVelvetCurtainTexture,
} from './textures';

export interface StageSystem {
  group: THREE.Group;
  update: (elapsed: number) => void;
  applyMood: (mood: LightingMood) => void;
  applyShow: (show: ShowDate, mood: LightingMood) => void;
}

/**
 * Soft volumetric projector & stage wash beam shader.
 */
function createVolumetricBeamMaterial(colorHex: string, opacity = 0.08): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        float verticalFade = smoothstep(0.0, 0.52, vUv.y) * smoothstep(1.0, 0.90, vUv.y);
        float apexBoost = pow(clamp(vUv.y, 0.0, 1.0), 1.8) * 0.5 + 0.5;
        vec3 viewDir = normalize(vViewPos);
        float rim = abs(dot(normalize(vNormalView), viewDir));
        float softEdge = pow(rim, 1.55);
        float alpha = verticalFade * softEdge * apexBoost * uOpacity;
        gl_FragColor = vec4(uColor * 1.15, alpha);
      }
    `,
  });
}

/**
 * Gently concave curved cinema/proscenium screen geometry facing +Z (toward audience).
 */
function createCurvedScreenGeometry(
  width: number,
  height: number,
  curveDepth = 0.72,
  segX = 36
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, segX, 1);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const t = x / (width * 0.5); // -1..1
    pos.setZ(i, t * t * curveDepth);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildStageSystem(
  initialShow: ShowDate,
  initialMood: LightingMood
): StageSystem {
  const group = new THREE.Group();
  group.name = 'TheaterStageSystem';

  const woodTex = createStageWoodTexture();
  const stageDeckMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.42,
    metalness: 0.14,
  });

  const stageFaceMat = new THREE.MeshStandardMaterial({
    color: 0x1a1314,
    roughness: 0.6,
    metalness: 0.25,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc99c58,
    roughness: 0.28,
    metalness: 0.82,
  });

  const trimGlowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(initialMood.primary),
  });

  // 1. Proscenium Stage Deck
  const stageDeck = new THREE.Mesh(
    new THREE.BoxGeometry(THEATER_DIMS.stageWidth, THEATER_DIMS.stageHeight, THEATER_DIMS.stageDepth),
    [stageFaceMat, stageFaceMat, stageDeckMat, stageFaceMat, stageFaceMat, stageFaceMat]
  );
  stageDeck.position.set(0, THEATER_DIMS.stageHeight * 0.5, THEATER_DIMS.stageZCenter);
  stageDeck.receiveShadow = true;
  group.add(stageDeck);

  // Warm recessed footlight strip along front lip of the stage
  const footlightStrip = new THREE.Mesh(
    new THREE.BoxGeometry(THEATER_DIMS.stageWidth - 2.4, 0.08, 0.08),
    trimGlowMat
  );
  footlightStrip.position.set(0, THEATER_DIMS.stageHeight - 0.05, THEATER_DIMS.stageZCenter + THEATER_DIMS.stageDepth * 0.5 + 0.03);
  group.add(footlightStrip);

  // Brass front edge nosing on stage lip
  const stageLip = new THREE.Mesh(
    new THREE.BoxGeometry(THEATER_DIMS.stageWidth + 0.05, 0.08, 0.18),
    brassMat
  );
  stageLip.position.set(0, THEATER_DIMS.stageHeight - 0.02, THEATER_DIMS.stageZCenter + THEATER_DIMS.stageDepth * 0.5);
  group.add(stageLip);

  // Left & Right wooden steps leading up from front stalls to stage
  for (const side of [-1, 1]) {
    for (let st = 0; st < 3; st++) {
      const stepH = (THEATER_DIMS.stageHeight / 3) * (st + 1);
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.4, stepH, 0.36), stageDeckMat);
      step.position.set(
        side * 9.8,
        stepH * 0.5,
        THEATER_DIMS.stageZCenter + THEATER_DIMS.stageDepth * 0.5 + 0.9 - st * 0.36
      );
      group.add(step);
    }
  }

  // 2. Curved Proscenium Cinema/Stage Screen
  const mainScreenTex = createMainStageTexture(
    initialShow.eventTitle,
    initialShow.eventSubtitle,
    initialMood.primary,
    initialMood.secondary
  );
  const mainScreenMat = new THREE.MeshBasicMaterial({
    map: mainScreenTex,
    side: THREE.FrontSide,
  });

  const screenGeo = createCurvedScreenGeometry(
    THEATER_DIMS.screenWidth,
    THEATER_DIMS.screenHeight,
    0.72,
    40
  );
  const mainScreen = new THREE.Mesh(screenGeo, mainScreenMat);
  mainScreen.position.set(
    0,
    THEATER_DIMS.screenBottomY + THEATER_DIMS.screenHeight * 0.5,
    THEATER_DIMS.screenCenterZ
  );
  group.add(mainScreen);

  // Black velvet masking border behind & around screen
  const backingGeo = createCurvedScreenGeometry(
    THEATER_DIMS.screenWidth + 0.9,
    THEATER_DIMS.screenHeight + 0.7,
    0.72,
    36
  );
  const backingMat = new THREE.MeshStandardMaterial({
    color: 0x0b090c,
    roughness: 0.92,
    metalness: 0.08,
  });
  const screenBacking = new THREE.Mesh(backingGeo, backingMat);
  screenBacking.position.set(
    0,
    THEATER_DIMS.screenBottomY + THEATER_DIMS.screenHeight * 0.5,
    THEATER_DIMS.screenCenterZ - 0.14
  );
  group.add(screenBacking);

  // 3. Classic Draped Crimson Velvet Proscenium Curtains (signature heritage Indian theater look!)
  const curtainTex = createVelvetCurtainTexture('#73182a');
  const curtainMat = new THREE.MeshStandardMaterial({
    map: curtainTex,
    roughness: 0.88,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const wingWidth = 3.85;
  const wingHeight = 8.95;
  const wingGeo = new THREE.PlaneGeometry(wingWidth, wingHeight, 12, 1);
  // Subtle pleated undulation in Z
  const wp = wingGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < wp.count; i++) {
    const x = wp.getX(i);
    wp.setZ(i, Math.sin(x * 5.2) * 0.14);
  }
  wingGeo.computeVertexNormals();

  const curtainL = new THREE.Mesh(wingGeo, curtainMat);
  curtainL.position.set(-9.75, 1.0 + wingHeight * 0.5, -11.45);
  curtainL.rotation.y = 0.24;
  group.add(curtainL);

  const curtainR = new THREE.Mesh(wingGeo, curtainMat);
  curtainR.position.set(9.75, 1.0 + wingHeight * 0.5, -11.45);
  curtainR.rotation.y = -0.24;
  group.add(curtainR);

  // Top pleated valance pelmet arching above the screen
  const valanceGeo = new THREE.PlaneGeometry(23.2, 1.8, 28, 1);
  const vp = valanceGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < vp.count; i++) {
    const x = vp.getX(i);
    vp.setZ(i, Math.sin(x * 2.8) * 0.16);
  }
  valanceGeo.computeVertexNormals();
  const valance = new THREE.Mesh(valanceGeo, curtainMat);
  valance.position.set(0, 9.65, -11.15);
  group.add(valance);

  // Subtle brass proscenium trim line framing the arch
  const archTopTrim = new THREE.Mesh(new THREE.BoxGeometry(23.2, 0.16, 0.25), brassMat);
  archTopTrim.position.set(0, 10.52, -10.95);
  group.add(archTopTrim);

  // Proscenium flanking Art Deco columns
  for (const side of [-1, 1]) {
    const col = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 10.6, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x221718, roughness: 0.52, metalness: 0.25 })
    );
    col.position.set(side * 11.42, 5.3, -10.65);
    group.add(col);

    // Vertical brass inlay on column
    const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.08, 9.8, 0.08), brassMat);
    inlay.position.set(side * 11.08, 5.3, -10.12);
    group.add(inlay);
  }

  // 4. Front L/R Stage Line-Array Speaker Towers
  const spkMat = new THREE.MeshStandardMaterial({ color: 0x121216, roughness: 0.65, metalness: 0.5 });
  for (const side of [-1, 1]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.35, 0.52), spkMat);
    tower.position.set(side * 8.45, 5.2, -11.75);
    tower.rotation.y = side * -0.18;
    group.add(tower);

    // Stage floor subwoofer cabinet
    const sub = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.72), spkMat);
    sub.position.set(side * 8.3, 1.36, -10.6);
    group.add(sub);
  }

  // 5. Dynamic Screen Wash Light & Proscenium Glow
  const screenWashLight = new THREE.PointLight(
    new THREE.Color(initialMood.primary),
    38,
    24,
    1.5
  );
  screenWashLight.position.set(0, 5.4, -9.2);
  group.add(screenWashLight);

  const stageFillLight = new THREE.PointLight(
    new THREE.Color(initialMood.secondary),
    20,
    20,
    1.5
  );
  stageFillLight.position.set(0, 2.6, -8.5);
  group.add(stageFillLight);

  // 6. Volumetric Cinema Projector Beam from rear projection booth window toward curved screen!
  const beamMaterials: THREE.ShaderMaterial[] = [];
  const projOrigin = new THREE.Vector3(0, 10.2, THEATER_DIMS.zRearWall - 0.15);
  const screenAim = new THREE.Vector3(0, 5.2, THEATER_DIMS.screenCenterZ + 0.2);
  const projDir = screenAim.clone().sub(projOrigin);
  const projLen = projDir.length();

  const projConeGeo = new THREE.CylinderGeometry(0.28, 5.6, projLen, 28, 1, true);
  projConeGeo.translate(0, -projLen * 0.5, 0);
  const projBeamMat = createVolumetricBeamMaterial(initialMood.haze, initialMood.beamOpacity);
  beamMaterials.push(projBeamMat);

  const projBeam = new THREE.Mesh(projConeGeo, projBeamMat);
  projBeam.position.copy(projOrigin);
  const downAxis = new THREE.Vector3(0, -1, 0);
  projBeam.quaternion.setFromUnitVectors(downAxis, projDir.clone().normalize());
  group.add(projBeam);

  // 2 subtle warm proscenium stage wash cones from side-front rigging bar
  const washOrigins: Array<[number, number, number]> = [
    [-5.2, 9.8, -6.8],
    [5.2, 9.8, -6.8],
  ];
  for (const [ox, oy, oz] of washOrigins) {
    const o = new THREE.Vector3(ox, oy, oz);
    const t = new THREE.Vector3(ox * 0.45, 2.2, -11.2);
    const dir = t.clone().sub(o);
    const len = dir.length();
    const g = new THREE.CylinderGeometry(0.16, 2.8, len, 18, 1, true);
    g.translate(0, -len * 0.5, 0);
    const m = createVolumetricBeamMaterial(initialMood.primary, initialMood.beamOpacity * 0.72);
    beamMaterials.push(m);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.copy(o);
    mesh.quaternion.setFromUnitVectors(downAxis, dir.normalize());
    group.add(mesh);
  }

  // Subtle floating dust motes illuminated inside the projector beam
  const particleCount = 140;
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const u = Math.random();
    const px = (Math.random() - 0.5) * (1.2 + u * 10);
    const py = THREE.MathUtils.lerp(projOrigin.y, screenAim.y, u) + (Math.random() - 0.5) * (0.8 + u * 3.8);
    const pz = THREE.MathUtils.lerp(projOrigin.z, screenAim.z, u);
    pPos[i * 3] = px;
    pPos[i * 3 + 1] = py;
    pPos[i * 3 + 2] = pz;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: new THREE.Color(initialMood.haze),
    size: 0.14,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(pGeo, pMat);
  group.add(dustPoints);

  let currentShow = initialShow;

  const refreshScreen = (show: ShowDate, mood: LightingMood) => {
    const nextTex = createMainStageTexture(
      show.eventTitle,
      show.eventSubtitle,
      mood.primary,
      mood.secondary
    );
    const oldTex = mainScreenMat.map;
    mainScreenMat.map = nextTex;
    mainScreenMat.needsUpdate = true;
    oldTex?.dispose();
  };

  const update = (elapsed: number) => {
    // Gentle cinema shimmer on projector beam & dust
    projBeamMat.uniforms.uOpacity.value =
      projBeamMat.userData.baseOpacity * (0.94 + Math.sin(elapsed * 2.1) * 0.06);
    dustPoints.position.y = Math.sin(elapsed * 0.35) * 0.08;
  };
  projBeamMat.userData.baseOpacity = initialMood.beamOpacity;

  const applyMood = (mood: LightingMood) => {
    trimGlowMat.color.set(mood.primary);
    screenWashLight.color.set(mood.primary);
    stageFillLight.color.set(mood.secondary);
    pMat.color.set(mood.haze);

    projBeamMat.uniforms.uColor.value.set(mood.haze);
    projBeamMat.uniforms.uOpacity.value = mood.beamOpacity;
    projBeamMat.userData.baseOpacity = mood.beamOpacity;

    for (let i = 1; i < beamMaterials.length; i++) {
      beamMaterials[i].uniforms.uColor.value.set(mood.primary);
      beamMaterials[i].uniforms.uOpacity.value = mood.beamOpacity * 0.72;
    }
    refreshScreen(currentShow, mood);
  };

  const applyShow = (show: ShowDate, mood: LightingMood) => {
    currentShow = show;
    refreshScreen(show, mood);
  };

  return { group, update, applyMood, applyShow };
}
