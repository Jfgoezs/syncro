import { NextRequest } from 'next/server';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '@/lib/db';
import * as registro from '@/app/api/auth/registro/route';
import * as ingreso from '@/app/api/auth/ingreso/route';
import * as salida from '@/app/api/auth/salida/route';
import * as demo from '@/app/api/auth/demo/route';
import * as tareas from '@/app/api/tasks/route';
import * as unaTarea from '@/app/api/tasks/[id]/route';
import * as diarias from '@/app/api/daily-tasks/route';
import * as eventos from '@/app/api/events/route';
import * as unEvento from '@/app/api/events/[id]/route';
import * as rutinas from '@/app/api/workouts/routines/route';
import * as unaRutina from '@/app/api/workouts/routines/[id]/route';
import * as ejercicios from '@/app/api/workouts/exercises/route';
import * as unEjercicio from '@/app/api/workouts/exercises/[id]/route';
import * as registros from '@/app/api/workouts/logs/route';
import * as limpiar from '@/app/api/cron/limpiar/route';
import * as recordatorios from '@/app/api/cron/check-events/route';

const CLAVE = 'clave-de-prueba';

async function llamar(accion, { url = '/', cuerpo, cookie, id, headers = {} } = {}) {
  const request = new NextRequest(`http://localhost${url}`, {
    method: cuerpo === undefined ? 'GET' : 'POST',
    headers: { ...headers, ...(cookie && { cookie }) },
    ...(cuerpo !== undefined && { body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo) }),
  });
  const respuesta = await accion(request, { params: Promise.resolve({ id }) });
  return {
    status: respuesta.status,
    body: await respuesta.json(),
    galleta: respuesta.headers.get('set-cookie'),
    cookie: respuesta.headers.get('set-cookie')?.split(';')[0],
  };
}

const crearCuenta = async (nombre) =>
  (await llamar(registro.POST, { cuerpo: { name: nombre, email: `${nombre}@test.example`, password: CLAVE } })).cookie;

let ana, eva;
beforeAll(async () => {
  process.env.CRON_SECRET = 'secreto-de-prueba';
  await prisma.user.deleteMany();
  await prisma.rateLimit.deleteMany();
  [ana, eva] = [await crearCuenta('ana'), await crearCuenta('eva')];
});
beforeEach(() => prisma.rateLimit.deleteMany());
afterAll(() => prisma.$disconnect());

describe('cuentas', () => {
  it('guarda la contraseña cifrada y la sesión como huella', async () => {
    const usuario = await prisma.user.findUnique({ where: { email: 'ana@test.example' }, include: { sessions: true } });
    expect(usuario.passwordHash).not.toContain(CLAVE);
    expect(ana).not.toContain(usuario.sessions[0].id);
  });
  it('no repite correos, sin importar las mayúsculas', async () => {
    const r = await llamar(registro.POST, { cuerpo: { name: 'Otra', email: 'ANA@test.example', password: CLAVE } });
    expect(r.status).toBe(409);
  });
  it('responde igual si falla el correo o la contraseña', async () => {
    const mala = await llamar(ingreso.POST, { cuerpo: { email: 'ana@test.example', password: 'incorrecta' } });
    const nadie = await llamar(ingreso.POST, { cuerpo: { email: 'nadie@test.example', password: CLAVE } });
    expect([mala.status, nadie.status]).toEqual([401, 401]);
    expect(mala.body).toEqual(nadie.body);
  });
  it('entrega una cookie que JavaScript no puede leer, y la anula al salir', async () => {
    const { status, cookie, galleta } = await llamar(ingreso.POST, { cuerpo: { email: 'ana@test.example', password: CLAVE } });
    expect(status).toBe(200);
    expect(galleta).toMatch(/HttpOnly/i);
    expect(galleta).toMatch(/SameSite=lax/i);
    expect((await llamar(tareas.GET, { cookie })).status).toBe(200);
    await llamar(salida.POST, { cookie, cuerpo: {} });
    expect((await llamar(tareas.GET, { cookie })).status).toBe(401);
  });
  it('rechaza una sesión vencida', async () => {
    const { cookie } = await llamar(ingreso.POST, { cuerpo: { email: 'eva@test.example', password: CLAVE } });
    const ultima = await prisma.session.findFirst({ where: { user: { email: 'eva@test.example' } }, orderBy: { expiresAt: 'desc' } });
    await prisma.session.update({ where: { id: ultima.id }, data: { expiresAt: new Date(0) } });
    expect((await llamar(tareas.GET, { cookie })).status).toBe(401);
  });
  it('bloquea tras cinco intentos y vuelve a permitir al pasar el tiempo', async () => {
    const intento = () => llamar(ingreso.POST, { cuerpo: { email: 'ana@test.example', password: 'incorrecta' } });
    const estados = [];
    for (let i = 0; i < 6; i++) estados.push((await intento()).status);
    expect(estados).toEqual([401, 401, 401, 401, 401, 429]);
    await prisma.rateLimit.updateMany({ data: { resetAt: new Date(0) } });
    expect((await intento()).status).toBe(401);
  });
});

