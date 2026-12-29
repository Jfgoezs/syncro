import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';
import { sendEventReminder } from '@/lib/email';

const prisma = new PrismaClient();

// GET - Verificar eventos que necesitan recordatorio
export async function GET() {
  // Los eventos de la demo son ficticios: no se envían correos
  if (process.env.DEMO_MODE === 'true') {
    return NextResponse.json({ message: 'Recordatorios desactivados en la demo', events: 0 });
  }

  try {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Buscar eventos en las próximas 24 horas que no han enviado correo
    const events = await prisma.event.findMany({
      where: {
        date: {
          gte: now,
          lte: tomorrow
        },
        emailSent: false
      }
    });
    
    // Enviar recordatorios
    for (const event of events) {
      const sent = await sendEventReminder(event);
      if (sent) {
        await prisma.event.update({
          where: { id: event.id },
          data: { emailSent: true }
        });
      }
    }
    
    return NextResponse.json({ 
      message: `Procesados ${events.length} eventos`,
      events: events.length 
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}