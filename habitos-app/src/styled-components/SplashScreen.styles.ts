import Animated from "react-native-reanimated";
import styled from "styled-components/native";

export const SplashOverlay = styled(Animated.View)`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  align-items: center;
  justify-content: center;
  background-color: ${({ theme }) => theme.colors.background};
`;

export const SplashMarca = styled(Animated.View)`
  position: absolute;
  align-items: center;
  bottom: 25%;
`;

export const SplashNombre = styled.Text`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 34px;
  letter-spacing: 2px;
  color: ${({ theme }) => theme.colors.text};
`;

export const SplashLema = styled.Text`
  margin-top: 4px;
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 14px;
  letter-spacing: 3px;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
`;
