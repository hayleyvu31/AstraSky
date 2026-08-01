'use client';

import React, { useMemo, useState } from 'react';
import type { Flight, SeatCell, ItineraryLeg } from '@/lib/types';
import { buildPriceBreakdown } from '@/lib/pricing';
import SeatMap from '@/components/SeatMap';
import DisruptionHints from '@/components/DisruptionHints';
import {
  X,
  User,
  Mail,
  Leaf,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  Loader2,
  Luggage,
  Wifi,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';

interface BookingModalProps {
  flight: Flight | null;
  itineraryLegs?: ItineraryLeg[];
  onClose: () => void;
  onSuccess: (bookingData: any) => void;
  onSwitchFlight?: (flight: Flight) => void;
}

const STEPS = ['Guest details', 'Seat & extras', 'Review & pay'] as const;

export default function BookingModal({
  flight,
  itineraryLegs = [],
  onClose,
  onSuccess,
  onSwitchFlight,
}: BookingModalProps) {
  const [step, setStep] = useState(0);
  const [passengerName, setPassengerName] = useState('');
  const [passengerEmail, setPassengerEmail] = useState('');
  const [selectedSeat, setSelectedSeat] = useState<SeatCell | null>(null);
  const [baggageKg, setBaggageKg] = useState<0 | 23 | 46>(0);
  const [wifi, setWifi] = useState(false);
  const [carbonOffsetAdded, setCarbonOffsetAdded] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [emailError, setEmailError] = useState('');
  const [nameError, setNameError] = useState('');

  const breakdown = useMemo(
    () =>
      buildPriceBreakdown(flight?.price ?? 0, selectedSeat?.fee ?? 0, {
        baggageKg,
        wifi,
        carbonOffset: carbonOffsetAdded,
      }),
    [flight?.price, selectedSeat, baggageKg, wifi, carbonOffsetAdded]
  );

  const multiLegTotal = useMemo(() => {
    if (!flight || !itineraryLegs.length) return breakdown.total;
    const other = itineraryLegs
      .filter((l) => l.flight.id !== flight.id)
      .reduce((s, l) => s + (l.flight.all_in_price ?? l.flight.price), 0);
    return Math.round((breakdown.total + other) * 100) / 100;
  }, [itineraryLegs, flight, breakdown.total]);

  if (!flight) return null;

  const validateGuest = () => {
    let valid = true;
    setNameError('');
    setEmailError('');
    if (!passengerName.trim() || passengerName.trim().length < 2) {
      setNameError('Enter a valid full name (min 2 characters).');
      valid = false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!passengerEmail.trim() || !emailRegex.test(passengerEmail.trim())) {
      setEmailError('Enter a valid email for your digital pass.');
      valid = false;
    }
    return valid;
  };

  const goNext = () => {
    setErrorMsg('');
    if (step === 0 && !validateGuest()) return;
    if (step === 1 && !selectedSeat) {
      setErrorMsg('Select a seat on the map to continue.');
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const handleSubmit = async () => {
    if (!selectedSeat) {
      setErrorMsg('Select a seat before confirming.');
      return;
    }
    if (flight.available_seats <= 0) {
      setErrorMsg('This flight is sold out.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const legsPayload =
        itineraryLegs.length > 0
          ? itineraryLegs.map((l) => ({ flightId: l.flight.id }))
          : null;

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flightId: flight.id,
          passengerName: passengerName.trim(),
          passengerEmail: passengerEmail.trim().toLowerCase(),
          assignedSeat: selectedSeat.id,
          seatPreference: selectedSeat.type,
          carbonOffsetAdded,
          baggageKg,
          wifiAdded: wifi,
          guestCheckout: true,
          legs: legsPayload,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Booking failed');
      onSuccess(data.data);
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during booking.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl glass-panel rounded-[1.75rem] p-6 sm:p-8 border border-white/80 shadow-2xl space-y-5 my-8">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-[var(--muted)] hover:text-[var(--ink)] rounded-full bg-white/70"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1 pr-10">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-sky-50 text-sky-800 border border-sky-100">
              {flight.flight_number}
            </span>
            <span className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
              Guest checkout
            </span>
          </div>
          <h2 className="text-2xl font-bold text-[var(--ink)] tracking-tight">Complete reservation</h2>
          <p className="text-xs text-[var(--muted)]">
            {flight.origin_city} ({flight.origin_code}) ✈ {flight.destination_city} ({flight.destination_code})
          </p>
        </div>

        {/* Progress steps */}
        <div className="flex items-center gap-2">
          {STEPS.map((label, i) => (
            <React.Fragment key={label}>
              <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-bold border ${
                  i === step
                    ? 'bg-sky-600 text-white border-sky-700 shadow-sm shadow-sky-600/20'
                    : i < step
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono ${
                    i === step
                      ? 'bg-white/20 text-white'
                      : i < step
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {i < step ? '✓' : i + 1}
                </span>
                <span className="hidden sm:inline">{label}</span>
              </div>
              {i < STEPS.length - 1 && <div className="flex-1 h-px bg-slate-200" />}
            </React.Fragment>
          ))}
        </div>

        {errorMsg && (
          <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {errorMsg}
          </div>
        )}

        {step === 0 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-sky-700" />
                Full name (passport)
              </label>
              <input
                type="text"
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                className={`w-full glass-input rounded-2xl py-3 px-4 text-sm ${nameError ? 'border-rose-500/80' : ''}`}
                placeholder="e.g. Sarah Jenkins"
              />
              {nameError && <p className="text-[11px] text-rose-400 mt-1">{nameError}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-sky-400" />
                Email (boarding pass delivery)
              </label>
              <input
                type="email"
                value={passengerEmail}
                onChange={(e) => setPassengerEmail(e.target.value)}
                className={`w-full glass-input rounded-2xl py-3 px-4 text-sm ${emailError ? 'border-rose-500/80' : ''}`}
                placeholder="sarah.jenkins@example.com"
              />
              {emailError && <p className="text-[11px] text-rose-400 mt-1">{emailError}</p>}
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              Continue as guest — we only use your email for the ticket and optional fare alerts.
            </p>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <SeatMap
              flightId={flight.id}
              selectedSeat={selectedSeat?.id ?? null}
              onSelect={setSelectedSeat}
            />

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2 flex items-center gap-1.5">
                <Luggage className="w-3.5 h-3.5 text-sky-400" />
                Checked baggage
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { kg: 0 as const, label: 'None', price: '$0' },
                  { kg: 23 as const, label: '1 × 23kg', price: '+$35' },
                  { kg: 46 as const, label: '2 × 23kg', price: '+$65' },
                ].map((opt) => (
                  <button
                    key={opt.kg}
                    type="button"
                    onClick={() => setBaggageKg(opt.kg)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-semibold border ${
                      baggageKg === opt.kg
                        ? 'bg-sky-600 text-white border-sky-700'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {opt.label}
                    <span className="block text-[10px] opacity-80">{opt.price}</span>
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between p-3 rounded-2xl bg-white/80 border border-slate-100 cursor-pointer">
              <div className="flex items-center gap-2 text-sm text-slate-200">
                <Wifi className="w-4 h-4 text-sky-400" />
                In-flight Wi‑Fi pass
                <span className="text-[10px] text-sky-300 font-mono">+$18</span>
              </div>
              <input
                type="checkbox"
                checked={wifi}
                onChange={(e) => setWifi(e.target.checked)}
                className="accent-sky-500 w-4 h-4"
              />
            </label>

            <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <Leaf className="w-4 h-4 text-emerald-400 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-emerald-300">Green Carbon Offset +$12</h4>
                  <p className="text-xs text-[var(--muted)] mt-0.5">
                    Neutralize {flight.co2_emissions_kg} kg CO₂ for this flight.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={carbonOffsetAdded}
                onChange={(e) => setCarbonOffsetAdded(e.target.checked)}
                className="accent-emerald-500 w-4 h-4 mt-1"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            {/* Transparent all-in pricing */}
            <div className="p-4 rounded-2xl bg-white/90 border border-slate-100 space-y-2 font-mono text-xs">
              <div className="text-[11px] uppercase tracking-wider text-[var(--muted)] font-sans font-semibold mb-1">
                Transparent all-in pricing
              </div>
              <div className="flex justify-between text-[var(--muted)]">
                <span>Base fare ({flight.cabin_class})</span>
                <span className="text-slate-200">${breakdown.baseFare.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[var(--muted)]">
                <span>Airport tax</span>
                <span>${breakdown.airportTax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[var(--muted)]">
                <span>Security fee</span>
                <span>${breakdown.securityFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[var(--muted)]">
                <span>Fuel surcharge</span>
                <span>${breakdown.fuelSurcharge.toFixed(2)}</span>
              </div>
              {breakdown.seatFee > 0 && (
                <div className="flex justify-between text-sky-300">
                  <span>Seat {selectedSeat?.id}</span>
                  <span>+${breakdown.seatFee.toFixed(2)}</span>
                </div>
              )}
              {breakdown.baggageFee > 0 && (
                <div className="flex justify-between text-sky-300">
                  <span>Checked baggage</span>
                  <span>+${breakdown.baggageFee.toFixed(2)}</span>
                </div>
              )}
              {breakdown.wifiFee > 0 && (
                <div className="flex justify-between text-sky-300">
                  <span>Wi‑Fi</span>
                  <span>+${breakdown.wifiFee.toFixed(2)}</span>
                </div>
              )}
              {breakdown.carbonOffsetFee > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Carbon offset</span>
                  <span>+${breakdown.carbonOffsetFee.toFixed(2)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-100 flex justify-between text-sm font-bold text-[var(--ink)]">
                <span>All-in total {itineraryLegs.length > 1 ? '(this + itinerary)' : ''}</span>
                <span className="text-sky-400">
                  ${itineraryLegs.length > 1 ? multiLegTotal.toFixed(2) : breakdown.total.toFixed(2)} USD
                </span>
              </div>
              <p className="text-[10px] text-[var(--muted)] font-sans pt-1">
                Guest · {passengerName} · {passengerEmail} · Seat {selectedSeat?.id}
              </p>
            </div>

            {onSwitchFlight && (
              <DisruptionHints flight={flight} onSelectAlternate={onSwitchFlight} />
            )}
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => (step === 0 ? onClose() : setStep((s) => s - 1))}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[var(--muted)] border border-slate-100 hover:bg-slate-50 flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            {step === 0 ? 'Cancel' : 'Back'}
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={goNext}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 flex items-center gap-1"
            >
              Continue
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={handleSubmit}
              className="px-5 py-3 rounded-xl text-xs font-bold bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 text-white shadow-lg shadow-sky-500/25 flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Locking seat…
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  Confirm guest booking (${breakdown.total.toFixed(0)})
                </>
              )}
            </button>
          )}
        </div>

        <div className="text-center text-[11px] text-[var(--muted)] flex items-center justify-center gap-1">
          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
          Taxes & fees shown upfront · seat locked in SQLite on confirm
        </div>
      </div>
    </div>
  );
}
