import { Platform } from "react-native";

// Se importa archivo por archivo y no desde el barril "@/services": el barril
// tambien exporta los servicios de negocio, que a su vez importan este
// interceptor, y eso crea un ciclo de modulos.
import {
  borrarTokens,
  guardarTokens,
  leerAccessToken,
  leerRefreshToken,
} from "@/services/almacenamiento-seguro.service";
import {
  ApiError,
  peticion,
  type PeticionOptions,
} from "@/services/http.service";
import { refrescarSesion } from "@/services/sesion.service";

type Escucha = () => void;

const escuchas = new Set<Escucha>();

/**
 * El contexto de autenticacion se suscribe aqui para sacar al usuario cuando
 * el refresh token ya no sirve. El interceptor no conoce la navegacion ni el
 * estado de React: solo avisa.
 */
export const suscribirSesionExpirada = (escucha: Escucha): (() => void) => {
  escuchas.add(escucha);

  return () => {
    escuchas.delete(escucha);
  };
};

const avisarSesionExpirada = (): void => {
  escuchas.forEach((escucha) => escucha());
};

const dispositivo = `${Platform.OS}-expo`;

// Si tres pantallas piden datos a la vez y las tres reciben 401, solo la
// primera debe refrescar: el backend rota el refresh token en cada uso y las
// otras dos presentarian uno ya rotado, que el servidor interpreta como robo y
// revoca toda la sesion.
let refrescoEnCurso: Promise<string | undefined> | undefined;

const refrescarUnaVez = async (): Promise<string | undefined> => {
  if (refrescoEnCurso) {
    return await refrescoEnCurso;
  }

  refrescoEnCurso = (async (): Promise<string | undefined> => {
    const refreshToken = await leerRefreshToken();

    if (!refreshToken) {
      return undefined;
    }

    try {
      const sesion = await refrescarSesion(refreshToken, dispositivo);

      await guardarTokens(sesion.accessToken, sesion.refreshToken);

      return sesion.accessToken;
    } catch {
      await borrarTokens();

      return undefined;
    }
  })();

  try {
    return await refrescoEnCurso;
  } finally {
    refrescoEnCurso = undefined;
  }
};

/**
 * Peticion con Bearer. Ante un 401 intenta refrescar una sola vez y reintenta;
 * si el refresco tampoco sirve, cierra la sesion.
 */
export const peticionAutenticada = async <T>(
  endpoint: string,
  options: PeticionOptions = {}
): Promise<T> => {
  const accessToken = await leerAccessToken();

  try {
    return await peticion<T>(endpoint, { ...options, token: accessToken });
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) {
      throw error;
    }

    const tokenNuevo = await refrescarUnaVez();

    if (!tokenNuevo) {
      avisarSesionExpirada();

      throw error;
    }

    return await peticion<T>(endpoint, { ...options, token: tokenNuevo });
  }
};
