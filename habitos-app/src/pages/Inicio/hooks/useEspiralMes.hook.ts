import { useCallback, useEffect, useState } from "react";
import * as Haptics from "expo-haptics";

import { mapaEstadosAdapter, registrosMesAdapter } from "@/adapters";
import type { EstadoDia } from "@/models";
import { limpiarDia, marcarDia, obtenerRegistrosMes } from "@/services";

interface EstadoEspiral {
  readonly estados: ReadonlyMap<string, EstadoDia>;
  readonly rachaActual: number;
  readonly mejorRacha: number;
}

const VACIO: EstadoEspiral = {
  estados: new Map(),
  rachaActual: 0,
  mejorRacha: 0,
};

/**
 * Los dias marcados de un habito en un mes, con marcado optimista.
 *
 * El cuadrito se pinta en cuanto lo tocas y solo se revierte si el servidor
 * dice que no: esperar la respuesta se sentiria lento en una accion que la
 * gente hace de pasada.
 */
export const useEspiralMes = (habitoId: string | undefined, mes: string) => {
  const [datos, setDatos] = useState<EstadoEspiral>(VACIO);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);
  const [emblemasNuevos, setEmblemasNuevos] = useState<readonly string[]>([]);

  useEffect(() => {
    if (!habitoId) {
      setDatos(VACIO);
      setCargando(false);

      return;
    }

    let activo = true;

    const cargar = async (): Promise<void> => {
      setCargando(true);
      setError(undefined);

      try {
        const registros = registrosMesAdapter(
          await obtenerRegistrosMes(habitoId, mes)
        );

        if (!activo) {
          return;
        }

        setDatos({
          estados: mapaEstadosAdapter(registros),
          rachaActual: registros.rachaActual,
          mejorRacha: registros.mejorRacha,
        });
      } catch (fallo) {
        if (activo) {
          setError(
            fallo instanceof Error ? fallo.message : "No se pudo cargar el mes"
          );
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    void cargar();

    return () => {
      activo = false;
    };
  }, [habitoId, mes]);

  const aplicarEstado = useCallback(
    (fecha: string, estado: EstadoDia | undefined) => {
      setDatos((previo) => {
        const estados = new Map(previo.estados);

        if (estado) {
          estados.set(fecha, estado);
        } else {
          estados.delete(fecha);
        }

        return { ...previo, estados };
      });
    },
    []
  );

  const marcar = useCallback(
    async (fecha: string, cumplido: boolean): Promise<void> => {
      if (!habitoId) {
        return;
      }

      const anterior = datos.estados.get(fecha);

      aplicarEstado(fecha, cumplido ? "cumplido" : "fallado");
      void Haptics.impactAsync(
        cumplido
          ? Haptics.ImpactFeedbackStyle.Medium
          : Haptics.ImpactFeedbackStyle.Light
      );

      try {
        const resultado = await marcarDia(habitoId, fecha, cumplido);

        setDatos((previo) => ({
          ...previo,
          rachaActual: resultado.rachaActual,
          mejorRacha: resultado.mejorRacha,
        }));

        if (resultado.emblemasNuevos.length > 0) {
          setEmblemasNuevos(resultado.emblemasNuevos);
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      } catch (fallo) {
        aplicarEstado(fecha, anterior);
        setError(
          fallo instanceof Error ? fallo.message : "No se pudo guardar la marca"
        );
      }
    },
    [habitoId, datos.estados, aplicarEstado]
  );

  const limpiar = useCallback(
    async (fecha: string): Promise<void> => {
      if (!habitoId) {
        return;
      }

      const anterior = datos.estados.get(fecha);

      aplicarEstado(fecha, undefined);

      try {
        const resultado = await limpiarDia(habitoId, fecha);

        setDatos((previo) => ({ ...previo, rachaActual: resultado.rachaActual }));
      } catch (fallo) {
        aplicarEstado(fecha, anterior);
        setError(
          fallo instanceof Error ? fallo.message : "No se pudo quitar la marca"
        );
      }
    },
    [habitoId, datos.estados, aplicarEstado]
  );

  return {
    estados: datos.estados,
    rachaActual: datos.rachaActual,
    mejorRacha: datos.mejorRacha,
    cargando,
    error,
    emblemasNuevos,
    limpiarEmblemas: () => setEmblemasNuevos([]),
    marcar,
    limpiar,
  };
};
