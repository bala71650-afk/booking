import type {
  LightingMood,
  SeatData,
  SectionInfo,
  ShowDate,
  TierId,
  TierMeta,
} from '../types/booking';

export const SHOW_DATES: ShowDate[] = [
  {
    id: 'chennai-prime',
    city: 'Chennai',
    venue: 'PRIYAN MOVIES',
    area: 'Anna Salai',
    eventTitle: 'MADURAI NOCTURNE',
    eventSubtitle: '4K LASER  ·  DOLBY ATMOS',
    label: 'CHENNAI · 6:45 PM',
    date: 'Friday, Dec 20, 2026',
    time: '6:45 PM',
    doors: '6:15 PM',
    format: '4K Atmos · Tamil',
    status: 'Filling Fast',
    themeColor: '#e8a24b',
    accentHex: '#ffbd69',
    seed: 600002,
  },
  {
    id: 'mumbai-night',
    city: 'Mumbai',
    venue: 'Regal Pavilion',
    area: 'Colaba',
    eventTitle: 'BOMBAY VELVET',
    eventSubtitle: 'CLASSIC SCREENING  ·  LIVE SCORE',
    label: 'MUMBAI · 8:30 PM',
    date: 'Saturday, Dec 21, 2026',
    time: '8:30 PM',
    doors: '8:00 PM',
    format: 'Dolby Vision · Hindi',
    status: 'Low Availability',
    themeColor: '#d94862',
    accentHex: '#ff8da1',
    seed: 400001,
  },
  {
    id: 'bengaluru-matinee',
    city: 'Bengaluru',
    venue: 'Natya Auditorium',
    area: 'Indiranagar',
    eventTitle: 'MONSOON RAGA',
    eventSubtitle: 'ACOUSTIC EVENING  ·  558 SEATS',
    label: 'BENGALURU · 4:15 PM',
    date: 'Sunday, Dec 22, 2026',
    time: '4:15 PM',
    doors: '3:45 PM',
    format: 'Live Stage · Acoustic',
    status: 'Available',
    themeColor: '#4da6ff',
    accentHex: '#84c5ff',
    seed: 560038,
  },
];

export const LIGHTING_MOODS: LightingMood[] = [
  {
    id: 'interval',
    name: 'House Warm',
    primary: '#f2a65a',
    secondary: '#a83246',
    haze: '#ffcf96',
    beamOpacity: 0.08,
    sconceIntensity: 1.0,
    houseLight: 1.0,
  },
  {
    id: 'showtime',
    name: 'Showtime',
    primary: '#d98a4e',
    secondary: '#5c2a3a',
    haze: '#d8e4ff',
    beamOpacity: 0.14,
    sconceIntensity: 0.22,
    houseLight: 0.42,
  },
  {
    id: 'premiere',
    name: 'Premiere',
    primary: '#ff5c8a',
    secondary: '#c87cff',
    haze: '#ffbdd4',
    beamOpacity: 0.13,
    sconceIntensity: 0.85,
    houseLight: 0.86,
  },
  {
    id: 'cobalt',
    name: 'Atmos Blue',
    primary: '#4da6ff',
    secondary: '#6bd8ff',
    haze: '#9bd2ff',
    beamOpacity: 0.12,
    sconceIntensity: 0.72,
    houseLight: 0.78,
  },
];

export const TIER_META: Record<TierId, TierMeta> = {
  silver: {
    id: 'silver',
    name: 'Front Stalls · Silver',
    shortName: 'Silver',
    fromPrice: 150,
    maxPrice: 190,
    accentColor: '#98a6bc',
    seatBaseColor: '#465063',
    description: 'Front 4 rows right below the proscenium stage & curved screen.',
    ribbonText: 'SILVER FROM ₹150',
  },
  gold: {
    id: 'gold',
    name: 'Prime Circle · Gold',
    shortName: 'Gold',
    fromPrice: 260,
    maxPrice: 320,
    accentColor: '#e8b36a',
    seatBaseColor: '#8c3543',
    description: 'Eye-level center sweet spot calibrated for Dolby Atmos acoustics.',
    ribbonText: 'GOLD FROM ₹260',
  },
  platinum: {
    id: 'platinum',
    name: 'Executive · Platinum',
    shortName: 'Platinum',
    fromPrice: 320,
    maxPrice: 380,
    accentColor: '#d97b6c',
    seatBaseColor: '#752938',
    description: 'Raised rear stalls with wider legroom & commanding sightlines.',
    ribbonText: 'PLATINUM FROM ₹320',
  },
  balcony: {
    id: 'balcony',
    name: 'Royal Balcony',
    shortName: 'Balcony',
    fromPrice: 420,
    maxPrice: 520,
    accentColor: '#ffcf7d',
    seatBaseColor: '#5e3c2c',
    description: 'Elevated plush mezzanine with panoramic view & brass balustrade.',
    ribbonText: 'ROYAL BALCONY FROM ₹420',
  },
};

