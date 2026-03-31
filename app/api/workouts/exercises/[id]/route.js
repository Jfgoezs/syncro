import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

// DELETE - Eliminar ejercicio
export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    await prisma.exercise.delete({
      where: { id }
    });
    return NextResponse.json({ message: 'Ejercicio eliminado' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}