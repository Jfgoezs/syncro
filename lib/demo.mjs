import { randomUUID } from 'node:crypto';

// Datos ficticios de la demo pública. Las fechas se calculan a partir de hoy
// para que siempre haya varios meses de historial y eventos próximos.
const MESES_HISTORIAL = 6;
const MESES_FUTUROS = 2;
const DIA_MS = 24 * 60 * 60 * 1000;

const TAREAS = [
  { nombre: 'Leer 20 minutos', cumplimiento: 72 },
  { nombre: 'Hacer ejercicio', cumplimiento: 64 },
  { nombre: 'Tomar 2 litros de agua', cumplimiento: 85 },
  { nombre: 'Planear el día', cumplimiento: 90 },
  { nombre: 'Practicar inglés', cumplimiento: 68 },
  { nombre: 'Ordenar el escritorio', cumplimiento: 55 },
  { nombre: 'Dormir antes de las 11 p. m.', cumplimiento: 60 },
];

// Se repiten cada mes, en hora de Colombia
const EVENTOS_MENSUALES = [
  { dia: 2, hora: '09:00', titulo: 'Planeación del mes', calendario: 'trabajo', minutos: 60, descripcion: 'Definir metas y prioridades' },
  { dia: 5, hora: '18:30', titulo: 'Clase de inglés', calendario: 'estudio', minutos: 90, descripcion: 'Práctica de conversación' },
  { dia: 8, hora: '10:00', titulo: 'Reunión de equipo', calendario: 'trabajo', minutos: 60, descripcion: 'Revisar avances y bloqueos' },
  { dia: 12, hora: '19:00', titulo: 'Cena con amigos', calendario: 'personal', minutos: 120, descripcion: 'Restaurante del centro' },
  { dia: 15, hora: '08:00', titulo: 'Pagar servicios', calendario: 'personal', minutos: 30, descripcion: 'Energía, agua e internet' },
  { dia: 19, hora: '18:30', titulo: 'Clase de inglés', calendario: 'estudio', minutos: 90, descripcion: 'Práctica de escritura' },
  { dia: 22, hora: '15:00', titulo: 'Demo del proyecto', calendario: 'trabajo', minutos: 60, descripcion: 'Presentar la nueva versión' },
  { dia: 26, hora: '07:30', titulo: 'Caminata', calendario: 'personal', minutos: 120, descripcion: 'Ruta corta con el grupo' },
  { dia: 28, hora: '17:00', titulo: 'Cierre del mes', calendario: 'trabajo', minutos: 60, descripcion: 'Revisar metas cumplidas' },
];

// Se repiten cada semana. diaSemana: 0 es domingo.
const EVENTOS_SEMANALES = [
  { diaSemana: 1, hora: '08:30', titulo: 'Planear la semana', calendario: 'trabajo', minutos: 45, descripcion: 'Elegir las tres prioridades' },
  { diaSemana: 2, hora: '10:00', titulo: 'Revisión de avances', calendario: 'trabajo', minutos: 60, descripcion: 'Estado de cada entrega' },
  { diaSemana: 3, hora: '07:00', titulo: 'Curso de React', calendario: 'estudio', minutos: 90, descripcion: 'Un módulo por semana' },
  { diaSemana: 4, hora: '14:00', titulo: 'Bloque sin interrupciones', calendario: 'trabajo', minutos: 120, descripcion: 'Notificaciones apagadas' },
  { diaSemana: 5, hora: '12:30', titulo: 'Almuerzo con colegas', calendario: 'personal', minutos: 60, descripcion: 'Rotar el restaurante' },
];

