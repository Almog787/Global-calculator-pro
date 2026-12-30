import distance from '@turf/distance';
import { point } from '@turf/helpers';

export interface AirportRecord {
  iata: string;
  icao: string;
  city: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  elevFt: number;
  tz: string;
}

/**
 * Curated lightweight subset of major international commercial hubs (~5 KB instead of 10 MB full database)
 * to preserve Core Web Vitals and fast PWA precaching.
 */
export const MAJOR_AIRPORTS: AirportRecord[] = [
  { iata: 'TLV', icao: 'LLBG', city: 'Tel Aviv', name: 'Ben Gurion International', country: 'Israel', lat: 32.0114, lng: 34.8867, elevFt: 135, tz: 'Asia/Jerusalem' },
  { iata: 'JFK', icao: 'KJFK', city: 'New York', name: 'John F. Kennedy International', country: 'United States', lat: 40.6413, lng: -73.7781, elevFt: 13, tz: 'America/New_York' },
  { iata: 'EWR', icao: 'KEWR', city: 'Newark / NYC', name: 'Newark Liberty International', country: 'United States', lat: 40.6895, lng: -74.1745, elevFt: 18, tz: 'America/New_York' },
  { iata: 'LAX', icao: 'KLAX', city: 'Los Angeles', name: 'Los Angeles International', country: 'United States', lat: 33.9416, lng: -118.4085, elevFt: 125, tz: 'America/Los_Angeles' },
  { iata: 'SFO', icao: 'KSFO', city: 'San Francisco', name: 'San Francisco International', country: 'United States', lat: 37.6213, lng: -122.379, elevFt: 13, tz: 'America/Los_Angeles' },
  { iata: 'ORD', icao: 'KORD', city: 'Chicago', name: "O'Hare International", country: 'United States', lat: 41.9742, lng: -87.9073, elevFt: 672, tz: 'America/Chicago' },
  { iata: 'MIA', icao: 'KMIA', city: 'Miami', name: 'Miami International', country: 'United States', lat: 25.7959, lng: -80.287, elevFt: 8, tz: 'America/New_York' },
  { iata: 'BOS', icao: 'KBOS', city: 'Boston', name: 'Logan International', country: 'United States', lat: 42.3656, lng: -71.0096, elevFt: 19, tz: 'America/New_York' },
  { iata: 'ATL', icao: 'KATL', city: 'Atlanta', name: 'Hartsfield-Jackson Atlanta', country: 'United States', lat: 33.6407, lng: -84.4277, elevFt: 1026, tz: 'America/New_York' },
  { iata: 'DFW', icao: 'KDFW', city: 'Dallas', name: 'Dallas/Fort Worth International', country: 'United States', lat: 32.8998, lng: -97.0403, elevFt: 607, tz: 'America/Chicago' },
  { iata: 'YYZ', icao: 'CYYZ', city: 'Toronto', name: 'Toronto Pearson International', country: 'Canada', lat: 43.6777, lng: -79.6248, elevFt: 569, tz: 'America/Toronto' },
  { iata: 'MEX', icao: 'MMMX', city: 'Mexico City', name: 'Benito Juárez International', country: 'Mexico', lat: 19.4363, lng: -99.0721, elevFt: 7316, tz: 'America/Mexico_City' },
  { iata: 'GRU', icao: 'SBGR', city: 'São Paulo', name: 'Guarulhos International', country: 'Brazil', lat: -23.4356, lng: -46.4731, elevFt: 2461, tz: 'America/Sao_Paulo' },
  { iata: 'EZE', icao: 'SAEZ', city: 'Buenos Aires', name: 'Ezeiza International', country: 'Argentina', lat: -34.8222, lng: -58.5358, elevFt: 67, tz: 'America/Argentina/Buenos_Aires' },
  { iata: 'LHR', icao: 'EGLL', city: 'London', name: 'Heathrow Airport', country: 'United Kingdom', lat: 51.47, lng: -0.4543, elevFt: 83, tz: 'Europe/London' },
  { iata: 'CDG', icao: 'LFPG', city: 'Paris', name: 'Charles de Gaulle', country: 'France', lat: 49.0097, lng: 2.5479, elevFt: 392, tz: 'Europe/Paris' },
  { iata: 'AMS', icao: 'EHAM', city: 'Amsterdam', name: 'Schiphol Airport', country: 'Netherlands', lat: 52.3105, lng: 4.7683, elevFt: -11, tz: 'Europe/Amsterdam' },
  { iata: 'FRA', icao: 'EDDF', city: 'Frankfurt', name: 'Frankfurt Airport', country: 'Germany', lat: 50.0379, lng: 8.5622, elevFt: 364, tz: 'Europe/Berlin' },
  { iata: 'BER', icao: 'EDDB', city: 'Berlin', name: 'Berlin Brandenburg', country: 'Germany', lat: 52.3667, lng: 13.5033, elevFt: 157, tz: 'Europe/Berlin' },
  { iata: 'MUC', icao: 'EDDM', city: 'Munich', name: 'Munich Airport', country: 'Germany', lat: 48.3538, lng: 11.7861, elevFt: 1487, tz: 'Europe/Berlin' },
  { iata: 'MAD', icao: 'LEMD', city: 'Madrid', name: 'Adolfo Suárez Madrid-Barajas', country: 'Spain', lat: 40.4983, lng: -3.5676, elevFt: 2000, tz: 'Europe/Madrid' },
  { iata: 'BCN', icao: 'LEBL', city: 'Barcelona', name: 'El Prat Airport', country: 'Spain', lat: 41.2974, lng: 2.0833, elevFt: 12, tz: 'Europe/Madrid' },
  { iata: 'FCO', icao: 'LIRF', city: 'Rome', name: 'Leonardo da Vinci Fiumicino', country: 'Italy', lat: 41.8003, lng: 12.2389, elevFt: 15, tz: 'Europe/Rome' },
  { iata: 'MXP', icao: 'LIMC', city: 'Milan', name: 'Malpensa Airport', country: 'Italy', lat: 45.6301, lng: 8.7231, elevFt: 768, tz: 'Europe/Rome' },
  { iata: 'ZRH', icao: 'LSZH', city: 'Zurich', name: 'Zurich Airport', country: 'Switzerland', lat: 47.4647, lng: 8.5492, elevFt: 1416, tz: 'Europe/Zurich' },
  { iata: 'VIE', icao: 'LOWW', city: 'Vienna', name: 'Vienna International', country: 'Austria', lat: 48.1103, lng: 16.5697, elevFt: 600, tz: 'Europe/Vienna' },
  { iata: 'ATH', icao: 'LGAV', city: 'Athens', name: 'Eleftherios Venizelos', country: 'Greece', lat: 37.9364, lng: 23.9445, elevFt: 308, tz: 'Europe/Athens' },
  { iata: 'LCA', icao: 'LCLK', city: 'Larnaca', name: 'Larnaca International', country: 'Cyprus', lat: 34.8751, lng: 33.6249, elevFt: 8, tz: 'Asia/Nicosia' },
  { iata: 'IST', icao: 'LTFM', city: 'Istanbul', name: 'Istanbul Airport', country: 'Turkey', lat: 41.2753, lng: 28.7519, elevFt: 325, tz: 'Europe/Istanbul' },
  { iata: 'LIS', icao: 'LPPT', city: 'Lisbon', name: 'Humberto Delgado Airport', country: 'Portugal', lat: 38.7742, lng: -9.1342, elevFt: 374, tz: 'Europe/Lisbon' },
  { iata: 'PRG', icao: 'LKPR', city: 'Prague', name: 'Václav Havel Airport', country: 'Czechia', lat: 50.1008, lng: 14.26, elevFt: 1247, tz: 'Europe/Prague' },
  { iata: 'BUD', icao: 'LHBP', city: 'Budapest', name: 'Ferenc Liszt International', country: 'Hungary', lat: 47.4369, lng: 19.2556, elevFt: 495, tz: 'Europe/Budapest' },
  { iata: 'WAW', icao: 'EPWA', city: 'Warsaw', name: 'Warsaw Chopin Airport', country: 'Poland', lat: 52.1657, lng: 20.9671, elevFt: 362, tz: 'Europe/Warsaw' },
  { iata: 'CPH', icao: 'EKCH', city: 'Copenhagen', name: 'Copenhagen Airport', country: 'Denmark', lat: 55.618, lng: 12.656, elevFt: 17, tz: 'Europe/Copenhagen' },
  { iata: 'DXB', icao: 'OMDB', city: 'Dubai', name: 'Dubai International', country: 'UAE', lat: 25.2532, lng: 55.3657, elevFt: 62, tz: 'Asia/Dubai' },
  { iata: 'DOH', icao: 'OTHH', city: 'Doha', name: 'Hamad International', country: 'Qatar', lat: 25.2731, lng: 51.6081, elevFt: 13, tz: 'Asia/Qatar' },
  { iata: 'CAI', icao: 'HECA', city: 'Cairo', name: 'Cairo International', country: 'Egypt', lat: 30.1219, lng: 31.4056, elevFt: 382, tz: 'Africa/Cairo' },
  { iata: 'JNB', icao: 'FAOR', city: 'Johannesburg', name: 'O.R. Tambo International', country: 'South Africa', lat: -26.1392, lng: 28.246, elevFt: 5558, tz: 'Africa/Johannesburg' },
  { iata: 'DEL', icao: 'VIDP', city: 'New Delhi', name: 'Indira Gandhi International', country: 'India', lat: 28.5562, lng: 77.1, elevFt: 777, tz: 'Asia/Kolkata' },
  { iata: 'BOM', icao: 'VABB', city: 'Mumbai', name: 'Chhatrapati Shivaji Maharaj', country: 'India', lat: 19.0896, lng: 72.8656, elevFt: 39, tz: 'Asia/Kolkata' },
  { iata: 'BKK', icao: 'VTBS', city: 'Bangkok', name: 'Suvarnabhumi Airport', country: 'Thailand', lat: 13.69, lng: 100.7501, elevFt: 5, tz: 'Asia/Bangkok' },
  { iata: 'SIN', icao: 'WSSS', city: 'Singapore', name: 'Changi Airport', country: 'Singapore', lat: 1.3644, lng: 103.9915, elevFt: 22, tz: 'Asia/Singapore' },
  { iata: 'HKG', icao: 'VHHH', city: 'Hong Kong', name: 'Hong Kong International', country: 'Hong Kong', lat: 22.308, lng: 113.9185, elevFt: 28, tz: 'Asia/Hong_Kong' },
  { iata: 'ICN', icao: 'RKSI', city: 'Seoul', name: 'Incheon International', country: 'South Korea', lat: 37.4602, lng: 126.4407, elevFt: 23, tz: 'Asia/Seoul' },
  { iata: 'HND', icao: 'RJTT', city: 'Tokyo', name: 'Haneda Airport', country: 'Japan', lat: 35.5494, lng: 139.7798, elevFt: 21, tz: 'Asia/Tokyo' },
  { iata: 'NRT', icao: 'RJAA', city: 'Tokyo', name: 'Narita International', country: 'Japan', lat: 35.772, lng: 140.3929, elevFt: 141, tz: 'Asia/Tokyo' },
  { iata: 'PEK', icao: 'ZBAA', city: 'Beijing', name: 'Beijing Capital International', country: 'China', lat: 40.0799, lng: 116.6031, elevFt: 116, tz: 'Asia/Shanghai' },
  { iata: 'SYD', icao: 'YSSY', city: 'Sydney', name: 'Sydney Kingsford Smith', country: 'Australia', lat: -33.9399, lng: 151.1753, elevFt: 21, tz: 'Australia/Sydney' },
];

