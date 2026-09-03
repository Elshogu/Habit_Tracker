export const cleanText = (valor: string): string => valor.trim();

/** Quita acentos y baja a minusculas, para comparar texto escrito a mano. */
export const normalizeText = (valor: string): string =>
  valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
