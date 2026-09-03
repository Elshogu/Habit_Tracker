export interface OpcionesEspiral {
  /** Centro del lienzo. */
  readonly cx: number;
  readonly cy: number;
  /** Radio del primer dia. No es cero: en el centro va la racha. */
  readonly radioInicial: number;
  /** Radio del ultimo dia. */
  readonly radioFinal: number;
  /** Vueltas completas que da la espiral. */
  readonly vueltas: number;
  /** Angulo donde arranca el dia 1, en radianes. -PI/2 = arriba. */
  readonly anguloInicial: number;
}

export interface PuntoEspiral {
  readonly x: number;
  readonly y: number;
  /** Angulo polar en grados, para colocar la etiqueta de la fecha. */
  readonly anguloGrados: number;
  /** Angulo de la tangente en grados, para rotar el cuadrito. */
  readonly tangenteGrados: number;
  /** Radio en ese punto: sirve para empujar la fecha hacia afuera. */
  readonly radio: number;
}

const DOS_PI = Math.PI * 2;

/**
 * Espiral de Arquimedes: r = radioInicial + b * theta.
 *
 * Se reparte `total` dias sobre `vueltas` vueltas, asi que la separacion
 * angular entre dias es constante y la separacion real crece hacia afuera: los
 * ultimos dias del mes quedan mas holgados, que es justo donde el dedo tiene
 * mas espacio.
 */
export const puntosEspiral = (
  total: number,
  opciones: OpcionesEspiral
): readonly PuntoEspiral[] => {
  if (total <= 0) {
    return [];
  }

  const { cx, cy, radioInicial, radioFinal, vueltas, anguloInicial } = opciones;

  const barridoTotal = DOS_PI * vueltas;
  const b = barridoTotal === 0 ? 0 : (radioFinal - radioInicial) / barridoTotal;

  // total - 1 en el divisor para que el ultimo dia caiga exactamente en
  // radioFinal; con un solo dia no hay barrido que repartir.
  const pasos = Math.max(1, total - 1);

  return Array.from({ length: total }, (_, indice) => {
    const theta = (indice / pasos) * barridoTotal;
    const radio = radioInicial + b * theta;
    const anguloReal = anguloInicial + theta;

    const dx = b * Math.cos(anguloReal) - radio * Math.sin(anguloReal);
    const dy = b * Math.sin(anguloReal) + radio * Math.cos(anguloReal);

    return {
      x: cx + radio * Math.cos(anguloReal),
      y: cy + radio * Math.sin(anguloReal),
      anguloGrados: (anguloReal * 180) / Math.PI,
      tangenteGrados: (Math.atan2(dy, dx) * 180) / Math.PI,
      radio,
    };
  });
};

/**
 * El mismo trazo pero como path de SVG, para dibujar la linea del caracol por
 * debajo de los cuadritos. Se muestrea fino para que no se vean los segmentos.
 */
export const caminoEspiral = (
  opciones: OpcionesEspiral,
  muestras = 240
): string =>
  puntosEspiral(muestras, opciones)
    .map((punto, indice) =>
      `${indice === 0 ? "M" : "L"} ${punto.x.toFixed(2)} ${punto.y.toFixed(2)}`
    )
    .join(" ");

/**
 * Largo aproximado del trazo, sumando los segmentos muestreados. Lo necesita
 * la animacion de dibujado: strokeDasharray tiene que valer el largo real o el
 * trazo aparece cortado.
 */
export const longitudEspiral = (
  opciones: OpcionesEspiral,
  muestras = 240
): number => {
  const puntos = puntosEspiral(muestras, opciones);

  return puntos.reduce((total, punto, indice) => {
    const previo = puntos[indice - 1];

    if (!previo) {
      return total;
    }

    return total + Math.hypot(punto.x - previo.x, punto.y - previo.y);
  }, 0);
};
