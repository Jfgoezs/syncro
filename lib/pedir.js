// fetch para las pantallas: lanza un error con el mensaje del servidor
// y vuelve al ingreso si la sesión venció.
export async function pedir(url, opciones) {
  let respuesta;
  try {
    respuesta = await fetch(url, opciones);
  } catch {
    throw new Error('No hay conexión con el servidor');
  }
  if (respuesta.ok) return respuesta;

  if (respuesta.status === 401 && window.location.pathname !== '/login') window.location.assign('/login');
  const { error } = await respuesta.json().catch(() => ({}));
  throw new Error(error ?? 'Ocurrió un error inesperado');
}

export const enviar = (url, datos, method = 'POST') =>
  pedir(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos ?? {}) });
