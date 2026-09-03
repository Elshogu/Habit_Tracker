import { useCallback, useEffect, useMemo, useState } from "react";

import { catalogoAdapter } from "@/adapters";
import { useAuth } from "@/hooks";
import type { Catalogo, HabitoElegido } from "@/models";
import { enviarOnboarding, obtenerCatalogo } from "@/services";

export type PasoOnboarding = "obligatorios" | "opcionales";

const habitoVacio = (catalogo: Catalogo | undefined): HabitoElegido => ({
  nombre: "",
  icono: catalogo?.iconos[0] ?? "agua",
  color: catalogo?.colores[0] ?? "ambar",
});

const estaCompleto = (habito: HabitoElegido): boolean =>
  habito.nombre.trim().length > 0;

export const useOnboarding = () => {
  const { marcarOnboardingCompletado } = useAuth();

  const [catalogo, setCatalogo] = useState<Catalogo | undefined>(undefined);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [paso, setPaso] = useState<PasoOnboarding>("obligatorios");

  const [obligatorios, setObligatorios] = useState<HabitoElegido[]>([
    habitoVacio(undefined),
    habitoVacio(undefined),
  ]);
  const [opcionales, setOpcionales] = useState<HabitoElegido[]>([]);

  useEffect(() => {
    let activo = true;

    const cargar = async (): Promise<void> => {
      try {
        const dto = await obtenerCatalogo();

        if (!activo) {
          return;
        }

        const catalogoNuevo = catalogoAdapter(dto);

        setCatalogo(catalogoNuevo);
        // Los dos primeros iconos del catalogo son mejores valores iniciales
        // que dos veces el mismo: se distinguen de un vistazo.
        setObligatorios([
          { ...habitoVacio(catalogoNuevo), icono: catalogoNuevo.iconos[0] ?? "agua" },
          { ...habitoVacio(catalogoNuevo), icono: catalogoNuevo.iconos[1] ?? "libro" },
        ]);
      } catch (fallo) {
        if (activo) {
          setError(
            fallo instanceof Error
              ? fallo.message
              : "No se pudo cargar el catalogo"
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

  const limiteOpcionales = useMemo(
    () =>
      catalogo
        ? catalogo.limiteActivos - catalogo.obligatoriosPorMes
        : 5,
    [catalogo]
  );

  const cambiarObligatorio = useCallback(
    (indice: number, valor: HabitoElegido) => {
      setObligatorios((previos) =>
        previos.map((habito, posicion) => (posicion === indice ? valor : habito))
      );
    },
    []
  );

  const cambiarOpcional = useCallback((indice: number, valor: HabitoElegido) => {
    setOpcionales((previos) =>
      previos.map((habito, posicion) => (posicion === indice ? valor : habito))
    );
  }, []);

  const agregarOpcional = useCallback(() => {
    setOpcionales((previos) =>
      previos.length >= limiteOpcionales
        ? previos
        : [...previos, habitoVacio(catalogo)]
    );
  }, [catalogo, limiteOpcionales]);

  const quitarOpcional = useCallback((indice: number) => {
    setOpcionales((previos) =>
      previos.filter((_, posicion) => posicion !== indice)
    );
  }, []);

  const obligatoriosListos = obligatorios.every(estaCompleto);

  const guardar = useCallback(async (): Promise<void> => {
    setError(undefined);
    setGuardando(true);

    try {
      // Un opcional sin nombre es una tarjeta que el usuario abrio y no lleno:
      // se descarta en vez de rebotar la peticion completa.
      const opcionalesConNombre = opcionales.filter(estaCompleto);

      await enviarOnboarding(obligatorios, opcionalesConNombre);

      marcarOnboardingCompletado();
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudo guardar la configuracion"
      );
    } finally {
      setGuardando(false);
    }
  }, [obligatorios, opcionales, marcarOnboardingCompletado]);

  return {
    catalogo,
    cargando,
    guardando,
    error,
    paso,
    obligatorios,
    opcionales,
    limiteOpcionales,
    obligatoriosListos,
    irAOpcionales: () => setPaso("opcionales"),
    volverAObligatorios: () => setPaso("obligatorios"),
    cambiarObligatorio,
    cambiarOpcional,
    agregarOpcional,
    quitarOpcional,
    guardar,
  };
};
