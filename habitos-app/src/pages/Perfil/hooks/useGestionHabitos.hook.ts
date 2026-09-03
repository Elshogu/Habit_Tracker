import { useCallback, useEffect, useState } from "react";

import { catalogoAdapter, habitoAdapter, habitoListaAdapter } from "@/adapters";
import type { Catalogo, Habito, HabitoElegido } from "@/models";
import {
  actualizarHabito,
  archivarHabito,
  crearHabito,
  obtenerCatalogo,
  obtenerHabitos,
} from "@/services";
import { mesActualLocal } from "@/utilities";

export const useGestionHabitos = () => {
  const [habitos, setHabitos] = useState<Habito[]>([]);
  const [catalogo, setCatalogo] = useState<Catalogo | undefined>(undefined);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);
  const [enEdicion, setEnEdicion] = useState<string | undefined>(undefined);
  const [borrador, setBorrador] = useState<HabitoElegido | undefined>(undefined);

  useEffect(() => {
    let activo = true;

    const cargar = async (): Promise<void> => {
      try {
        const [listaDTO, catalogoDTO] = await Promise.all([
          obtenerHabitos(),
          obtenerCatalogo(),
        ]);

        if (!activo) {
          return;
        }

        setHabitos(habitoListaAdapter(listaDTO));
        setCatalogo(catalogoAdapter(catalogoDTO));
      } catch (fallo) {
        if (activo) {
          setError(
            fallo instanceof Error
              ? fallo.message
              : "No se pudieron cargar tus habitos"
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
  }, []);

  const abrirEdicion = useCallback((habito: Habito) => {
    setEnEdicion(habito.id);
    setBorrador({
      nombre: habito.nombre,
      icono: habito.icono,
      color: habito.color,
    });
  }, []);

  const abrirNuevo = useCallback(() => {
    setEnEdicion("nuevo");
    setBorrador({
      nombre: "",
      icono: catalogo?.iconos[0] ?? "agua",
      color: catalogo?.colores[0] ?? "ambar",
    });
  }, [catalogo]);

  const cerrarEdicion = useCallback(() => {
    setEnEdicion(undefined);
    setBorrador(undefined);
  }, []);

  const guardarEdicion = useCallback(async (): Promise<void> => {
    if (!enEdicion || !borrador) {
      return;
    }

    setError(undefined);

    try {
      if (enEdicion === "nuevo") {
        const creado = habitoAdapter(await crearHabito(borrador));

        setHabitos((previos) => [...previos, creado]);
      } else {
        const actualizado = habitoAdapter(
          await actualizarHabito(enEdicion, borrador)
        );

        setHabitos((previos) =>
          previos.map((habito) =>
            habito.id === actualizado.id ? actualizado : habito
          )
        );
      }

      cerrarEdicion();
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudo guardar el habito"
      );
    }
  }, [enEdicion, borrador, cerrarEdicion]);

  const archivar = useCallback(async (habitoId: string): Promise<void> => {
    setError(undefined);

    try {
      await archivarHabito(habitoId);

      setHabitos((previos) => previos.filter((habito) => habito.id !== habitoId));
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudo archivar el habito"
      );
    }
  }, []);

  /**
   * Los obligatorios del mes en curso no se pueden archivar: se renuevan en el
   * cierre de mes. El backend tambien lo impide; aqui se oculta el boton para
   * no ofrecer una accion que va a fallar.
   */
  const esArchivable = useCallback(
    (habito: Habito): boolean =>
      !(habito.tipo === "obligatorio" && habito.mesAsignado === mesActualLocal()),
    []
  );

  const hayCupo =
    catalogo === undefined || habitos.length < catalogo.limiteActivos;

  return {
    habitos,
    catalogo,
    cargando,
    error,
    enEdicion,
    borrador,
    hayCupo,
    setBorrador,
    abrirEdicion,
    abrirNuevo,
    cerrarEdicion,
    guardarEdicion,
    archivar,
    esArchivable,
  };
};
