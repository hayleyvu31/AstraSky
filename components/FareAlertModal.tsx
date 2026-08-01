'use client';

import React, { useState } from 'react';
import { Bell, X, Loader2, CheckCircle } from 'lucide-react';

interface FareAlertModalProps {
  origin: string;
  destination: string;
  suggestedPrice: number;
  onClose: () => void;
}

export default function FareAlertModal({
  origin,
  destination,
  suggestedPrice,
  onClose,
}: FareAlertModalProps) {
  const [email, setEmail] = useState('');
  const [targetPrice, setTargetPrice] = useState(Math.max(100, Math.round(suggestedPrice * 0.9)));
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/fare-alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          originCode: origin === 'ALL' ? 'JFK' : origin,
          destinationCode: destination === 'ALL' ? 'LHR' : destination,
          targetPrice,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save alert');
      setDone(true);
    } catch (err: any) {
      setError(err.message || 'Could not create alert');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-md glass-panel rounded-3xl p-6 border border-white/15 space-y-4">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-900/60"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-amber-400" />
          <h3 className="text-lg font-bold text-white">Fare alert</h3>
        </div>
        <p className="text-xs text-slate-400">
          Guest-friendly — no account required. We watch{' '}
          <strong className="text-slate-200">
            {origin === 'ALL' ? 'JFK' : origin} → {destination === 'ALL' ? 'LHR' : destination}
          </strong>{' '}
          and signal when the fare drops to your target.
        </p>

        {done ? (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            Alert saved. Check My Bookings email lookup anytime — you stay a guest.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full glass-input rounded-xl py-2.5 px-3 text-sm"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Target price (USD)
              </label>
              <input
                type="number"
                min={50}
                required
                value={targetPrice}
                onChange={(e) => setTargetPrice(Number(e.target.value))}
                className="mt-1 w-full glass-input rounded-xl py-2.5 px-3 text-sm font-mono"
              />
            </div>
            {error && <p className="text-xs text-rose-400">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bell className="w-4 h-4" />}
              Save alert
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
