import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { SeatData, TierId } from '../types/booking';

export const SEAT_COLORS = {
  // Classic Chennai / Mumbai plush velvet seating palette
  silver: new THREE.Color('#4d5e78'),   // cool slate blue front stalls
  gold: new THREE.Color('#8f3444'),     // signature heritage crimson velvet
  platinum: new THREE.Color('#70293d'), // deep royal burgundy rear stalls
  balcony: new THREE.Color('#8f5d38'),  // warm leather/cognac balcony recliners
  sold: new THREE.Color('#1f1d24'),     // subtle dark muted grey-plum when booked
  hover: new THREE.Color('#fff2d4'),
  hoverSection: new THREE.Color('#e0b36a'),
  selected: new THREE.Color('#ffbd59'),
};

export interface SeatSystem {
  group: THREE.Group;
  hitMesh: THREE.InstancedMesh;
  baseMesh: THREE.InstancedMesh;
  updateColors: (
    seats: SeatData[],
    selectedIds: Set<string>,
    hoveredSeatIdx: number | null,
    hoveredSectionId: string | null,
    activeTierFilter: TierId | null
  ) => void;
  setSingleSeatHighlight: (idx: number, color: THREE.Color) => void;
}

/**
 * High-craft plush cinema/auditorium chair shell facing +Z locally.
 * Since a 558-seat theater is super lightweight, we can afford rich silhouettes!
 */
function createPlushSeatShellGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  // Deep contoured seat cushion
  const cushion = new THREE.BoxGeometry(0.46, 0.13, 0.44);
  cushion.translate(0, 0.42, 0.04);
  parts.push(cushion);

  // Rounded front thigh bolster lip
  const frontBolster = new THREE.CylinderGeometry(0.065, 0.065, 0.46, 10);
  frontBolster.rotateZ(Math.PI / 2);
  frontBolster.translate(0, 0.42, 0.25);
  parts.push(frontBolster);

  // Tall plush high-back cushion (reclined comfortably toward -Z)
  const backrest = new THREE.BoxGeometry(0.46, 0.56, 0.12);
  backrest.rotateX(-0.16);
  backrest.translate(0, 0.72, -0.18);
  parts.push(backrest);

  // Subtle side wings on backrest for plush theater comfort
  for (const side of [-1, 1]) {
    const bolster = new THREE.BoxGeometry(0.06, 0.48, 0.11);
    bolster.rotateX(-0.16);
    bolster.translate(side * 0.21, 0.71, -0.14);
    parts.push(bolster);
  }

  // Soft pillow headrest cap
  const headrest = new THREE.CylinderGeometry(0.065, 0.065, 0.40, 10);
  headrest.rotateZ(Math.PI / 2);
  headrest.translate(0, 1.00, -0.22);
  parts.push(headrest);

  const merged = mergeGeometries(parts, false);
  for (const p of parts) p.dispose();
  if (!merged) throw new Error('Failed to merge plush seat shell geometry');
  merged.computeVertexNormals();
  return merged;
}

function createPlushSeatFrameGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  // Left & right side pedestals / upholstered armrest panels
  for (const side of [-1, 1]) {
    const panel = new THREE.BoxGeometry(0.065, 0.58, 0.46);
    panel.translate(side * 0.265, 0.29, 0.02);
    parts.push(panel);

    // Sleek wood/brass armrest cap + cupholder bump
    const cap = new THREE.BoxGeometry(0.085, 0.045, 0.44);
    cap.translate(side * 0.265, 0.59, 0.06);
    parts.push(cap);
  }

  // Solid base riser plinth
  const base = new THREE.BoxGeometry(0.24, 0.36, 0.24);
  base.translate(0, 0.18, -0.02);
  parts.push(base);

  const merged = mergeGeometries(parts, false);
  for (const p of parts) p.dispose();
  if (!merged) throw new Error('Failed to merge plush seat frame geometry');
  merged.computeVertexNormals();
  return merged;
}

