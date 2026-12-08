import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, ArrowRight } from 'lucide-react';

// Curated high-resolution image pools per category for deterministic distribution
const CATEGORY_IMAGE_POOLS = {
  Technology: [
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1591115765373-5207764f72e7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80'
  ],
  Music: [
    'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=800&q=80'
  ],
  Business: [
    'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80'
  ],
  Sports: [
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80'
  ],
  Arts: [
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1508997449629-303059a039c0?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80'
  ],
  Education: [
    'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80'
  ],
  Default: [
    'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80'
  ]
};

// Deterministic image selection ensures stability between renders while differentiating events
const getEventImage = (event) => {
  if (event.imageUrl) return event.imageUrl;
  const categoryKey = event.category && CATEGORY_IMAGE_POOLS[event.category] ? event.category : 'Default';
  const pool = CATEGORY_IMAGE_POOLS[categoryKey] || CATEGORY_IMAGE_POOLS.Default;
  const idSeed = Number(event.id) || 0;
  const titleSeed = (event.title || event.name || '').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const index = Math.abs(idSeed + titleSeed) % pool.length;
  return pool[index];
};

export const EventCard = ({ event }) => {
  const navigate = useNavigate();
  if (!event) return null;

  const isSoldOut = event.availableSeats <= 0;
  const isLowStock = event.availableSeats > 0 && event.availableSeats <= 10;

  // Format price in Indian Rupees (₹)
  const formatINR = (amt) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amt || 0);
  };

  const imageUrl = getEventImage(event);

  const handleCardClick = () => {
    navigate(`/events/${event.id}`);
  };

  return (
    <div
      onClick={handleCardClick}
      className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between cursor-pointer"
    >
      <div>
        {/* Event Poster Visual - Compact 16:9 ratio */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
          <img
            src={imageUrl}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = CATEGORY_IMAGE_POOLS.Default[0];
            }}
          />

          {/* Category overlay badge */}
          <div className="absolute top-2.5 left-2.5">
            <span className="bg-white/95 backdrop-blur-xs text-indigo-700 font-semibold text-[11px] px-2 py-0.5 rounded-md shadow-2xs border border-white/60">
              {event.category || 'Featured'}
            </span>
          </div>

          {/* Availability Badge */}
          {isSoldOut ? (
            <div className="absolute top-2.5 right-2.5">
              <span className="bg-rose-600 text-white font-semibold text-[11px] px-2 py-0.5 rounded-md shadow-xs">
                Sold out
              </span>
            </div>
          ) : isLowStock ? (
            <div className="absolute top-2.5 right-2.5">
              <span className="bg-amber-500 text-white font-semibold text-[11px] px-2 py-0.5 rounded-md shadow-xs">
                {event.availableSeats} left
              </span>
            </div>
          ) : null}
        </div>

        {/* Content Body - Tighter, cleaner spacing */}
        <div className="p-3.5 sm:p-4">
          <h3 className="font-bold text-slate-900 text-sm sm:text-[15px] line-clamp-1 mb-1.5 group-hover:text-indigo-600 transition-colors">
            {event.title}
          </h3>

          <div className="space-y-1 text-[11px] sm:text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <Calendar size={12} className="text-indigo-600 shrink-0" />
              <span className="truncate">{event.date} {event.time ? `• ${event.time}` : ''}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin size={12} className="text-rose-500 shrink-0" />
              <span className="truncate">{event.location}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card Footer: Clean Price & Action */}
      <div className="px-3.5 sm:px-4 py-2.5 sm:py-3 border-t border-slate-100 flex items-center justify-between bg-slate-50/40">
        <div>
          <span className="text-[10px] text-slate-400 block uppercase font-medium">From</span>
          <span className="font-extrabold text-slate-900 text-sm sm:text-base tracking-tight">
            {formatINR(event.price)}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/events/${event.id}`);
          }}
          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            isSoldOut
              ? 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs hover:shadow-md'
          }`}
          style={!isSoldOut ? { color: '#ffffff' } : {}}
        >
          <span>{isSoldOut ? 'View' : 'Book'}</span>
          <ArrowRight size={12} />
        </button>
      </div>
    </div>
  );
};

export default EventCard;
