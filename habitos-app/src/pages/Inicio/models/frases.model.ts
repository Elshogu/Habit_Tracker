/**
 * Frases del pie de la pantalla principal.
 *
 * Dos origenes mezclados: frases celebres y versiculos. Se sortea entre todas
 * por igual, sin favorecer a ninguno de los dos.
 *
 * El corpus va dentro del bundle en vez de raspado de una web ajena, asi que el
 * pie nunca se queda vacio por falta de red ni por un cambio de HTML en un sitio
 * de terceros.
 *
 * Criterio de seleccion: motivadoras y de tono sereno. La app tiene fondo calido
 * y ritmo de caracol; nada de arengas ni signos de exclamacion. Se descartan las
 * frases de exito, dinero o competicion aunque sean celebres.
 *
 * Sobre la autoria de las frases celebres: se usa la atribucion habitual de cada
 * una. Donde la atribucion popular es falsa se pone la real (la de la excelencia
 * como habito es de Will Durant resumiendo a Aristoteles, no de Aristoteles), y
 * lo que no tiene autor conocido va como refran o proverbio en vez de
 * colgarselo a nadie.
 *
 * Sobre los versiculos: el texto es Reina Valera 1909, no la 1960. La 1960 es de
 * las Sociedades Biblicas Unidas y distribuirla dentro de una app necesita
 * permiso; la 1909 es de dominio publico. De ahi la ortografia antigua ("á
 * Jehová"): esta copiada literal de la fuente, no es una errata. Varias entradas
 * citan solo una parte del versiculo, siempre un fragmento textual y continuo,
 * nunca una parafrasis.
 */
export type EtiquetaFrase =
  | "empezar"
  | "constancia"
  | "habito"
  | "paciencia"
  | "caida"
  | "esfuerzo"
  | "tiempo";

export type OrigenFrase = "celebre" | "biblia";

export interface Frase {
  readonly texto: string;
  readonly autor: string;
  readonly origen: OrigenFrase;
  readonly etiquetas: readonly EtiquetaFrase[];
}

