import { useCallback, useEffect, useState } from "react";

import { catalogoAdapter, habitoAdapter, habitoListaAdapter } from "@/adapters";
import { FRECUENCIA_DIARIA } from "@/models";
import type { Catalogo, Habito, HabitoElegido } from "@/models";
import {
  actualizarHabito,
  archivarHabito,
  crearHabito,
  guardarAvisosDelDia,
  leerAvisosDelDia,
  obtenerCatalogo,
  obtenerHabitos,
  obtenerHabitosArchivados,
  probarRecordatorio,
  reprogramarRecordatorios,
  restaurarHabito,
} from "@/services";
import { mesActualLocal } from "@/utilities";

export const useGestionHabitos = () => {
  // Los dos avisos sueltos del dia. Se leen una vez y viven aqui porque este es
  // el hook que reprograma: apagarlos tiene que cancelarlos de verdad, no solo
  // cambiar una casilla.
  const [avisosDelDia, setAvisosDelDia] = useState(true);
  const [habitos, setHabitos] = useState<Habito[]>([]);
  const [catalogo, setCatalogo] = useState<Catalogo | undefined>(undefined);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);
  const [enEdicion, setEnEdicion] = useState<string | undefined>(undefined);
  const [borrador, setBorrador] = useState<HabitoElegido | undefined>(undefined);
  const [archivados, setArchivados] = useState<Habito[]>([]);
  const [verArchivados, setVerArchivados] = useState(false);
  const [aviso, setAviso] = useState<string | undefined>(undefined);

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
      privado: habito.privado,
      recordatorio: habito.recordatorio,
      frecuencia: habito.frecuencia,
    });
  }, []);

  const abrirNuevo = useCallback(() => {
    setEnEdicion("nuevo");
    setBorrador({
      nombre: "",
      icono: catalogo?.iconos[0] ?? "agua",
      color: catalogo?.colores[0] ?? "ambar",
      privado: false,
      recordatorio: null,
      frecuencia: FRECUENCIA_DIARIA,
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

      setHabitos((previos) => {
        const archivado = previos.find((habito) => habito.id === habitoId);

        if (archivado) {
          setArchivados((viejos) => [archivado, ...viejos]);
        }

        return previos.filter((habito) => habito.id !== habitoId);
      });
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudo archivar el habito"
      );
    }
  }, []);

  // La lista de archivados se pide solo al abrirla: quien nunca archiva nada
  // no tiene por que pagar esa consulta cada vez que entra al perfil.
  const alternarArchivados = useCallback(async (): Promise<void> => {
    if (verArchivados) {
      setVerArchivados(false);

      return;
    }

    setVerArchivados(true);
    setError(undefined);

    try {
      setArchivados(habitoListaAdapter(await obtenerHabitosArchivados()));
    } catch (fallo) {
      setError(
        fallo instanceof Error
          ? fallo.message
          : "No se pudieron cargar los habitos archivados"
      );
    }
  }, [verArchivados]);

  const restaurar = useCallback(async (habitoId: string): Promise<void> => {
    setError(undefined);

    try {
      const vuelto = habitoAdapter(await restaurarHabito(habitoId));

      setArchivados((previos) => previos.filter((habito) => habito.id !== habitoId));
      setHabitos((previos) => [...previos, vuelto]);
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudo restaurar el habito"
      );
    }
  }, []);

  // Un recordatorio diario solo se puede ver esperando a que de la hora. Este
  // atajo manda el mismo aviso en unos segundos para poder mirarlo, y de paso
  // deja claro cuando el permiso del sistema esta negado.
  const probar = useCallback(async (habito: Habito): Promise<void> => {
    const programado = await probarRecordatorio(habito);

    setAviso(
      programado
        ? "Aviso de prueba en unos segundos"
        : "Activa las notificaciones de Caracol en los ajustes del telefono"
    );
  }, []);

  const limpiarAviso = useCallback(() => setAviso(undefined), []);

  // Los obligatorios del mes no se archivan. El backend tambien lo impide; aqui
  // se oculta el boton para no ofrecer una accion que va a fallar.
  const esArchivable = useCallback(
    (habito: Habito): boolean =>
      !(habito.tipo === "obligatorio" && habito.mesAsignado === mesActualLocal()),
    []
  );

  // Los avisos se rehacen cada vez que cambia la lista: crear, editar la hora,
  // archivar o restaurar. Reprogramar de cero evita avisos de habitos que ya
  // no existen.
  useEffect(() => {
    void leerAvisosDelDia().then(setAvisosDelDia);
  }, []);

  useEffect(() => {
    if (cargando) {
      return;
    }

    void reprogramarRecordatorios(habitos);
  }, [habitos, cargando, avisosDelDia]);

  const cambiarAvisosDelDia = useCallback(
    async (activos: boolean): Promise<void> => {
      await guardarAvisosDelDia(activos);

      // El efecto de arriba depende de este estado: al cambiarlo se reprograma
      // todo, que es lo que apaga o enciende los avisos en el sistema.
      setAvisosDelDia(activos);
    },
    []
  );

  const hayCupo =
    catalogo === undefined || habitos.length < catalogo.limiteActivos;

  return {
    avisosDelDia,
    cambiarAvisosDelDia,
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
    archivados,
    verArchivados,
    alternarArchivados,
    restaurar,
    aviso,
    probar,
    limpiarAviso,
  };
};
