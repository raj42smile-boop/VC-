import { format } from 'date-fns';
import { Heart } from 'lucide-react';
import Image from 'next/image';

interface Event {
  id: number;
  title: string;
  description: string;
  datetime: string;
  image_url: string;
}

export default function Timeline({ events }: { events: Event[] }) {
  if (!events || events.length === 0) {
    return (
      <div className="text-center py-12 text-pink-500 font-medium bg-white/50 backdrop-blur-sm rounded-xl max-w-lg mx-auto border border-pink-100">
        <Heart className="w-12 h-12 mx-auto mb-4 text-pink-300 opacity-50" />
        <p>No memories added yet. Start your roadmap above!</p>
      </div>
    );
  }

  // Sort events from oldest to newest for timeline
  const sortedEvents = [...events].sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime());

  return (
    <div className="relative max-w-3xl mx-auto px-4 py-8">
      {/* Timeline central line */}
      <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-pink-200 via-rose-300 to-pink-200 rounded-full hidden md:block"></div>

      <div className="space-y-12">
        {sortedEvents.map((event, index) => (
          <div key={event.id} className={`flex flex-col md:flex-row items-center justify-between w-full relative ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>

            {/* Timeline dot */}
            <div className="absolute left-1/2 transform -translate-x-1/2 w-10 h-10 rounded-full bg-white border-4 border-pink-400 z-10 flex items-center justify-center shadow-lg hidden md:flex">
              <Heart className="w-5 h-5 fill-pink-500 text-pink-500" />
            </div>

            {/* Content card */}
            <div className="w-full md:w-[45%]">
              <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl overflow-hidden border border-pink-100 hover:shadow-2xl transition-shadow duration-300 transform hover:-translate-y-1">
                {event.image_url && (
                  <div className="relative w-full h-64 sm:h-72">
                    <Image
                      src={event.image_url}
                      alt={event.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-2 text-pink-500 font-medium text-sm">
                    <span className="bg-pink-100 px-3 py-1 rounded-full">
                      {format(new Date(event.datetime), 'MMMM do, yyyy - h:mm a')}
                    </span>
                  </div>
                  <h3 className="text-2xl font-serif font-bold text-gray-800 mb-3">{event.title}</h3>
                  {event.description && (
                    <p className="text-gray-600 leading-relaxed bg-pink-50/50 p-4 rounded-xl border border-pink-50">
                      {event.description}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Mobile separator / dot */}
            <div className="my-6 md:hidden flex justify-center w-full">
              <div className="w-10 h-10 rounded-full bg-pink-50 border-2 border-pink-300 flex items-center justify-center">
                <Heart className="w-5 h-5 fill-pink-400 text-pink-400" />
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* End of timeline indicator */}
      <div className="mt-12 flex justify-center hidden md:flex">
         <div className="w-4 h-4 rounded-full bg-pink-400 shadow-[0_0_15px_rgba(244,114,182,0.6)]"></div>
      </div>
    </div>
  );
}
