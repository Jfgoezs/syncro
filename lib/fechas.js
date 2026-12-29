import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/es';

dayjs.extend(relativeTime);
dayjs.locale('es');

export const clave = (fecha) => fecha.format('YYYY-MM-DD');
export const mayuscula = (texto) => texto[0].toUpperCase() + texto.slice(1);
export const hora = (fecha) => dayjs(fecha).toDate().toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
export const horario = ({ date, endsAt }) => (endsAt ? `${hora(date)} a ${hora(endsAt)}` : hora(date));

export const numero = (n) => n.toLocaleString('es-CO');
export const serie = ({ weight, repetitions }) => (weight ? `${numero(weight)} kg × ${repetitions}` : `${repetitions} repeticiones`);

/** "Hoy", "Mañana", "Ayer" o el día escrito. */
export function diaCercano(fecha) {
  const dias = dayjs(fecha).startOf('day').diff(dayjs().startOf('day'), 'day');
  return { '-1': 'Ayer', 0: 'Hoy', 1: 'Mañana' }[dias] ?? mayuscula(dayjs(fecha).format('dddd D [de] MMMM'));
}

export default dayjs;
