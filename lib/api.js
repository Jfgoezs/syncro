import { NextResponse } from 'next/server';
import { COOKIE, usuarioDeToken } from './sesion';

export class ErrorApi extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const validar = (esquema, datos) => {
  const resultado = esquema.safeParse(datos);
  if (!resultado.success) throw new ErrorApi(400, resultado.error.issues[0].message);
  return resultado.data;
};

// Envuelve cada endpoint: exige sesión, valida la entrada y responde los errores
// sin exponer detalles internos.
export const ruta = ({ publica = false, cuerpo, consulta } = {}, accion) => async (request, contexto) => {
  try {
    const usuario = await usuarioDeToken(request.cookies.get(COOKIE)?.value);
    if (!usuario && !publica) throw new ErrorApi(401, 'Inicia sesión para continuar');

    const datos = cuerpo && validar(cuerpo, await request.json().catch(() => null));
    const filtros = consulta && validar(consulta, Object.fromEntries(request.nextUrl.searchParams));
    const params = await contexto?.params;

    const resultado = await accion({ request, usuario, datos, filtros, params });
    return resultado instanceof NextResponse ? resultado : NextResponse.json(resultado);
  } catch (error) {
    if (error instanceof ErrorApi) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Ya existe un registro con ese nombre' }, { status: 409 });
    }
    console.error(`${request.method} ${request.nextUrl.pathname}:`, error);
    return NextResponse.json({ error: 'Ocurrió un error inesperado' }, { status: 500 });
  }
};

// Para updateMany y deleteMany: cero filas significa que no existe o que es de otra persona
export const exigir = ({ count }, mensaje) => {
  if (count === 0) throw new ErrorApi(404, mensaje);
};

export const esCron = (request) =>
  Boolean(process.env.CRON_SECRET) &&
  request.headers.get('authorization') === `Bearer ${process.env.CRON_SECRET}`;
