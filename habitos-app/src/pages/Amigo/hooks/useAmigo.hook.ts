import { useCallback, useEffect, useState } from "react";

import { detalleAmigoAdapter } from "@/adapters";
import type { DetalleAmigo } from "@/models";
import { eliminarAmigo, obtenerDetalleAmigo } from "@/services";

export const useAmigo = (amistadId: string) => {
  const [amigo, setAmigo] = useState<DetalleAmigo | undefined>(undefined);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);

  const cargar = useCallback(async (): Promise<void> => {
    setError(undefined);

    try {
      setAmigo(detalleAmigoAdapter(await obtenerDetalleAmigo(amistadId)));
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudo cargar el perfil"
      );
    } finally {
      setCargando(false);
    }
  }, [amistadId]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  // Devuelve si se pudo, para que la vista decida si vuelve atras o se queda
  // mostrando el error.
  const quitar = useCallback(async (): Promise<boolean> => {
    setError(undefined);

    try {
      await eliminarAmigo(amistadId);

      return true;
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudo quitar a tu amigo"
      );

      return false;
    }
  }, [amistadId]);

  return { amigo, cargando, error, quitar, recargar: cargar };
};
