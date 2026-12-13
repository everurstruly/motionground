export interface Campus {
  id: string;
  name: string;
  slug: string;
}

export interface Hub {
  id: string;
  campus_id: string;
  name: string;
  active_queues: number;
  lat: number;
  lng: number;
}

export interface Spot {
  id: string;
  hub_id: string;
  name: string;
  category: string;
  qr_slug: string;
  menu_images: string[];
  rating: number;
  review_count: number;
  top_products: string[];
  price_range: string;
  tags: string[];
  hours: import('./business-hours').WeeklyHours;
}

export interface QueueMember {
  id: string;
  user_id: string;
  name: string;
  avatar: string;
  arrival_confirmed: boolean;
  status: 'active' | 'no_show';
  waitDeadline?: string;
}

export type VehicleType = 'motorcycle' | 'tricycle' | 'sedan' | 'minivan' | 'bus';

export interface VehicleOption {
  value: VehicleType;
  label: string;
  standardLabel: string;
  maxSeats: number;
  defaultFare: number;
}

export const VEHICLE_OPTIONS: VehicleOption[] = [
  { value: 'motorcycle', label: 'Bike', standardLabel: 'Motorcycle', maxSeats: 2, defaultFare: 300 },
  { value: 'tricycle', label: 'Keke', standardLabel: 'Tricycle', maxSeats: 3, defaultFare: 600 },
  { value: 'sedan', label: 'Cab', standardLabel: 'Sedan', maxSeats: 4, defaultFare: 1200 },
  { value: 'minivan', label: 'Minibus', standardLabel: 'Minivan', maxSeats: 5, defaultFare: 1000 },
  { value: 'bus', label: 'Bus', standardLabel: 'Bus', maxSeats: 7, defaultFare: 1400 },
];

export const VEHICLE_META: Record<VehicleType, VehicleOption> = {
  motorcycle: VEHICLE_OPTIONS[0],
  tricycle: VEHICLE_OPTIONS[1],
  sedan: VEHICLE_OPTIONS[2],
  minivan: VEHICLE_OPTIONS[3],
  bus: VEHICLE_OPTIONS[4],
};

export function normalizeVehicleType(value?: string | null): VehicleType {
  switch (value) {
    case 'motorcycle':
    case 'bike':
      return 'motorcycle';
    case 'tricycle':
    case 'keke':
    case 'comfort':
      return 'tricycle';
    case 'sedan':
    case 'cab':
      return 'sedan';
    case 'minivan':
    case 'minibus':
    case 'shuttle':
      return 'minivan';
    case 'bus':
      return 'bus';
    default:
      return 'sedan';
  }
}

export function getQueueVehicle(queue: { vehicle_type?: string; comfort_tier?: string }): VehicleType {
  return normalizeVehicleType(queue.vehicle_type ?? queue.comfort_tier);
}

export function getVehicleLabel(
  value?: string | null,
  namingMode: 'local' | 'standard' = 'local'
): string {
  const meta = VEHICLE_META[normalizeVehicleType(value)];
  return namingMode === 'standard' ? meta.standardLabel : meta.label;
}

export function getVehicleMaxSeats(value?: string | null, customMaxSeats?: number): number {
  if (typeof customMaxSeats === 'number' && customMaxSeats >= 2) {
    return customMaxSeats;
  }
  return VEHICLE_META[normalizeVehicleType(value)].maxSeats;
}

export interface RideQueue {
  id: string;
  origin_hub_id: string;
  dest_hub_id: string;
  captain_id: string;
  captain_name: string;
  captain_reliability: number;
  vehicle_type: VehicleType;
  max_seats?: number;
  status: 'OPEN' | 'FULL' | 'LOCKED' | 'DEPARTED' | 'EXPIRED' | 'CANCELLED';
  created_at: string;
  members: QueueMember[];
  total_cost: number;
  destination_name: string;
  origin_name: string;
}

export interface Review {
  id: string;
  user_name: string;
  rating: number;
  text: string;
  created_at: string;
  reactions: Record<string, number>;
  attributes: { attribute: string; score: number }[];
  satisfaction_level: 'disappointed' | 'neutral' | 'satisfied' | 'delighted';
  business_status?: 'open' | 'closed' | 'busy';
  points_earned: number;
}

