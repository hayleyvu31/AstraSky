'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw, ArrowRight, Loader2 } from 'lucide-react';
import type { Flight } from '@/lib/types';

interface DisruptionHintsProps {
  flight: Flight;
  onSelectAlternate: (flight: Flight) => void;
}

export default function DisruptionHints({ flight, onSelectAlternate }: DisruptionHintsProps) {
  const [alts, setAlts] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          origin: flight.origin_code,
          destination: flight.destination_code,
          excludeId: flight.id,
          sortBy: 'price',
        });
        const res = await fetch(`/api/flights?${params}`);
        const data = await res.json();
        if (data.success) {
          setAlts((data.data || []).slice(0, 3));
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [flight.id, flight.origin_code, flight.destination_code]);

  if (!loading && alts.length === 0) return null;

  return (
    <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4 space-y-3">
      <div className="flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
        <div>
          <h4 className="text-xs font-bold text-amber-200">Disruption / rebooking hints</h4>
          <p className="text-[11px] text-slate-400 mt-0.5">
            If {flight.flight_number} is delayed or cancelled, these same-route alternates are ready.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-3 text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin" />
        </div>
      ) : (
        <div className="space-y-2">
          {alts.map((alt) => (
            <button
              key={alt.id}
              type="button"
              onClick={() => onSelectAlternate(alt)}
              className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/70 border border-white/10 hover:border-amber-500/40 text-left transition-all"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-white flex items-center gap-2">
                  <RefreshCw className="w-3 h-3 text-amber-400" />
                  {alt.flight_number}
                  <span className="text-slate-500 font-normal">· {alt.airline}</span>
                </div>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                  {alt.origin_code} → {alt.destination_code} · {alt.duration}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-sm font-mono font-bold text-white">
                  ${alt.all_in_price ?? alt.price}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
