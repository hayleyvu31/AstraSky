'use client';

import React from 'react';
import type { Flight } from '@/lib/types';
import { Plane, Leaf, Clock, ArrowRight, Plus } from 'lucide-react';

interface FlightCardProps {
  flight: Flight;
  onSelectFlight: (flight: Flight) => void;
  onAddToItinerary?: (flight: Flight) => void;
  tripType?: 'one-way' | 'round-trip' | 'multi-city';
}

export default function FlightCard({
  flight,
  onSelectFlight,
  onAddToItinerary,
  tripType = 'one-way',
}: FlightCardProps) {
  const formatTime = (isoString: string) => {
    try {
      return new Date(isoString).toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return '--:--';
    }
  };

  const vsAvg = flight.emissions_vs_avg_pct ?? 0;
  const belowAvg = vsAvg < -2;

  return (
    <article className="glass-card rounded-[1.75rem] overflow-hidden">
      <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
        {/* Left: flight summary (navy) */}
        <div className="navy-panel p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-sky-200/80 font-semibold">
                {flight.airline}
              </p>
              <p className="text-sm font-mono text-white/70 mt-0.5">{flight.flight_number}</p>
            </div>
            <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/10 text-sky-100 border border-white/10">
              {flight.available_seats} seats
            </span>
          </div>

          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="text-3xl font-bold tracking-tight">{formatTime(flight.departure_time)}</div>
              <div className="text-xl font-semibold text-sky-200 mt-1">{flight.origin_code}</div>
              <div className="text-xs text-white/50 mt-0.5">{flight.origin_city}</div>
            </div>
            <div className="flex-1 flex flex-col items-center pb-6">
              <span className="text-[11px] text-sky-100/80 font-medium flex items-center gap-1 mb-2">
                <Clock className="w-3 h-3" />
                {flight.duration}
              </span>
              <div className="w-full flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-sky-300" />
                <span className="flex-1 h-px bg-gradient-to-r from-sky-300 to-emerald-300 relative">
                  <Plane className="w-3.5 h-3.5 text-white absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-90" />
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-300" />
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold tracking-tight">{formatTime(flight.arrival_time)}</div>
              <div className="text-xl font-semibold text-emerald-200 mt-1">{flight.destination_code}</div>
              <div className="text-xs text-white/50 mt-0.5">{flight.destination_city}</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-white/55 font-medium">
            <span>{flight.aircraft}</span>
            <span>·</span>
            <span>{flight.cabin_class}</span>
            <span>·</span>
            <span>{flight.distance_km.toLocaleString()} km</span>
          </div>
        </div>

        {/* Right: fare / continue */}
        <div className="p-5 sm:p-6 flex flex-col justify-between gap-4 bg-white/50">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
                  {flight.flex_date ? 'Flex-date fare' : 'All-in fare'}
                </p>
                <p className="text-3xl font-extrabold text-[var(--ink)] tracking-tight mt-1">
                  ${flight.all_in_price ?? flight.price}
                  <span className="text-sm font-medium text-[var(--muted)]"> USD</span>
                </p>
                <p className="text-[11px] text-[var(--muted)] mt-1">
                  Base ${flight.price}
                  {flight.taxes_fees_estimate != null && ` + taxes ~$${flight.taxes_fees_estimate}`}
                </p>
              </div>
              {flight.fare_signal && (
                <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-slate-100 text-[var(--muted)]">
                  {flight.fare_signal.label}
                </span>
              )}
            </div>

            <div
              className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-full ${
                belowAvg
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-slate-50 text-[var(--muted)]'
              }`}
            >
              <Leaf className="w-3.5 h-3.5" />
              {flight.co2_emissions_kg} kg CO₂
              {belowAvg ? ` · ${Math.abs(vsAvg)}% below route avg` : ''}
            </div>

            <ul className="text-xs text-[var(--muted)] space-y-1.5 pt-1">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-500" /> Seat choice at checkout
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-500" /> Free cancel within 24h
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Optional $12 carbon offset
              </li>
            </ul>
          </div>

          <div className="flex flex-wrap gap-2">
            {tripType !== 'one-way' && onAddToItinerary && (
              <button
                type="button"
                onClick={() => onAddToItinerary(flight)}
                className="px-4 py-2.5 rounded-full text-xs font-semibold border border-slate-200 text-[var(--ink)] hover:bg-white"
              >
                <span className="inline-flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add to trip
                </span>
              </button>
            )}
            <button
              onClick={() => onSelectFlight(flight)}
              disabled={flight.available_seats <= 0}
              className="btn-primary flex-1 min-w-[8rem] py-3 px-5 text-sm inline-flex items-center justify-center gap-2 disabled:opacity-40"
            >
              {flight.available_seats <= 0 ? 'Sold out' : 'Continue'}
              {flight.available_seats > 0 && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
