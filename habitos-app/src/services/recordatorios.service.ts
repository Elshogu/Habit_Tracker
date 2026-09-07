import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import type { Habito } from "@/models";

// Los avisos se programan en el telefono, no salen de un servidor de push. La
// hora vive en el backend para que sobreviva a reinstalar; programarla es cosa
// de cada dispositivo.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const CANAL_ANDROID = "recordatorios";

// Suficiente para salir de la app y verlo caer en la barra del sistema.
const SEGUNDOS_PRUEBA = 5;

export const prepararCanal = async (): Promise<void> => {
  if (Platform.OS !== "android") {
    return;
  }

  // Sin canal, Android 8 en adelante descarta la notificacion en silencio.
  await Notifications.setNotificationChannelAsync(CANAL_ANDROID, {
    name: "Recordatorios",
    importance: Notifications.AndroidImportance.DEFAULT,
    sound: null,
    vibrationPattern: [0, 180],
  });
};

export const permisoConcedido = async (): Promise<boolean> => {
  const actual = await Notifications.getPermissionsAsync();

  if (actual.granted) {
    return true;
  }

  // No se puede volver a preguntar si el usuario ya dijo que no y el sistema
  // dejo de permitirlo: ahi solo queda que lo cambie en ajustes.
  if (!actual.canAskAgain) {
    return false;
  }

  return (await Notifications.requestPermissionsAsync()).granted;
};

const FRASES = [
  (nombre: string) => `Es tu momento de ${nombre.toLowerCase()}`,
  (nombre: string) => `${nombre}: hoy tambien cuenta`,
  (nombre: string) => `Un cuadrito mas de ${nombre.toLowerCase()}`,
];

// Estable por habito: el mismo recordatorio no cambia de texto cada dia, que se
// leeria como ruido en vez de como un habito.
const mensajeDe = (habito: Habito): string => {
  const suma = [...habito.id].reduce((total, letra) => total + letra.charCodeAt(0), 0);
  const frase = FRASES[suma % FRASES.length];

  return frase ? frase(habito.nombre) : habito.nombre;
};

// Se reprograma todo de cero en vez de calcular diferencias: son siete avisos
// como mucho, y llevar la cuenta de cual cambio es la forma de acabar con
// recordatorios fantasma de habitos ya borrados.
export const reprogramarRecordatorios = async (
  habitos: readonly Habito[]
): Promise<number> => {
  await Notifications.cancelAllScheduledNotificationsAsync();

  const conHora = habitos.filter((habito) => habito.recordatorio !== null);

  if (conHora.length === 0) {
    return 0;
  }

  if (!(await permisoConcedido())) {
    return 0;
  }

  await prepararCanal();

  for (const habito of conHora) {
    const [hora, minuto] = (habito.recordatorio ?? "").split(":").map(Number);

    if (Number.isNaN(hora) || Number.isNaN(minuto)) {
      continue;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Caracol",
        body: mensajeDe(habito),
        data: { habitoId: habito.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: hora,
        minute: minuto,
        channelId: CANAL_ANDROID,
      },
    });
  }

  return conHora.length;
};

// Dispara un aviso de prueba dentro de unos segundos, con el mismo texto que
// tendria el de verdad. Sirve para ver como queda sin esperar a que den las
// nueve, y de paso confirma que el permiso esta concedido.
export const probarRecordatorio = async (
  habito: Habito
): Promise<boolean> => {
  if (!(await permisoConcedido())) {
    return false;
  }

  await prepararCanal();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Caracol",
      body: mensajeDe(habito),
      data: { habitoId: habito.id, prueba: true },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: SEGUNDOS_PRUEBA,
      channelId: CANAL_ANDROID,
    },
  });

  return true;
};

export const cancelarRecordatorios = async (): Promise<void> => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};
