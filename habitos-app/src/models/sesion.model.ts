export interface Sesion {
  readonly usuarioId: string;
  readonly nombre: string;
  readonly correo: string;
  readonly fotoUrl: string;
  readonly requiereOnboarding: boolean;
  readonly cierreMesPendiente: boolean;
}

export interface SesionConTokens extends Sesion {
  readonly accessToken: string;
  readonly refreshToken: string;
}