describe('acceso', () => {
  it.each([
    ['tareas', tareas.GET], ['tareas del día', diarias.GET],
    ['eventos', eventos.GET], ['rutinas', rutinas.GET], ['registros', registros.GET],
    ['borrar tarea', unaTarea.DELETE], ['borrar evento', unEvento.DELETE],
    ['borrar rutina', unaRutina.DELETE], ['borrar ejercicio', unEjercicio.DELETE],
  ])('%s exige iniciar sesión', async (_, accion) => {
    expect((await llamar(accion, { id: 'x' })).status).toBe(401);
  });

  it('nadie ve ni cambia los datos de otra persona', async () => {
    const tarea = (await llamar(tareas.POST, { cookie: ana, cuerpo: { name: 'Privada' } })).body;
    const date = '2026-12-01T15:00:00.000Z';
    const evento = (await llamar(eventos.POST, { cookie: ana, cuerpo: { title: 'Cita', date } })).body;
    const rutina = (await llamar(rutinas.POST, { cookie: ana, cuerpo: { name: 'Fuerza' } })).body;
    const ejercicio = (await llamar(ejercicios.POST, { cookie: ana, cuerpo: { name: 'Sentadilla', routineId: rutina.id } })).body;
    await llamar(registros.POST, { cookie: ana, cuerpo: { exerciseId: ejercicio.id, repetitions: 8, weight: 50 } });
    await llamar(diarias.POST, { cookie: ana, cuerpo: { date: '2026-12-01', taskId: tarea.id, completed: true } });

    const lecturas = [
      [tareas.GET, '/'], [eventos.GET, '/'], [rutinas.GET, '/'],
      [diarias.GET, '/?date=2026-12-01'], [registros.GET, `/?exerciseId=${ejercicio.id}`],
    ];
    for (const [accion, url] of lecturas) {
      expect((await llamar(accion, { cookie: eva, url })).body).toEqual([]);
      expect((await llamar(accion, { cookie: ana, url })).body).toHaveLength(1);
    }

    const cambios = [
      await llamar(eventos.PUT, { cookie: eva, cuerpo: { id: evento.id, title: 'Robado', date } }),
      await llamar(diarias.POST, { cookie: eva, cuerpo: { date: '2026-12-01', taskId: tarea.id, completed: false } }),
      await llamar(ejercicios.POST, { cookie: eva, cuerpo: { name: 'Intruso', routineId: rutina.id } }),
      await llamar(registros.POST, { cookie: eva, cuerpo: { exerciseId: ejercicio.id, repetitions: 1 } }),
      await llamar(unaTarea.DELETE, { cookie: eva, id: tarea.id }),
      await llamar(unEvento.DELETE, { cookie: eva, id: evento.id }),
      await llamar(unEjercicio.DELETE, { cookie: eva, id: ejercicio.id }),
      await llamar(unaRutina.DELETE, { cookie: eva, id: rutina.id }),
    ];
    expect(cambios.map((r) => r.status)).toEqual(Array(8).fill(404));
    expect((await prisma.event.findUnique({ where: { id: evento.id } })).title).toBe('Cita');

    expect((await llamar(unaRutina.DELETE, { cookie: ana, id: rutina.id })).status).toBe(200);
    expect(await prisma.exerciseLog.count({ where: { exerciseId: ejercicio.id } })).toBe(0);
  });
});

