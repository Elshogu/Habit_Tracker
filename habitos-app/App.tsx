import { useEffect } from "react";
import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "styled-components/native";

import { SplashScreen } from "@/components";
import { AuthProvider } from "@/contexts";
import { AppNavigator } from "@/navigation";
import { fontAssets, theme } from "@/styled-components";

// En Expo Go el backgroundColor de app.json no aplica: la ventana nativa es la
// del propio Expo Go. Esta vista raiz es la unica forma de pintar el fondo por
// debajo de todo desde JS, para que las transiciones no dejen ver blanco.
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.colors.background },
});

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
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider theme={theme}>
          <View style={styles.root}>
            <AuthProvider>
              <AppNavigator />
            </AuthProvider>
            <SplashScreen />
            <StatusBar style="dark" />
          </View>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};
