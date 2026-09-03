import { peticion } from "@/services/http.service";

export interface SesionDTO {
  readonly usuarioId: string;
  readonly nombre: string;
  readonly correo: string;
  readonly fotoUrl: string;
  readonly accessToken: string;
  readonly refreshToken: string;
  readonly requiereOnboarding: boolean;
  readonly cierreMesPendiente: boolean;
}

export const iniciarSesionGoogle = (
  idToken: string,
  dispositivo: string
): Promise<SesionDTO> =>
  peticion<SesionDTO>("auth/google", {
    metodo: "POST",
    body: { idToken, dispositivo },
  });

export const refrescarSesion = (
  refreshToken: string,
  dispositivo: string
): Promise<SesionDTO> =>
  peticion<SesionDTO>("auth/refresh", {
    metodo: "POST",
    body: { refreshToken, dispositivo },
  });

export const cerrarSesionRemota = (refreshToken: string): Promise<unknown> =>
  peticion<unknown>("auth/logout", {
    metodo: "POST",
    body: { refreshToken },
  });