// Uno distinto por mes, de enero a diciembre
const EVENTOS_ESPECIALES = [
  { dia: 17, hora: '14:00', titulo: 'Taller de productividad', calendario: 'estudio', minutos: 180, descripcion: 'Organizar metas del año' },
  { dia: 14, hora: '20:00', titulo: 'Concierto', calendario: 'personal', minutos: 180, descripcion: 'Llegar una hora antes' },
  { dia: 20, hora: '09:00', titulo: 'Conferencia de tecnología', calendario: 'estudio', minutos: 480, descripcion: 'Charlas de desarrollo web' },
  { dia: 24, hora: '16:00', titulo: 'Feria del libro', calendario: 'personal', minutos: 150, descripcion: 'Buscar novedades' },
  { dia: 10, hora: '13:00', titulo: 'Almuerzo familiar', calendario: 'personal', minutos: 120, descripcion: 'Llevar el postre' },
  { dia: 21, hora: '08:00', titulo: 'Carrera 10K', calendario: 'personal', minutos: 120, descripcion: 'Recoger el kit el día anterior' },
  { dia: 18, hora: '10:00', titulo: 'Viaje de fin de semana', calendario: 'personal', minutos: 480, descripcion: 'Preparar la maleta' },
  { dia: 7, hora: '15:00', titulo: 'Festival gastronómico', calendario: 'personal', minutos: 180, descripcion: 'Ir en transporte público' },
  { dia: 23, hora: '11:00', titulo: 'Mantenimiento de la bicicleta', calendario: 'personal', minutos: 60, descripcion: 'Revisar frenos y cadena' },
  { dia: 30, hora: '19:30', titulo: 'Noche de películas', calendario: 'personal', minutos: 150, descripcion: 'Comprar palomitas' },
  { dia: 16, hora: '09:00', titulo: 'Hackatón', calendario: 'estudio', minutos: 540, descripcion: 'Llevar el portátil y el cargador' },
  { dia: 24, hora: '19:00', titulo: 'Cena de Navidad', calendario: 'personal', minutos: 180, descripcion: 'Confirmar asistentes' },
];

// diaSemana: 0 es domingo. Los pesos suben de forma gradual cada semana.
const RUTINAS = [
  {
    nombre: 'Tren superior',
    descripcion: 'Pecho, espalda y brazos',
    diaSemana: [1, 4],
    ejercicios: [
      { nombre: 'Press de banca', peso: 40, incremento: 1, repeticiones: 10 },
      { nombre: 'Jalón al pecho', peso: 35, incremento: 0.75, repeticiones: 12 },
      { nombre: 'Press militar', peso: 20, incremento: 0.5, repeticiones: 10 },
      { nombre: 'Curl de bíceps', peso: 10, incremento: 0.25, repeticiones: 12 },
    ],
  },
  {
    nombre: 'Tren inferior',
    descripcion: 'Piernas y glúteos',
    diaSemana: [2, 5],
    ejercicios: [
      { nombre: 'Sentadilla', peso: 50, incremento: 1.5, repeticiones: 8 },
      { nombre: 'Peso muerto', peso: 55, incremento: 1.5, repeticiones: 8 },
      { nombre: 'Prensa de piernas', peso: 80, incremento: 2, repeticiones: 12 },
      { nombre: 'Elevación de talones', peso: 30, incremento: 0.5, repeticiones: 15 },
    ],
  },
  {
    nombre: 'Core',
    descripcion: 'Abdomen y estabilidad',
    diaSemana: [6],
    ejercicios: [
      { nombre: 'Elevación de piernas', peso: null, repeticiones: 15 },
      { nombre: 'Crunch en polea', peso: 20, incremento: 0.5, repeticiones: 15 },
      { nombre: 'Rueda abdominal', peso: null, repeticiones: 10 },
    ],
  },
];

const NOTAS = ['Buena técnica', 'Última serie exigente', 'Subir peso la próxima semana', null, null, null];

const iso = (fecha) => fecha.toISOString().slice(0, 10);
const enColombia = (dia, hora) => new Date(`${dia}T${hora}:00-05:00`);

// Valor fijo entre 0 y 99: el historial de una fecha no cambia entre restauraciones
const variacion = (dia, n) => {
  const x = Math.imul(Math.floor(dia.getTime() / DIA_MS) * 31 + n * 7919, 2654435761) >>> 0;
  return Math.floor((x / 2 ** 32) * 100);
};