export function buildSeatSystem(seats: SeatData[]): SeatSystem {
  const group = new THREE.Group();
  group.name = 'TheaterSeatsGroup';

  const shellGeo = createPlushSeatShellGeometry();
  const frameGeo = createPlushSeatFrameGeometry();

  // Velvety matte finish for plush fabric cinema seats
  const shellMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.78,
    metalness: 0.06,
  });

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x1a1514,
    roughness: 0.52,
    metalness: 0.38,
  });

  const count = seats.length;
  const hitMesh = new THREE.InstancedMesh(shellGeo, shellMat, count);
  hitMesh.name = 'SeatsInstanced';
  hitMesh.castShadow = false;
  hitMesh.receiveShadow = true;

  const baseMesh = new THREE.InstancedMesh(frameGeo, frameMat, count);
  baseMesh.name = 'SeatFramesInstanced';
  baseMesh.castShadow = false;
  baseMesh.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const s = seats[i];
    const scaleXZ = s.tier === 'balcony' ? 1.12 : s.tier === 'silver' ? 1.0 : 1.02;
    const scaleY = s.tier === 'balcony' ? 1.06 : 1.0;

    dummy.position.set(s.position[0], s.position[1], s.position[2]);
    dummy.rotation.set(0, s.rotationY, 0);
    dummy.scale.set(scaleXZ, scaleY, scaleXZ);
    dummy.updateMatrix();

    hitMesh.setMatrixAt(i, dummy.matrix);
    baseMesh.setMatrixAt(i, dummy.matrix);

    if (s.status === 'sold') {
      tmpColor.copy(SEAT_COLORS.sold);
    } else {
      tmpColor.copy(SEAT_COLORS[s.tier]);
      // Subtle row shading variation for crisp architectural rhythm
      const shade = 0.90 + (s.rowNumber % 2) * 0.09;
      tmpColor.multiplyScalar(shade);
    }
    hitMesh.setColorAt(i, tmpColor);
  }

  hitMesh.instanceMatrix.needsUpdate = true;
  baseMesh.instanceMatrix.needsUpdate = true;
  if (hitMesh.instanceColor) hitMesh.instanceColor.needsUpdate = true;

  group.add(baseMesh);
  group.add(hitMesh);

  const dimColor = new THREE.Color('#211d24');

  const updateColors = (
    allSeats: SeatData[],
    selectedIds: Set<string>,
    hoveredSeatIdx: number | null,
    hoveredSectionId: string | null,
    activeTierFilter: TierId | null
  ) => {
    for (let i = 0; i < allSeats.length; i++) {
      const s = allSeats[i];

      if (selectedIds.has(s.id)) {
        tmpColor.copy(SEAT_COLORS.selected);
      } else if (i === hoveredSeatIdx) {
        tmpColor.copy(SEAT_COLORS.hover);
      } else if (hoveredSectionId && s.sectionId === hoveredSectionId && s.status !== 'sold') {
        tmpColor.copy(SEAT_COLORS.hoverSection);
        const shade = 0.90 + (s.rowNumber % 2) * 0.08;
        tmpColor.multiplyScalar(shade);
      } else if (s.status === 'sold') {
        tmpColor.copy(SEAT_COLORS.sold);
      } else if (activeTierFilter && s.tier !== activeTierFilter) {
        tmpColor.copy(dimColor);
      } else {
        tmpColor.copy(SEAT_COLORS[s.tier]);
        const shade = 0.90 + (s.rowNumber % 2) * 0.09;
        tmpColor.multiplyScalar(shade);
      }

      hitMesh.setColorAt(i, tmpColor);
    }
    if (hitMesh.instanceColor) hitMesh.instanceColor.needsUpdate = true;
  };

  const setSingleSeatHighlight = (idx: number, color: THREE.Color) => {
    hitMesh.setColorAt(idx, color);
    if (hitMesh.instanceColor) hitMesh.instanceColor.needsUpdate = true;
  };

  return { group, hitMesh, baseMesh, updateColors, setSingleSeatHighlight };
}
