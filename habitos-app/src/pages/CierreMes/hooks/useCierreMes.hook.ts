import { useCallback, useEffect, useState } from "react";

import { catalogoAdapter } from "@/adapters";
import { useAuth } from "@/hooks";
import type { Catalogo, HabitoElegido } from "@/models";
import {
  obtenerCatalogo,
  obtenerEstadoCierreMes,
  resolverCierreMes,
  type AccionHabitoVencido,
  type EstadoCierreMesDTO,
} from "@/services";

export type PasoCierre = "decidir" | "elegir";

const habitoVacio = (catalogo: Catalogo | undefined): HabitoElegido => ({
  nombre: "",
  icono: catalogo?.iconos[0] ?? "agua",
  color: catalogo?.colores[0] ?? "ambar",
});

export const useCierreMes = () => {
  const { marcarCierreMesResuelto } = useAuth();

  const [estado, setEstado] = useState<EstadoCierreMesDTO | undefined>(undefined);
  const [catalogo, setCatalogo] = useState<Catalogo | undefined>(undefined);
  const [decisiones, setDecisiones] = useState<
    Record<string, AccionHabitoVencido>
  >({});
  const [nuevos, setNuevos] = useState<HabitoElegido[]>([
    habitoVacio(undefined),
    habitoVacio(undefined),
  ]);
  const [paso, setPaso] = useState<PasoCierre>("decidir");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    let activo = true;

    const cargar = async (): Promise<void> => {
      try {
        const [estadoDTO, catalogoDTO] = await Promise.all([
          obtenerEstadoCierreMes(),
          obtenerCatalogo(),
        ]);

        if (!activo) {
          return;
        }

        const catalogoNuevo = catalogoAdapter(catalogoDTO);

        setEstado(estadoDTO);
        setCatalogo(catalogoNuevo);
        setNuevos([
          { ...habitoVacio(catalogoNuevo), icono: catalogoNuevo.iconos[0] ?? "agua" },
          { ...habitoVacio(catalogoNuevo), icono: catalogoNuevo.iconos[1] ?? "libro" },
        ]);

        // El backend pudo resolver el cierre desde otro dispositivo mientras
        // esta pantalla se abria.
        if (!estadoDTO.pendiente) {
          marcarCierreMesResuelto();
        }
      } catch (fallo) {
        if (activo) {
          setError(
            fallo instanceof Error
              ? fallo.message
              : "No se pudo cargar el cierre de mes"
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
  }, [marcarCierreMesResuelto]);

  const decidir = useCallback(
    (habitoId: string, accion: AccionHabitoVencido) => {
      setDecisiones((previas) => ({ ...previas, [habitoId]: accion }));
    },
    []
  );

  const cambiarNuevo = useCallback((indice: number, valor: HabitoElegido) => {
    setNuevos((previos) =>
      previos.map((habito, posicion) => (posicion === indice ? valor : habito))
    );
  }, []);

  const decisionesCompletas =
    estado !== undefined &&
    estado.habitosVencidos.every((habito) => decisiones[habito.id] !== undefined);

  const nuevosListos = nuevos.every((habito) => habito.nombre.trim().length > 0);

  const resolver = useCallback(async (): Promise<void> => {
    if (!estado) {
      return;
    }

    setError(undefined);
    setGuardando(true);

    try {
      await resolverCierreMes(
        estado.habitosVencidos.map((habito) => ({
          habitoId: habito.id,
          accion: decisiones[habito.id] ?? "conservar",
        })),
        nuevos
      );

      marcarCierreMesResuelto();
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudo cerrar el mes"
      );
    } finally {
      setGuardando(false);
    }
  }, [estado, decisiones, nuevos, marcarCierreMesResuelto]);

  return {
    estado,
    catalogo,
    decisiones,
    nuevos,
    paso,
    cargando,
    guardando,
    error,
    decisionesCompletas,
    nuevosListos,
    decidir,
    cambiarNuevo,
    irAElegir: () => setPaso("elegir"),
    volverADecidir: () => setPaso("decidir"),
    resolver,
  };
};
