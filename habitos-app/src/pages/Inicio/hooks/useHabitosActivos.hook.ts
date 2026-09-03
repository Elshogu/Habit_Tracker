import { useCallback, useEffect, useState } from "react";

import { habitoListaAdapter } from "@/adapters";
import type { Habito } from "@/models";
import { obtenerHabitos } from "@/services";

export const useHabitosActivos = () => {
  const [habitos, setHabitos] = useState<Habito[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);

  const cargar = useCallback(async (): Promise<void> => {
    setError(undefined);

    try {
      setHabitos(habitoListaAdapter(await obtenerHabitos()));
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudieron cargar tus habitos"
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  return { habitos, cargando, error, recargar: cargar };
};
