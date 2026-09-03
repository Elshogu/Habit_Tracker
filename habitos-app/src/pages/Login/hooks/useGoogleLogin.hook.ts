import { useCallback, useEffect, useState } from "react";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";

import { useAuth } from "@/hooks";

// Cierra la ventana emergente del navegador cuando Google regresa el control.
WebBrowser.maybeCompleteAuthSession();

const CLIENT_ID_WEB = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB ?? "";
const CLIENT_ID_ANDROID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_ANDROID ?? "";
const CLIENT_ID_IOS = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_IOS ?? "";

/**
 * Login con Google.
 *
 * Se pide un id_token, no un access_token: el id_token viene firmado por
 * Google y el backend puede verificarlo por su cuenta. El telefono nunca es
 * fuente de verdad de la identidad, solo el mensajero.
 */
export const useGoogleLogin = () => {
  const { entrarConGoogle, error: errorSesion } = useAuth();
  const [procesando, setProcesando] = useState(false);
  const [errorLocal, setErrorLocal] = useState<string | undefined>(undefined);

  const configurado = CLIENT_ID_WEB.length > 0 || CLIENT_ID_ANDROID.length > 0;

  // Las tres claves van siempre, aunque esten vacias: expo-auth-session
  // revienta si la de la plataforma actual llega como undefined, pero si
  // acepta la cadena vacia. Sin client IDs el boton de Google queda
  // deshabilitado por `configurado`, asi que la peticion nunca se lanza.
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: CLIENT_ID_WEB,
    androidClientId: CLIENT_ID_ANDROID,
    iosClientId: CLIENT_ID_IOS,
  });

  useEffect(() => {
    if (!response) {
      return;
    }

    if (response.type === "success") {
      const idToken = response.params.id_token;

      if (!idToken) {
        setErrorLocal("Google no devolvio el token de identidad");
        setProcesando(false);

        return;
      }

      void entrarConGoogle(idToken).finally(() => setProcesando(false));

      return;
    }

    // "dismiss" y "cancel" son el usuario cerrando la ventana: no es un error
    // que merezca un mensaje rojo.
    if (response.type === "error") {
      setErrorLocal("Google rechazo el inicio de sesion");
    }

    setProcesando(false);
  }, [response, entrarConGoogle]);

  const entrar = useCallback(async (): Promise<void> => {
    setErrorLocal(undefined);
    setProcesando(true);

    await promptAsync();
  }, [promptAsync]);

  /**
   * Atajo de desarrollo contra un backend en AUTH_PROVEEDOR=demo. La cadena
   * viaja como si fuera un id_token y el backend la usa de identidad ficticia.
   */
  const entrarEnModoDemo = useCallback(async (): Promise<void> => {
    setErrorLocal(undefined);
    setProcesando(true);

    await entrarConGoogle("demo");

    setProcesando(false);
  }, [entrarConGoogle]);

  return {
    configurado,
    listo: request !== null,
    procesando,
    error: errorLocal ?? errorSesion,
    entrar,
    entrarEnModoDemo,
  };
};
