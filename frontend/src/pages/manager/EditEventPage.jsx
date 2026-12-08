import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import eventService from '../../services/eventService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import { ArrowLeft } from 'lucide-react';

export const EditEventPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [originalEvent, setOriginalEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Technology',
    startDate: '',
    startTime: '10:00',
    endDate: '',
    endTime: '18:00',
    venue: '',
    price: '',
    totalSeats: '',
    availableSeats: ''
  });

  useEffect(() => {
    const fetchEvent = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await eventService.getEventById(id);
        if (!data) throw new Error('Event not found.');

        // Enforce organizer ownership
        const currentMgrId = user?.id || user?.userId;
        const eventMgrId = data?.eventManager?.id || data?.eventManagerId;
        if (eventMgrId && currentMgrId && Number(eventMgrId) !== Number(currentMgrId)) {
          throw new Error('You are not authorized to edit this event because it belongs to another organizer.');
        }

        setOriginalEvent(data);

        // Split dates and times safely
        const startParts = (data.startDate || data.date || '').split(' ');
        const endParts = (data.endDate || '').split(' ');

        setFormData({
          name: data.name || data.title || '',
          description: data.description || '',
          category: data.category || 'Technology',
          startDate: startParts[0] || '',
          startTime: startParts[1] || data.time || '10:00',
          endDate: endParts[0] || startParts[0] || '',
          endTime: endParts[1] || '18:00',
          venue: data.venue || data.location || '',
          price: data.price !== undefined ? data.price : 0,
          totalSeats: data.totalSeats !== undefined ? data.totalSeats : 0,
          availableSeats: data.availableSeats !== undefined ? data.availableSeats : 0
        });
      } catch (err) {
        setError(err.message || 'Failed to retrieve event details.');
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const seats = parseInt(formData.totalSeats, 10);
      const priceVal = parseFloat(formData.price);

      if (!formData.name.trim()) throw new Error('Event Name is required.');
      if (!formData.description.trim()) throw new Error('Event Description is required.');
      if (!formData.venue.trim()) throw new Error('Venue location is required.');
      if (!formData.startDate) throw new Error('Start date is required.');
      if (!formData.endDate) throw new Error('End date is required.');

      // Check dates
      const startDateTimeStr = `${formData.startDate}T${formData.startTime || '00:00'}`;
      const endDateTimeStr = `${formData.endDate}T${formData.endTime || '23:59'}`;
      if (new Date(endDateTimeStr) < new Date(startDateTimeStr)) {
        throw new Error('Event end date and time must be after the start date and time.');
      }

      if (isNaN(seats) || seats <= 0) {
        throw new Error('Total seats must be a positive number greater than 0.');
      }

      if (isNaN(priceVal) || priceVal < 0) {
        throw new Error('Price must be 0 or a positive number in INR (₹).');
      }

      // Preserve seat integrity: calculate booked tickets
      const bookedSeats = Math.max(0, (originalEvent?.totalSeats || 0) - (originalEvent?.availableSeats || 0));
      if (seats < bookedSeats) {
        throw new Error(`Total seating capacity cannot be reduced below ${bookedSeats}, as ${bookedSeats} tickets are already booked by attendees.`);
      }

      // New available seats is total seats minus already booked seats
      const computedAvailableSeats = seats - bookedSeats;

      const payload = {
        id: Number(id),
        name: formData.name.trim(),
        description: formData.description.trim(),
        category: formData.category,
        venue: formData.venue.trim(),
        startDate: formData.startTime ? `${formData.startDate} ${formData.startTime}` : formData.startDate,
        endDate: formData.endTime ? `${formData.endDate} ${formData.endTime}` : formData.endDate,
        eventBy: originalEvent?.organization || originalEvent?.organizer || originalEvent?.eventBy || user?.organization || user?.name || 'Event Organizer',
        price: priceVal,
        totalSeats: seats,
        availableSeats: computedAvailableSeats,
        eventManagerId: user?.userId || user?.id
      };

      await eventService.updateEvent(Number(id), payload);
      navigate('/manager/my-events');
    } catch (err) {
      setError(err.message || 'Failed to update event details.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen py-12">
        <div className="container mx-auto px-4 max-w-2xl">
          <LoadingSpinner text="Loading event details..." fullScreen />
        </div>
      </div>
    );
  }

  const bookedTickets = Math.max(0, (originalEvent?.totalSeats || 0) - (originalEvent?.availableSeats || 0));

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <Link
          to="/manager/my-events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 mb-6"
        >
          <ArrowLeft size={15} />
          <span>Back to My Events</span>
        </Link>

        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
            UPDATE EVENT
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 mb-1">
            Edit Event #{id}
          </h1>
          <p className="text-sm text-slate-500">
            Modify event listing details, schedule, or ticket price.
          </p>
        </div>

        <ErrorAlert message={error} onClose={() => setError(null)} />

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Event Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm text-slate-800 focus:border-indigo-600 outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm text-slate-800 focus:border-indigo-600 outline-none cursor-pointer"
              >
                <option value="Technology">Technology</option>
                <option value="Music">Music & Concerts</option>
                <option value="Business">Business & Leadership</option>
                <option value="Sports">Sports & Fitness</option>
                <option value="Arts">Arts & Culture</option>
                <option value="Education">Education & Workshops</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Venue Location
              </label>
              <input
                type="text"
                name="venue"
                value={formData.venue}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm text-slate-800 focus:border-indigo-600 outline-none"
                required
              />
            </div>
          </div>

          {/* Start Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Start Date
              </label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm text-slate-800 focus:border-indigo-600 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Start Time
              </label>
              <input
                type="time"
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm text-slate-800 focus:border-indigo-600 outline-none"
                required
              />
            </div>
          </div>

          {/* End Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                End Date
              </label>
              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm text-slate-800 focus:border-indigo-600 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                End Time
              </label>
              <input
                type="time"
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm text-slate-800 focus:border-indigo-600 outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Price (₹)
              </label>
              <input
                type="number"
                name="price"
                min="0"
                value={formData.price}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:border-indigo-600 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Total Seats <span className="text-slate-400 font-normal lowercase">(Min {bookedTickets} booked)</span>
              </label>
              <input
                type="number"
                name="totalSeats"
                min={bookedTickets || 1}
                value={formData.totalSeats}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-slate-800 focus:border-indigo-600 outline-none"
                required
              />
            </div>
          </div>

          {/* Seat Capacity Info Banner */}
          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 flex justify-between items-center text-xs">
            <span className="text-slate-600">Currently Booked: <strong>{bookedTickets}</strong></span>
            <span className="text-indigo-600 font-bold">
              Available: {Math.max(0, parseInt(formData.totalSeats || 0, 10) - bookedTickets)}
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Event Description
            </label>
            <textarea
              name="description"
              rows="4"
              value={formData.description}
              onChange={handleChange}
              className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm text-slate-800 focus:border-indigo-600 outline-none"
              required
            ></textarea>
          </div>

          <div className="flex gap-2 justify-end pt-4 border-t border-gray-100">
            <Link
              to="/manager/my-events"
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 cursor-pointer"
            >
              {saving ? 'Updating...' : 'Save Updates'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditEventPage;
