import { useContext } from "react";

import { TemaContext, type TemaContextValue } from "@/contexts/Tema.context";

export const useTema = (): TemaContextValue => {
  const contexto = useContext(TemaContext);

  if (!contexto) {
    throw new Error("useTema se uso fuera de TemaProvider");
  }

  return contexto;
};
