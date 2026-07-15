"use client";

import { useState, useEffect } from 'react';
import EventForm from '@/components/EventForm';
import Timeline from '@/components/Timeline';
import { Share2, Heart, Sparkles } from 'lucide-react';
import { getEvents, Event } from '@/lib/indexeddb';

export default function Home() {
  const [events, setEvents] = useState<Event[]>([]);
  const [copied, setCopied] = useState(false);

  const fetchEvents = async () => {
    try {
      const data = await getEvents();
      setEvents(data);
    } catch (error) {
      console.error('Failed to fetch events', error);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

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
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          <Timeline events={events as any[]} />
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
