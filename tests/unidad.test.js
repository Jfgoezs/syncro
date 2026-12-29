import { describe, expect, it } from 'vitest';
import { cifrarClave, verificarClave } from '@/lib/clave';
import { crearDatosDemo } from '@/lib/demo.mjs';
import { repartir } from '@/lib/horario.mjs';
import { evento, registroEjercicio, tarea } from '@/lib/validacion';

describe('contraseñas', () => {
  it('acepta la correcta y rechaza las demás', async () => {
    const hash = await cifrarClave('una-clave-larga');
    expect(hash).not.toContain('una-clave-larga');
    expect(await verificarClave('una-clave-larga', hash)).toBe(true);
    expect(await verificarClave('otra-clave', hash)).toBe(false);
    expect(await verificarClave('una-clave-larga', undefined)).toBe(false);
  });
  it('usa una sal distinta cada vez', async () => {
    expect(await cifrarClave('igual')).not.toBe(await cifrarClave('igual'));
  });
});

describe('validación', () => {
  it('limpia espacios y rechaza textos vacíos', () => {
    expect(tarea.parse({ name: '  Leer  ' })).toEqual({ name: 'Leer' });
    expect(tarea.safeParse({ name: '   ' }).success).toBe(false);
  });
  it('acepta eventos sin hora de fin y rechaza los que terminan antes de empezar', () => {
    const cita = { title: 'Cita', date: '2026-12-01T15:00:00Z' };
    expect(evento.parse(cita)).toMatchObject({ endsAt: null, calendar: 'personal' });
    expect(evento.safeParse({ ...cita, endsAt: '2026-12-01T14:00:00Z' }).success).toBe(false);
    expect(evento.safeParse({ ...cita, calendar: 'otro' }).success).toBe(false);
  });
  it('rechaza fechas y números imposibles', () => {
    expect(evento.safeParse({ title: 'Cita', date: 'mañana' }).success).toBe(false);
    expect(registroEjercicio.safeParse({ exerciseId: 'a', repetitions: -3 }).success).toBe(false);
    expect(registroEjercicio.parse({ exerciseId: 'a', repetitions: 10 })).toMatchObject({ weight: null, notes: null });
  });
});

describe('datos de la demo', () => {
  const ahora = new Date('2026-12-29T17:00:00Z');
  const datos = crearDatosDemo('x', ahora);
  it('cubre seis meses y no crea registros en el futuro', () => {
    expect(datos.tareasDiarias[0].date.toISOString()).toBe('2026-07-01T00:00:00.000Z');
    expect(datos.tareasDiarias.at(-1).date.toISOString()).toBe('2026-12-29T00:00:00.000Z');
    expect(datos.registros.every((r) => r.date <= ahora)).toBe(true);
  });
  it('incluye eventos próximos y marca como enviados solo los pasados', () => {
    expect(datos.eventos.some((e) => e.date > ahora)).toBe(true);
    expect(datos.eventos.every((e) => e.emailSent === e.date < ahora)).toBe(true);
  });
});

describe('agenda', () => {
  const columnas = (...tramos) => repartir(tramos.map(([inicio, fin]) => ({ inicio, fin }))).map((e) => [e.columna, e.columnas]);
  it('pone lado a lado solo los eventos que coinciden', () => {
    expect(columnas([60, 120], [90, 150], [150, 200])).toEqual([[0, 2], [1, 2], [0, 1]]);
  });
  it('reutiliza una columna cuando queda libre', () => {
    expect(columnas([0, 200], [10, 50], [60, 100])).toEqual([[0, 2], [1, 2], [1, 2]]);
  });
});
