import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

// GET - Obtener todas las tareas activas
export async function GET() {
  try {
    const tasks = await prisma.task.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'asc' }
    });
    return NextResponse.json(tasks);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST - Crear nueva tarea
export async function POST(request) {
  try {
    const { name } = await request.json();
    const task = await prisma.task.create({
      data: { name, isActive: true }
    });
    return NextResponse.json(task);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}