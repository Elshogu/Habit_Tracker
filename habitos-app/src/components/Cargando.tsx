import { ActivityIndicator, View } from "react-native";

import { theme } from "@/styled-components";

export const Cargando = ({ alto = 160 }: { alto?: number }) => (
  <View style={{ height: alto, alignItems: "center", justifyContent: "center" }}>
    <ActivityIndicator color={theme.colors.accentDark} />
  </View>
);
