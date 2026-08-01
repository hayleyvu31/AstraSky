export interface Flight {
  id: string;
  flight_number: string;
  airline: string;
  airline_logo?: string;
  origin_code: string;
  origin_city: string;
  origin_airport: string;
  destination_code: string;
  destination_city: string;
  destination_airport: string;
  departure_time: string;
  arrival_time: string;
  duration: string;
  distance_km: number;
  co2_emissions_kg: number;
  price: number;
  available_seats: number;
  total_seats: number;
  aircraft: string;
  cabin_class: string;
  /** Route-average CO2 for comparison badges */
  route_avg_co2?: number;
  /** Negative = greener than route average */
  emissions_vs_avg_pct?: number;
  /** All-in fare preview (base + estimated taxes/fees) */
  all_in_price?: number;
  taxes_fees_estimate?: number;
  fare_signal?: FareSignal;
  /** Original seeded base fare before flex-date adjustment */
  list_price?: number;
  /** Active flexible calendar date applied to this result */
  flex_date?: string;
}

export type FareSignalAction = 'book_now' | 'wait' | 'flexible';

export interface FareSignal {
  action: FareSignalAction;
  confidence: number;
  label: string;
  reason: string;
}

export interface PriceCalendarDay {
  date: string;
  dayLabel: string;
  price: number;
  isCheapest: boolean;
  demand: 'low' | 'medium' | 'high';
}

export interface SeatCell {
  id: string;
  row: number;
  col: string;
  type: 'window' | 'aisle' | 'middle' | 'exit';
  status: 'available' | 'occupied' | 'selected';
  fee: number;
}

export interface AncillarySelection {
  baggageKg: 0 | 23 | 46;
  wifi: boolean;
  carbonOffset: boolean;
}

export interface PriceBreakdown {
  baseFare: number;
  airportTax: number;
  securityFee: number;
  fuelSurcharge: number;
  seatFee: number;
  baggageFee: number;
  wifiFee: number;
  carbonOffsetFee: number;
  taxesFeesSubtotal: number;
  total: number;
}

export interface ItineraryLeg {
  flight: Flight;
  role: 'outbound' | 'return' | 'segment';
  segmentIndex: number;
}

export interface Booking {
  id: string;
  booking_reference: string;
  flight_id: string;
  passenger_name: string;
  passenger_email: string;
  seat_preference: string;
  assigned_seat: string;
  carbon_offset_added: number;
  total_paid: number;
  created_at: string;
  baggage_kg?: number;
  wifi_added?: number;
  taxes_fees?: number;
  base_fare?: number;
  itinerary_id?: string | null;
  guest_checkout?: number;
  seat_fee?: number;
  status?: string;
  cancelled_at?: string | null;
  refund_amount?: number;
  // Joined flight details
  flight_number?: string;
  airline?: string;
  origin_code?: string;
  destination_code?: string;
  origin_city?: string;
  destination_city?: string;
  departure_time?: string;
  arrival_time?: string;
  co2_emissions_kg?: number;
}

export interface FareAlert {
  id: string;
  email: string;
  origin_code: string;
  destination_code: string;
  target_price: number;
  created_at: string;
}
