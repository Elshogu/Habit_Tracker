import { ActivityIndicator, View } from "react-native";
import { useTheme } from "styled-components/native";

export const Cargando = ({ alto = 160 }: { alto?: number }) => {
  const { colors } = useTheme();

  return (
    <View style={{ height: alto, alignItems: "center", justifyContent: "center" }}>
      <ActivityIndicator color={colors.accentDark} />
    </View>
  );
};
