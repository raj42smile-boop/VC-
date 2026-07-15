import { NextResponse } from 'next/server';
import { getEvents, addEvent } from '@/lib/db';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const events = getEvents();
    return NextResponse.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.formData();
    const title = data.get('title') as string;
    const description = data.get('description') as string;
    const datetime = data.get('datetime') as string;
    const image = data.get('image') as File | null;
    const has_alarm = data.get('has_alarm') === 'on' || data.get('has_alarm') === 'true' || data.get('has_alarm') === '1' ? 1 : 0;

    if (!title || !datetime) {
      return NextResponse.json({ error: 'Title and datetime are required' }, { status: 400 });
    }

    let imageUrl = '';

    if (image && image.size > 0) {
      // Create public/uploads directory if it doesn't exist
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      // Read image array buffer
      const bytes = await image.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // Save file with a unique name
      const fileName = `${Date.now()}-${image.name}`;
      const filePath = path.join(uploadsDir, fileName);
      fs.writeFileSync(filePath, buffer);

      // Path to access image
      imageUrl = `/uploads/${fileName}`;
    }

    const event = {
      title,
      description: description || '',
      datetime,
      image_url: imageUrl,
      has_alarm,
    };

    addEvent(event);

    return NextResponse.json({ message: 'Event added successfully' }, { status: 201 });
  } catch (error) {
    console.error('Error adding event:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
