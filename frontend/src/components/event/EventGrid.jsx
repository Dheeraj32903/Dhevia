import React from 'react';
import EventCard from './EventCard';
import { CalendarX } from 'lucide-react';

export const EventGrid = ({ events = [], loading = false }) => {
  if (events.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 text-center py-16 px-6 my-6 shadow-xs">
        <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
          <CalendarX size={28} />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-1">No Events Found</h3>
        <p className="max-w-md mx-auto text-sm text-slate-500">
          There are currently no events matching your selected criteria. Try searching for a different keyword or selecting another category.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 my-6">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
};

export default EventGrid;
