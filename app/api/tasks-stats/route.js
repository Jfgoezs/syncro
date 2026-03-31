import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

// GET - Obtener estadísticas mensuales
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month');
    const year = searchParams.get('year');
    
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);
    
    const dailyCompletions = await prisma.dailyTask.groupBy({
      by: ['date'],
      where: {
        date: {
          gte: startDate,
          lte: endDate
        },
        completed: true
      },
      _count: {
        id: true
      }
    });
    
    const stats = {};
    dailyCompletions.forEach(day => {
      const dayOfMonth = day.date.getDate();
      stats[dayOfMonth] = day._count.id;
    });
    
    return NextResponse.json(stats);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}