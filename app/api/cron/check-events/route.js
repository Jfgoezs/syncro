import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    // Verificar si la solicitud viene del cron job de Vercel
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    // Llamar al endpoint de verificación de eventos
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/check-events`);
    const data = await response.json();
    
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}