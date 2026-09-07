import {
  DefaultTheme,
  NavigationContainer,
  type Theme,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { useAuth, useTema } from "@/hooks";
import { AmigoView } from "@/pages/Amigo";
import { AmigosView } from "@/pages/Amigos";
import { CierreMesView } from "@/pages/CierreMes";
import { EstadisticasView } from "@/pages/Estadisticas";
import { InicioView } from "@/pages/Inicio";
import { LoginView } from "@/pages/Login";
import { OnboardingView } from "@/pages/Onboarding";
import { PerfilView } from "@/pages/Perfil";

export type RootStackParamList = {
  Login: undefined;
  Onboarding: undefined;
  CierreMes: undefined;
  Inicio: undefined;
  Perfil: undefined;
  Amigos: undefined;
  Amigo: { amistadId: string };
  Estadisticas: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Sin esto el contenedor queda blanco por debajo de las pantallas y en Android
// se alcanza a ver un parpadeo durante la transicion.
const temaNavegacion = (fondo: string): Theme => ({
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: fondo, card: fondo },
});

// El arbol cambia segun el estado de autenticacion: desde el login no existe
// manera de navegar hacia adentro sin sesion.
export const AppNavigator = () => {
  const { estado, sesion } = useAuth();
  const { tema } = useTema();

  return (
    <NavigationContainer theme={temaNavegacion(tema.colors.background)}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: tema.colors.background },
          animation: "fade",
        }}
      >
        {estado !== "autenticado" || !sesion ? (
          <Stack.Screen name="Login" component={LoginView} />
        ) : sesion.requiereOnboarding ? (
          <Stack.Screen name="Onboarding" component={OnboardingView} />
        ) : sesion.cierreMesPendiente ? (
          <Stack.Screen name="CierreMes" component={CierreMesView} />
        ) : (
          <>
            <Stack.Screen name="Inicio" component={InicioView} />
            <Stack.Screen
              name="Perfil"
              component={PerfilView}
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="Amigos"
              component={AmigosView}
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="Amigo"
              component={AmigoView}
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="Estadisticas"
              component={EstadisticasView}
              options={{ animation: "slide_from_right" }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
