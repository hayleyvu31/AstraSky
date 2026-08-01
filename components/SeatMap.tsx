'use client';

import React, { useEffect, useState } from 'react';
import { Loader2, Armchair } from 'lucide-react';
import type { SeatCell } from '@/lib/types';

interface SeatMapProps {
  flightId: string;
  selectedSeat: string | null;
  onSelect: (seat: SeatCell) => void;
}

export default function SeatMap({ flightId, selectedSeat, onSelect }: SeatMapProps) {
  const [seats, setSeats] = useState<SeatCell[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`/api/flights/${flightId}/seats`);
        const data = await res.json();
        if (!data.success) throw new Error(data.error || 'Failed to load seats');
        setSeats(data.data.seats);
      } catch (e: any) {
        setError(e.message || 'Seat map unavailable');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [flightId]);

  const rows = Array.from(new Set(seats.map((s) => s.row))).sort((a, b) => a - b);

  const colorFor = (seat: SeatCell) => {
    if (seat.status === 'occupied') return 'bg-slate-800 text-slate-600 border-slate-700 cursor-not-allowed';
    if (selectedSeat === seat.id) return 'bg-sky-500 text-white border-sky-300 shadow-lg shadow-sky-500/30';
    if (seat.type === 'exit') return 'bg-amber-500/20 text-amber-200 border-amber-500/40 hover:bg-amber-500/30';
    if (seat.type === 'window') return 'bg-indigo-500/15 text-indigo-200 border-indigo-500/30 hover:bg-indigo-500/25';
    if (seat.type === 'aisle') return 'bg-sky-500/15 text-sky-200 border-sky-500/30 hover:bg-sky-500/25';
    return 'bg-slate-900/80 text-slate-300 border-white/10 hover:border-white/30';
  };

  if (loading) {
    return (
      <div className="py-10 flex justify-center text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  if (error) {
    return <p className="text-xs text-rose-400">{error}</p>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <Armchair className="w-4 h-4 text-sky-400" />
          <span className="font-semibold">Interactive seat map</span>
        </div>
        <div className="flex flex-wrap gap-2 text-[10px] text-slate-400">
          <span className="px-2 py-0.5 rounded bg-indigo-500/15 border border-indigo-500/30">Window +$15</span>
          <span className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/30">Aisle +$15</span>
          <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30">Exit +$45</span>
          <span className="px-2 py-0.5 rounded bg-slate-800 border border-white/10">Taken</span>
        </div>
      </div>

      <div className="rounded-2xl bg-slate-950/70 border border-white/10 p-4 overflow-x-auto">
        <div className="text-center text-[10px] font-mono text-slate-500 mb-3 tracking-[0.3em] uppercase">
          ✈ Front of aircraft
        </div>
        <div className="space-y-1.5 min-w-[280px]">
          {rows.map((row) => {
            const rowSeats = seats.filter((s) => s.row === row);
            const left = rowSeats.filter((s) => ['A', 'B', 'C'].includes(s.col));
            const right = rowSeats.filter((s) => ['D', 'E', 'F'].includes(s.col));
            return (
              <div key={row} className="flex items-center justify-center gap-2">
                <span className="w-6 text-[10px] font-mono text-slate-500 text-right">{row}</span>
                <div className="flex gap-1">
                  {left.map((seat) => (
                    <button
                      key={seat.id}
                      type="button"
                      disabled={seat.status === 'occupied'}
                      onClick={() => onSelect(seat)}
                      className={`w-8 h-8 rounded-lg text-[10px] font-bold border transition-all ${colorFor(seat)}`}
                      title={`${seat.id} · ${seat.type} · $${seat.fee}`}
                    >
                      {seat.col}
                    </button>
                  ))}
                </div>
                <div className="w-6" />
                <div className="flex gap-1">
                  {right.map((seat) => (
                    <button
                      key={seat.id}
                      type="button"
                      disabled={seat.status === 'occupied'}
                      onClick={() => onSelect(seat)}
                      className={`w-8 h-8 rounded-lg text-[10px] font-bold border transition-all ${colorFor(seat)}`}
                      title={`${seat.id} · ${seat.type} · $${seat.fee}`}
                    >
                      {seat.col}
                    </button>
                  ))}
                </div>
                <span className="w-6 text-[10px] font-mono text-slate-500">{row}</span>
              </div>
            );
          })}
        </div>
      </div>

      {selectedSeat && (
        <p className="text-xs text-sky-300 font-mono">
          Selected: <strong>{selectedSeat}</strong>
          {seats.find((s) => s.id === selectedSeat)?.fee
            ? ` (+$${seats.find((s) => s.id === selectedSeat)?.fee} seat fee)`
            : ' (included)'}
        </p>
      )}
    </div>
  );
}
