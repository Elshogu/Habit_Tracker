import { useCallback, useEffect, useState } from "react";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";

import { perfilAdapter } from "@/adapters";
import { useAuth } from "@/hooks";
import type { Perfil } from "@/models";
import {
  actualizarPerfil,
  eliminarCuenta,
  guardarExportacion,
  obtenerExportacion,
  obtenerPerfil,
} from "@/services";

const LADO_FOTO = 256;

export const usePerfil = () => {
  const { actualizarDatosPerfil, salir } = useAuth();

  const [perfil, setPerfil] = useState<Perfil | undefined>(undefined);
  const [nombre, setNombre] = useState("");
  const [fotoUrl, setFotoUrl] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [aviso, setAviso] = useState<string | undefined>(undefined);

  useEffect(() => {
    let activo = true;

    const cargar = async (): Promise<void> => {
      try {
        const datos = perfilAdapter(await obtenerPerfil());

        if (!activo) {
          return;
        }

        setPerfil(datos);
        setNombre(datos.nombre);
        setFotoUrl(datos.fotoUrl);
      } catch (fallo) {
        if (activo) {
          setError(
            fallo instanceof Error ? fallo.message : "No se pudo cargar tu perfil"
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

  // Cuadrado de 256 px como data URI. No hay servidor de archivos ni hace falta:
  // pesa unos 30 KB, que caben en el documento del usuario.
  const elegirFoto = useCallback(async (): Promise<void> => {
    setError(undefined);

    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permiso.granted) {
      setError("Sin permiso para abrir tus fotos");

      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });

    const elegida = resultado.assets?.[0];

    if (resultado.canceled || !elegida) {
      return;
    }

    const procesada = await ImageManipulator.manipulateAsync(
      elegida.uri,
      [{ resize: { width: LADO_FOTO, height: LADO_FOTO } }],
      { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG, base64: true }
    );

    if (!procesada.base64) {
      setError("No se pudo procesar la imagen");

      return;
    }

    setFotoUrl(`data:image/jpeg;base64,${procesada.base64}`);
  }, []);

  const guardar = useCallback(async (): Promise<void> => {
    setError(undefined);
    setGuardando(true);

    try {
      const guardado = await actualizarPerfil(nombre, fotoUrl);

      actualizarDatosPerfil(guardado.nombre, guardado.fotoUrl);
      setAviso("Perfil guardado");
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudo guardar tu perfil"
      );
    } finally {
      setGuardando(false);
    }
  }, [nombre, fotoUrl, actualizarDatosPerfil]);

  // Borra en el servidor y luego limpia el telefono. Si el orden fuera al
  // reves y el servidor fallara, la app se quedaria fuera con la cuenta viva.
  const eliminar = useCallback(async (): Promise<void> => {
    setError(undefined);
    setGuardando(true);

    try {
      await eliminarCuenta();
      await salir();
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudo eliminar la cuenta"
      );
      setGuardando(false);
    }
  }, [salir]);

  // El archivo lo arma el telefono: el servidor solo manda la estructura. Asi
  // cambiar de JSON a CSV algun dia no toca la API.
  const exportar = useCallback(async (): Promise<void> => {
    setError(undefined);
    setGuardando(true);

    try {
      const resultado = await guardarExportacion(await obtenerExportacion());

      setAviso(
        resultado.destino === "carpeta"
          ? `Guardado ${resultado.nombreArchivo} con ${resultado.dias} dias`
          : "Copiado al portapapeles: pegalo donde quieras guardarlo"
      );
    } catch (fallo) {
      setError(
        fallo instanceof Error ? fallo.message : "No se pudieron exportar tus datos"
      );
    } finally {
      setGuardando(false);
    }
  }, []);

  const limpiarAviso = useCallback(() => setAviso(undefined), []);

  return {
    perfil,
    nombre,
    fotoUrl,
    cargando,
    guardando,
    error,
    aviso,
    limpiarAviso,
    setNombre,
    elegirFoto,
    guardar,
    exportar,
    eliminar,
    salir,
  };
};
