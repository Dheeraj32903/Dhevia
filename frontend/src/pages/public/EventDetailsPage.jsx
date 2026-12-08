import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import eventService from '../../services/eventService';
import BookingForm from '../../components/booking/BookingForm';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import { Calendar, MapPin, ArrowLeft, Clock, ShieldCheck, Tag, Users, Share2 } from 'lucide-react';

const CATEGORY_IMAGES = {
  Technology: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
  Music: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80',
  Business: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
  Sports: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
  Arts: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
  Education: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80',
  Default: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80'
};

export const EventDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await eventService.getEventById(id);
        if (!data) throw new Error('Event not found.');
        setEvent(data);
      } catch (err) {
        setError(err.message || 'Unable to retrieve event details.');
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleBookingSuccess = (bookingResponse) => {
    const bookingId = bookingResponse?.bookingId || bookingResponse?.id;
    if (bookingId) {
      navigate(`/user/booking-confirmation/${bookingId}`, { state: { booking: bookingResponse } });
    } else {
      navigate('/user/booking-confirmation', { state: { booking: bookingResponse } });
    }
  };

  const formatINR = (amt) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amt || 0);
  };

  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen py-12">
        <div className="container mx-auto px-4">
          <LoadingSpinner text="Retrieving event details..." fullScreen />
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="bg-slate-50 min-h-screen py-12">
        <div className="container mx-auto px-4 max-w-2xl">
          <Link to="/events" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 mb-6">
            <ArrowLeft size={16} />
            <span>Back to Events Catalog</span>
          </Link>
          <ErrorAlert message={error || 'Event could not be found.'} />
        </div>
      </div>
    );
  }

  const isSoldOut = event.availableSeats <= 0;
  const eventImage = CATEGORY_IMAGES[event.category] || CATEGORY_IMAGES.Default;

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="container mx-auto px-4 lg:px-6">
        {/* Back Link */}
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 mb-6"
        >
          <ArrowLeft size={15} />
          <span>Back to All Events</span>
        </Link>

        {/* Clean Split Layout: Left Image & Details, Right Sticky Booking Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Visual & Overview */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            {/* Visual Poster Header */}
            <div className="relative rounded-2xl overflow-hidden border border-gray-200 bg-slate-100 shadow-sm aspect-[16/9]">
              <img
                src={eventImage}
                alt={event.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = CATEGORY_IMAGES.Default;
                }}
              />
              <div className="absolute top-4 left-4">
                <span className="bg-white/95 backdrop-blur-xs text-indigo-700 font-bold text-xs px-3 py-1.5 rounded-lg shadow-sm border border-gray-100 uppercase tracking-wide">
                  {event.category || 'Special Event'}
                </span>
              </div>
            </div>

            {/* Title & Basic Information */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-xs">
              <div className="flex items-center justify-between gap-4 mb-3">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  EVENT #{event.id}
                </span>

                {isSoldOut ? (
                  <span className="bg-rose-100 text-rose-700 font-bold text-xs px-3 py-1 rounded-full">
                    House Full
                  </span>
                ) : (
                  <span className="bg-emerald-100 text-emerald-800 font-bold text-xs px-3 py-1 rounded-full">
                    {event.availableSeats} of {event.totalSeats} Seats Available
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
                {event.title}
              </h1>

              {/* Quick Meta Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 my-4 border-y border-gray-100">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Calendar size={18} />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block font-medium">Date</span>
                    <span className="text-xs font-bold text-slate-800">{event.date}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                    <Clock size={18} />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block font-medium">Timing</span>
                    <span className="text-xs font-bold text-slate-800">{event.time || 'Schedule Confirmed'}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block font-medium">Venue</span>
                    <span className="text-xs font-bold text-slate-800">{event.location}</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="pt-2">
                <h3 className="text-lg font-bold text-slate-900 mb-3">About This Event</h3>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {event.description || 'Join this live session for keynote presentations, networking opportunities, and community activities.'}
                </p>
              </div>
            </div>

            {/* Organizer Notice */}
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Organized By</p>
                  <p className="text-sm font-bold text-slate-900">
                    {event.organizer || event.eventBy || event.eventManager?.name || 'Event Organizer'}
                  </p>
                  {(event.organization || event.eventManager?.organization) && (
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      {event.organization || event.eventManager?.organization}
                    </p>
                  )}
                </div>
              </div>
              <p className="text-[11px] text-slate-400 pt-2.5 border-t border-gray-100">
                Official listing on Dhevia. Tickets booked are authoritative and verified directly against the host venue roster.
              </p>
            </div>
          </div>

          {/* Right Column: Sticky Booking Widget */}
          <div className="lg:col-span-5 xl:col-span-4 sticky top-24">
            <BookingForm event={event} onBookingSuccess={handleBookingSuccess} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailsPage;