const CELEBRES: readonly Frase[] = [
  {
    // Circula por redes citada como Isaías 40:30-31, pero no es texto biblico:
    // es un dicho devocional inspirado en ese pasaje. Va como anonima a
    // proposito. Si alguien la "corrige" a Isaías 40:31 estara metiendo la
    // atribucion falsa dentro de la app.
    texto:
      "El verdadero guerrero no abandona la batalla; sufre, llora, ríe y no vuelve atrás. Si cae se levanta, confiando en que Dios le dará la victoria.",
    autor: "Anónimo",
    origen: "celebre",
    etiquetas: ["caida", "constancia", "esfuerzo"],
  },
  {
    texto:
      "Somos lo que hacemos repetidamente. La excelencia, entonces, no es un acto sino un hábito.",
    autor: "Will Durant",
    origen: "celebre",
    etiquetas: ["habito", "constancia"],
  },
  {
    texto:
      "La cadena del hábito es demasiado ligera para sentirla hasta que es demasiado pesada para romperla.",
    autor: "Samuel Johnson",
    origen: "celebre",
    etiquetas: ["habito"],
  },
  {
    texto: "Las grandes obras no las hace la fuerza, sino la perseverancia.",
    autor: "Samuel Johnson",
    origen: "celebre",
    etiquetas: ["constancia", "esfuerzo"],
  },
  {
    texto:
      "La motivación es lo que te pone en marcha. El hábito es lo que hace que sigas.",
    autor: "Jim Ryun",
    origen: "celebre",
    etiquetas: ["habito", "constancia"],
  },
  {
    texto:
      "Primero formamos nuestros hábitos, y luego nuestros hábitos nos forman a nosotros.",
    autor: "John Dryden",
    origen: "celebre",
    etiquetas: ["habito"],
  },
  {
    texto: "La gota horada la piedra no por su fuerza, sino por su constancia.",
    autor: "Ovidio",
    origen: "celebre",
    etiquetas: ["constancia", "paciencia"],
  },
  {
    texto: "Un viaje de mil millas comienza con un solo paso.",
    autor: "Lao Tse",
    origen: "celebre",
    etiquetas: ["empezar"],
  },
  {
    texto: "Caminante, no hay camino, se hace camino al andar.",
    autor: "Antonio Machado",
    origen: "celebre",
    etiquetas: ["empezar", "constancia"],
  },
  {
    texto: "El secreto para salir adelante es empezar.",
    autor: "Mark Twain",
    origen: "celebre",
    etiquetas: ["empezar"],
  },
  {
    texto: "Empieza donde estás. Usa lo que tienes. Haz lo que puedas.",
    autor: "Arthur Ashe",
    origen: "celebre",
    etiquetas: ["empezar", "esfuerzo"],
  },
  {
    texto: "Haz lo que puedas, con lo que tengas, donde estés.",
    autor: "Theodore Roosevelt",
    origen: "celebre",
    etiquetas: ["esfuerzo", "empezar"],
  },
  {
    texto: "La distancia no importa: solo el primer paso cuesta.",
    autor: "Madame du Deffand",
    origen: "celebre",
    etiquetas: ["empezar"],
  },
  {
    texto:
      "Nuestra mayor gloria no está en no caer nunca, sino en levantarnos cada vez que caemos.",
    autor: "Confucio",
    origen: "celebre",
    etiquetas: ["caida"],
  },
  {
    texto: "Lo importante no es lo rápido que vas, sino que no te detengas.",
    autor: "Confucio",
    origen: "celebre",
    etiquetas: ["constancia", "paciencia"],
  },
  {
    texto: "No he fracasado. He encontrado diez mil maneras que no funcionan.",
    autor: "Thomas Edison",
    origen: "celebre",
    etiquetas: ["caida", "esfuerzo"],
  },
  {
    texto:
      "Nuestra recompensa se encuentra en el esfuerzo y no en el resultado.",
    autor: "Mahatma Gandhi",
    origen: "celebre",
    etiquetas: ["esfuerzo"],
  },
  {
    texto: "El futuro depende de lo que hagas hoy.",
    autor: "Mahatma Gandhi",
    origen: "celebre",
    etiquetas: ["tiempo", "empezar"],
  },
  {
    texto: "Nada en el mundo puede ocupar el lugar de la perseverancia.",
    autor: "Calvin Coolidge",
    origen: "celebre",
    etiquetas: ["constancia"],
  },
  {
    texto: "La constancia vence lo que la dicha no alcanza.",
    autor: "Simón Bolívar",
    origen: "celebre",
    etiquetas: ["constancia"],
  },
  {
    texto: "La constancia es la virtud por la cual todas las demás dan fruto.",
    autor: "Arturo Graf",
    origen: "celebre",
    etiquetas: ["constancia"],
  },
  {
    texto: "El éxito es la suma de pequeños esfuerzos repetidos día tras día.",
    autor: "Robert Collier",
    origen: "celebre",
    etiquetas: ["constancia", "esfuerzo"],
  },
  {
    texto: "La disciplina es el puente entre las metas y los logros.",
    autor: "Jim Rohn",
    origen: "celebre",
    etiquetas: ["esfuerzo", "constancia"],
  },
  {
    texto: "Cuida los minutos, que las horas se cuidan solas.",
    autor: "Lord Chesterfield",
    origen: "celebre",
    etiquetas: ["tiempo"],
  },
  {
    texto: "No es que tengamos poco tiempo, sino que perdemos mucho.",
    autor: "Séneca",
    origen: "celebre",
    etiquetas: ["tiempo"],
  },
  {
    texto: "Mientras se aplaza, la vida pasa.",
    autor: "Séneca",
    origen: "celebre",
    etiquetas: ["tiempo", "empezar"],
  },
  {
    texto: "No hay viento favorable para el que no sabe adónde va.",
    autor: "Séneca",
    origen: "celebre",
    etiquetas: ["esfuerzo"],
  },
  {
    texto: "La paciencia es amarga, pero su fruto es dulce.",
    autor: "Jean-Jacques Rousseau",
    origen: "celebre",
    etiquetas: ["paciencia"],
  },
  {
    texto: "Todo llega para quien sabe esperar.",
    autor: "Refrán castellano",
    origen: "celebre",
    etiquetas: ["paciencia"],
  },
  {
    texto: "Vísteme despacio, que tengo prisa.",
    autor: "Refrán castellano",
    origen: "celebre",
    etiquetas: ["paciencia"],
  },
  {
    texto: "Poco a poco hila la vieja el copo.",
    autor: "Refrán castellano",
    origen: "celebre",
    etiquetas: ["paciencia", "constancia"],
  },
  {
    texto: "Gota a gota se llena la tinaja.",
    autor: "Refrán castellano",
    origen: "celebre",
    etiquetas: ["constancia", "paciencia"],
  },
  {
    texto: "Con paciencia y con maña, un elefante se comió una araña.",
    autor: "Refrán popular",
    origen: "celebre",
    etiquetas: ["paciencia"],
  },
  {
    texto: "Camina despacio, pero no retrocedas nunca.",
    autor: "Proverbio chino",
    origen: "celebre",
    etiquetas: ["constancia", "paciencia"],
  },
  {
    texto: "Cae siete veces, levántate ocho.",
    autor: "Proverbio japonés",
    origen: "celebre",
    etiquetas: ["caida", "constancia"],
  },
  {
    texto: "El que quiere hacer algo encuentra un medio; el que no, una excusa.",
    autor: "Proverbio árabe",
    origen: "celebre",
    etiquetas: ["esfuerzo"],
  },
  {
    texto:
      "El mejor momento para plantar un árbol fue hace veinte años. El segundo mejor momento es hoy.",
    autor: "Proverbio chino",
    origen: "celebre",
    etiquetas: ["empezar", "tiempo"],
  },
  {
    texto: "Todo parece imposible hasta que se hace.",
    autor: "Nelson Mandela",
    origen: "celebre",
    etiquetas: ["esfuerzo", "empezar"],
  },
  {
    texto:
      "El que tiene un porqué para vivir puede soportar casi cualquier cómo.",
    autor: "Friedrich Nietzsche",
    origen: "celebre",
    etiquetas: ["esfuerzo"],
  },
  {
    texto: "Nunca es tarde para ser lo que podrías haber sido.",
    autor: "George Eliot",
    origen: "celebre",
    etiquetas: ["empezar", "tiempo"],
  },
  {
    texto: "No cuentes los días: haz que los días cuenten.",
    autor: "Muhammad Ali",
    origen: "celebre",
    etiquetas: ["tiempo"],
  },
  {
    texto: "Nunca dejes que el miedo a fallar te impida jugar el partido.",
    autor: "Babe Ruth",
    origen: "celebre",
    etiquetas: ["caida", "empezar"],
  },
  {
    texto: "El único modo de hacer un gran trabajo es amar lo que haces.",
    autor: "Steve Jobs",
    origen: "celebre",
    etiquetas: ["esfuerzo"],
  },
  {
    texto: "La mejor manera de predecir el futuro es crearlo.",
    autor: "Peter Drucker",
    origen: "celebre",
    etiquetas: ["empezar", "tiempo"],
  },
  {
    texto:
      "Solo cabe progresar cuando se piensa en grande, solo es posible avanzar cuando se mira lejos.",
    autor: "José Ortega y Gasset",
    origen: "celebre",
    etiquetas: ["esfuerzo"],
  },
  {
    texto:
      "Hay una fuerza motriz más poderosa que el vapor, la electricidad y la energía atómica: la voluntad.",
    autor: "Albert Einstein",
    origen: "celebre",
    etiquetas: ["esfuerzo", "constancia"],
  },
  {
    texto: "Lo que hoy cuesta trabajo, mañana será costumbre.",
    autor: "Refrán popular",
    origen: "celebre",
    etiquetas: ["habito", "constancia"],
  },
  {
    texto: "El río llega al mar porque no deja de correr.",
    autor: "Proverbio popular",
    origen: "celebre",
    etiquetas: ["constancia"],
  },
  {
    texto: "Que tu paso sea lento y tu voluntad firme.",
    autor: "Proverbio popular",
    origen: "celebre",
    etiquetas: ["paciencia", "constancia"],
  },
];

