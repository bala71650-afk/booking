export type TierId = 'silver' | 'gold' | 'platinum' | 'balcony';

export type CameraMode = 'overview' | 'section' | 'seat' | 'stage';

export type SeatStatus = 'available' | 'sold' | 'selected' | 'held';

export interface ShowDate {
  id: string;
  city: string;
  venue: string;
  area: string;
  eventTitle: string;
  eventSubtitle: string;
  label: string;
  date: string;
  time: string;
  doors: string;
  format: string;
  status: string;
  themeColor: string;
  accentHex: string;
  seed: number;
}

export interface TierMeta {
  id: TierId;
  name: string;
  shortName: string;
  fromPrice: number;
  maxPrice: number;
  accentColor: string;
  seatBaseColor: string;
  description: string;
  ribbonText: string;
}

export interface SectionInfo {
  id: string;
  name: string;
  tier: TierId;
  price: number;
  rowCount: number;
  seatsPerRow: number;
  availableCount: number;
  center: [number, number, number];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  viewQuality: number; // 0-100
  blockSide: 'left' | 'center' | 'right';
}

export interface SeatData {
  index: number; // InstancedMesh instance index
  id: string; // e.g. "GC-H12"
  sectionId: string;
  sectionName: string;
  tier: TierId;
  rowLabel: string;
  rowNumber: number;
  seatNumber: number;
  price: number;
  status: SeatStatus;
  position: [number, number, number]; // world floor pos of seat
  rotationY: number; // facing angle toward screen
  eyePosition: [number, number, number]; // first-person camera eye pos
  lookTarget: [number, number, number]; // look toward curved screen center
  viewScore: number; // 0-100
}

export interface HoveredInfo {
  seat: SeatData;
  screenX: number;
  screenY: number;
}

export interface LightingMood {
  id: 'interval' | 'showtime' | 'premiere' | 'cobalt';
  name: string;
  primary: string;
  secondary: string;
  haze: string;
  beamOpacity: number;
  sconceIntensity: number;
  houseLight: number;
}

export type BookingStep = 'login' | 'home' | 'showtimes' | 'theater';

export interface ShowTiming {
  id: 'morning' | 'afternoon' | 'night';
  category: 'MORNING SHOW' | 'AFTERNOON SHOW' | 'NIGHT SHOW';
  time: '10:00 AM' | '2:30 PM' | '7:00 PM';
  doors: string;
  screen: 'Screen 1';
  status: string;
  seedOffset: number;
}

export interface Movie {
  id: string;
  title: string;
  genre: string;
  language: string;
  rating: string;
  certificate: string;
  duration: string;
  format: string;
  description: string;
  tagline: string;
  posterUrl: string;
  posterGradient: string;
  posterAccent: string;
  posterSecondary: string;
  posterBadge: string;
  baseSeed: number;
}

export interface BookingConfirmation {
  orderId: string;
  show: ShowDate;
  seats: SeatData[];
  buyerName: string;
  buyerEmail: string;
  total: number;
  timestamp: string;
}
