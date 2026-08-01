'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRightLeft,
  SlidersHorizontal,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Plane,
} from 'lucide-react';

export type CabinClass = 'Economy' | 'Premium Economy' | 'Business';

interface SearchFiltersProps {
  tripType: 'one-way' | 'round-trip' | 'multi-city';
  setTripType: (type: 'one-way' | 'round-trip' | 'multi-city') => void;
  origin: string;
  setOrigin: (origin: string) => void;
  destination: string;
  setDestination: (dest: string) => void;
  maxPrice: number;
  setMaxPrice: (price: number) => void;
  selectedAirline: string;
  setSelectedAirline: (airline: string) => void;
  sortBy: string;
  setSortBy: (sort: string) => void;
  cabinClass: CabinClass;
  setCabinClass: (cabin: CabinClass) => void;
  onReset: () => void;
  airports: { code: string; city: string }[];
  airlines: string[];
}

type PanelSection = 'route' | 'trip' | 'cabin' | 'price' | 'more';

const TRIP_CYCLE: Array<'one-way' | 'round-trip' | 'multi-city'> = [
  'one-way',
  'round-trip',
  'multi-city',
];
const CABIN_CYCLE: CabinClass[] = ['Economy', 'Premium Economy', 'Business'];
const PRICE_CYCLE = [400, 700, 1000, 1500];

