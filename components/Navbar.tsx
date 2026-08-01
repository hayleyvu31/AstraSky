'use client';

import React from 'react';
import { Plane, Ticket } from 'lucide-react';

interface NavbarProps {
  onOpenMyBookings: () => void;
  carbonOffsetCount: number;
}

export default function Navbar({ onOpenMyBookings, carbonOffsetCount }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4">
        <div className="glass-panel rounded-full h-14 px-4 sm:px-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shadow-md shadow-sky-500/25">
              <Plane className="w-4 h-4 -rotate-45" />
            </div>
            <span className="text-lg font-bold tracking-tight text-[var(--ink)]">
              Astra<span className="gradient-text-cyan">Sky</span>
            </span>
          </div>

          <button
            onClick={onOpenMyBookings}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-100 transition-colors"
          >
            <Ticket className="w-4 h-4" />
            <span className="hidden sm:inline">My trips</span>
            {carbonOffsetCount > 0 && (
              <span className="min-w-[1.25rem] h-5 px-1.5 rounded-full bg-emerald-500 text-white text-[11px] font-bold flex items-center justify-center">
                {carbonOffsetCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