describe('entradas', () => {
  it.each([
    ['nombre vacío', tareas.POST, { name: '  ' }],
    ['JSON dañado', tareas.POST, '{'],
    ['fecha inválida', eventos.POST, { title: 'x', date: 'ayer' }],
    ['repeticiones como texto', registros.POST, { exerciseId: 'x', repetitions: 'diez' }],
  ])('responde 400 con un mensaje claro: %s', async (_, accion, cuerpo) => {
    const r = await llamar(accion, { cookie: ana, cuerpo });
    expect(r.status).toBe(400);
    expect(r.body.error).toEqual(expect.any(String));
  });
  it('avisa si la tarea ya existe, pero dos personas pueden usar el mismo nombre', async () => {
    const crear = (cookie) => llamar(tareas.POST, { cookie, cuerpo: { name: 'Repetida' } });
    expect([(await crear(ana)).status, (await crear(ana)).status, (await crear(eva)).status]).toEqual([200, 409, 200]);
  });
  it('guarda la hora de fin y el calendario, y valida al editar', async () => {
    const cuerpo = { title: 'Clase', date: '2026-12-02T15:00:00.000Z', endsAt: '2026-12-02T16:30:00.000Z', calendar: 'estudio' };
    const { id } = (await llamar(eventos.POST, { cookie: ana, cuerpo })).body;
    expect((await llamar(eventos.PUT, { cookie: ana, cuerpo: { ...cuerpo, id, endsAt: cuerpo.date } })).status).toBe(400);
    expect((await llamar(eventos.PUT, { cookie: ana, cuerpo: { ...cuerpo, id, calendar: 'trabajo' } })).status).toBe(200);
    expect(await prisma.event.findUnique({ where: { id } })).toMatchObject({ calendar: 'trabajo', endsAt: new Date(cuerpo.endsAt) });
  });
  it('devuelve las marcas de un día o de los últimos días, también a fin de mes', async () => {
    const { id } = (await llamar(tareas.POST, { cookie: eva, cuerpo: { name: 'Fin de mes' } })).body;
    for (const date of ['2026-10-31', '2026-11-01', '2026-11-30']) {
      await llamar(diarias.POST, { cookie: eva, cuerpo: { date, taskId: id, completed: true } });
    }
    const dias = async (days) => (await llamar(diarias.GET, { cookie: eva, url: `/?date=2026-11-01&days=${days}` })).body.map((m) => m.date.slice(0, 10)).sort();
    expect(await dias(1)).toEqual(['2026-11-01']);
    expect(await dias(2)).toEqual(['2026-10-31', '2026-11-01']);
  });
});

describe('demo y tareas programadas', () => {
  const cron = { headers: { authorization: 'Bearer secreto-de-prueba' } };

  it('cada visita recibe su propia copia', async () => {
    const [uno, dos] = [await llamar(demo.POST, { cuerpo: {} }), await llamar(demo.POST, { cuerpo: {} })];
    expect([uno.status, dos.status]).toEqual([201, 201]);
    const lista = (await llamar(tareas.GET, { cookie: uno.cookie })).body;
    await llamar(unaTarea.DELETE, { cookie: uno.cookie, id: lista[0].id });
    expect((await llamar(tareas.GET, { cookie: uno.cookie })).body).toHaveLength(6);
    expect((await llamar(tareas.GET, { cookie: dos.cookie })).body).toHaveLength(7);
  });
  it('la limpieza borra demos vencidas y conserva las cuentas', async () => {
    await prisma.user.updateMany({ where: { isDemo: true }, data: { createdAt: new Date(0) } });
    expect((await llamar(limpiar.GET)).status).toBe(401);
    expect((await llamar(limpiar.GET, cron)).body.demos).toBe(2);
    expect(await prisma.user.count()).toBe(2);
  });
  it('sin CRON_SECRET configurado no acepta ninguna llamada', async () => {
    delete process.env.CRON_SECRET;
    const r = await llamar(recordatorios.GET, { headers: { authorization: 'Bearer undefined' } });
    process.env.CRON_SECRET = 'secreto-de-prueba';
    expect(r.status).toBe(401);
  });
});