export function crearDatosDemo(prefijo, ahora = new Date()) {
  const hoy = new Date(`${iso(new Date(ahora.getTime() - 5 * 60 * 60 * 1000))}T00:00:00Z`);
  const inicio = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth() - MESES_HISTORIAL + 1, 1));
  const dias = [];
  for (let t = inicio.getTime(); t <= hoy.getTime(); t += DIA_MS) dias.push(new Date(t));

  const tareas = TAREAS.map((tarea, i) => ({
    id: `${prefijo}-tarea-${i + 1}`,
    name: tarea.nombre,
    createdAt: new Date(inicio.getTime() + i * 1000),
  }));

  const tareasDiarias = dias.flatMap((dia) =>
    TAREAS.map((tarea, i) => {
      const esHoy = dia.getTime() === hoy.getTime();
      return {
        date: dia,
        taskId: tareas[i].id,
        // Hoy queda a medias para que se vea la barra de progreso
        completed: esHoy ? i < 4 : variacion(dia, i) < tarea.cumplimiento,
      };
    })
  );

  const eventos = [];
  const agendar = (evento, dia) => {
    const date = enColombia(dia, evento.hora);
    eventos.push({
      title: evento.titulo,
      description: evento.descripcion,
      calendar: evento.calendario,
      date,
      endsAt: new Date(date.getTime() + evento.minutos * 60 * 1000),
      emailSent: date < ahora,
    });
  };
  for (let m = 0; m < MESES_HISTORIAL + MESES_FUTUROS; m++) {
    const mes = new Date(Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth() + m, 1));
    for (const evento of [...EVENTOS_MENSUALES, EVENTOS_ESPECIALES[mes.getUTCMonth()]]) {
      agendar(evento, iso(new Date(Date.UTC(mes.getUTCFullYear(), mes.getUTCMonth(), evento.dia))));
    }
  }
  const fin = Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth() + MESES_HISTORIAL + MESES_FUTUROS, 1);
  for (let t = inicio.getTime(); t < fin; t += DIA_MS) {
    const dia = new Date(t);
    for (const evento of EVENTOS_SEMANALES) if (evento.diaSemana === dia.getUTCDay()) agendar(evento, iso(dia));
  }

  const rutinas = [];
  const ejercicios = [];
  const registros = [];
  RUTINAS.forEach((rutina, r) => {
    const routineId = `${prefijo}-rutina-${r + 1}`;
    rutinas.push({
      id: routineId,
      name: rutina.nombre,
      description: rutina.descripcion,
      createdAt: new Date(inicio.getTime() + r * 1000),
    });
    rutina.ejercicios.forEach((ejercicio, e) => {
      const exerciseId = `${routineId}-ejercicio-${e + 1}`;
      ejercicios.push({ id: exerciseId, name: ejercicio.nombre, routineId });
      for (const dia of dias) {
        const date = enColombia(iso(dia), `18:${String(e * 12).padStart(2, '0')}`);
        const falta = variacion(dia, 50 + r) >= 85;
        if (!rutina.diaSemana.includes(dia.getUTCDay()) || falta || date > ahora) continue;
        const semana = Math.floor((dia - inicio) / (7 * DIA_MS));
        const v = variacion(dia, 100 + e);
        registros.push({
          exerciseId,
          date,
          repetitions: ejercicio.repeticiones + (v % 3) - 1,
          weight: ejercicio.peso === null
            ? null
            : Math.round((ejercicio.peso + semana * ejercicio.incremento) / 2.5) * 2.5,
          notes: NOTAS[v % NOTAS.length],
        });
      }
    });
  });

  return { tareas, tareasDiarias, eventos, rutinas, ejercicios, registros };
}

// Crea una cuenta temporal con su propia copia de los datos ficticios
export async function crearUsuarioDemo(prisma) {
  const id = `demo-${randomUUID()}`;
  const { tareas, tareasDiarias, eventos, rutinas, ejercicios, registros } = crearDatosDemo(id);
  const propios = (filas) => filas.map((fila) => ({ ...fila, userId: id }));

  const [usuario] = await prisma.$transaction([
    prisma.user.create({ data: { id, email: `${id}@syncro.invalid`, name: 'Invitado', isDemo: true } }),
    prisma.task.createMany({ data: propios(tareas) }),
    prisma.dailyTask.createMany({ data: tareasDiarias }),
    prisma.event.createMany({ data: propios(eventos) }),
    prisma.workoutRoutine.createMany({ data: propios(rutinas) }),
    prisma.exercise.createMany({ data: ejercicios }),
    prisma.exerciseLog.createMany({ data: registros }),
  ]);
  return usuario;
}

export const borrarDemosVencidas = (prisma, horas) =>
  prisma.user.deleteMany({
    where: { isDemo: true, createdAt: { lte: new Date(Date.now() - horas * 60 * 60 * 1000) } },
  });