export default function SearchFilters({
  tripType,
  setTripType,
  origin,
  setOrigin,
  destination,
  setDestination,
  maxPrice,
  setMaxPrice,
  selectedAirline,
  setSelectedAirline,
  sortBy,
  setSortBy,
  cabinClass,
  setCabinClass,
  onReset,
  airports,
  airlines,
}: SearchFiltersProps) {
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState<PanelSection | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef<HTMLDivElement>(null);
  const tripRef = useRef<HTMLDivElement>(null);
  const cabinRef = useRef<HTMLDivElement>(null);
  const priceRef = useRef<HTMLDivElement>(null);

  const originLabel =
    origin === 'ALL' ? 'Any' : origin;
  const destLabel =
    destination === 'ALL' ? 'Any' : destination;

  const tripLabel =
    tripType === 'one-way' ? 'One way' : tripType === 'round-trip' ? 'Round trip' : 'Multi-city';

  const routePillLabel =
    origin === 'ALL' && destination === 'ALL'
      ? 'Book a flight'
      : `${originLabel} → ${destLabel}`;

  const openTo = (section: PanelSection) => {
    setFocus(section);
    setOpen(true);
  };

  useEffect(() => {
    if (!open || !focus) return;
    const map: Record<PanelSection, React.RefObject<HTMLDivElement | null>> = {
      route: routeRef,
      trip: tripRef,
      cabin: cabinRef,
      price: priceRef,
      more: panelRef,
    };
    const el = map[focus]?.current;
    if (el) {
      requestAnimationFrame(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
  }, [open, focus]);

  const cycleTrip = () => {
    const i = TRIP_CYCLE.indexOf(tripType);
    setTripType(TRIP_CYCLE[(i + 1) % TRIP_CYCLE.length]);
    openTo('trip');
  };

  const cycleCabin = () => {
    const i = CABIN_CYCLE.indexOf(cabinClass);
    setCabinClass(CABIN_CYCLE[(i + 1) % CABIN_CYCLE.length]);
    openTo('cabin');
  };

  const cyclePrice = () => {
    const idx = PRICE_CYCLE.findIndex((p) => p >= maxPrice);
    const next = PRICE_CYCLE[(idx + 1) % PRICE_CYCLE.length];
    setMaxPrice(next);
    openTo('price');
  };

  const pillActive =
    'pill cursor-pointer hover:bg-white hover:shadow-md active:scale-[0.98] transition-all border-sky-200 ring-1 ring-sky-100';
  const pillIdle =
    'pill cursor-pointer hover:bg-white hover:shadow-md active:scale-[0.98] transition-all';

  const sectionRing = (section: PanelSection) =>
    focus === section && open
      ? 'ring-2 ring-sky-300 rounded-2xl p-3 -m-1 bg-sky-50/50'
      : '';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => openTo('route')}
          className={focus === 'route' && open ? pillActive : pillIdle}
          aria-expanded={open && focus === 'route'}
        >
          <Plane className="w-3.5 h-3.5 text-sky-600" />
          {routePillLabel}
        </button>

        <button
          type="button"
          onClick={cycleTrip}
          className={focus === 'trip' && open ? pillActive : pillIdle}
          title="Click to change trip type"
        >
          {tripLabel}
        </button>

        <button
          type="button"
          onClick={cycleCabin}
          className={focus === 'cabin' && open ? pillActive : pillIdle}
          title="Click to change cabin class"
        >
          {cabinClass}
        </button>

        <button
          type="button"
          onClick={cyclePrice}
          className={focus === 'price' && open ? pillActive : pillIdle}
          title="Click to change max price"
        >
          Up to ${maxPrice}
        </button>

        <button
          type="button"
          onClick={() => {
            if (open) {
              setOpen(false);
              setFocus(null);
            } else {
              openTo('more');
            }
          }}
          className="pill cursor-pointer hover:bg-white text-[var(--accent)] font-semibold active:scale-[0.98]"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          {open ? 'Hide filters' : 'Filter & sort'}
          {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {open && (
        <div
          ref={panelRef}
          className="glass-panel rounded-[1.75rem] p-5 sm:p-6 space-y-5 animate-in fade-in"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[var(--ink)]">Refine your search</h2>
            <button
              onClick={onReset}
              className="text-xs text-[var(--muted)] hover:text-[var(--accent)] flex items-center gap-1 font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <div ref={tripRef} className={sectionRing('trip')}>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)] mb-2">
              Trip type
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-full bg-slate-100/80">
              {(
                [
                  { id: 'one-way', label: 'One way' },
                  { id: 'round-trip', label: 'Round trip' },
                  { id: 'multi-city', label: 'Multi-city' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTripType(item.id);
                    setFocus('trip');
                  }}
                  className={`py-2 text-xs font-semibold rounded-full transition-all ${
                    tripType === item.id
                      ? 'bg-white text-[var(--ink)] shadow-sm'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div ref={routeRef} className={sectionRing('route')}>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)] mb-2">
              Route
            </label>
            <div className="grid sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
              <div>
                <label className="block text-[11px] font-medium text-[var(--muted)] mb-1.5">From</label>
                <select
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="w-full glass-input rounded-2xl py-3 px-4 text-sm font-medium appearance-none"
                >
                  <option value="ALL">All cities</option>
                  {airports.map((ap) => (
                    <option key={`o-${ap.code}`} value={ap.code}>
                      {ap.code} — {ap.city}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  const t = origin;
                  setOrigin(destination);
                  setDestination(t);
                }}
                className="w-10 h-10 mb-0.5 rounded-full bg-white border border-slate-200 text-sky-600 flex items-center justify-center shadow-sm hover:bg-sky-50"
                title="Swap"
              >
                <ArrowRightLeft className="w-4 h-4" />
              </button>
              <div>
                <label className="block text-[11px] font-medium text-[var(--muted)] mb-1.5">To</label>
                <select
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full glass-input rounded-2xl py-3 px-4 text-sm font-medium appearance-none"
                >
                  <option value="ALL">All cities</option>
                  {airports.map((ap) => (
                    <option key={`d-${ap.code}`} value={ap.code}>
                      {ap.code} — {ap.city}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {[
                { from: 'JFK', to: 'LHR' },
                { from: 'LHR', to: 'CDG' },
                { from: 'LAX', to: 'HND' },
                { from: 'SIN', to: 'SYD' },
              ].map((r) => (
                <button
                  key={`${r.from}-${r.to}`}
                  type="button"
                  onClick={() => {
                    setOrigin(r.from);
                    setDestination(r.to);
                    setFocus('route');
                  }}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[var(--ink)] hover:border-sky-300 hover:bg-sky-50 font-medium"
                >
                  {r.from} → {r.to}
                </button>
              ))}
            </div>
          </div>

          <div ref={cabinRef} className={sectionRing('cabin')}>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)] mb-2">
              Cabin class
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-full bg-slate-100/80">
              {CABIN_CYCLE.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setCabinClass(c);
                    setFocus('cabin');
                  }}
                  className={`py-2 px-1 text-[11px] sm:text-xs font-semibold rounded-full transition-all ${
                    cabinClass === c
                      ? 'bg-white text-[var(--ink)] shadow-sm'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[var(--muted)] mt-2">
              Business fares show a premium multiplier on all-in price; Economy is the seeded cabin.
            </p>
          </div>

          <div ref={priceRef} className={`grid sm:grid-cols-3 gap-4 ${sectionRing('price')}`}>
            <div className="sm:col-span-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)] mb-1.5">
                Max price · ${maxPrice}
              </label>
              <input
                type="range"
                min="150"
                max="1500"
                step="50"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value));
                  setFocus('price');
                }}
                className="w-full accent-blue-600"
              />
              <div className="flex gap-1.5 mt-2">
                {PRICE_CYCLE.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setMaxPrice(p);
                      setFocus('price');
                    }}
                    className={`text-[10px] px-2 py-1 rounded-full border font-semibold ${
                      maxPrice === p
                        ? 'bg-sky-100 border-sky-300 text-sky-800'
                        : 'bg-white border-slate-200 text-[var(--muted)]'
                    }`}
                  >
                    ${p}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)] mb-1.5">
                Airline
              </label>
              <select
                value={selectedAirline}
                onChange={(e) => setSelectedAirline(e.target.value)}
                className="w-full glass-input rounded-2xl py-2.5 px-3 text-sm appearance-none"
              >
                <option value="ALL">All airlines</option>
                {airlines.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)] mb-1.5">
                Sort
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full glass-input rounded-2xl py-2.5 px-3 text-sm appearance-none"
              >
                <option value="price">Lowest price</option>
                <option value="co2">Lowest CO₂</option>
                <option value="seats">Most seats</option>
                <option value="duration">Shortest</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
