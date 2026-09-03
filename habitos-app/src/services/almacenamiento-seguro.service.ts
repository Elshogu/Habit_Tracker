import * as SecureStore from "expo-secure-store";

const CLAVE_ACCESS = "caracol.accessToken";
const CLAVE_REFRESH = "caracol.refreshToken";

/**
 * Los tokens viven en SecureStore (Keychain en iOS, Keystore en Android), no
 * en AsyncStorage: AsyncStorage guarda texto plano y en un telefono con root
 * cualquier aplicacion podria leer la sesion.
 *
 * SecureStore no existe en web. Ahi los tokens se quedan en memoria de este
 * modulo, no en localStorage: en localStorage un XSS se lleva la sesion y ademas
 * sobrevive al cierre del navegador. En memoria la sesion dura lo que la
 * pestania y recargar obliga a entrar de nuevo, que es el precio de poder probar
 * la app en el navegador.
 *
 * Antes este respaldo no existia y las escrituras se descartaban en silencio:
 * en web el login respondia 201 y la siguiente peticion salia sin Authorization,
 * asi que la app rebotaba entre Login y un 401 sin fin.
 */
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
