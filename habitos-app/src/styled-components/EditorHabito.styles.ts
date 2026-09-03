import Animated from "react-native-reanimated";
import styled from "styled-components/native";

export const EditorTarjeta = styled(Animated.View)`
  padding: ${({ theme }) => theme.spacing.md}px;
  border-radius: ${({ theme }) => theme.radius.lg}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
  gap: ${({ theme }) => theme.spacing.md}px;
`;

export const EditorEncabezado = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

export const EditorEtiqueta = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 11px;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const EditorFilaSeleccion = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 10px;
`;

export const CeldaIcono = styled(Animated.View)<{ activa: boolean }>`
  width: 44px;
  height: 44px;
  align-items: center;
  justify-content: center;
  border-radius: ${({ theme }) => theme.radius.md}px;
  border-width: 1.5px;
  border-color: ${({ theme, activa }) =>
    activa ? theme.colors.accentDark : theme.colors.border};
  background-color: ${({ theme, activa }) =>
    activa ? theme.colors.surfaceAlt : theme.colors.surface};
`;

export const PuntoColor = styled(Animated.View)<{ tono: string; activa: boolean }>`
  width: 32px;
  height: 32px;
  border-radius: 16px;
  background-color: ${({ tono }) => tono};
  border-width: ${({ activa }) => (activa ? 3 : 0)}px;
  border-color: ${({ theme }) => theme.colors.text};
`;
