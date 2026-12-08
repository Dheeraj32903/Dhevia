import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Calendar,
  MapPin,
  Tag,
  Sparkles,
  Zap,
  TicketCheck,
  ShieldCheck
} from 'lucide-react';
import eventService from '../../services/eventService';
import EventCard from '../../components/event/EventCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const CATEGORY_IMAGES = {
  Technology: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=80',
  Music: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1400&q=80',
  Business: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1400&q=80',
  Default: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1400&q=80'
};

const getEventImage = (evt) => {
  if (evt.imageUrl) return evt.imageUrl;
  return CATEGORY_IMAGES[evt.category] || CATEGORY_IMAGES.Default;
};

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(price || 0);
};

export const HomePage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await eventService.getAllEvents();
        setEvents(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Failed to load events for homepage:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const featured = events.slice(0, 5);
  const highlights = events.slice(0, 4);

  // Auto-advance carousel every 3.5 seconds
  useEffect(() => {
    if (featured.length <= 1 || isPaused) return;
    timerRef.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % featured.length);
    }, 3500);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [featured.length, isPaused]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % featured.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + featured.length) % featured.length);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* 1. FEATURED EVENT CAROUSEL (Immediately below Navbar) */}
      <section
        className="relative bg-slate-950 text-white overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {loading ? (
          <div className="h-[420px] sm:h-[480px] flex items-center justify-center">
            <LoadingSpinner message="Loading featured events..." />
          </div>
        ) : featured.length === 0 ? (
          <div className="h-[360px] flex flex-col items-center justify-center text-center px-4">
            <Sparkles size={36} className="text-indigo-400 mb-3" />
            <h2 className="text-2xl font-bold text-white mb-2">Welcome to Dhevia</h2>
            <p className="text-sm text-slate-300 max-w-md mb-5">
              Discover, book, and experience unforgettable live events, conferences, and festivals.
            </p>
            <Link
              to="/events"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-md"
            >
              Explore Catalog
            </Link>
          </div>
        ) : (
          <div className="relative h-[420px] sm:h-[480px] w-full">
            {/* Carousel Slides */}
            <div
              className="flex h-full transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {featured.map((evt, idx) => {
                const bgImage = getEventImage(evt);
                return (
                  <div key={evt.id || idx} className="min-w-full h-full relative flex items-end">
                    {/* Background Hero Image */}
                    <img
                      src={bgImage}
                      alt={evt.name}
                      className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                    {/* Dark gradient backdrop */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/20" />
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/50 to-transparent" />

                    {/* Slide Content */}
                    <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 sm:pb-16 w-full">
                      <div className="max-w-2xl">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-indigo-600 text-white uppercase tracking-wider shadow-sm">
                            <Tag size={12} />
                            {evt.category || 'Featured'}
                          </span>
                          <span className="text-xs font-semibold text-slate-200 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
                            {evt.availableSeats > 0 ? `${evt.availableSeats} seats remaining` : 'Sold Out'}
                          </span>
                        </div>

                        <h2
                          style={{ color: '#FFFFFF' }}
                          className="text-2xl sm:text-4xl lg:text-5xl font-extrabold !text-white tracking-tight leading-tight mb-3 drop-shadow-lg"
                        >
                          {evt.name}
                        </h2>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-200 mb-5">
                          <span className="flex items-center gap-1.5" style={{ color: '#E2E8F0' }}>
                            <Calendar size={14} className="text-indigo-400" />
                            {evt.date || `${evt.startDate || ''} ${evt.endDate ? '- ' + evt.endDate : ''}`}
                          </span>
                          <span className="flex items-center gap-1.5" style={{ color: '#E2E8F0' }}>
                            <MapPin size={14} className="text-indigo-400" />
                            {evt.venue || 'Venue TBA'}
                          </span>
                          <span className="font-bold text-white text-sm" style={{ color: '#FFFFFF' }}>
                            {formatPrice(evt.price)}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <Link
                            to={`/events/${evt.id}`}
                            className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer"
                          >
                            <span>Book Tickets</span>
                            <ArrowRight size={14} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Arrows */}
            {featured.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevSlide}
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-md border border-white/15 transition-all cursor-pointer"
                  aria-label="Previous event"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-md border border-white/15 transition-all cursor-pointer"
                  aria-label="Next event"
                >
                  <ChevronRight size={20} />
                </button>

                {/* Carousel Indicators */}
                <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
                  {featured.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setCurrentSlide(i)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        currentSlide === i ? 'w-6 bg-indigo-500' : 'w-1.5 bg-white/40 hover:bg-white/70'
                      }`}
                      aria-label={`Slide ${i + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </section>

      {/* 2. UPCOMING HIGHLIGHTS (Compact, responsive card grid) */}
      <section className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-6 sm:mb-8">
            <div>
              <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-1">
                Curated Events
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Upcoming Highlights
              </h2>
            </div>
            <Link
              to="/events"
              className="group inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              <span>View all</span>
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {loading ? (
            <div className="py-12">
              <LoadingSpinner message="Loading upcoming events..." />
            </div>
          ) : highlights.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center">
              <p className="text-sm text-slate-500">No events currently scheduled. Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {highlights.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. WHY DHEVIA (Sleek, Animated, Zero Unnecessary Matter) */}
      <section className="py-12 sm:py-16 bg-white border-t border-slate-100 relative overflow-hidden">
        {/* Soft background aura */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[280px] bg-gradient-to-r from-indigo-50/50 via-purple-50/30 to-pink-50/40 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Why Dhevia
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {/* Card 1 */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200/80 bg-gradient-to-b from-white to-slate-50/70 shadow-xs hover:shadow-lg hover:-translate-y-2 transition-all duration-300 animate-hang-a group">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-xs">
                <Sparkles size={22} />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">
                Curated Events
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Handpicked concerts, festivals, and tech summits.
              </p>
            </div>

            {/* Card 2 */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200/80 bg-gradient-to-b from-white to-slate-50/70 shadow-xs hover:shadow-lg hover:-translate-y-2 transition-all duration-300 animate-hang-b group">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-amber-500 group-hover:text-white transition-all shadow-xs">
                <Zap size={22} />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1 group-hover:text-amber-600 transition-colors">
                1-Click Booking
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Fast, seamless checkout with real-time seat availability.
              </p>
            </div>

            {/* Card 3 */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200/80 bg-gradient-to-b from-white to-slate-50/70 shadow-xs hover:shadow-lg hover:-translate-y-2 transition-all duration-300 animate-hang-c group">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-xs">
                <TicketCheck size={22} />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1 group-hover:text-emerald-600 transition-colors">
                Instant E-Tickets
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Digital tickets and email confirmations in seconds.
              </p>
            </div>

            {/* Card 4 */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200/80 bg-gradient-to-b from-white to-slate-50/70 shadow-xs hover:shadow-lg hover:-translate-y-2 transition-all duration-300 animate-hang-d group">
              <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-purple-600 group-hover:text-white transition-all shadow-xs">
                <ShieldCheck size={22} />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1 group-hover:text-purple-600 transition-colors">
                Verified & Secure
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                100% genuine passes with certified event organizers.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