export interface TrackedVehicle {
  id: string;
  lat: number;
  lng: number;
  heading: number;
  speed: number; // km/h
  passengers: { id: string; name: string }[];
  destination: string;
  updatedAt: string;
}

export const campuses: Campus[] = [
  { id: 'c1', name: 'Federal University of Technology, Akure', slug: 'futa' },
  { id: 'c2', name: 'University of Lagos', slug: 'unilag' },
];

export const hubs: Hub[] = [
  { id: 'h1', campus_id: 'c1', name: 'South Gate', active_queues: 3, lat: 7.2995, lng: 5.1395 },
  { id: 'h2', campus_id: 'c1', name: 'North Gate', active_queues: 1, lat: 7.3050, lng: 5.1390 },
  { id: 'h3', campus_id: 'c1', name: 'Main Cafeteria', active_queues: 0, lat: 7.3065, lng: 5.1410 },
  { id: 'h4', campus_id: 'c2', name: 'Main Gate', active_queues: 2, lat: 7.3010, lng: 5.1350 },
];

export const spots: Spot[] = [
  {
    id: 's1', hub_id: 'h1', name: 'Mama T Kitchen', category: 'Food',
    qr_slug: 'mama-t-kitchen', menu_images: [], rating: 4.5, review_count: 23,
    top_products: ['Jollof Rice', 'Fried Chicken', 'Plantain'], price_range: '₦200 – ₦1,500',
    tags: ['Student favorite', 'Fast service', 'Large portions'],
    hours: {
      monday: { open: '08:00', close: '20:00' },
      tuesday: { open: '08:00', close: '20:00' },
      wednesday: { open: '08:00', close: '20:00' },
      thursday: { open: '08:00', close: '20:00' },
      friday: { open: '08:00', close: '20:00' },
      saturday: { open: '09:00', close: '18:00' },
    },
  },
  {
    id: 's2', hub_id: 'h1', name: 'PrintHub Express', category: 'Services',
    qr_slug: 'printhub-express', menu_images: [], rating: 4.2, review_count: 15,
    top_products: ['A4 Printing', 'Binding', 'Lamination'], price_range: '₦50 – ₦2,000',
    tags: ['Quick turnaround', 'Reliable', 'Affordable'],
    hours: {
      monday: { open: '07:00', close: '22:00' },
      tuesday: { open: '07:00', close: '22:00' },
      wednesday: { open: '07:00', close: '22:00' },
      thursday: { open: '07:00', close: '22:00' },
      friday: { open: '07:00', close: '22:00' },
      saturday: { open: '08:00', close: '20:00' },
      sunday: { open: '10:00', close: '18:00' },
    },
  },
  {
    id: 's3', hub_id: 'h2', name: 'Chicken Republic', category: 'Food',
    qr_slug: 'chicken-republic', menu_images: [], rating: 3.8, review_count: 41,
    top_products: ['Chicken & Chips', 'Burger', 'Rice Bowl'], price_range: '₦800 – ₦3,500',
    tags: ['Brand name', 'AC seating', 'Consistent quality'],
    hours: {
      monday: { open: '10:00', close: '21:00' },
      tuesday: { open: '10:00', close: '21:00' },
      wednesday: { open: '10:00', close: '21:00' },
      thursday: { open: '10:00', close: '21:00' },
      friday: { open: '10:00', close: '22:00' },
      saturday: { open: '10:00', close: '22:00' },
      sunday: { open: '11:00', close: '21:00' },
    },
  },
];

const now = Date.now();
const tenMinAgo = new Date(now - 60 * 1000).toISOString();

