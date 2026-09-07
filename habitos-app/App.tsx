import { useEffect } from "react";
import { useFonts } from "expo-font";
import { NavigationBar } from "expo-navigation-bar";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { Platform, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "styled-components/native";

import { SplashScreen } from "@/components";
import { AuthProvider, TemaProvider } from "@/contexts";
import { useTema } from "@/hooks";
import { AppNavigator } from "@/navigation";
import { fontAssets } from "@/styled-components";

// En Expo Go el backgroundColor de app.json no aplica: la ventana nativa es la
// del propio Expo Go. Esta vista raiz es la unica forma de pintar el fondo por
// debajo de todo desde JS, para que las transiciones no dejen ver blanco.
const Arbol = () => {
  const { tema, esOscuro } = useTema();
  const raiz = { flex: 1, backgroundColor: tema.colors.background };

  // La ventana nativa queda por debajo de todo lo que pinta React: sin esto, al
  // pasar a oscuro se ve un borde claro al arrastrar entre pantallas. Los
  // botones de la barra de Android son aparte: sobre fondo oscuro la barra
  // tiene que ir oscura o se queda una franja clara al pie.
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(tema.colors.background);

    if (Platform.OS === "android") {
      NavigationBar.setStyle(esOscuro ? "dark" : "light");
    }
  }, [tema, esOscuro]);

  return (
    <ThemeProvider theme={tema}>
      <View style={raiz}>
        <AuthProvider>
          <AppNavigator />
        </AuthProvider>
        <SplashScreen />
        <StatusBar style={esOscuro ? "light" : "dark"} />
      </View>
    </ThemeProvider>
  );
};

export const App = () => {
  const [fontsLoaded, fontError] = useFonts(fontAssets);

  useEffect(() => {
    if (fontError) {
      console.warn("No se pudieron cargar las fuentes:", fontError);
    }
  }, [fontError]);

  // Si el .ttf no carga, useFonts deja fontsLoaded en false para siempre: sin
  // este segundo caso la app se queda en null, pantalla vacia y sin aviso. Con
  // la fuente caida se sigue adelante con la del sistema.
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <TemaProvider>
          <Arbol />
        </TemaProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};
