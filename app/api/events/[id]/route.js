import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

// DELETE - Eliminar evento
export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    await prisma.event.delete({
      where: { id }
    });
    return NextResponse.json({ message: 'Evento eliminado' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}