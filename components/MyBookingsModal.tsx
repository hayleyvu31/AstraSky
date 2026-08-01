'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Search,
  Ticket,
  Armchair,
  Leaf,
  Loader2,
  AlertCircle,
  Trash2,
  Headphones,
  CheckCircle2,
  Clock,
  Ban,
} from 'lucide-react';

interface MyBookingsModalProps {
  onClose: () => void;
}

const REFUND_WINDOW_MS = 24 * 60 * 60 * 1000;

function refundInfo(createdAt: string, status?: string) {
  if (status === 'cancelled' || status === 'refunded') {
    return { eligible: false, label: 'Already refunded', msLeft: 0 };
  }
  const created = new Date(createdAt).getTime();
  const msLeft = REFUND_WINDOW_MS - (Date.now() - created);
  if (msLeft <= 0) {
    return { eligible: false, label: 'Refund window closed', msLeft: 0 };
  }
  const hours = Math.floor(msLeft / 3600000);
  const mins = Math.floor((msLeft % 3600000) / 60000);
  return {
    eligible: true,
    label: `${hours}h ${mins}m left for full refund`,
    msLeft,
  };
}

export default function MyBookingsModal({ onClose }: MyBookingsModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [contactBooking, setContactBooking] = useState<any | null>(null);
  const [contactMessage, setContactMessage] = useState('');
  const [confirmCancel, setConfirmCancel] = useState<any | null>(null);

  const fetchBookings = async (query = '') => {
    setLoading(true);
    setActionError('');
    try {
      const url = query ? `/api/bookings?q=${encodeURIComponent(query)}` : '/api/bookings';
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setBookings(data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
    } finally {
      setLoading(false);
      setSearched(true);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBookings(searchQuery.trim());
  };

  const handleCancel = async (booking: any) => {
    setBusyId(booking.id);
    setActionError('');
    setActionSuccess('');
    try {
      const res = await fetch(`/api/bookings/${booking.id}/cancel`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Cancel failed');
      }
      setActionSuccess(data.message);
      setConfirmCancel(null);
      await fetchBookings(searchQuery.trim());
    } catch (err: any) {
      setActionError(err.message || 'Could not cancel booking');
    } finally {
      setBusyId(null);
    }
  };

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactBooking) return;
    setBusyId(contactBooking.id);
    setActionError('');
    setActionSuccess('');
    try {
      const res = await fetch(`/api/bookings/${contactBooking.id}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: contactMessage }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to send message');
      }
      setActionSuccess(data.message);
      setContactBooking(null);
      setContactMessage('');
    } catch (err: any) {
      setActionError(err.message || 'Could not contact attendant');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl glass-panel rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-2xl space-y-6 my-8 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-sky-100 text-sky-700 border border-sky-200">
              <Ticket className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[var(--ink)] tracking-tight">My Reservations</h2>
              <p className="text-xs text-slate-600">
                Cancel within 24h for a full refund · or message cabin crew
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-600 hover:text-[var(--ink)] rounded-full bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex gap-2 flex-shrink-0">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--muted)] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by Reference (e.g. AS-TVAF) or Email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full glass-input rounded-2xl py-3 pl-11 pr-4 text-sm font-medium"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-3 rounded-2xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow-md transition-all flex items-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
          </button>
        </form>

        {actionSuccess && (
          <div className="flex items-start gap-2 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{actionSuccess}</span>
          </div>
        )}
        {actionError && (
          <div className="flex items-start gap-2 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{actionError}</span>
          </div>
        )}

        <div className="overflow-y-auto flex-1 space-y-4 pr-1">
          {loading && (
            <div className="py-12 text-center text-[var(--muted)] flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 text-sky-400 animate-spin" />
              <span className="text-xs font-mono">Querying database...</span>
            </div>
          )}

          {!loading && searched && bookings.length === 0 && (
            <div className="py-12 text-center space-y-2">
              <AlertCircle className="w-8 h-8 text-[var(--muted)] mx-auto" />
              <p className="text-sm font-medium text-[var(--muted)]">No bookings found</p>
              <p className="text-xs text-[var(--muted)]">
                Try searching for a different reference code or email address.
              </p>
            </div>
          )}

          {!loading &&
            bookings.map((b) => {
              const refund = refundInfo(b.created_at, b.status);
              const isRefunded = b.status === 'refunded' || b.status === 'cancelled';
              const paid = Number(b.total_paid || 0);

              return (
                <div
                  key={b.id}
                  className={`p-5 rounded-2xl bg-white/90 border space-y-4 transition-all ${
                    isRefunded
                      ? 'border-slate-700 opacity-80'
                      : 'border-slate-100 hover:border-sky-500/30'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-sky-100 text-sky-800 border border-sky-200">
                        {b.booking_reference}
                      </span>
                      <span className="text-xs font-bold text-[var(--ink)]">
                        {b.airline} ({b.flight_number})
                      </span>
                      {isRefunded && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-200 text-slate-700 border border-slate-300">
                          Refunded
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-600 font-mono">
                      Booked on {new Date(b.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                    <div>
                      <span className="text-slate-500 text-[10px] block uppercase font-semibold">Route</span>
                      <span className="font-bold text-[var(--ink)]">
                        {b.origin_code} ✈ {b.destination_code}
                      </span>
                      <span className="text-[10px] text-slate-600 block">
                        {b.origin_city} to {b.destination_city}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block uppercase font-semibold">Passenger</span>
                      <span className="font-bold text-[var(--ink)] truncate block">{b.passenger_name}</span>
                      <span className="text-[10px] text-slate-600 truncate block">
                        {b.passenger_email}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block uppercase font-semibold">Seat</span>
                      <span className="font-bold text-sky-700 flex items-center gap-1">
                        <Armchair className="w-3 h-3 text-sky-700" />
                        {b.assigned_seat}
                      </span>
                      <span className="text-[10px] text-slate-600">{b.seat_preference}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block uppercase font-semibold">
                        {isRefunded ? 'Refunded' : 'Total Paid'}
                      </span>
                      <span className="font-bold text-emerald-700">
                        ${isRefunded ? Number(b.refund_amount || paid).toFixed(2) : paid.toFixed(2)} USD
                      </span>
                    </div>
                  </div>

                  {b.carbon_offset_added === 1 && (
                    <div className="flex items-center gap-1.5 text-[11px] text-emerald-800 font-semibold bg-emerald-50 border border-emerald-100 rounded-xl px-2.5 py-1.5 w-fit">
                      <Leaf className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Green Carbon Offset Included ($12 contribution)</span>
                    </div>
                  )}

                  {!isRefunded && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold mr-auto px-2.5 py-1.5 rounded-full ${
                          refund.eligible
                            ? 'bg-amber-50 text-amber-900 border border-amber-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {refund.eligible ? (
                          <Clock className="w-3.5 h-3.5 text-amber-700" />
                        ) : (
                          <Ban className="w-3.5 h-3.5 text-slate-500" />
                        )}
                        {refund.label}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          setContactBooking(b);
                          setContactMessage(
                            `Hi, I booked ${b.booking_reference} (${b.origin_code}→${b.destination_code}) and may need to change my plans. Could you help?`
                          );
                          setActionError('');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-sm"
                      >
                        <Headphones className="w-3.5 h-3.5" />
                        Contact attendant
                      </button>

                      <button
                        type="button"
                        disabled={!refund.eligible || busyId === b.id}
                        onClick={() => {
                          setConfirmCancel(b);
                          setActionError('');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
                        title={
                          refund.eligible
                            ? 'Cancel within 24h for a full refund'
                            : 'Full refund only available in the first 24 hours'
                        }
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Cancel & refund
                      </button>
                    </div>
                  )}

                  {isRefunded && b.cancelled_at && (
                    <p className="text-[11px] text-slate-600 font-mono">
                      Cancelled {new Date(b.cancelled_at).toLocaleString()} · full refund issued
                    </p>
                  )}
                </div>
              );
            })}
        </div>
      </div>

      {/* Confirm cancel dialog */}
      {confirmCancel && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-md glass-panel rounded-3xl p-6 border border-rose-500/30 space-y-4">
            <h3 className="text-lg font-bold text-[var(--ink)]">Cancel booking & full refund?</h3>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              You are within the 24-hour free-cancellation window. We will release seat{' '}
              <strong className="text-sky-800">{confirmCancel.assigned_seat}</strong> on{' '}
              <strong>{confirmCancel.flight_number}</strong> and refund{' '}
              <strong className="text-emerald-800">
                ${Number(confirmCancel.total_paid).toFixed(2)}
              </strong>{' '}
              in full (including taxes & add-ons).
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmCancel(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 border border-slate-200 bg-white"
              >
                Keep booking
              </button>
              <button
                type="button"
                disabled={busyId === confirmCancel.id}
                onClick={() => handleCancel(confirmCancel)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white flex items-center gap-2"
              >
                {busyId === confirmCancel.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                Confirm cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contact attendant dialog */}
      {contactBooking && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-md glass-panel rounded-3xl p-6 border border-sky-500/30 space-y-4">
            <div className="flex items-center gap-2">
              <Headphones className="w-5 h-5 text-sky-700" />
              <h3 className="text-lg font-bold text-[var(--ink)]">Contact flight attendant</h3>
            </div>
            <p className="text-xs text-slate-600">
              Changed your mind, need a seat change, or have a special request? Message the crew
              desk for booking <strong className="text-sky-800">{contactBooking.booking_reference}</strong>.
            </p>
            <form onSubmit={handleContact} className="space-y-3">
              <textarea
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                rows={4}
                className="w-full glass-input rounded-2xl py-3 px-4 text-sm resize-none"
                placeholder="Tell us how we can help…"
                required
                minLength={5}
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setContactBooking(null);
                    setContactMessage('');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--muted)] border border-slate-100"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={busyId === contactBooking.id}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 flex items-center gap-2"
                >
                  {busyId === contactBooking.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Headphones className="w-3.5 h-3.5" />
                  )}
                  Send message
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