export interface FlightRouteResult {
  origin: AirportRecord;
  destination: AirportRecord;
  distanceKm: number;
  distanceMiles: number;
  distanceNm: number;
  estimatedMinutes: number;
  formattedDuration: string;
  directionHint: 'eastbound' | 'westbound' | 'neutral';
  timezoneDiffHours: number;
  co2KgPerPassenger: number;
  bearingDeg: number;
}

function getTzOffsetHours(tz: string, date: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }
  const asUtc = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour),
    Number(map.minute),
    Number(map.second)
  );
  return Number(((asUtc - date.getTime()) / 3_600_000).toFixed(2));
}

function initialBearingDeg(a: AirportRecord, b: AirportRecord): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const dLng = toRad(b.lng - a.lng);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return Number((((Math.atan2(y, x) * 180) / Math.PI + 360) % 360).toFixed(1));
}

export function calculateFlightRoute(
  originIata: string,
  destinationIata: string,
  cruiseSpeedKmh: number = 880,
  referenceDateIso?: string
): FlightRouteResult | null {
  const origin = MAJOR_AIRPORTS.find((a) => a.iata === originIata.toUpperCase());
  const destination = MAJOR_AIRPORTS.find((a) => a.iata === destinationIata.toUpperCase());
  if (!origin || !destination) return null;

  const km = distance(point([origin.lng, origin.lat]), point([destination.lng, destination.lat]), {
    units: 'kilometers',
  });
  const safeSpeed = Math.max(250, Math.min(2200, cruiseSpeedKmh || 880));

  // Simple jetstream headwind/tailwind adjustment on medium/long-haul east-west flights
  const dLng = ((destination.lng - origin.lng + 540) % 360) - 180;
  const isLongEastWest = km > 2500 && Math.abs(dLng) > 35;
  const directionHint: 'eastbound' | 'westbound' | 'neutral' = isLongEastWest
    ? dLng > 0
      ? 'eastbound'
      : 'westbound'
    : 'neutral';
  const windFactor = directionHint === 'eastbound' ? 0.94 : directionHint === 'westbound' ? 1.07 : 1.0;

  // Add ~30 min taxi, climb, descent overhead
  const overheadMinutes = km === 0 ? 0 : km < 600 ? 25 : 35;
  const estimatedMinutes = Math.round((km / safeSpeed) * 60 * windFactor + overheadMinutes);
  const hh = Math.floor(estimatedMinutes / 60);
  const mm = estimatedMinutes % 60;

  const refDate = referenceDateIso ? new Date(`${referenceDateIso}T12:00:00Z`) : new Date();
  const safeDate = Number.isNaN(refDate.getTime()) ? new Date() : refDate;
  const originOffset = getTzOffsetHours(origin.tz, safeDate);
  const destOffset = getTzOffsetHours(destination.tz, safeDate);

  // Typical commercial aviation economy factor (~0.115 kg CO₂/passenger-km short/med, ~0.095 long-haul)
  const co2Factor = km > 3500 ? 0.095 : km > 1500 ? 0.115 : 0.155;

  return {
    origin,
    destination,
    distanceKm: Number(km.toFixed(1)),
    distanceMiles: Number((km * 0.621371192).toFixed(1)),
    distanceNm: Number((km * 0.539956803).toFixed(1)),
    estimatedMinutes,
    formattedDuration: `${hh}h ${String(mm).padStart(2, '0')}m`,
    directionHint,
    timezoneDiffHours: Number((destOffset - originOffset).toFixed(2)),
    co2KgPerPassenger: Math.round(km * co2Factor),
    bearingDeg: initialBearingDeg(origin, destination),
  };
}