export const queues: RideQueue[] = [
  {
    id: 'q1', origin_hub_id: 'h1', dest_hub_id: 'h2', captain_id: 'u1',
    captain_name: 'Chidi A.', captain_reliability: 4.8,
    vehicle_type: 'tricycle', status: 'OPEN', created_at: tenMinAgo,
    total_cost: 600, destination_name: 'North Gate', origin_name: 'South Gate',
    members: [
      { id: 'm1', user_id: 'u1', name: 'Chidi A.', avatar: '', arrival_confirmed: false, status: 'active', waitDeadline: new Date(now + 5 * 60 * 1000).toISOString() },
      { id: 'm2', user_id: 'u2', name: 'Aisha B.', avatar: '', arrival_confirmed: false, status: 'active', waitDeadline: new Date(now + 2 * 60 * 1000).toISOString() },
    ],
  },
  {
    id: 'q2', origin_hub_id: 'h1', dest_hub_id: 'h3', captain_id: 'u3',
    captain_name: 'Emeka O.', captain_reliability: 4.5,
    vehicle_type: 'motorcycle', status: 'OPEN', created_at: tenMinAgo,
    total_cost: 300, destination_name: 'Main Cafeteria', origin_name: 'South Gate',
    members: [
      { id: 'm3', user_id: 'u3', name: 'Emeka O.', avatar: '', arrival_confirmed: false, status: 'active', waitDeadline: new Date(now + 4 * 60 * 1000).toISOString() },
    ],
  },
  {
    id: 'q3', origin_hub_id: 'h1', dest_hub_id: 'h4', captain_id: 'u4',
    captain_name: 'Funke D.', captain_reliability: 5.0,
    vehicle_type: 'sedan', status: 'FULL', created_at: tenMinAgo,
    total_cost: 1600, destination_name: 'Main Gate (UNILAG)', origin_name: 'South Gate',
    members: [
      { id: 'm4', user_id: 'u4', name: 'Funke D.', avatar: '', arrival_confirmed: true, status: 'active' },
      { id: 'm5', user_id: 'u5', name: 'Bola K.', avatar: '', arrival_confirmed: false, status: 'active' },
      { id: 'm6', user_id: 'u6', name: 'Sade M.', avatar: '', arrival_confirmed: true, status: 'active' },
      { id: 'm7', user_id: 'u7', name: 'Tunde R.', avatar: '', arrival_confirmed: false, status: 'active' },
    ],
  },
  {
    id: 'q4', origin_hub_id: 'h1', dest_hub_id: 'h4', captain_id: 'u8',
    captain_name: 'Kemi L.', captain_reliability: 4.3,
    vehicle_type: 'sedan', status: 'OPEN', created_at: tenMinAgo,
    total_cost: 1600, destination_name: 'Main Gate (UNILAG)', origin_name: 'South Gate',
    members: [
      { id: 'm8', user_id: 'u8', name: 'Kemi L.', avatar: '', arrival_confirmed: true, status: 'active', waitDeadline: new Date(now + 7 * 60 * 1000).toISOString() },
      { id: 'm9', user_id: 'u9', name: 'Dayo P.', avatar: '', arrival_confirmed: false, status: 'active', waitDeadline: new Date(now + 1 * 60 * 1000).toISOString() },
      { id: 'm10', user_id: 'u10', name: 'Yemi S.', avatar: '', arrival_confirmed: true, status: 'active', waitDeadline: new Date(now + 3 * 60 * 1000).toISOString() },
    ],
  },
  {
    id: 'q5', origin_hub_id: 'h1', dest_hub_id: 'h2', captain_id: 'u11',
    captain_name: 'Ngozi W.', captain_reliability: 4.9,
    vehicle_type: 'tricycle', status: 'FULL', created_at: tenMinAgo,
    total_cost: 750, destination_name: 'North Gate', origin_name: 'South Gate',
    members: [
      { id: 'm11', user_id: 'u11', name: 'Ngozi W.', avatar: '', arrival_confirmed: true, status: 'active' },
      { id: 'm12', user_id: 'u12', name: 'Olu F.', avatar: '', arrival_confirmed: true, status: 'active' },
      { id: 'm13', user_id: 'u13', name: 'Ada C.', avatar: '', arrival_confirmed: false, status: 'active' },
    ],
  },
  {
    id: 'q6', origin_hub_id: 'h1', dest_hub_id: 'h3', captain_id: 'u14',
    captain_name: 'Jide M.', captain_reliability: 2.8,
    vehicle_type: 'minivan', status: 'OPEN', created_at: tenMinAgo,
    total_cost: 1000, destination_name: 'Main Cafeteria', origin_name: 'South Gate',
    members: [
      { id: 'm14', user_id: 'u14', name: 'Jide M.', avatar: '', arrival_confirmed: false, status: 'active', waitDeadline: new Date(now + 8 * 60 * 1000).toISOString() },
    ],
  },
  // --- Rides from North Gate (h2) — not near if user is at South Gate ---
  {
    id: 'q7', origin_hub_id: 'h2', dest_hub_id: 'h1', captain_id: 'u15',
    captain_name: 'Zainab H.', captain_reliability: 4.6,
    vehicle_type: 'tricycle', status: 'OPEN', created_at: tenMinAgo,
    total_cost: 600, destination_name: 'South Gate', origin_name: 'North Gate',
    members: [
      { id: 'm15', user_id: 'u15', name: 'Zainab H.', avatar: '', arrival_confirmed: true, status: 'active', waitDeadline: new Date(now + 6 * 60 * 1000).toISOString() },
      { id: 'm16', user_id: 'u16', name: 'Uche N.', avatar: '', arrival_confirmed: false, status: 'active', waitDeadline: new Date(now + 2 * 60 * 1000).toISOString() },
    ],
  },
  {
    id: 'q9', origin_hub_id: 'h2', dest_hub_id: 'h4', captain_id: 'u18',
    captain_name: 'Amara E.', captain_reliability: 4.4,
    vehicle_type: 'sedan', status: 'OPEN', created_at: tenMinAgo,
    total_cost: 2000, destination_name: 'Main Gate (UNILAG)', origin_name: 'North Gate',
    members: [
      { id: 'm18', user_id: 'u18', name: 'Amara E.', avatar: '', arrival_confirmed: false, status: 'active', waitDeadline: new Date(now + 5 * 60 * 1000).toISOString() },
      { id: 'm19', user_id: 'u19', name: 'Seyi K.', avatar: '', arrival_confirmed: true, status: 'active', waitDeadline: new Date(now + 4 * 60 * 1000).toISOString() },
    ],
  },
  // --- Rides from Main Cafeteria (h3) ---
  {
    id: 'q10', origin_hub_id: 'h3', dest_hub_id: 'h1', captain_id: 'u20',
    captain_name: 'Ife O.', captain_reliability: 3.9,
    vehicle_type: 'minivan', status: 'OPEN', created_at: tenMinAgo,
    total_cost: 1000, destination_name: 'South Gate', origin_name: 'Main Cafeteria',
    members: [
      { id: 'm20', user_id: 'u20', name: 'Ife O.', avatar: '', arrival_confirmed: false, status: 'active', waitDeadline: new Date(now + 6 * 60 * 1000).toISOString() },
    ],
  },
  // --- Rides from Main Gate UNILAG (h4) ---
  {
    id: 'q11', origin_hub_id: 'h4', dest_hub_id: 'h1', captain_id: 'u21',
    captain_name: 'Lanre B.', captain_reliability: 4.7,
    vehicle_type: 'sedan', status: 'OPEN', created_at: tenMinAgo,
    total_cost: 1600, destination_name: 'South Gate', origin_name: 'Main Gate (UNILAG)',
    members: [
      { id: 'm21', user_id: 'u21', name: 'Lanre B.', avatar: '', arrival_confirmed: true, status: 'active', waitDeadline: new Date(now + 9 * 60 * 1000).toISOString() },
      { id: 'm22', user_id: 'u22', name: 'Tolu A.', avatar: '', arrival_confirmed: false, status: 'active', waitDeadline: new Date(now + 3 * 60 * 1000).toISOString() },
      { id: 'm23', user_id: 'u23', name: 'Bimpe F.', avatar: '', arrival_confirmed: true, status: 'active', waitDeadline: new Date(now + 5 * 60 * 1000).toISOString() },
    ],
  },
  {
    id: 'q8', origin_hub_id: 'h1', dest_hub_id: 'h4', captain_id: 'u17',
    captain_name: 'Tobi A.', captain_reliability: 4.1,
    vehicle_type: 'bus', status: 'OPEN', created_at: tenMinAgo,
    total_cost: 1400, destination_name: 'Main Gate (UNILAG)', origin_name: 'South Gate',
    members: [
      { id: 'm17', user_id: 'u17', name: 'Tobi A.', avatar: '', arrival_confirmed: false, status: 'active', waitDeadline: new Date(now + 5 * 60 * 1000).toISOString() },
    ],
  },
  // ===== TEST SCENARIOS =====
  // 1. FULL ride you're part of (sedan 4/4) — test confirm arrival flow
  {
    id: 'q-test-full', origin_hub_id: 'h1', dest_hub_id: 'h2', captain_id: 'u30',
    captain_name: 'Ayo G.', captain_reliability: 4.7,
    vehicle_type: 'sedan', status: 'FULL', created_at: tenMinAgo,
    total_cost: 1200, destination_name: 'North Gate', origin_name: 'South Gate',
    members: [
      { id: 'mt1', user_id: 'u30', name: 'Ayo G.', avatar: '', arrival_confirmed: true, status: 'active' },
      { id: 'mt2', user_id: 'u-current', name: 'You', avatar: '', arrival_confirmed: false, status: 'active' },
      { id: 'mt3', user_id: 'u31', name: 'Kola J.', avatar: '', arrival_confirmed: true, status: 'active' },
      { id: 'mt4', user_id: 'u32', name: 'Shade T.', avatar: '', arrival_confirmed: false, status: 'active' },
    ],
  },
  // 2. OPEN ride 3/4 seats — join to trigger FULL
  {
    id: 'q-test-almost', origin_hub_id: 'h1', dest_hub_id: 'h4', captain_id: 'u33',
    captain_name: 'Dami R.', captain_reliability: 4.2,
    vehicle_type: 'sedan', status: 'OPEN', created_at: tenMinAgo,
    total_cost: 1600, destination_name: 'Main Gate (UNILAG)', origin_name: 'South Gate',
    members: [
      { id: 'mt5', user_id: 'u33', name: 'Dami R.', avatar: '', arrival_confirmed: true, status: 'active', waitDeadline: new Date(now + 8 * 60 * 1000).toISOString() },
      { id: 'mt6', user_id: 'u34', name: 'Nneka U.', avatar: '', arrival_confirmed: false, status: 'active', waitDeadline: new Date(now + 6 * 60 * 1000).toISOString() },
      { id: 'mt7', user_id: 'u35', name: 'Femi B.', avatar: '', arrival_confirmed: true, status: 'active', waitDeadline: new Date(now + 4 * 60 * 1000).toISOString() },
    ],
  },
  // 3. OPEN ride — your wait timer expires in ~30s
  {
    id: 'q-test-expiring', origin_hub_id: 'h1', dest_hub_id: 'h3', captain_id: 'u36',
    captain_name: 'Obinna C.', captain_reliability: 4.0,
    vehicle_type: 'tricycle', status: 'OPEN', created_at: tenMinAgo,
    total_cost: 600, destination_name: 'Main Cafeteria', origin_name: 'South Gate',
    members: [
      { id: 'mt8', user_id: 'u36', name: 'Obinna C.', avatar: '', arrival_confirmed: false, status: 'active', waitDeadline: new Date(now + 5 * 60 * 1000).toISOString() },
      { id: 'mt9', user_id: 'u-current', name: 'You', avatar: '', arrival_confirmed: false, status: 'active', waitDeadline: new Date(now + 30 * 1000).toISOString() },
    ],
  },
  // 4. OPEN ride — you're the captain (tricycle 2/3)
  {
    id: 'q-test-captain', origin_hub_id: 'h1', dest_hub_id: 'h2', captain_id: 'u-current',
    captain_name: 'You', captain_reliability: 4.5,
    vehicle_type: 'tricycle', status: 'OPEN', created_at: tenMinAgo,
    total_cost: 750, destination_name: 'North Gate', origin_name: 'South Gate',
    members: [
      { id: 'mt10', user_id: 'u-current', name: 'You', avatar: '', arrival_confirmed: true, status: 'active', waitDeadline: new Date(now + 10 * 60 * 1000).toISOString() },
      { id: 'mt11', user_id: 'u37', name: 'Wale N.', avatar: '', arrival_confirmed: false, status: 'active', waitDeadline: new Date(now + 3 * 60 * 1000).toISOString() },
    ],
  },
  // 5. Minivan ride at other hub (h2) — 2/5 seats
  {
    id: 'q-test-minivan', origin_hub_id: 'h2', dest_hub_id: 'h1', captain_id: 'u38',
    captain_name: 'Chioma A.', captain_reliability: 4.8,
    vehicle_type: 'minivan', status: 'OPEN', created_at: tenMinAgo,
    total_cost: 1000, destination_name: 'South Gate', origin_name: 'North Gate',
    members: [
      { id: 'mt12', user_id: 'u38', name: 'Chioma A.', avatar: '', arrival_confirmed: true, status: 'active', waitDeadline: new Date(now + 7 * 60 * 1000).toISOString() },
      { id: 'mt13', user_id: 'u39', name: 'Gbenga F.', avatar: '', arrival_confirmed: false, status: 'active', waitDeadline: new Date(now + 5 * 60 * 1000).toISOString() },
    ],
  },
];

