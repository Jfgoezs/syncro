import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

// GET - Obtener todos los eventos
export async function GET() {
  try {
    const events = await prisma.event.findMany({
      orderBy: { date: 'asc' }
    });
    return NextResponse.json(events);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST - Crear evento
export async function POST(request) {
  try {
    const { title, description, date } = await request.json();
    const event = await prisma.event.create({
      data: {
        title,
        description,
        date: new Date(date),
        emailSent: false
      }
    });
    return NextResponse.json(event);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT - Actualizar evento
export async function PUT(request) {
  try {
    const { id, title, description, date } = await request.json();
    const event = await prisma.event.update({
      where: { id },
      data: {
        title,
        description,
        date: new Date(date)
      }
    });
    return NextResponse.json(event);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}