const VERSICULOS: readonly Frase[] = [
  {
    texto:
      "No temas ni desmayes, porque Jehová tu Dios será contigo en donde quiera que fueres.",
    autor: "Josué 1:9",
    origen: "biblia",
    etiquetas: ["esfuerzo", "caida"],
  },
  {
    texto: "Esforzaos y cobrad ánimo.",
    autor: "Deuteronomio 31:6",
    origen: "biblia",
    etiquetas: ["esfuerzo"],
  },
  {
    texto: "Porque siete veces cae el justo, y se torna á levantar.",
    autor: "Proverbios 24:16",
    origen: "biblia",
    etiquetas: ["caida", "constancia"],
  },
  {
    texto:
      "Encomienda á Jehová tus obras, y tus pensamientos serán afirmados.",
    autor: "Proverbios 16:3",
    origen: "biblia",
    etiquetas: ["empezar"],
  },
  {
    texto: "Examina la senda de tus pies, y todos tus caminos sean ordenados.",
    autor: "Proverbios 4:26",
    origen: "biblia",
    etiquetas: ["habito"],
  },
  {
    texto:
      "Para todas las cosas hay sazón, y todo lo que se quiere debajo del cielo, tiene su tiempo.",
    autor: "Eclesiastés 3:1",
    origen: "biblia",
    etiquetas: ["tiempo", "paciencia"],
  },
  {
    texto:
      "Todo lo que te viniere á la mano para hacer, hazlo según tus fuerzas.",
    autor: "Eclesiastés 9:10",
    origen: "biblia",
    etiquetas: ["esfuerzo"],
  },
  {
    texto:
      "No temas, que yo soy contigo; no desmayes, que yo soy tu Dios que te esfuerzo.",
    autor: "Isaías 41:10",
    origen: "biblia",
    etiquetas: ["caida"],
  },
  {
    texto: "Encomienda á Jehová tu camino, y espera en él; y él hará.",
    autor: "Salmos 37:5",
    origen: "biblia",
    etiquetas: ["empezar", "paciencia"],
  },
  {
    texto: "Cuando cayere, no quedará postrado; porque Jehová sostiene su mano.",
    autor: "Salmos 37:24",
    origen: "biblia",
    etiquetas: ["caida"],
  },
  {
    texto: "Los que sembraron con lágrimas, con regocijo segarán.",
    autor: "Salmos 126:5",
    origen: "biblia",
    etiquetas: ["paciencia", "esfuerzo"],
  },
  {
    texto:
      "Yo sé los pensamientos que tengo acerca de vosotros, dice Jehová, pensamientos de paz, y no de mal.",
    autor: "Jeremías 29:11",
    origen: "biblia",
    etiquetas: ["tiempo"],
  },
  {
    texto: "Basta al día su afán.",
    autor: "Mateo 6:34",
    origen: "biblia",
    etiquetas: ["tiempo", "paciencia"],
  },
  {
    texto: "El que es fiel en lo muy poco, también en lo más es fiel.",
    autor: "Lucas 16:10",
    origen: "biblia",
    etiquetas: ["habito", "constancia"],
  },
  {
    texto: "Corred de tal manera que lo obtengáis.",
    autor: "1 Corintios 9:24",
    origen: "biblia",
    etiquetas: ["esfuerzo"],
  },
  {
    texto:
      "No nos cansemos, pues, de hacer bien; que á su tiempo segaremos, si no hubiéremos desmayado.",
    autor: "Gálatas 6:9",
    origen: "biblia",
    etiquetas: ["constancia", "paciencia"],
  },
  {
    texto: "Todo lo puedo en Cristo que me fortalece.",
    autor: "Filipenses 4:13",
    origen: "biblia",
    etiquetas: ["esfuerzo"],
  },
  {
    texto: "Y todo lo que hagáis, hacedlo de ánimo.",
    autor: "Colosenses 3:23",
    origen: "biblia",
    etiquetas: ["esfuerzo", "habito"],
  },
  {
    texto: "Corramos con paciencia la carrera que nos es propuesta.",
    autor: "Hebreos 12:1",
    origen: "biblia",
    etiquetas: ["constancia", "paciencia"],
  },
  {
    texto:
      "Mas tenga la paciencia perfecta su obra, para que seáis perfectos y cabales, sin faltar en alguna cosa.",
    autor: "Santiago 1:4",
    origen: "biblia",
    etiquetas: ["paciencia"],
  },
];

export const FRASES: readonly Frase[] = [...CELEBRES, ...VERSICULOS];

/**
 * Sorteo sin memoria: cada vez que se abre la pantalla sale una frase nueva al
 * azar entre todas. Lo unico que se evita es repetir la de justo antes, porque
 * volver de Perfil y encontrar la misma frase se lee como que no cambio nada.
 */
export const fraseAlAzar = (anterior?: Frase): Frase => {
  const candidatas =
    anterior === undefined
      ? FRASES
      : FRASES.filter((frase) => frase !== anterior);

  // FRASES nunca esta vacio, pero el tipo no lo sabe: sin el ?? final habria
  // que declarar el retorno como Frase | undefined y arrastrarlo hasta la vista.
  return (
    candidatas[Math.floor(Math.random() * candidatas.length)] ??
    candidatas[0] ??
    FRASES[0]!
  );
};
