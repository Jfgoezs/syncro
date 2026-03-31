import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

// POST - Crear ejercicio
export async function POST(request) {
  try {
    const { name, routineId } = await request.json();
    const exercise = await prisma.exercise.create({
      data: {
        name,
        routineId
      }
    });
    return NextResponse.json(exercise);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}