export const TIER_ORDER: TierId[] = ['silver', 'gold', 'platinum', 'balcony'];

// Screen/stage focal point (-Z is front of theater)
export const SCREEN_CENTER: [number, number, number] = [0, 5.15, -12.3];
export const STAGE_CENTER: [number, number, number] = [0, 2.2, -10.8];

// Shared theater dimensions (meters) so auditorium geometry matches seats exactly
export const THEATER_DIMS = {
  halfW: 11.8, // 23.6m wide auditorium
  zFrontWall: -14.8,
  zRearWall: 17.6, // 32.4m deep auditorium
  wallHeightFront: 10.6,
  wallHeightRear: 11.2,

  stageZCenter: -11.8,
  stageDepth: 4.8, // -14.2 to -9.4
  stageWidth: 22.6,
  stageHeight: 1.0,

  screenWidth: 15.6,
  screenHeight: 6.7,
  screenBottomY: 2.0,
  screenCenterZ: -12.5,

  // Seating tier dimensions (88 + 208 + 130 + 132 = 558 seats!)
  silver: {
    rows: 4, // A-D (5 + 12 + 5 = 22/row -> 88)
    zStart: -6.4,
    rowStep: 1.02,
    yStart: 0.0,
    rowRise: 0.14,
    seatPitch: 0.66,
    leftSeats: 5,
    centerSeats: 12,
    rightSeats: 5,
    aisleGap: 1.38,
    curveFactor: 0.011,
  },
  gold: {
    rows: 8, // E-L (6 + 14 + 6 = 26/row -> 208)
    zStart: -1.7,
    rowStep: 1.02,
    yStart: 0.72,
    rowRise: 0.24,
    seatPitch: 0.63,
    leftSeats: 6,
    centerSeats: 14,
    rightSeats: 6,
    aisleGap: 1.28,
    curveFactor: 0.0085,
  },
  platinum: {
    rows: 5, // M-Q (6 + 14 + 6 = 26/row -> 130)
    zStart: 6.25,
    rowStep: 1.0,
    yStart: 2.74,
    rowRise: 0.26,
    seatPitch: 0.63,
    leftSeats: 6,
    centerSeats: 14,
    rightSeats: 6,
    aisleGap: 1.28,
    curveFactor: 0.0065,
  },
  balcony: {
    rows: 6, // B-A to B-F (5 + 12 + 5 = 22/row -> 132)
    zStart: 11.45,
    rowStep: 0.98,
    yStart: 6.05,
    rowRise: 0.36,
    seatPitch: 0.68,
    leftSeats: 5,
    centerSeats: 12,
    rightSeats: 5,
    aisleGap: 1.36,
    curveFactor: 0.0055,
  },
  aisleCenterX: 5.05,
};

export const TOTAL_THEATER_CAPACITY = 558;

/**
 * Deterministic pseudo-random generator for reproducible seat availability
 */
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function rowToLetter(idx: number): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return letters[idx] || `R${idx + 1}`;
}

export interface ArenaData {
  seats: SeatData[];
  sections: SectionInfo[];
  sectionMap: Map<string, SectionInfo>;
  tierCounts: Record<TierId, { total: number; available: number }>;
  defaultFeaturedSeats: SeatData[];
  totalCapacity: number;
}

/**
 * Compute gentle curved row position & facing angle toward the curved screen center.
 */
export function getSeatArcPosition(
  xFlat: number,
  zBase: number,
  curveFactor: number
): { x: number; z: number; rotY: number } {
  const z = zBase - (xFlat * xFlat) * curveFactor;
  const targetX = SCREEN_CENTER[0] * 0.2;
  const targetZ = SCREEN_CENTER[2];
  // Chair geometry faces +Z locally, so rotate to point at target
  const rotY = Math.atan2(targetX - xFlat, targetZ - z);
  return { x: xFlat, z, rotY };
}

function computeViewScore(tier: TierId, x: number, z: number, rowOffsetFromSweet: number): number {
  const lateralPenalty = Math.abs(x) * (tier === 'silver' ? 2.1 : 1.35);
  const frontNeckPenalty = z < -4.2 ? (Math.abs(z + 4.2) * 3.8) : 0;
  const distPenalty = Math.max(0, (z - 6.0) * 0.7);
  const tierBase =
    tier === 'gold' ? 98 : tier === 'balcony' ? 94 : tier === 'platinum' ? 93 : 82;
  return Math.max(64, Math.min(99, Math.round(tierBase - lateralPenalty - frontNeckPenalty - distPenalty - Math.abs(rowOffsetFromSweet) * 0.6)));
}

