import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import eventService from '../../services/eventService';
import EventGrid from '../../components/event/EventGrid';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';

export const EventsCatalogPage = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('search') || '';

  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [sortBy, setSortBy] = useState('DEFAULT');

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await eventService.getAllEvents();
        const list = Array.isArray(data) ? data : [];
        setEvents(list);
        setFilteredEvents(list);
      } catch (err) {
        setError(err.message || 'Failed to fetch events catalog.');
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  // Sync if URL search param updates
  useEffect(() => {
    if (searchParams.get('search') !== null) {
      setSearchTerm(searchParams.get('search'));
    }
  }, [searchParams]);

  // Dynamic Filtering & Sorting
  useEffect(() => {
    let result = [...events];

    // Search query filter
    if (searchTerm.trim() !== '') {
      const q = searchTerm.toLowerCase();
      result = result.filter(
        (e) =>
          e.title?.toLowerCase().includes(q) ||
          e.description?.toLowerCase().includes(q) ||
          e.location?.toLowerCase().includes(q) ||
          e.category?.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (selectedCategory !== 'ALL') {
      result = result.filter(
        (e) => (e.category || '').toUpperCase() === selectedCategory.toUpperCase()
      );
    }

    // Sorting
    if (sortBy === 'PRICE_LOW_HIGH') {
      result.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sortBy === 'PRICE_HIGH_LOW') {
      result.sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (sortBy === 'SEATS') {
      result.sort((a, b) => (b.availableSeats || 0) - (a.availableSeats || 0));
    }

    setFilteredEvents(result);
  }, [searchTerm, selectedCategory, sortBy, events]);

  const rawCategories = [...new Set(events.map((e) => e.category).filter(Boolean))];
  const categories = ['ALL', ...rawCategories];

  return (
    <div className="bg-slate-50 min-h-screen py-6 sm:py-8">
      <div className="container mx-auto px-4 lg:px-6">
        <ErrorAlert message={error} onClose={() => setError(null)} />

        {/* Filter & Search Bar Card (Top of Events) */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 shadow-xs mb-6">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between mb-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by title, category, venue..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
              />
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 w-full md:w-auto">
              <div className="relative w-full md:min-w-[200px]">
                <ArrowUpDown size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 rounded-lg pl-8 pr-4 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-600 transition-all cursor-pointer"
                >
                  <option value="DEFAULT">Sort By: Featured</option>
                  <option value="PRICE_LOW_HIGH">Price: Low to High (₹)</option>
                  <option value="PRICE_HIGH_LOW">Price: High to Low (₹)</option>
                  <option value="SEATS">Most Seats Available</option>
                </select>
              </div>
            </div>
          </div>

          {/* TicketNew-style Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar border-t border-gray-100">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1 shrink-0 mr-1">
              <SlidersHorizontal size={13} />
              <span>Category:</span>
            </span>

            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-xs font-medium px-3.5 py-1.5 rounded-full border transition-all shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-white text-slate-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50/50'
                  }`}
                >
                  {cat === 'ALL' ? 'All Events' : cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Counter and Active Filter status */}
        <div className="flex items-center justify-between text-xs text-slate-500 mb-2 px-1">
          <span>
            Showing <strong className="text-slate-800">{filteredEvents.length}</strong> event{filteredEvents.length !== 1 ? 's' : ''}
          </span>
          {(searchTerm || selectedCategory !== 'ALL' || sortBy !== 'DEFAULT') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('ALL');
                setSortBy('DEFAULT');
              }}
              className="text-indigo-600 font-semibold hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Catalog Grid */}
        {loading ? (
          <LoadingSpinner text="Loading events catalog..." />
        ) : (
          <EventGrid events={filteredEvents} />
        )}
      </div>
    </div>
  );
};

export default EventsCatalogPage;
