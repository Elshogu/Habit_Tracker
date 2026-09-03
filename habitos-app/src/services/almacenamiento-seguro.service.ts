import * as SecureStore from "expo-secure-store";

const CLAVE_ACCESS = "caracol.accessToken";
const CLAVE_REFRESH = "caracol.refreshToken";

/**
 * Los tokens viven en SecureStore (Keychain en iOS, Keystore en Android), no
 * en AsyncStorage: AsyncStorage guarda texto plano y en un telefono con root
 * cualquier aplicacion podria leer la sesion.
 *
 * SecureStore no existe en web; ahi las llamadas se vuelven no-op y la sesion
 * simplemente no persiste, que es preferible a dejarla en localStorage.
 */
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
    return;
  }

  await SecureStore.setItemAsync(CLAVE_ACCESS, accessToken);
  await SecureStore.setItemAsync(CLAVE_REFRESH, refreshToken);
};

export const leerAccessToken = async (): Promise<string | undefined> => {
  if (!(await disponible())) {
    return undefined;
  }

  return (await SecureStore.getItemAsync(CLAVE_ACCESS)) ?? undefined;
};

export const leerRefreshToken = async (): Promise<string | undefined> => {
  if (!(await disponible())) {
    return undefined;
  }

  return (await SecureStore.getItemAsync(CLAVE_REFRESH)) ?? undefined;
};

export const borrarTokens = async (): Promise<void> => {
  if (!(await disponible())) {
    return;
  }

  await SecureStore.deleteItemAsync(CLAVE_ACCESS);
  await SecureStore.deleteItemAsync(CLAVE_REFRESH);
};
