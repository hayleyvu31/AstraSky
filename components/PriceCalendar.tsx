'use client';

import React, { useEffect, useState } from 'react';
import { CalendarDays, Bell, TrendingDown, Loader2, CheckCircle2, X } from 'lucide-react';
import type { PriceCalendarDay, FareSignal } from '@/lib/types';

interface PriceCalendarProps {
  origin: string;
  destination: string;
  selectedDate: string | null;
  selectedPrice?: number;
  onSelectDate: (date: string, price: number) => void;
  onClearDate?: () => void;
  onOpenFareAlert: () => void;
}

export default function PriceCalendar({
  origin,
  destination,
  selectedDate,
  selectedPrice,
  onSelectDate,
  onClearDate,
  onOpenFareAlert,
}: PriceCalendarProps) {
  const [days, setDays] = useState<PriceCalendarDay[]>([]);
  const [signal, setSignal] = useState<FareSignal | null>(null);
  const [routeLabel, setRouteLabel] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (origin !== 'ALL') params.set('origin', origin);
        if (destination !== 'ALL') params.set('destination', destination);
        const res = await fetch(`/api/flights/calendar?${params}`);
        const data = await res.json();
        if (data.success) {
          setDays(data.data.calendar || []);
          setSignal(data.data.fareSignal || null);
          setRouteLabel(
            `${data.data.route.origin_code} → ${data.data.route.destination_code}`
          );
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [origin, destination]);

  const selectedDay = days.find((d) => d.date === selectedDate);

  return (
    <div className="glass-panel rounded-[1.75rem] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-sky-600" />
          <div>
            <h3 className="text-sm font-bold text-[var(--ink)]">Flexible dates</h3>
            <p className="text-[11px] text-[var(--muted)]">
              Tap a day to update fares{routeLabel ? ` · ${routeLabel}` : ''}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenFareAlert}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-100"
        >
          <Bell className="w-3.5 h-3.5" />
          Fare alert
        </button>
      </div>

      {selectedDate && (
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-sky-50 border border-sky-100 text-xs text-sky-900">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-sky-600" />
            <span>
              Showing <strong>{selectedDay?.dayLabel || selectedDate}</strong>
              {(selectedPrice || selectedDay?.price) != null && (
                <> · ${selectedPrice ?? selectedDay?.price}</>
              )}
            </span>
          </div>
          {onClearDate && (
            <button type="button" onClick={onClearDate} className="inline-flex items-center gap-1 text-[var(--muted)]">
              <X className="w-3 h-3" /> Clear
            </button>
          )}
        </div>
      )}

      {signal && (
        <div className="flex items-start gap-2 p-3 rounded-2xl text-xs bg-slate-50 border border-slate-100 text-[var(--muted)]">
          <TrendingDown className="w-4 h-4 mt-0.5 text-sky-600" />
          <div>
            <span className="font-bold text-[var(--ink)]">{signal.label}</span>
            <span> · {Math.round(signal.confidence * 100)}%</span>
            <p className="mt-0.5">{signal.reason}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-8 flex justify-center text-[var(--muted)]">
          <Loader2 className="w-5 h-5 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {days.map((day) => {
            const active = selectedDate === day.date;
            return (
              <button
                key={day.date}
                type="button"
                onClick={() => onSelectDate(day.date, day.price)}
                className={`rounded-2xl p-2.5 text-left border transition-all ${
                  active
                    ? 'bg-sky-100 border-sky-400 ring-2 ring-sky-200'
                    : day.isCheapest
                    ? 'bg-emerald-50 border-emerald-200 hover:border-emerald-300'
                    : 'bg-white/70 border-slate-100 hover:border-slate-200'
                }`}
              >
                <div className="text-[10px] text-[var(--muted)] font-medium truncate">{day.dayLabel}</div>
                <div className={`text-sm font-bold mt-1 ${day.isCheapest ? 'text-emerald-700' : 'text-[var(--ink)]'}`}>
                  ${day.price}
                </div>
                {active ? (
                  <span className="text-[9px] uppercase tracking-wide text-sky-700 font-bold">Selected</span>
                ) : day.isCheapest ? (
                  <span className="text-[9px] uppercase tracking-wide text-emerald-600 font-bold">Lowest</span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
