'use client';

import React, { useState, useEffect, useRef } from 'react';
import Navbar from '@/components/Navbar';
import SearchFilters from '@/components/SearchFilters';
import FlightCard from '@/components/FlightCard';
import BookingModal from '@/components/BookingModal';
import TicketConfirmationModal from '@/components/TicketConfirmationModal';
import MyBookingsModal from '@/components/MyBookingsModal';
import PriceCalendar from '@/components/PriceCalendar';
import TripPlanner from '@/components/TripPlanner';
import FareAlertModal from '@/components/FareAlertModal';
import type { Flight, ItineraryLeg } from '@/lib/types';
import {
  RefreshCw,
  Loader2,
  AlertCircle,
  X,
  CalendarDays,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export default function HomePage() {
  const [tripType, setTripType] = useState<'one-way' | 'round-trip' | 'multi-city'>('one-way');
  const [origin, setOrigin] = useState<string>('ALL');
  const [destination, setDestination] = useState<string>('ALL');
  const [maxPrice, setMaxPrice] = useState<number>(1500);
  const [selectedAirline, setSelectedAirline] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<string>('price');
  const [cabinClass, setCabinClass] = useState<'Economy' | 'Premium Economy' | 'Business'>('Economy');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [bookingSuccessData, setBookingSuccessData] = useState<any | null>(null);
  const [showMyBookings, setShowMyBookings] = useState<boolean>(false);
  const [showFareAlert, setShowFareAlert] = useState(false);
  const [itineraryLegs, setItineraryLegs] = useState<ItineraryLeg[]>([]);
  const [carbonOffsetCount, setCarbonOffsetCount] = useState<number>(0);
  const [calendarHintPrice, setCalendarHintPrice] = useState(500);
  const [showCalendar, setShowCalendar] = useState(false);

  const resultsRef = useRef<HTMLElement | null>(null);

  const airports = [
    { code: 'JFK', city: 'New York' },
    { code: 'LHR', city: 'London' },
    { code: 'HND', city: 'Tokyo' },
    { code: 'SIN', city: 'Singapore' },
    { code: 'CDG', city: 'Paris' },
    { code: 'LAX', city: 'Los Angeles' },
    { code: 'DXB', city: 'Dubai' },
    { code: 'SFO', city: 'San Francisco' },
    { code: 'FRA', city: 'Frankfurt' },
    { code: 'SYD', city: 'Sydney' },
  ];

  const airlines = [
    'Astra Airways',
    'SkyLine Express',
    'AeroGlobal',
    'Pacific Star',
    'Nordik Air',
    'Zenith Jet',
  ];

  const fetchFlights = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (origin !== 'ALL') params.append('origin', origin);
      if (destination !== 'ALL') params.append('destination', destination);
      if (maxPrice) params.append('maxPrice', maxPrice.toString());
      if (selectedAirline !== 'ALL') params.append('airline', selectedAirline);
      if (sortBy) params.append('sortBy', sortBy);
      if (selectedDate) params.append('date', selectedDate);
      if (cabinClass) params.append('cabin', cabinClass);

      const res = await fetch(`/api/flights?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setFlights(data.data || []);
      } else {
        throw new Error(data.error || 'Failed to load flights');
      }
    } catch (err: any) {
      setError(err.message || 'Error fetching flights');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlights();
  }, [origin, destination, maxPrice, selectedAirline, sortBy, selectedDate, cabinClass]);

  const handleSelectFlexDate = (date: string, price: number) => {
    const next = selectedDate === date ? null : date;
    setSelectedDate(next);
    setCalendarHintPrice(price);
    if (next) setMaxPrice((prev) => Math.max(prev, price + 150));
    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleResetFilters = () => {
    setTripType('one-way');
    setOrigin('ALL');
    setDestination('ALL');
    setMaxPrice(1500);
    setSelectedAirline('ALL');
    setSortBy('price');
    setCabinClass('Economy');
    setSelectedDate(null);
    setItineraryLegs([]);
  };

  const handleBookingSuccess = (bookingData: any) => {
    setSelectedFlight(null);
    setBookingSuccessData(bookingData);
    setCarbonOffsetCount(
      (prev) => prev + (bookingData.booking?.carbon_offset_added ? 1 : 0)
    );
    setItineraryLegs([]);
    fetchFlights();
  };

  const addToItinerary = (flight: Flight) => {
    setItineraryLegs((prev) => {
      if (prev.some((l) => l.flight.id === flight.id)) return prev;
      let role: ItineraryLeg['role'] = 'segment';
      if (tripType === 'round-trip') {
        role = prev.length === 0 ? 'outbound' : 'return';
      }
      return [...prev, { flight, role, segmentIndex: prev.length }];
    });
  };

  const itineraryHint =
    tripType === 'round-trip'
      ? itineraryLegs.length === 0
        ? 'Select an outbound flight, then add a return.'
        : 'Add a return flight on the reverse route, then checkout.'
      : 'Add multiple segments for your multi-city itinerary.';

  const flexLabel = selectedDate
    ? new Date(`${selectedDate}T12:00:00`).toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        onOpenMyBookings={() => setShowMyBookings(true)}
        carbonOffsetCount={carbonOffsetCount}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Brand-first, one job */}
        <section className="pt-2 pb-1">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--ink)]">
            Astra<span className="gradient-text-cyan">Sky</span>
          </h1>
          <p className="mt-2 text-[var(--muted)] text-sm sm:text-base max-w-xl">
            Find a flight, pick a fair fare, and fly greener — without the clutter.
          </p>
        </section>

        <SearchFilters
          tripType={tripType}
          setTripType={setTripType}
          origin={origin}
          setOrigin={setOrigin}
          destination={destination}
          setDestination={setDestination}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
          selectedAirline={selectedAirline}
          setSelectedAirline={setSelectedAirline}
          sortBy={sortBy}
          setSortBy={setSortBy}
          cabinClass={cabinClass}
          setCabinClass={setCabinClass}
          onReset={handleResetFilters}
          airports={airports}
          airlines={airlines}
        />

        {/* Advanced tools — progressive disclosure */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setShowCalendar((v) => !v)}
            className="pill text-[var(--accent)] font-semibold"
          >
            <CalendarDays className="w-3.5 h-3.5" />
            Flexible dates
            {selectedDate ? ` · ${flexLabel}` : ''}
            {showCalendar ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showCalendar && (
            <PriceCalendar
              origin={origin}
              destination={destination}
              selectedDate={selectedDate}
              selectedPrice={calendarHintPrice}
              onSelectDate={handleSelectFlexDate}
              onClearDate={() => setSelectedDate(null)}
              onOpenFareAlert={() => setShowFareAlert(true)}
            />
          )}

          {(tripType === 'round-trip' || tripType === 'multi-city' || itineraryLegs.length > 0) && (
            <TripPlanner
              tripType={tripType}
              legs={itineraryLegs}
              onRemoveLeg={(index) =>
                setItineraryLegs((prev) => prev.filter((_, i) => i !== index))
              }
              onClear={() => setItineraryLegs([])}
              onBookItinerary={() => {
                if (itineraryLegs[0]) setSelectedFlight(itineraryLegs[0].flight);
              }}
              nextHint={itineraryHint}
            />
          )}
        </div>

        <section ref={resultsRef} id="flight-results" className="space-y-4 scroll-mt-28">
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-semibold text-[var(--ink)]">
                {loading
                  ? 'Searching…'
                  : `${flights.length} flight${flights.length === 1 ? '' : 's'}`}
              </span>
              {selectedDate && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(null)}
                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-sky-50 text-sky-800 border border-sky-100"
                >
                  {flexLabel}
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <button
              onClick={() => fetchFlights()}
              className="p-2 rounded-full hover:bg-white/70 text-[var(--muted)]"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-sky-600' : ''}`} />
            </button>
          </div>

          {error && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-700 text-sm flex items-center gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading && (
            <div className="py-16 text-center glass-panel rounded-[1.75rem]">
              <Loader2 className="w-7 h-7 text-sky-600 animate-spin mx-auto" />
              <p className="text-sm text-[var(--muted)] mt-3">Finding the best fares…</p>
            </div>
          )}

          {!loading && flights.length === 0 && (
            <div className="glass-panel rounded-[1.75rem] p-12 text-center space-y-3">
              <h3 className="text-lg font-bold text-[var(--ink)]">No flights match</h3>
              <p className="text-sm text-[var(--muted)]">Try clearing filters or another flex date.</p>
              <button
                onClick={handleResetFilters}
                className="btn-primary px-5 py-2.5 text-xs inline-flex"
              >
                Reset search
              </button>
            </div>
          )}

          {!loading &&
            flights.map((flight) => (
              <FlightCard
                key={`${flight.id}-${flight.flex_date || 'base'}`}
                flight={flight}
                tripType={tripType}
                onSelectFlight={(fl) => setSelectedFlight(fl)}
                onAddToItinerary={addToItinerary}
              />
            ))}
        </section>
      </main>

      <footer className="py-8 text-center text-xs text-[var(--muted)]">
        © 2026 AstraSky · Transparent fares · Guest checkout · Carbon-aware
      </footer>

      {selectedFlight && (
        <BookingModal
          flight={selectedFlight}
          itineraryLegs={itineraryLegs}
          onClose={() => setSelectedFlight(null)}
          onSuccess={handleBookingSuccess}
          onSwitchFlight={(fl) => setSelectedFlight(fl)}
        />
      )}

      {bookingSuccessData && (
        <TicketConfirmationModal
          bookingData={bookingSuccessData}
          onClose={() => setBookingSuccessData(null)}
        />
      )}

      {showMyBookings && <MyBookingsModal onClose={() => setShowMyBookings(false)} />}

      {showFareAlert && (
        <FareAlertModal
          origin={origin}
          destination={destination}
          suggestedPrice={calendarHintPrice}
          onClose={() => setShowFareAlert(false)}
        />
      )}
    </div>
  );
}