export const rideHistory: RideQueue[] = [
  {
    id: 'rh1', origin_hub_id: 'h1', dest_hub_id: 'h2', captain_id: 'u1',
    captain_name: 'Chidi A.', captain_reliability: 4.8,
    vehicle_type: 'tricycle', status: 'DEPARTED', created_at: '2026-03-06T14:30:00Z',
    total_cost: 600, destination_name: 'North Gate', origin_name: 'South Gate',
    members: [
      { id: 'rh-m1', user_id: 'current-user', name: 'You', avatar: '', arrival_confirmed: true, status: 'active' },
      { id: 'rh-m2', user_id: 'u1', name: 'Chidi A.', avatar: '', arrival_confirmed: true, status: 'active' },
      { id: 'rh-m3', user_id: 'u2', name: 'Aisha B.', avatar: '', arrival_confirmed: true, status: 'active' },
    ],
  },
  {
    id: 'rh2', origin_hub_id: 'h1', dest_hub_id: 'h4', captain_id: 'u4',
    captain_name: 'Funke D.', captain_reliability: 5.0,
    vehicle_type: 'sedan', status: 'DEPARTED', created_at: '2026-03-05T09:15:00Z',
    total_cost: 2000, destination_name: 'Main Gate (UNILAG)', origin_name: 'South Gate',
    members: [
      { id: 'rh-m4', user_id: 'u4', name: 'Funke D.', avatar: '', arrival_confirmed: true, status: 'active' },
      { id: 'rh-m5', user_id: 'current-user', name: 'You', avatar: '', arrival_confirmed: true, status: 'active' },
    ],
  },
  {
    id: 'rh3', origin_hub_id: 'h2', dest_hub_id: 'h1', captain_id: 'u15',
    captain_name: 'Zainab H.', captain_reliability: 4.6,
    vehicle_type: 'minivan', status: 'EXPIRED', created_at: '2026-03-04T17:45:00Z',
    total_cost: 1000, destination_name: 'South Gate', origin_name: 'North Gate',
    members: [
      { id: 'rh-m6', user_id: 'current-user', name: 'You', avatar: '', arrival_confirmed: false, status: 'active' },
    ],
  },
  {
    id: 'rh4', origin_hub_id: 'h1', dest_hub_id: 'h3', captain_id: 'u14',
    captain_name: 'Jide M.', captain_reliability: 2.8,
    vehicle_type: 'tricycle', status: 'CANCELLED', created_at: '2026-03-03T11:00:00Z',
    total_cost: 600, destination_name: 'Main Cafeteria', origin_name: 'South Gate',
    members: [
      { id: 'rh-m7', user_id: 'u14', name: 'Jide M.', avatar: '', arrival_confirmed: false, status: 'active' },
      { id: 'rh-m8', user_id: 'current-user', name: 'You', avatar: '', arrival_confirmed: false, status: 'active' },
    ],
  },
];

