export function calcularTendencia(actual, anterior) {
  if (anterior === 0) {
    return actual === 0
      ? { porcentaje: 0, direccion: "neutral" }
      : { porcentaje: 100, direccion: "up" };
  }

  const cambio = ((actual - anterior) / anterior) * 100;

  return {
    porcentaje: Math.abs(Math.round(cambio)),
    direccion: cambio > 0 ? "up" : cambio < 0 ? "down" : "neutral",
  };
}