import { z } from 'zod';

const texto = (campo, maximo) =>
  z.string({ error: `${campo}: escribe un texto` })
    .trim()
    .min(1, `${campo}: no puede estar vacío`)
    .max(maximo, `${campo}: máximo ${maximo} caracteres`);

const textoOpcional = (campo, maximo) =>
  z.string({ error: `${campo}: escribe un texto` })
    .trim()
    .max(maximo, `${campo}: máximo ${maximo} caracteres`)
    .nullish()
    .transform((valor) => valor || null);

const id = z.string({ error: 'Falta el identificador' }).min(1, 'Falta el identificador').max(200, 'Identificador no válido');
const dia = z.iso.date('La fecha debe tener el formato AAAA-MM-DD').transform((valor) => new Date(valor));
const momento = z.iso.datetime({ offset: true, error: 'La fecha no es válida' }).transform((valor) => new Date(valor));
const numero = (campo, minimo, maximo) =>
  z.number({ error: `${campo}: escribe un número` })
    .min(minimo, `${campo}: el mínimo es ${minimo}`)
    .max(maximo, `${campo}: el máximo es ${maximo}`);
const enteroDeUrl = (campo, minimo, maximo) =>
  z.coerce.number({ error: `${campo} no válido` }).int(`${campo} no válido`).min(minimo, `${campo} no válido`).max(maximo, `${campo} no válido`);

const email = z.string({ error: 'Escribe tu correo' }).trim().toLowerCase().max(254, 'El correo no es válido').pipe(z.email('El correo no es válido'));

export const registro = z.object({
  name: texto('Nombre', 60),
  email,
  password: z.string({ error: 'Escribe una contraseña' }).min(8, 'La contraseña debe tener al menos 8 caracteres').max(128, 'La contraseña es demasiado larga'),
});
export const ingreso = z.object({ email, password: z.string({ error: 'Escribe tu contraseña' }).min(1, 'Escribe tu contraseña').max(128, 'Correo o contraseña incorrectos') });

export const tarea = z.object({ name: texto('Tarea', 100) });
export const tareaDiaria = z.object({ date: dia, taskId: id, completed: z.boolean('Indica si la tarea está completa') });
export const porDia = z.object({ date: dia });
export const porMes = z.object({ year: enteroDeUrl('Año', 2000, 2100), month: enteroDeUrl('Mes', 1, 12) });

export const evento = z.object({ title: texto('Título', 120), description: textoOpcional('Descripción', 1000), date: momento });
export const eventoEditado = evento.extend({ id });

export const rutina = z.object({ name: texto('Rutina', 80), description: textoOpcional('Descripción', 300) });
export const ejercicio = z.object({ name: texto('Ejercicio', 80), routineId: id });
export const porEjercicio = z.object({ exerciseId: id });
export const registroEjercicio = z.object({
  exerciseId: id,
  repetitions: numero('Repeticiones', 1, 1000).int('Repeticiones: debe ser un número entero'),
  weight: numero('Peso', 0, 1000).nullish().transform((valor) => valor ?? null),
  notes: textoOpcional('Notas', 300),
});