export const reviews: Review[] = [
  { 
    id: 'r1', user_name: 'Bola K.', rating: 5, text: 'Best jollof on campus! Always fresh.', 
    created_at: '2026-03-05', reactions: { '🔥': 12, '👍': 5, '😂': 0, '💯': 8 },
    attributes: [
      { attribute: 'taste', score: 5 },
      { attribute: 'portion_size', score: 5 },
      { attribute: 'value_for_money', score: 4 },
      { attribute: 'service_speed', score: 4 }
    ],
    satisfaction_level: 'delighted',
    business_status: 'open',
    points_earned: 23
  },
  { 
    id: 'r2', user_name: 'Tunde R.', rating: 4, text: 'Good portions, fair prices. Queue can be long.', 
    created_at: '2026-03-04', reactions: { '🔥': 2, '👍': 9, '😂': 3, '💯': 1 },
    attributes: [
      { attribute: 'taste', score: 4 },
      { attribute: 'portion_size', score: 5 },
      { attribute: 'value_for_money', score: 4 },
      { attribute: 'service_speed', score: 2 }
    ],
    satisfaction_level: 'satisfied',
    business_status: 'busy',
    points_earned: 23
  },
  { 
    id: 'r3', user_name: 'Aisha B.', rating: 5, text: 'Mama T never disappoints 🔥', 
    created_at: '2026-03-02', reactions: { '🔥': 18, '👍': 7, '😂': 2, '💯': 14 },
    attributes: [
      { attribute: 'taste', score: 5 },
      { attribute: 'cleanliness', score: 5 },
      { attribute: 'service_speed', score: 5 }
    ],
    satisfaction_level: 'delighted',
    points_earned: 21
  },
];

