import * as SecureStore from "expo-secure-store";

const CLAVE_ACCESS = "caracol.accessToken";
const CLAVE_REFRESH = "caracol.refreshToken";

// Los tokens viven en SecureStore (Keychain / Keystore), no en AsyncStorage,
// que guarda texto plano y en un telefono con root cualquiera lo lee.
// En web no hay SecureStore y se quedan en memoria del modulo, no en
// localStorage: ahi un XSS se lleva la sesion y ademas sobrevive al cierre del
// navegador. El precio es que recargar obliga a entrar de nuevo.
// Sin este respaldo las escrituras se descartaban en silencio y la app rebotaba
// entre Login y un 401 sin fin.
let accessEnMemoria: string | undefined;
let refreshEnMemoria: string | undefined;

const disponible = async (): Promise<boolean> => {
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
};

export const guardarTokens = async (
  accessToken: string,
  refreshToken: string
): Promise<void> => {
  if (!(await disponible())) {
    accessEnMemoria = accessToken;
    refreshEnMemoria = refreshToken;

    return;
  }

  await SecureStore.setItemAsync(CLAVE_ACCESS, accessToken);
  await SecureStore.setItemAsync(CLAVE_REFRESH, refreshToken);
};

export const leerAccessToken = async (): Promise<string | undefined> => {
  if (!(await disponible())) {
    return accessEnMemoria;
  }

  return (await SecureStore.getItemAsync(CLAVE_ACCESS)) ?? undefined;
};

export const leerRefreshToken = async (): Promise<string | undefined> => {
  if (!(await disponible())) {
    return refreshEnMemoria;
  }

  return (await SecureStore.getItemAsync(CLAVE_REFRESH)) ?? undefined;
};

export const borrarTokens = async (): Promise<void> => {
  if (!(await disponible())) {
    accessEnMemoria = undefined;
    refreshEnMemoria = undefined;

    return;
  }

  await SecureStore.deleteItemAsync(CLAVE_ACCESS);
  await SecureStore.deleteItemAsync(CLAVE_REFRESH);
};
