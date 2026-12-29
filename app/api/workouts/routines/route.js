import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

// GET - Obtener todas las rutinas
export async function GET() {
  try {
    const routines = await prisma.workoutRoutine.findMany({
      where: { isActive: true },
      include: {
        exercises: {
          include: {
            logs: {
              orderBy: { date: 'desc' },
              take: 5
            },
            _count: { select: { logs: true } }
          }
        }
      },
      orderBy: { createdAt: 'asc' }
    });
    return NextResponse.json(routines);
  } catch (error) {
    console.error('Error GET:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST - Crear rutina
export async function POST(request) {
  try {
    const { name, description } = await request.json();
    const routine = await prisma.workoutRoutine.create({
      data: {
        name,
        description,
        isActive: true
      }
    });
    return NextResponse.json(routine);
  } catch (error) {
    console.error('Error POST:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