export function calculateSplit(
  totalCost: number,
  vehicleType?: string,
  _memberCount?: number,
  customMaxSeats?: number
) {
  const maxSeats = getVehicleMaxSeats(vehicleType, customMaxSeats);
  const baseShare = totalCost / maxSeats;
  const captainShare = baseShare * 0.8;
  const remaining = totalCost - captainShare;
  const passengerShare = remaining / (maxSeats - 1);
  return {
    captainShare: Math.round(captainShare),
    passengerShare: Math.round(passengerShare),
    maxSeats,
    baseShare: Math.round(baseShare),
  };
}

export function getQueueStatusColor(status: string) {
  switch (status) {
    case 'OPEN': return 'queue-open';
    case 'FULL': return 'queue-full';
    case 'LOCKED': return 'queue-locked';
    case 'DEPARTED': return 'queue-departed';
    default: return 'muted-foreground';
  }
}

// Leaderboard data
export interface LeaderboardUser {
  id: string;
  name: string;
  points: number;
  level: {
    label: string;
    color: string;
  };
  reviewCount: number;
  rank: number;
}

export const leaderboardUsers: LeaderboardUser[] = [
  {
    id: 'user1',
    name: 'Local Explorer',
    points: 1240,
    level: { label: 'Trusted Reviewer', color: '142 71% 45%' },
    reviewCount: 89,
    rank: 1
  },
  {
    id: 'user2', 
    name: 'Food Critic',
    points: 1180,
    level: { label: 'Trusted Reviewer', color: '142 71% 45%' },
    reviewCount: 72,
    rank: 2
  },
  {
    id: 'user3',
    name: 'Service Scout',
    points: 956,
    level: { label: 'Local Expert', color: '217 91% 60%' },
    reviewCount: 54,
    rank: 3
  },
  {
    id: 'current',
    name: 'You',
    points: 847,
    level: { label: 'Local Expert', color: '217 91% 60%' },
    reviewCount: 42,
    rank: 4
  },
  {
    id: 'user4',
    name: 'Place Hunter',
    points: 723,
    level: { label: 'Local Expert', color: '217 91% 60%' },
    reviewCount: 38,
    rank: 5
  },
  {
    id: 'user5',
    name: 'Review Master',
    points: 689,
    level: { label: 'Local Expert', color: '217 91% 60%' },
    reviewCount: 31,
    rank: 6
  },
  {
    id: 'user6',
    name: 'Community Helper',
    points: 543,
    level: { label: 'Contributor', color: '38 92% 50%' },
    reviewCount: 26,
    rank: 7
  },
  {
    id: 'user7',
    name: 'Spot Finder',
    points: 412,
    level: { label: 'Contributor', color: '38 92% 50%' },
    reviewCount: 19,
    rank: 8
  }
];
