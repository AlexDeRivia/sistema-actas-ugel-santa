export function filtrarPorTexto(lista, texto) {
  if (!texto.trim()) return lista;

  const termino = texto.toLowerCase();

  return lista.filter((item) => {
    const valores = JSON.stringify(item).toLowerCase();
    return valores.includes(termino);
  });
}