import { ActivityIndicator } from "react-native";
import { useTheme } from "styled-components/native";

import { CaracolIlustracion, GoogleIcono } from "@/components";
import {
  BotonSecundario,
  BotonSecundarioTexto,
  Pantalla,
  TextoError,
} from "@/styled-components";

import { useGoogleLogin } from "../hooks";
import {
  BotonGoogle,
  BotonGoogleTexto,
  LoginBajada,
  LoginCabecera,
  LoginContenido,
  LoginNota,
  LoginPie,
  LoginTitulo,
} from "../styled-components";

export const LoginView = () => {
  const { colors } = useTheme();
  const { configurado, listo, procesando, error, entrar, entrarEnModoDemo } =
    useGoogleLogin();

  const bloqueado = !listo || procesando;

  return (
    <Pantalla edges={["top", "bottom"]}>
      <LoginContenido>
        <LoginCabecera>
          <CaracolIlustracion tamano={200} />

          <LoginTitulo>Caracol</LoginTitulo>
          <LoginBajada>
            Dos habitos que no se negocian y hasta cinco que tu elijas. Un
            cuadrito al dia.
          </LoginBajada>
        </LoginCabecera>

        <LoginPie>
          {error ? <TextoError>{error}</TextoError> : null}

          {configurado ? (
            <BotonGoogle
              onPress={() => void entrar()}
              disabled={bloqueado}
              deshabilitado={bloqueado}
            >
              {procesando ? (
                <ActivityIndicator color={colors.accentDark} />
              ) : (
                <GoogleIcono />
              )}
              <BotonGoogleTexto deshabilitado={bloqueado}>
                Continuar con Google
              </BotonGoogleTexto>
            </BotonGoogle>
          ) : (
            <BotonSecundario onPress={() => void entrarEnModoDemo()} disabled={procesando}>
              {procesando ? (
                <ActivityIndicator color={colors.accentDark} />
              ) : null}
              <BotonSecundarioTexto>Entrar en modo demo</BotonSecundarioTexto>
            </BotonSecundario>
          )}

          <LoginNota>
            {configurado
              ? "Entramos con Google para no guardar ninguna contrasena."
              : "Sin client IDs de Google configurados. El modo demo pide una sesion de prueba al backend."}
          </LoginNota>
        </LoginPie>
      </LoginContenido>
    </Pantalla>
  );
};
