/**
 * Frases del pie de la pantalla principal.
 *
 * Estan agrupadas por racha porque el mismo texto no sirve para quien empieza
 * hoy y para quien lleva cuarenta dias: al primero hay que quitarle presion, al
 * segundo reconocerle lo que ya hizo. Nada de gritos ni signos de exclamacion:
 * la app es de fondo calido y ritmo lento, y el texto tiene que sonar igual.
 */
interface GrupoFrases {
  readonly desde: number;
  readonly frases: readonly string[];
}

const GRUPOS: readonly GrupoFrases[] = [
  {
    desde: 30,
    frases: [
      "Un mes seguido. Ya no es esfuerzo, es como vives.",
      "Esto dejo de ser un proposito y se volvio tuyo.",
      "Mira hacia el centro de la espiral: de ahi saliste.",
    ],
  },
  {
    desde: 7,
    frases: [
      "Una semana entera. Eso ya dice algo de ti.",
      "Lo que se repite termina costando menos.",
      "Sigue asi, sin prisa y sin adornos.",
    ],
  },
  {
    desde: 3,
    frases: [
      "Tres dias seguidos ya son un habito naciendo.",
      "Constancia antes que intensidad.",
      "Ya se nota. No lo sueltes hoy.",
    ],
  },
  {
    desde: 1,
    frases: [
      "Lo dificil ya paso: empezaste.",
      "Dos dias seguidos y esto empieza a ser un patron.",
      "Vas despacio, pero vas.",
    ],
  },
  {
    desde: 0,
    frases: [
      "Un cuadrito hoy vale mas que un plan perfecto maniana.",
      "Nadie empieza con racha.",
      "El caracol tambien llega.",
      "Hoy es un buen dia para volver a empezar.",
    ],
  },
];

/**
 * Indice estable a partir de una cadena: la frase cambia de un dia a otro pero
 * no en cada render, que seria mareante mientras marcas dias.
 */
const indiceEstable = (semilla: string, largo: number): number => {
  const suma = [...semilla].reduce(
    (total, caracter) => total + caracter.charCodeAt(0),
    0
  );

  return largo === 0 ? 0 : suma % largo;
};

export const fraseDelDia = (racha: number, semilla: string): string => {
  const grupo =
    GRUPOS.find((candidato) => racha >= candidato.desde) ?? GRUPOS[GRUPOS.length - 1];

  const frases = grupo?.frases ?? [];

  return frases[indiceEstable(semilla, frases.length)] ?? "";
};
