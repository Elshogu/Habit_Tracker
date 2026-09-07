import * as SecureStore from "expo-secure-store";

// "sistema" no es un tema: es no elegir, y seguir lo que diga el telefono.
export type PreferenciaTema = "sistema" | "claro" | "oscuro";

const CLAVE = "caracol.tema";

const VALIDAS: readonly PreferenciaTema[] = ["sistema", "claro", "oscuro"];

// Va en SecureStore por no meter otro modulo nativo solo para esto: no es un
// secreto, pero es el unico almacen que la app ya lleva dentro.
let enMemoria: PreferenciaTema | undefined;

const disponible = async (): Promise<boolean> => {
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
};

export const leerPreferenciaTema = async (): Promise<PreferenciaTema> => {
  if (!(await disponible())) {
    return enMemoria ?? "sistema";
  }

  const guardada = await SecureStore.getItemAsync(CLAVE);

  // Un valor corrupto o de una version vieja no debe dejar la app sin tema.
  return VALIDAS.includes(guardada as PreferenciaTema)
    ? (guardada as PreferenciaTema)
    : "sistema";
};

export const guardarPreferenciaTema = async (
  preferencia: PreferenciaTema
): Promise<void> => {
  enMemoria = preferencia;

  if (!(await disponible())) {
    return;
  }

  await SecureStore.setItemAsync(CLAVE, preferencia);
};
