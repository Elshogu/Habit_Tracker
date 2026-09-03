import { ActivityIndicator } from "react-native";

import { CaracolIlustracion, GoogleIcono } from "@/components";
import {
  BotonPrincipal,
  BotonPrincipalTexto,
  BotonSecundario,
  BotonSecundarioTexto,
  Pantalla,
  TextoError,
  theme,
} from "@/styled-components";

import { useGoogleLogin } from "../hooks";
import {
  LoginBajada,
  LoginCabecera,
  LoginContenido,
  LoginNota,
  LoginPie,
  LoginTitulo,
} from "../styled-components";

export const LoginView = () => {
  const { configurado, listo, procesando, error, entrar, entrarEnModoDemo } =
    useGoogleLogin();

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
            <BotonPrincipal
              onPress={() => void entrar()}
              disabled={!listo || procesando}
              deshabilitado={!listo || procesando}
            >
              {procesando ? (
                <ActivityIndicator color={theme.colors.surface} />
              ) : (
                <GoogleIcono />
              )}
              <BotonPrincipalTexto>Continuar con Google</BotonPrincipalTexto>
            </BotonPrincipal>
          ) : (
            <BotonSecundario onPress={() => void entrarEnModoDemo()} disabled={procesando}>
              {procesando ? (
                <ActivityIndicator color={theme.colors.accentDark} />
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
