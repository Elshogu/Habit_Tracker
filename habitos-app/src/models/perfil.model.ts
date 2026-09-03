export interface Emblema {
  readonly codigo: string;
  readonly habitoId: string;
  readonly obtenidoEn: string;
}

export interface Perfil {
  readonly usuarioId: string;
  readonly nombre: string;
  readonly correo: string;
  readonly fotoUrl: string;
  readonly requiereOnboarding: boolean;
  readonly cierreMesPendiente: boolean;
  readonly mesObligatoriosVigente: string;
  readonly emblemas: readonly Emblema[];
}
