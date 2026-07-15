"use client";

import { useState } from 'react';
import { Camera, Calendar, Heart, PenTool, Image as ImageIcon } from 'lucide-react';
import { addEvent } from '@/lib/indexeddb';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

export default function EventForm({ onEventAdded }: { onEventAdded: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const requestPermissions = async () => {
    if (Capacitor.isNativePlatform()) {
      let permStatus = await LocalNotifications.checkPermissions();
      if (permStatus.display !== 'granted') {
         permStatus = await LocalNotifications.requestPermissions();
      }
      return permStatus.display === 'granted';
    }
    return false;
  };

  const scheduleNotification = async (title: string, dateStr: string) => {
    if (!Capacitor.isNativePlatform()) return;

    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) return;

      const scheduleDate = new Date(dateStr);
      // Only schedule if it's in the future
      if (scheduleDate.getTime() > Date.now()) {
        await LocalNotifications.schedule({
          notifications: [
            {
              title: "Memory Reminder",
              body: `It's time to remember: ${title}`,
              id: Math.floor(Math.random() * 1000000),
              schedule: { at: scheduleDate },
              sound: undefined,
              attachments: undefined,
              actionTypeId: "",
              extra: undefined
            }
          ]
        });
      }
    } catch (err) {
      console.error("Failed to schedule notification", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const datetime = formData.get('datetime') as string;
    const description = formData.get('description') as string;
    const imageFile = formData.get('image') as File | null;

    try {
      if (!title || !datetime) {
        throw new Error('Title and datetime are required');
      }

      let image_url = '';
      if (imageFile && imageFile.size > 0) {
        image_url = await fileToBase64(imageFile);
      }

      await addEvent({
        title,
        datetime,
        description,
        image_url
      });

      // Schedule notification for the event
      await scheduleNotification(title, datetime);

      e.currentTarget.reset();
      onEventAdded();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Something went wrong');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-pink-100 max-w-lg mx-auto mb-12">
      <h2 className="text-2xl font-serif font-bold text-pink-600 mb-6 flex items-center gap-2">
        <Heart className="w-6 h-6 fill-pink-500 text-pink-500" />
        Add a New Memory
      </h2>

      {error && <div className="text-red-500 text-sm mb-4 bg-red-50 p-3 rounded-lg">{error}</div>}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
            <PenTool className="w-4 h-4 text-pink-400" />
            Title
          </label>
          <input
            type="text"
            name="title"
            required
            className="w-full px-4 py-2 border border-pink-200 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent outline-none transition-all"
            placeholder="Our first date..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-pink-400" />
            Date & Time
          </label>
          <input
            type="datetime-local"
            name="datetime"
            required
            className="w-full px-4 py-2 border border-pink-200 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent outline-none transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-pink-400" />
            Picture
          </label>
          <div className="flex items-center justify-center w-full">
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-pink-300 border-dashed rounded-lg cursor-pointer bg-pink-50/50 hover:bg-pink-100/50 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Camera className="w-8 h-8 mb-3 text-pink-400" />
                <p className="mb-2 text-sm text-pink-600 font-medium">Click to upload image</p>
                <p className="text-xs text-pink-500">SVG, PNG, JPG or GIF</p>
              </div>
              <input type="file" name="image" accept="image/*" className="hidden" />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            name="description"
            rows={3}
            className="w-full px-4 py-2 border border-pink-200 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-transparent outline-none transition-all resize-none"
            placeholder="It was a magical evening..."
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold py-3 px-6 rounded-xl shadow-lg transform transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
        >
          {loading ? 'Saving...' : 'Save Memory'}
          {!loading && <Heart className="w-5 h-5 fill-white" />}
        </button>
      </div>
    </form>
  );
}