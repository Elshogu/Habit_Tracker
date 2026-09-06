import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Platform } from "react-native";

import { suscribirSesionExpirada } from "@/interceptors";
import type { Sesion } from "@/models";
import {
  borrarTokens,
  cancelarRecordatorios,
  cerrarSesionRemota,
  guardarTokens,
  iniciarSesionGoogle,
  leerRefreshToken,
  refrescarSesion,
  type SesionDTO,
} from "@/services";

export type EstadoAuth = "cargando" | "invitado" | "autenticado";

export interface AuthContextValue {
  readonly estado: EstadoAuth;
  readonly sesion: Sesion | undefined;
  readonly error: string | undefined;
  readonly entrarConGoogle: (idToken: string) => Promise<void>;
  readonly salir: () => Promise<void>;
  readonly marcarOnboardingCompletado: () => void;
  readonly marcarCierreMesResuelto: () => void;
  readonly actualizarDatosPerfil: (nombre: string, fotoUrl: string) => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined
);

const dispositivo = `${Platform.OS}-expo`;

const aSesion = (dto: SesionDTO): Sesion => ({
  usuarioId: dto.usuarioId,
  nombre: dto.nombre,
  correo: dto.correo,
  fotoUrl: dto.fotoUrl,
  requiereOnboarding: dto.requiereOnboarding,
  cierreMesPendiente: dto.cierreMesPendiente,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [estado, setEstado] = useState<EstadoAuth>("cargando");
  const [sesion, setSesion] = useState<Sesion | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);

  const aplicarSesion = useCallback(async (dto: SesionDTO): Promise<void> => {
    await guardarTokens(dto.accessToken, dto.refreshToken);

    setSesion(aSesion(dto));
    setEstado("autenticado");
  }, []);

  const limpiarSesion = useCallback(async (): Promise<void> => {
    await borrarTokens();

    setSesion(undefined);
    setEstado("invitado");
  }, []);

  // Al abrir la app se intenta revivir la sesion con el refresh token
  // guardado. Si el servidor lo rechaza se entra como invitado, sin ruido.
  useEffect(() => {
    let activo = true;

    const restaurar = async (): Promise<void> => {
      const refreshToken = await leerRefreshToken();

      if (!refreshToken) {
        if (activo) {
          setEstado("invitado");
        }

        return;
      }

      try {
        const dto = await refrescarSesion(refreshToken, dispositivo);

        if (activo) {
          await aplicarSesion(dto);
        }
      } catch {
        if (activo) {
          await limpiarSesion();
        }
      }
    };

    void restaurar();

    return () => {
      activo = false;
    };
  }, [aplicarSesion, limpiarSesion]);

  useEffect(
    () =>
      suscribirSesionExpirada(() => {
        void limpiarSesion();
      }),
    [limpiarSesion]
  );

  const entrarConGoogle = useCallback(
    async (idToken: string): Promise<void> => {
      setError(undefined);

      try {
        const dto = await iniciarSesionGoogle(idToken, dispositivo);

        await aplicarSesion(dto);
      } catch (fallo) {
        setError(
          fallo instanceof Error ? fallo.message : "No se pudo iniciar sesion"
        );
        setEstado("invitado");
      }
    },
    [aplicarSesion]
  );

  const salir = useCallback(async (): Promise<void> => {
    const refreshToken = await leerRefreshToken();

    if (refreshToken) {
      // Si el servidor no contesta igual se limpia el telefono: quedarse
      // dentro por un error de red seria peor que una sesion huerfana.
      try {
        await cerrarSesionRemota(refreshToken);
      } catch {
        // sin accion
      }
    }

    // Los avisos viven en el sistema, no en la app: sin esto seguirian
    // saltando en un telefono donde ya nadie tiene sesion.
    await cancelarRecordatorios();
    await limpiarSesion();
  }, [limpiarSesion]);

  const marcarOnboardingCompletado = useCallback((): void => {
    setSesion((previa) =>
      previa ? { ...previa, requiereOnboarding: false } : previa
    );
  }, []);

  const marcarCierreMesResuelto = useCallback((): void => {
    setSesion((previa) =>
      previa ? { ...previa, cierreMesPendiente: false } : previa
    );
  }, []);

  const actualizarDatosPerfil = useCallback(
    (nombre: string, fotoUrl: string): void => {
      setSesion((previa) => (previa ? { ...previa, nombre, fotoUrl } : previa));
    },
    []
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      estado,
      sesion,
      error,
      entrarConGoogle,
      salir,
      marcarOnboardingCompletado,
      marcarCierreMesResuelto,
      actualizarDatosPerfil,
    }),
    [
      estado,
      sesion,
      error,
      entrarConGoogle,
      salir,
      marcarOnboardingCompletado,
      marcarCierreMesResuelto,
      actualizarDatosPerfil,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
