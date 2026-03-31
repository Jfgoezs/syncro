import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

// POST - Registrar log de ejercicio
export async function POST(request) {
  try {
    const { exerciseId, repetitions, weight, notes } = await request.json();
    const log = await prisma.exerciseLog.create({
      data: {
        exerciseId,
        repetitions: parseInt(repetitions),
        weight: weight ? parseFloat(weight) : null,
        notes,
        date: new Date()
      }
    });
    return NextResponse.json(log);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// GET - Obtener logs de un ejercicio
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const exerciseId = searchParams.get('exerciseId');
    
    const logs = await prisma.exerciseLog.findMany({
      where: { exerciseId },
      orderBy: { date: 'desc' },
      take: 30
    });
    
    return NextResponse.json(logs);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}