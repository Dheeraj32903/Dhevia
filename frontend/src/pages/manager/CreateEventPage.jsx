import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import eventService from '../../services/eventService';
import managerService from '../../services/managerService';
import ErrorAlert from '../../components/common/ErrorAlert';
import { PlusCircle, ArrowLeft, Building2 } from 'lucide-react';

export const CreateEventPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [managerOrg, setManagerOrg] = useState(user?.organization || '');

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
    totalSeats: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrg = async () => {
      const mgrId = user?.userId || user?.id;
      if (mgrId) {
        try {
          const profile = await managerService.getManagerProfile(mgrId);
          if (profile?.organization) {
            setManagerOrg(profile.organization);
          }
        } catch (err) {
          console.warn('Could not retrieve manager organization:', err);
        }
      }
    };
    fetchOrg();
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      // Auto-set end date if start date is changed and end date was empty or earlier
      if (name === 'startDate' && (!prev.endDate || prev.endDate < value)) {
        updated.endDate = value;
      }
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const seats = parseInt(formData.totalSeats, 10);
      const priceVal = parseFloat(formData.price);

      if (!formData.name.trim()) throw new Error('Event Name is required.');
      if (!formData.description.trim()) throw new Error('Event Description is required.');
      if (!formData.category) throw new Error('Event Category is required.');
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
        throw new Error('Ticket price must be 0 or a positive number in INR (₹).');
      }

      const orgName = (managerOrg || user?.organization || user?.name || 'Event Organizer').trim();

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        category: formData.category,
        venue: formData.venue.trim(),
        startDate: formData.startTime ? `${formData.startDate} ${formData.startTime}` : formData.startDate,
        endDate: formData.endTime ? `${formData.endDate} ${formData.endTime}` : formData.endDate,
        eventBy: orgName,
        price: priceVal,
        totalSeats: seats,
        availableSeats: seats,
        eventManagerId: user?.userId || user?.id
      };

      await eventService.createEvent(payload);
      navigate('/manager/my-events');
    } catch (err) {
      setError(err.message || 'Failed to publish event. Please verify inputs.');
    } finally {
      setLoading(false);
    }
  };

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

        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              NEW EVENT
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 mb-1">
              Publish New Event
            </h1>
            <p className="text-sm text-slate-500">
              Set up the venue, schedule, seating inventory, and ticket pricing in INR (₹).
            </p>
          </div>
          {(managerOrg || user?.organization) && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-900 self-start sm:self-auto">
              <Building2 size={14} className="text-indigo-600" />
              <span>Hosting as: <strong>{managerOrg || user?.organization}</strong></span>
            </div>
          )}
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
              placeholder="e.g. Annual Technology & AI Summit 2026"
              value={formData.name}
              onChange={handleChange}
              className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-indigo-600 outline-none"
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
                placeholder="e.g. Grand Convention Center, Hyderabad"
                value={formData.venue}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-indigo-600 outline-none"
                required
              />
            </div>
          </div>

          {/* Schedule: Start Date & Time */}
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

          {/* Schedule: End Date & Time */}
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
                Ticket Price in INR (₹)
              </label>
              <input
                type="number"
                name="price"
                min="0"
                step="1"
                placeholder="e.g. 750 (0 for free entry)"
                value={formData.price}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm text-slate-800 focus:border-indigo-600 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Total Seating Capacity
              </label>
              <input
                type="number"
                name="totalSeats"
                min="1"
                placeholder="e.g. 150"
                value={formData.totalSeats}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2 text-sm text-slate-800 focus:border-indigo-600 outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Event Description & Agenda
            </label>
            <textarea
              name="description"
              rows="4"
              placeholder="Outline keynote speakers, conference agenda, and attendee guidelines..."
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
              disabled={loading}
              className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 cursor-pointer"
            >
              {loading ? 'Publishing...' : 'Publish Event Now'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEventPage;
