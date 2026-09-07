import * as SecureStore from "expo-secure-store";

const CLAVE = "caracol.avisosDelDia";

// Ni las 8:00 ni las 20:00 en punto: a esa hora suenan los avisos de todas las
// demas apps y el de Caracol se pierde en la pila. Diez minutos despues llega
// solo.
export const AVISO_MANANA = { hora: 8, minuto: 10 } as const;
export const AVISO_NOCHE = { hora: 20, minuto: 10 } as const;

// Mismo almacen que la preferencia de tema, por no meter otro modulo nativo.
let enMemoria: boolean | undefined;

const disponible = async (): Promise<boolean> => {
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
};

// Activados de salida: quien no quiera los apaga, pero un tracker que no avisa
// se olvida a la semana.
export const leerAvisosDelDia = async (): Promise<boolean> => {
  if (!(await disponible())) {
    return enMemoria ?? true;
  }

  return (await SecureStore.getItemAsync(CLAVE)) !== "no";
};

export const guardarAvisosDelDia = async (activos: boolean): Promise<void> => {
  enMemoria = activos;

  if (!(await disponible())) {
    return;
  }

  await SecureStore.setItemAsync(CLAVE, activos ? "si" : "no");
};
