import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function DELETE(request, { params }) {
  
  try {
    // En Next.js 15+, params es una Promise
    const { id } = await params;
    
    if (!id) {
      console.log('❌ ID no proporcionado');
      return NextResponse.json({ 
        success: false, 
        error: 'ID no proporcionado' 
      }, { status: 400 });
    }
    
    // Verificar si la rutina existe y obtener detalles
    const existingRoutine = await prisma.workoutRoutine.findUnique({
      where: { id: id },
      include: {
        exercises: {
          include: {
            logs: true
          }
        }
      }
    });
    
    if (!existingRoutine) {
      console.log('❌ Rutina no encontrada:', id);
      return NextResponse.json({ 
        success: false, 
        error: 'Rutina no encontrada' 
      }, { status: 404 });
    }
    
    console.log('✅ Rutina encontrada:', existingRoutine.name);
    console.log(`📊 Tiene ${existingRoutine.exercises.length} ejercicios`);
    
    // Contar logs totales
    let totalLogs = 0;
    existingRoutine.exercises.forEach(ex => {
      console.log(`   - Ejercicio: ${ex.name}, logs: ${ex.logs.length}`);
      totalLogs += ex.logs.length;
    });
    
    // Eliminar la rutina 
    const deleted = await prisma.workoutRoutine.delete({
      where: { id: id }
    });
    
    return NextResponse.json({ 
      success: true, 
      message: 'Rutina eliminada correctamente',
      deletedExercises: existingRoutine.exercises.length,
      deletedLogs: totalLogs
    });
    
  } catch (error) {
    
    return NextResponse.json({ 
      success: false, 
      error: error.message,
      details: error.stack
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}