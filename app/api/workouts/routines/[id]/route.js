import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    
    console.log('Eliminando rutina con ID:', id);
    
    // Eliminar la rutina
    await prisma.workoutRoutine.delete({
      where: { id: id }
    });
    
    return NextResponse.json({ 
      success: true, 
      message: 'Rutina eliminada correctamente' 
    });
  } catch (error) {
    console.error('Error al eliminar:', error);
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
}