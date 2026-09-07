import { useCallback, useEffect, useState } from "react";
import * as Haptics from "expo-haptics";

import { amistadesAdapter, toquesAdapter } from "@/adapters";
import type { Amistades, Toque } from "@/models";
import {
  eliminarAmigo,
  enviarSolicitud,
  obtenerAmigos,
  obtenerCodigoAmigo,
  obtenerToques,
  responderSolicitud,
} from "@/services";

const VACIO: Amistades = { amigos: [], solicitudes: [] };

export const useAmigos = () => {
  const [datos, setDatos] = useState<Amistades>(VACIO);
  const [toques, setToques] = useState<readonly Toque[]>([]);
  const [codigo, setCodigo] = useState("");
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [aviso, setAviso] = useState<string | undefined>(undefined);

  const cargar = useCallback(async (): Promise<void> => {
    setError(undefined);

    try {
      // Los toques se piden junto al resto: leerlos los marca como vistos en
      // el servidor, asi que abrir esta pantalla baja el globo del avatar.
      const [amistades, propio, recibidos] = await Promise.all([
        obtenerAmigos(),
        obtenerCodigoAmigo(),
        obtenerToques(),
      ]);

      setDatos(amistadesAdapter(amistades));
      setCodigo(propio.codigo);
      setToques(toquesAdapter(recibidos.toques));
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudieron cargar tus amigos"
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const agregar = useCallback(
    async (codigoAmigo: string): Promise<void> => {
      setError(undefined);
      setAviso(undefined);
      setEnviando(true);

      try {
        const { nombre } = await enviarSolicitud(codigoAmigo);

        setAviso(`Solicitud enviada a ${nombre}`);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (fallo) {
        setError(
          fallo instanceof Error ? fallo.message : "No se pudo enviar la solicitud"
        );
      } finally {
        setEnviando(false);
      }
    },
    []
  );

  const responder = useCallback(
    async (solicitudId: string, aceptar: boolean): Promise<void> => {
      setError(undefined);

      // Se quita de la lista antes de que conteste el servidor: la solicitud ya
      // no le sirve a nadie y esperar deja el boton colgando.
      setDatos((previo) => ({
        ...previo,
        solicitudes: previo.solicitudes.filter(
          (solicitud) => solicitud.solicitudId !== solicitudId
        ),
      }));

      try {
        await responderSolicitud(solicitudId, aceptar);
        await cargar();
      } catch (fallo) {
        setError(
          fallo instanceof Error ? fallo.message : "No se pudo responder"
        );
        await cargar();
      }
    },
    [cargar]
  );

  const limpiarAviso = useCallback(() => setAviso(undefined), []);

  const eliminar = useCallback(
    async (amistadId: string): Promise<void> => {
      setError(undefined);

      try {
        await eliminarAmigo(amistadId);
        await cargar();
      } catch (fallo) {
        setError(
          fallo instanceof Error ? fallo.message : "No se pudo eliminar"
        );
      }
    },
    [cargar]
  );

  return {
    toques,
    amigos: datos.amigos,
    solicitudes: datos.solicitudes,
    codigo,
    cargando,
    enviando,
    error,
    aviso,
    mostrarAviso: setAviso,
    limpiarAviso,
    recargar: cargar,
    agregar,
    responder,
    eliminar,
  };
};
