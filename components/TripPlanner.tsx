'use client';

import React from 'react';
import { Map, Plus, Trash2, Plane, ArrowRight } from 'lucide-react';
import type { ItineraryLeg } from '@/lib/types';

interface TripPlannerProps {
  tripType: 'one-way' | 'round-trip' | 'multi-city';
  legs: ItineraryLeg[];
  onRemoveLeg: (index: number) => void;
  onClear: () => void;
  onBookItinerary: () => void;
  nextHint: string;
}

export default function TripPlanner({
  tripType,
  legs,
  onRemoveLeg,
  onClear,
  onBookItinerary,
  nextHint,
}: TripPlannerProps) {
  if (tripType === 'one-way' && legs.length === 0) return null;

  const total = legs.reduce(
    (sum, leg) => sum + (leg.flight.all_in_price ?? leg.flight.price),
    0
  );

  return (
    <div className="glass-panel rounded-[1.75rem] p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Map className="w-5 h-5 text-sky-600" />
          <div>
            <h3 className="text-sm font-bold text-[var(--ink)]">Your itinerary</h3>
            <p className="text-[11px] text-[var(--muted)]">
              {tripType === 'round-trip'
                ? 'Outbound + return in one checkout'
                : 'Stack segments for multi-city'}
            </p>
          </div>
        </div>
        {legs.length > 0 && (
          <button type="button" onClick={onClear} className="text-[11px] text-[var(--muted)] hover:text-rose-600 flex items-center gap-1">
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      {legs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 p-4 text-xs text-[var(--muted)] flex items-center gap-2">
          <Plus className="w-4 h-4 text-sky-600" />
          {nextHint}
        </div>
      ) : (
        <div className="space-y-2">
          {legs.map((leg, idx) => (
            <div
              key={`${leg.flight.id}-${idx}`}
              className="flex items-center gap-3 p-3 rounded-2xl bg-white/80 border border-slate-100"
            >
              <span className="px-2 py-1 rounded-lg text-[10px] font-bold bg-sky-50 text-sky-800 uppercase">
                {leg.role === 'return' ? 'Return' : `Leg ${idx + 1}`}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
                  <span>{leg.flight.origin_code}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  <span>{leg.flight.destination_code}</span>
                </div>
                <p className="text-[11px] text-[var(--muted)] truncate">
                  {leg.flight.flight_number} · {leg.flight.airline}
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-[var(--ink)]">
                  ${leg.flight.all_in_price ?? leg.flight.price}
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveLeg(idx)}
                  className="text-[10px] text-[var(--muted)] hover:text-rose-600"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
        <div className="text-xs text-[var(--muted)] flex items-center gap-2">
          <Plane className="w-3.5 h-3.5 text-sky-600" />
          {legs.length} segment{legs.length === 1 ? '' : 's'} · ~${total.toFixed(0)}
        </div>
        <button
          type="button"
          disabled={legs.length === 0}
          onClick={onBookItinerary}
          className="btn-primary px-4 py-2 text-xs disabled:opacity-40"
        >
          Checkout itinerary
        </button>
      </div>
    </div>
  );
}
