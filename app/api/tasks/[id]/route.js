import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

// DELETE - Eliminar tarea
export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    await prisma.task.delete({
      where: { id }
    });
    return NextResponse.json({ message: 'Tarea eliminada' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}