import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function DELETE(request, { params }) {
  
  try {
    const { id } = await params;
    
    
    if (!id) {
      console.log('❌ ID no proporcionado');
      return NextResponse.json({ 
        success: false, 
        error: 'ID no proporcionado' 
      }, { status: 400 });
    }
    
    // Verificar si el ejercicio existe
    const existingExercise = await prisma.exercise.findUnique({
      where: { id: id },
      include: {
        logs: true
      }
    });
    
    if (!existingExercise) {
      console.log('❌ Ejercicio no encontrado:', id);
      return NextResponse.json({ 
        success: false, 
        error: 'Ejercicio no encontrado' 
      }, { status: 404 });
    }
    
    // Eliminar el ejercicio
    await prisma.exercise.delete({
      where: { id: id }
    });
    
    
    return NextResponse.json({ 
      success: true, 
      message: 'Ejercicio eliminado correctamente',
      deletedLogs: existingExercise.logs.length
    });
    
  } catch (error) {
    
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}