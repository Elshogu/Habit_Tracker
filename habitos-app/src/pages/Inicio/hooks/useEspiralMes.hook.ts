import { useCallback, useEffect, useRef, useState } from "react";
import * as Haptics from "expo-haptics";

import { mapaEstadosAdapter, registrosMesAdapter } from "@/adapters";
import type { EstadoDia } from "@/models";
import { limpiarDia, marcarDia, obtenerRegistrosMes } from "@/services";

interface EstadoEspiral {
  readonly estados: ReadonlyMap<string, EstadoDia>;
  // Aparte de `estados` y no dentro: un dia salvado puede estar vacio o en
  // rojo por debajo, y machacarlo en el mapa perderia esa marca real. La
  // espiral compone los dos al pintar; el selector solo mira `estados`.
  readonly diasGracia: ReadonlySet<string>;
  readonly rachaActual: number;
  readonly mejorRacha: number;
}

const VACIO: EstadoEspiral = {
  estados: new Map(),
  diasGracia: new Set(),
  rachaActual: 0,
  mejorRacha: 0,
};

const claveDe = (habitoId: string, mes: string): string => `${habitoId}|${mes}`;

// Marcado optimista: el cuadrito se pinta al tocarlo y solo se revierte si el
// servidor dice que no. Esperar se sentiria lento en un gesto de paso.
//
// Lo ya visto se guarda en un ref y se pinta de inmediato al volver, mientras
// la peticion revalida por detras. Sin esto, cambiar de habito dejaba la
// espiral en blanco durante toda la ida y vuelta a la red.
export const useEspiralMes = (habitoId: string | undefined, mes: string) => {
  const cache = useRef(new Map<string, EstadoEspiral>());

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

    const clave = claveDe(habitoId, mes);
    const guardado = cache.current.get(clave);
    let activo = true;

    setDatos(guardado ?? VACIO);
    setCargando(!guardado);
    setError(undefined);

    const cargar = async (): Promise<void> => {
      try {
        const registros = registrosMesAdapter(
          await obtenerRegistrosMes(habitoId, mes)
        );

        if (!activo) {
          return;
        }

        const fresco: EstadoEspiral = {
          estados: mapaEstadosAdapter(registros),
          diasGracia: new Set(registros.diasGracia),
          rachaActual: registros.rachaActual,
          mejorRacha: registros.mejorRacha,
        };

        cache.current.set(clave, fresco);
        setDatos(fresco);
      } catch (fallo) {
        // Con algo guardado se deja lo viejo en pantalla: es mejor que un
        // error sobre una espiral vacia.
        if (activo && !guardado) {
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

  // Escribe en el estado y en lo guardado a la vez, y no depende de `datos`:
  // asi `marcar` y `limpiar` no se recrean en cada marca.
  const aplicarEstado = useCallback(
    (fecha: string, estado: EstadoDia | undefined) => {
      if (!habitoId) {
        return;
      }

      const clave = claveDe(habitoId, mes);

      setDatos((previo) => {
        const estados = new Map(previo.estados);

        if (estado) {
          estados.set(fecha, estado);
        } else {
          estados.delete(fecha);
        }

        // Tambien fuera de los dias salvados. La espiral pinta el comodin por
        // encima de la marca, asi que sin esto un dia perdonado seguia ambar
        // despues de tocarlo y el cuadrito parecia no responder hasta que
        // contestaba el servidor. El servidor recalcula cuales son al volver.
        const diasGracia = new Set(previo.diasGracia);

        diasGracia.delete(fecha);

        const siguiente = { ...previo, estados, diasGracia };

        cache.current.set(clave, siguiente);

        return siguiente;
      });
    },
    [habitoId, mes]
  );

  // Los dias salvados se recalculan en el servidor con cada marca: marcar o
  // limpiar un dia puede mover cual es el hueco que el comodin cubre.
  const fijarRachas = useCallback(
    (
      rachaActual: number,
      diasGracia: readonly string[],
      mejorRacha?: number
    ) => {
      if (!habitoId) {
        return;
      }

      const clave = claveDe(habitoId, mes);

      setDatos((previo) => {
        const siguiente = {
          ...previo,
          diasGracia: new Set(diasGracia),
          rachaActual,
          mejorRacha: mejorRacha ?? previo.mejorRacha,
        };

        cache.current.set(clave, siguiente);

        return siguiente;
      });
    },
    [habitoId, mes]
  );

  const marcar = useCallback(
    async (fecha: string, cumplido: boolean): Promise<void> => {
      if (!habitoId) {
        return;
      }

      const anterior = cache.current
        .get(claveDe(habitoId, mes))
        ?.estados.get(fecha);

      aplicarEstado(fecha, cumplido ? "cumplido" : "fallado");
      void Haptics.impactAsync(
        cumplido
          ? Haptics.ImpactFeedbackStyle.Medium
          : Haptics.ImpactFeedbackStyle.Light
      );

      try {
        const resultado = await marcarDia(habitoId, fecha, cumplido);

        fijarRachas(
          resultado.rachaActual,
          resultado.diasGracia,
          resultado.mejorRacha
        );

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
    [habitoId, mes, aplicarEstado, fijarRachas]
  );

  const limpiar = useCallback(
    async (fecha: string): Promise<void> => {
      if (!habitoId) {
        return;
      }

      const anterior = cache.current
        .get(claveDe(habitoId, mes))
        ?.estados.get(fecha);

      aplicarEstado(fecha, undefined);

      try {
        const resultado = await limpiarDia(habitoId, fecha);

        fijarRachas(resultado.rachaActual, resultado.diasGracia);
      } catch (fallo) {
        aplicarEstado(fecha, anterior);
        setError(
          fallo instanceof Error ? fallo.message : "No se pudo quitar la marca"
        );
      }
    },
    [habitoId, mes, aplicarEstado, fijarRachas]
  );

  // Los habitos cambiaron fuera de esta pantalla: lo guardado ya no vale.
  const invalidar = useCallback(() => {
    cache.current.clear();
  }, []);

  const limpiarEmblemas = useCallback(() => setEmblemasNuevos([]), []);

  return {
    estados: datos.estados,
    diasGracia: datos.diasGracia,
    rachaActual: datos.rachaActual,
    mejorRacha: datos.mejorRacha,
    cargando,
    error,
    emblemasNuevos,
    limpiarEmblemas,
    invalidar,
    marcar,
    limpiar,
  };
};
