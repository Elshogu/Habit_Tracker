import {
  DefaultTheme,
  NavigationContainer,
  type Theme,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { useAuth } from "@/hooks";
import { CierreMesView } from "@/pages/CierreMes";
import { InicioView } from "@/pages/Inicio";
import { LoginView } from "@/pages/Login";
import { OnboardingView } from "@/pages/Onboarding";
import { PerfilView } from "@/pages/Perfil";
import { theme } from "@/styled-components";

export type RootStackParamList = {
  Login: undefined;
  Onboarding: undefined;
  CierreMes: undefined;
  Inicio: undefined;
  Perfil: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Sin esto el contenedor queda blanco por debajo de las pantallas y en Android
// se alcanza a ver un parpadeo durante la transicion.
const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: theme.colors.background,
    card: theme.colors.background,
  },
};

/**
 * No hay pantallas de sesion y de invitado montadas a la vez: el arbol cambia
 * segun el estado de autenticacion, asi que desde la pantalla de login no
 * existe manera de navegar hacia adentro sin sesion.
 */
export const AppNavigator = () => {
  const { estado, sesion } = useAuth();

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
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
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
