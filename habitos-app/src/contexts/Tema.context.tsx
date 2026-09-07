import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useColorScheme } from "react-native";

import {
  guardarPreferenciaTema,
  leerPreferenciaTema,
  type PreferenciaTema,
} from "@/services";
import { temaClaro, temaOscuro, type AppTheme } from "@/styled-components";

export interface TemaContextValue {
  readonly tema: AppTheme;
  readonly preferencia: PreferenciaTema;
  readonly esOscuro: boolean;
  readonly cambiarPreferencia: (nueva: PreferenciaTema) => void;
}

export const TemaContext = createContext<TemaContextValue | undefined>(
  undefined
);

export const TemaProvider = ({ children }: { children: ReactNode }) => {
  const delSistema = useColorScheme();
  const [preferencia, setPreferencia] = useState<PreferenciaTema>("sistema");

  // La preferencia se lee del disco despues del primer pintado. Bloquear el
  // arranque por esto seria cambiar un parpadeo de color por una pantalla en
  // blanco, que se nota mucho mas.
  useEffect(() => {
    let activo = true;

    void leerPreferenciaTema().then((guardada) => {
      if (activo) {
        setPreferencia(guardada);
      }
    });

    return () => {
      activo = false;
    };
  }, []);

  const cambiarPreferencia = useCallback((nueva: PreferenciaTema): void => {
    setPreferencia(nueva);

    // Se pinta ya y se guarda despues: si la escritura falla, lo peor que pasa
    // es que la eleccion no sobreviva a cerrar la app.
    void guardarPreferenciaTema(nueva);
  }, []);

  const esOscuro =
    preferencia === "oscuro" ||
    (preferencia === "sistema" && delSistema === "dark");

  const valor = useMemo(
    () => ({
      tema: esOscuro ? temaOscuro : temaClaro,
      preferencia,
      esOscuro,
      cambiarPreferencia,
    }),
    [esOscuro, preferencia, cambiarPreferencia]
  );

  return <TemaContext.Provider value={valor}>{children}</TemaContext.Provider>;
};
