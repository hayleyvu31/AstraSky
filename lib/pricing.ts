import type { AncillarySelection, FareSignal, Flight, PriceBreakdown, PriceCalendarDay } from './types';

export const SECURITY_FEE = 11.2;
export const WIFI_FEE = 18;
export const CARBON_OFFSET_FEE = 12;

export function estimateTaxesFees(baseFare: number) {
  const airportTax = Math.round(baseFare * 0.08 * 100) / 100;
  const fuelSurcharge = Math.round(baseFare * 0.05 * 100) / 100;
  return {
    airportTax,
    securityFee: SECURITY_FEE,
    fuelSurcharge,
    total: Math.round((airportTax + SECURITY_FEE + fuelSurcharge) * 100) / 100,
  };
}

export function baggageFee(kg: 0 | 23 | 46): number {
  if (kg === 23) return 35;
  if (kg === 46) return 65;
  return 0;
}

export function seatFeeForType(type: string): number {
  if (type === 'exit') return 45;
  if (type === 'window' || type === 'aisle') return 15;
  return 0;
}

export function buildPriceBreakdown(
  baseFare: number,
  seatFee: number,
  ancillaries: AncillarySelection
): PriceBreakdown {
  const taxes = estimateTaxesFees(baseFare);
  const bag = baggageFee(ancillaries.baggageKg);
  const wifi = ancillaries.wifi ? WIFI_FEE : 0;
  const carbon = ancillaries.carbonOffset ? CARBON_OFFSET_FEE : 0;
  const taxesFeesSubtotal = taxes.total;
  const total =
    Math.round(
      (baseFare + taxesFeesSubtotal + seatFee + bag + wifi + carbon) * 100
    ) / 100;

  return {
    baseFare,
    airportTax: taxes.airportTax,
    securityFee: taxes.securityFee,
    fuelSurcharge: taxes.fuelSurcharge,
    seatFee,
    baggageFee: bag,
    wifiFee: wifi,
    carbonOffsetFee: carbon,
    taxesFeesSubtotal,
    total,
  };
}

/** Sun–Sat demand multipliers (shared by calendar + live search) */
export const FLEX_DAY_MULTIPLIERS = [1.18, 0.92, 0.88, 0.9, 0.95, 1.22, 1.28];

export function priceForFlexDate(basePrice: number, dateStr: string): number {
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return Math.round(basePrice);
  return Math.round(basePrice * FLEX_DAY_MULTIPLIERS[d.getDay()]);
}

/** Shift a flight onto the chosen flex date and apply that day's fare. */
export function applyFlexDateToFlight(flight: Flight, dateStr: string): Flight {
  const dep = new Date(flight.departure_time);
  const arr = new Date(flight.arrival_time);
  const durationMs = Math.max(0, arr.getTime() - dep.getTime());

  const [y, m, day] = dateStr.split('-').map(Number);
  const newDep = new Date(dep);
  if (y && m && day) {
    newDep.setFullYear(y, m - 1, day);
  }
  const newArr = new Date(newDep.getTime() + durationMs);
  const flexPrice = priceForFlexDate(flight.price, dateStr);

  return {
    ...flight,
    departure_time: newDep.toISOString(),
    arrival_time: newArr.toISOString(),
    price: flexPrice,
    list_price: flight.price,
    flex_date: dateStr,
  };
}

/** Deterministic day-of-week price curve for flexible calendar */
export function buildPriceCalendar(
  basePrice: number,
  days = 14,
  startDate = new Date()
): PriceCalendarDay[] {
  const demandMap: Array<'low' | 'medium' | 'high'> = [
    'high',
    'low',
    'low',
    'low',
    'medium',
    'high',
    'high',
  ];

  const entries: PriceCalendarDay[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(startDate);
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + i);
    const dow = d.getDay();
    const date = d.toISOString().slice(0, 10);
    const price = priceForFlexDate(basePrice, date);
    entries.push({
      date,
      dayLabel: d.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
      price,
      isCheapest: false,
      demand: demandMap[dow],
    });
  }

  const min = Math.min(...entries.map((e) => e.price));
  return entries.map((e) => ({ ...e, isCheapest: e.price === min }));
}

export function computeFareSignal(flight: Flight): FareSignal {
  const seats = flight.available_seats;
  const fillRatio = 1 - seats / Math.max(flight.total_seats, 1);
  const dow = new Date(flight.departure_time).getDay();
  const weekend = dow === 0 || dow === 5 || dow === 6;

  if (seats <= 5 || fillRatio >= 0.85) {
    return {
      action: 'book_now',
      confidence: 0.86,
      label: 'Book now',
      reason: 'Inventory is tightening — fares typically rise in the next 48h.',
    };
  }

  if (!weekend && seats > 40 && fillRatio < 0.45) {
    return {
      action: 'wait',
      confidence: 0.72,
      label: 'Wait',
      reason: 'Mid-week demand is soft; historical curve suggests a dip soon.',
    };
  }

  return {
    action: 'flexible',
    confidence: 0.64,
    label: 'Flexible',
    reason: 'Price is near average — watch the calendar or set a fare alert.',
  };
}

export function enrichFlight(flight: Flight, routeAvgCo2?: number): Flight {
  const taxes = estimateTaxesFees(flight.price);
  const avg = routeAvgCo2 ?? flight.co2_emissions_kg;
  const pct =
    avg > 0
      ? Math.round(((flight.co2_emissions_kg - avg) / avg) * 1000) / 10
      : 0;

  return {
    ...flight,
    route_avg_co2: Math.round(avg * 10) / 10,
    emissions_vs_avg_pct: pct,
    taxes_fees_estimate: taxes.total,
    all_in_price: Math.round((flight.price + taxes.total) * 100) / 100,
    fare_signal: computeFareSignal(flight),
  };
}
