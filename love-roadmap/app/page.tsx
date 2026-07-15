"use client";

import { useState, useEffect } from 'react';
import EventForm from '@/components/EventForm';
import Timeline from '@/components/Timeline';
import { Share2, Heart, Sparkles } from 'lucide-react';

interface Event {
  id: number;
  title: string;
  description: string;
  datetime: string;
  image_url: string;
  has_alarm?: number;
}

export default function Home() {
  const [events, setEvents] = useState<Event[]>([]);
  const [copied, setCopied] = useState(false);

  const fetchEvents = async () => {
    try {
      const response = await fetch('/api/events');
      if (response.ok) {
        const data = await response.json();

        // Merge with offline events for UI
        if (typeof window !== 'undefined') {
          const offlineStr = localStorage.getItem('offlineEvents');
          if (offlineStr) {
            const offlineEvents = JSON.parse(offlineStr) as Event[];
            setEvents([...offlineEvents, ...(data as Event[])].sort((a, b) => new Date(b.datetime).getTime() - new Date(a.datetime).getTime()));
            return;
          }
        }

        setEvents(data);
      }
    } catch (error) {
      console.error('Failed to fetch events', error);
    }
  };

  useEffect(() => {
    fetchEvents();

    const handleOnline = async () => {
      if (typeof window === 'undefined') return;
      const offlineStr = localStorage.getItem('offlineEvents');
      if (!offlineStr) return;

      try {
        let offlineEvents = JSON.parse(offlineStr) as Event[];
        let remainingEvents: Event[] = [];

        for (const ev of offlineEvents) {
          const formData = new FormData();
          formData.append('title', ev.title);
          formData.append('datetime', ev.datetime);
          formData.append('description', ev.description || '');
          if (ev.has_alarm) formData.append('has_alarm', '1');

          if (ev.image_url && ev.image_url.startsWith('data:image')) {
            // Convert base64 back to file
            const res = await fetch(ev.image_url);
            const blob = await res.blob();
            const file = new File([blob], `offline-img-${ev.id}.png`, { type: blob.type });
            formData.append('image', file);
          }

          const response = await fetch('/api/events', {
            method: 'POST',
            body: formData,
          });

          if (!response.ok) {
            remainingEvents.push(ev);
          }
        }

        if (remainingEvents.length === 0) {
          localStorage.removeItem('offlineEvents');
        } else {
          localStorage.setItem('offlineEvents', JSON.stringify(remainingEvents));
        }

        fetchEvents();
      } catch (err) {
        console.error('Error syncing offline events', err);
      }
    };

    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Notification logic
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission !== 'granted' && Notification.permission !== 'denied') {
        Notification.requestPermission();
      }
    }

    const checkAlarms = () => {
      if (!events || events.length === 0) return;

      const now = new Date();
      const currentMonth = now.getMonth();
      const currentDate = now.getDate();
      const currentHour = now.getHours();

      events.forEach((event: { id: number; title: string; datetime: string; has_alarm?: number }) => {
        if (!event.has_alarm) return;

        const eventDate = new Date(event.datetime);

        // Check if it's the same month and day (anniversary)
        if (eventDate.getMonth() === currentMonth && eventDate.getDate() === currentDate) {

          // Trigger alarm on or after 9:00 AM on the day, if we haven't already
          const alarmKey = `alarm_${event.id}_${now.getFullYear()}`;
          if (currentHour >= 9 && !localStorage.getItem(alarmKey)) {

            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification('Love Roadmap Anniversary!', {
                body: `Happy Anniversary for: ${event.title}`,
                icon: '/icon.svg'
              });
            }

            // In-app fallback/additional alert
            alert(`💖 Special Day! Happy Anniversary for: ${event.title} 💖`);

            localStorage.setItem(alarmKey, 'true');
          }
        }
      });
    };

    const interval = setInterval(checkAlarms, 60000); // Check every minute

    // Initial check on load
    if (events.length > 0) {
       checkAlarms();
    }

    return () => clearInterval(interval);
  }, [events]);

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 font-sans selection:bg-pink-200">

      {/* Decorative background elements */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-10 left-10 w-64 h-64 bg-pink-300/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-rose-300/20 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12 relative z-10">

        {/* Header */}
        <header className="text-center mb-16 relative">
          <div className="inline-block">
            <Heart className="w-16 h-16 mx-auto mb-4 fill-pink-500 text-pink-500 animate-pulse" />
            <Sparkles className="w-6 h-6 text-yellow-400 absolute -top-2 -right-4 animate-bounce" />
          </div>
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-rose-600 mb-4 tracking-tight">
            Our Love Roadmap
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8 font-medium">
            A beautiful timeline of our journey together. Every moment, every memory, captured in one special place.
          </p>

          <button
            onClick={handleShare}
            className="inline-flex items-center gap-2 bg-white/80 backdrop-blur border border-pink-200 text-pink-600 hover:bg-pink-50 font-semibold py-2.5 px-6 rounded-full shadow-sm transition-all active:scale-95"
          >
            <Share2 className="w-4 h-4" />
            {copied ? 'Link Copied!' : 'Share with Partner'}
          </button>
        </header>

        {/* Add Memory Form */}
        <section className="mb-20">
          <EventForm onEventAdded={fetchEvents} />
        </section>

        {/* Timeline */}
        <section>
          <div className="flex items-center justify-center gap-4 mb-12">
            <div className="h-px bg-pink-200 w-16 md:w-32"></div>
            <h2 className="text-3xl font-serif font-bold text-gray-800 text-center flex items-center gap-2">
              Our Journey
            </h2>
            <div className="h-px bg-pink-200 w-16 md:w-32"></div>
          </div>
          <Timeline events={events} />
        </section>

      </div>

      {/* Footer */}
      <footer className="py-8 text-center text-pink-400/80 font-medium text-sm mt-12">
        <p className="flex items-center justify-center gap-1">
          Made with <Heart className="w-3 h-3 fill-pink-400" /> for our love
        </p>
      </footer>
    </main>
  );
}
