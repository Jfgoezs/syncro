import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

// GET - Obtener tareas diarias por fecha
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    
    const dailyTasks = await prisma.dailyTask.findMany({
      where: {
        date: new Date(date)
      },
      include: {
        task: true
      }
    });
    
    return NextResponse.json(dailyTasks);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST - Crear o actualizar tarea diaria
export async function POST(request) {
  try {
    const { date, taskId, completed } = await request.json();
    
    const dailyTask = await prisma.dailyTask.upsert({
      where: {
        date_taskId: {
          date: new Date(date),
          taskId: taskId
        }
      },
      update: { completed },
      create: {
        date: new Date(date),
        taskId,
        completed
      }
    });
    
    return NextResponse.json(dailyTask);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}