export function generateArenaData(showSeed = 600002): ArenaData {
  const rand = seededRandom(showSeed);
  const seats: SeatData[] = [];
  const sections: SectionInfo[] = [];

  const tierCounts: Record<TierId, { total: number; available: number }> = {
    silver: { total: 0, available: 0 },
    gold: { total: 0, available: 0 },
    platinum: { total: 0, available: 0 },
    balcony: { total: 0, available: 0 },
  };

  type TierConfig = {
    tier: TierId;
    prefix: string;
    labelPrefix: string;
    rowStartIdx: number;
    rowPrefix?: string;
    cfg: typeof THEATER_DIMS.silver;
    baseCenterPrice: number;
    baseWingPrice: number;
    soldBias: number;
    eyeHeight: number;
  };

  const tiers: TierConfig[] = [
    {
      tier: 'silver',
      prefix: 'S',
      labelPrefix: 'Silver',
      rowStartIdx: 0, // A-D
      cfg: THEATER_DIMS.silver,
      baseCenterPrice: 180,
      baseWingPrice: 150,
      soldBias: 0.22,
      eyeHeight: 1.18,
    },
    {
      tier: 'gold',
      prefix: 'G',
      labelPrefix: 'Gold',
      rowStartIdx: 4, // E-L
      cfg: THEATER_DIMS.gold,
      baseCenterPrice: 310,
      baseWingPrice: 260,
      soldBias: 0.44,
      eyeHeight: 1.2,
    },
    {
      tier: 'platinum',
      prefix: 'P',
      labelPrefix: 'Platinum',
      rowStartIdx: 12, // M-Q
      cfg: THEATER_DIMS.platinum,
      baseCenterPrice: 370,
      baseWingPrice: 320,
      soldBias: 0.36,
      eyeHeight: 1.22,
    },
    {
      tier: 'balcony',
      prefix: 'B',
      labelPrefix: 'Balcony',
      rowStartIdx: 0, // BA-BF
      rowPrefix: 'B-',
      cfg: THEATER_DIMS.balcony,
      baseCenterPrice: 510,
      baseWingPrice: 430,
      soldBias: 0.38,
      eyeHeight: 1.26,
    },
  ];

  // Realistic group-booking pattern so sold seats appear in natural pairs/clusters
  const addSectionSeats = (
    tc: TierConfig,
    blockSide: 'left' | 'center' | 'right',
    seatCount: number,
    seatStartNum: number,
    xPositions: number[]
  ) => {
    const sideLabel =
      blockSide === 'left' ? 'Left' : blockSide === 'center' ? 'Center' : 'Right';
    const sideCode = blockSide === 'left' ? 'L' : blockSide === 'center' ? 'C' : 'R';
    const sectionId = `${tc.prefix}${sideCode}`;
    const sectionName = `${tc.labelPrefix} ${sideLabel}`;
    const startIdx = seats.length;

    const sectionPrice =
      blockSide === 'center' ? tc.baseCenterPrice : tc.baseWingPrice;

    for (let r = 0; r < tc.cfg.rows; r++) {
      const rowLabel = `${tc.rowPrefix ?? ''}${rowToLetter(tc.rowStartIdx + r)}`;
      const zBase = tc.cfg.zStart + r * tc.cfg.rowStep;
      const y = tc.cfg.yStart + r * tc.cfg.rowRise;

      // Generate small cluster-sold mask across the row
      const soldMask: boolean[] = new Array(seatCount).fill(false);
      let sCursor = 0;
      const rowPopularity =
        blockSide === 'center' ? tc.soldBias + 0.1 : Math.max(0.08, tc.soldBias - 0.12);

      while (sCursor < seatCount) {
        if (rand() < rowPopularity * 0.62) {
          const groupSize = rand() < 0.55 ? 2 : rand() < 0.85 ? 3 : 1;
          for (let g = 0; g < groupSize && sCursor + g < seatCount; g++) {
            soldMask[sCursor + g] = true;
          }
          sCursor += groupSize + (rand() < 0.45 ? 1 : 0);
        } else {
          sCursor += 1;
        }
      }

      for (let s = 0; s < seatCount; s++) {
        const seatNum = seatStartNum + s;
        const xFlat = xPositions[s];
        const { x, z, rotY } = getSeatArcPosition(xFlat, zBase, tc.cfg.curveFactor);

        // Front-center slight premium inside tier
        const rowBonus =
          tc.tier === 'gold'
            ? r >= 2 && r <= 5 ? 10 : 0
            : tc.tier === 'balcony'
              ? r <= 1 ? 10 : 0
              : tc.tier === 'platinum'
                ? r <= 2 ? 10 : 0
                : r >= 2 ? 10 : 0;

        const price = sectionPrice + rowBonus;
        const status = soldMask[s] ? 'sold' : 'available';
        const viewScore = computeViewScore(tc.tier, x, z, r - tc.cfg.rows * 0.45);

        const lookTarget: [number, number, number] = [
          SCREEN_CENTER[0] + x * 0.08,
          SCREEN_CENTER[1] - (tc.tier === 'silver' ? 0.25 : 0.05),
          SCREEN_CENTER[2],
        ];
        const dirX = Math.sin(rotY);
        const dirZ = Math.cos(rotY);

        seats.push({
          index: seats.length,
          id: `${sectionId}-${rowLabel}-${seatNum}`,
          sectionId,
          sectionName,
          tier: tc.tier,
          rowLabel,
          rowNumber: r + 1,
          seatNumber: seatNum,
          price,
          status,
          position: [x, y, z],
          rotationY: rotY,
          eyePosition: [x + dirX * 0.12, y + tc.eyeHeight, z + dirZ * 0.12],
          lookTarget,
          viewScore,
        });

        tierCounts[tc.tier].total += 1;
        if (status === 'available') tierCounts[tc.tier].available += 1;
      }
    }

    const secSeats = seats.slice(startIdx);
    const avail = secSeats.filter((st) => st.status === 'available').length;
    const avgX = secSeats.reduce((sum, st) => sum + st.position[0], 0) / secSeats.length;
    const avgY = secSeats.reduce((sum, st) => sum + st.position[1], 0) / secSeats.length;
    const avgZ = secSeats.reduce((sum, st) => sum + st.position[2], 0) / secSeats.length;
    const avgView = Math.round(
      secSeats.reduce((sum, st) => sum + st.viewScore, 0) / secSeats.length
    );

    // Camera viewpoint strictly inside the enclosed auditorium behind/above this section
    const camOffsetX = blockSide === 'left' ? 1.8 : blockSide === 'right' ? -1.8 : 0;
    const camPos: [number, number, number] =
      tc.tier === 'platinum'
        ? [Math.max(-9.8, Math.min(9.8, avgX + camOffsetX)), 7.65, 11.55]
        : [
            Math.max(-9.8, Math.min(9.8, avgX + camOffsetX)),
            Math.min(9.45, Math.max(2.1, avgY + (tc.tier === 'balcony' ? 1.95 : 2.85))),
            Math.min(16.1, Math.max(-7.5, avgZ + (tc.tier === 'balcony' ? 2.6 : 4.8))),
          ];

    sections.push({
      id: sectionId,
      name: sectionName,
      tier: tc.tier,
      price: sectionPrice,
      rowCount: tc.cfg.rows,
      seatsPerRow: seatCount,
      availableCount: avail,
      center: [avgX, avgY, avgZ],
      cameraPos: camPos,
      cameraTarget: [avgX * 0.65, avgY + 0.65, avgZ - 1.8],
      viewQuality: avgView,
      blockSide,
    });
  };

  for (const tc of tiers) {
    const { centerSeats, leftSeats, rightSeats, seatPitch, aisleGap } = tc.cfg;
    const centerHalfSpan = ((centerSeats - 1) * seatPitch) / 2;

    const centerX: number[] = [];
    for (let i = 0; i < centerSeats; i++) {
      centerX.push(-centerHalfSpan + i * seatPitch);
    }

    const leftInnerX = -centerHalfSpan - aisleGap - seatPitch * 0.5;
    const leftX: number[] = [];
    for (let i = 0; i < leftSeats; i++) {
      leftX.push(leftInnerX - (leftSeats - 1 - i) * seatPitch);
    }

    const rightInnerX = centerHalfSpan + aisleGap + seatPitch * 0.5;
    const rightX: number[] = [];
    for (let i = 0; i < rightSeats; i++) {
      rightX.push(rightInnerX + i * seatPitch);
    }

    addSectionSeats(tc, 'left', leftSeats, 1, leftX);
    addSectionSeats(tc, 'center', centerSeats, leftSeats + 1, centerX);
    addSectionSeats(tc, 'right', rightSeats, leftSeats + centerSeats + 1, rightX);
  }

  const sectionMap = new Map<string, SectionInfo>();
  for (const s of sections) sectionMap.set(s.id, s);

  const pickBest = (tier: TierId, preferredSection: string, preferredRow: number) =>
    seats.find(
      (s) =>
        s.tier === tier &&
        s.sectionId === preferredSection &&
        s.rowNumber === preferredRow &&
        s.status === 'available'
    ) || seats.find((s) => s.tier === tier && s.status === 'available');

  const defaultFeaturedSeats = [
    pickBest('gold', 'GC', 4),
    pickBest('balcony', 'BC', 2),
    pickBest('platinum', 'PC', 2),
    pickBest('silver', 'SC', 3),
  ].filter((x): x is SeatData => Boolean(x));

  return {
    seats,
    sections,
    sectionMap,
    tierCounts,
    defaultFeaturedSeats,
    totalCapacity: seats.length,
  };
}
