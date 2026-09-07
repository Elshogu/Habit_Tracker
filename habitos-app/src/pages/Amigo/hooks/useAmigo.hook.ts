import { useCallback, useEffect, useState } from "react";

import { detalleAmigoAdapter } from "@/adapters";
import type { DetalleAmigo, TipoToque } from "@/models";
import { eliminarAmigo, enviarToque, obtenerDetalleAmigo } from "@/services";

export const useAmigo = (amistadId: string) => {
  const [amigo, setAmigo] = useState<DetalleAmigo | undefined>(undefined);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);
  const [aviso, setAviso] = useState<string | undefined>(undefined);
  const [tocando, setTocando] = useState(false);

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

  // Uno por amigo y dia: el servidor devuelve `enviado: false` cuando ya
  // estaba puesto, y eso no es un error, asi que se cuenta como aviso normal.
  const tocar = useCallback(
    async (tipo: TipoToque): Promise<void> => {
      setError(undefined);
      setTocando(true);

      try {
        const { enviado, nombre } = await enviarToque(amistadId, tipo);

        setAviso(
          enviado
            ? `Le llegara a ${nombre} cuando abra la app`
            : `Ya le enviaste algo hoy a ${nombre}`
        );
      } catch (fallo) {
        setError(
          fallo instanceof Error ? fallo.message : "No se pudo enviar"
        );
      } finally {
        setTocando(false);
      }
    },
    [amistadId]
  );

  const limpiarAviso = useCallback(() => setAviso(undefined), []);

  return {
    amigo,
    cargando,
    error,
    aviso,
    tocando,
    limpiarAviso,
    tocar,
    quitar,
    recargar: cargar,
  };
};
