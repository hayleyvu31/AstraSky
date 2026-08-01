'use client';

import React from 'react';
import { 
  CheckCircle2, 
  X, 
  QrCode, 
  Leaf, 
  Plane, 
  Download, 
  Calendar, 
  User, 
  Armchair, 
  Ticket,
  Sparkles
} from 'lucide-react';

interface TicketConfirmationModalProps {
  bookingData: any;
  onClose: () => void;
}

export default function TicketConfirmationModal({ bookingData, onClose }: TicketConfirmationModalProps) {
  if (!bookingData) return null;

  const { booking, updatedFlight } = bookingData;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-lg overflow-y-auto animate-in zoom-in-95 duration-200">
      <div className="relative w-full max-w-xl glass-panel rounded-3xl p-6 sm:p-8 border border-white/20 shadow-2xl space-y-6 my-8">
        
        {/* Success Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-lg shadow-emerald-500/20 mb-2">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Booking Confirmed!
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Your seat is locked in SQLite and your digital pass is ready.
          </p>
        </div>

        {/* Boarding Pass Design Card */}
        <div className="rounded-3xl bg-slate-900 border border-white/10 overflow-hidden shadow-2xl relative">
          
          {/* Top Header Strip */}
          <div className="bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-700 px-6 py-4 flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <Plane className="w-5 h-5 transform -rotate-45" />
              <span className="font-bold tracking-wider font-mono">ASTRA SKY BOARDING PASS</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase opacity-80 block">REF CODE</span>
              <span className="font-mono font-black text-base text-sky-200 tracking-wider">
                {booking.booking_reference}
              </span>
            </div>
          </div>

          {/* Pass Body */}
          <div className="p-6 space-y-6">
            
            {/* Flight Route Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] uppercase text-slate-400 font-mono block">From</span>
                <span className="text-2xl font-bold font-mono text-white">{booking.origin_code}</span>
                <span className="text-xs text-slate-400 block">{booking.origin_city}</span>
              </div>

              <div className="flex flex-col items-center">
                <span className="text-[10px] text-sky-400 font-mono mb-1">{booking.airline}</span>
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-xs text-sky-300 font-mono">
                  {booking.flight_number}
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] uppercase text-slate-400 font-mono block">To</span>
                <span className="text-2xl font-bold font-mono text-emerald-400">{booking.destination_code}</span>
                <span className="text-xs text-slate-400 block">{booking.destination_city}</span>
              </div>
            </div>

            {/* Passenger & Seat Details */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs font-mono">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase">Passenger (guest)</span>
                <span className="font-bold text-white text-sm truncate block">{booking.passenger_name}</span>
                <span className="text-[11px] text-slate-500 truncate block">{booking.passenger_email}</span>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase">Assigned Seat</span>
                <span className="font-bold text-sky-400 text-base flex items-center gap-1">
                  <Armchair className="w-4 h-4 text-sky-400" />
                  {booking.assigned_seat}
                </span>
                <span className="text-[10px] text-slate-400">{booking.seat_preference}</span>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase">All-in paid</span>
                <span className="font-bold text-emerald-400 text-base">${Number(booking.total_paid).toFixed(2)} USD</span>
                <span className="text-[10px] text-slate-400">
                  base ${Number(booking.base_fare || 0).toFixed(0)} + taxes ${Number(booking.taxes_fees || 0).toFixed(0)}
                </span>
              </div>
            </div>

            {(booking.baggage_kg > 0 || booking.wifi_added === 1) && (
              <div className="flex flex-wrap gap-2 text-[11px]">
                {booking.baggage_kg > 0 && (
                  <span className="px-2 py-1 rounded-lg bg-slate-800 border border-white/10 text-slate-300">
                    Baggage {booking.baggage_kg}kg
                  </span>
                )}
                {booking.wifi_added === 1 && (
                  <span className="px-2 py-1 rounded-lg bg-slate-800 border border-white/10 text-slate-300">
                    Wi‑Fi included
                  </span>
                )}
              </div>
            )}

            {Array.isArray(bookingData.itinerary) && bookingData.itinerary.length > 1 && (
              <div className="p-3 rounded-2xl bg-sky-950/40 border border-sky-500/25 space-y-2">
                <span className="text-[10px] uppercase tracking-wider text-sky-300 font-bold">
                  Trip itinerary · {booking.itinerary_id}
                </span>
                {bookingData.itinerary.map((leg: any) => (
                  <div key={leg.id} className="flex justify-between text-[11px] font-mono text-slate-300">
                    <span>
                      {leg.flight_number} {leg.origin_code}→{leg.destination_code} · seat {leg.assigned_seat}
                    </span>
                    <span>${Number(leg.total_paid).toFixed(0)}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Carbon Offset Badge Certificate (if added) */}
            {booking.carbon_offset_added === 1 && (
              <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 flex items-center gap-3 text-xs text-emerald-300">
                <Leaf className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                <div>
                  <span className="font-bold text-emerald-400 flex items-center gap-1">
                    Certified 100% Carbon Neutral Ticket <Sparkles className="w-3 h-3 text-emerald-300" />
                  </span>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    Your $12 offset neutralized {booking.co2_emissions_kg} kg CO2 emissions for this flight.
                  </p>
                </div>
              </div>
            )}

            {/* QR Code & Barcode Mock */}
            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Boarding Pass Code</span>
                <div className="font-mono text-xs text-slate-300 tracking-widest uppercase">
                  ASTRA-{booking.id.substring(3, 10).toUpperCase()}
                </div>
                <div className="text-[10px] text-slate-500 font-mono">
                  Seats remaining: {updatedFlight.available_seats} / {updatedFlight.total_seats}
                </div>
              </div>

              <div className="p-2 bg-white rounded-xl text-slate-950 flex items-center justify-center shadow-md">
                <QrCode className="w-12 h-12" />
              </div>
            </div>

          </div>

        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/10 text-xs font-semibold flex items-center gap-2 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Print Pass</span>
          </button>

          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-sky-500/25 transition-all"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
}
