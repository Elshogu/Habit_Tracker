import { useCallback, useEffect, useState } from "react";

import { obtenerEstadisticas, type EstadisticasDTO } from "@/services";

const MESES = 6;

export const useEstadisticas = () => {
  const [datos, setDatos] = useState<EstadisticasDTO | undefined>(undefined);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);

  const cargar = useCallback(async (): Promise<void> => {
    setError(undefined);

    try {
      setDatos(await obtenerEstadisticas(MESES));
    } catch (fallo) {
      setError(
        fallo instanceof Error
          ? fallo.message
          : "No se pudieron cargar tus estadisticas"
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  return { datos, cargando, error, recargar: cargar };
};
