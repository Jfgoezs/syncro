// Reparte en columnas los eventos de un día que coinciden en el tiempo.
// Recibe [{ inicio, fin }] en minutos y agrega a cada uno su columna y cuántas hay en su grupo.
export function repartir(eventos) {
  const orden = [...eventos].sort((a, b) => a.inicio - b.inicio || b.fin - a.fin);
  const resultado = [];
  let grupo = [];
  let finDelGrupo = 0;
  const cerrar = () => {
    const columnas = Math.max(0, ...grupo.map((e) => e.columna + 1));
    resultado.push(...grupo.map((e) => ({ ...e, columnas })));
    grupo = [];
  };

  for (const evento of orden) {
    if (evento.inicio >= finDelGrupo) cerrar();
    const ocupadas = new Set(grupo.filter((e) => e.fin > evento.inicio).map((e) => e.columna));
    let columna = 0;
    while (ocupadas.has(columna)) columna++;
    grupo.push({ ...evento, columna });
    finDelGrupo = grupo.length === 1 ? evento.fin : Math.max(finDelGrupo, evento.fin);
  }
  cerrar();
  return resultado;
}
