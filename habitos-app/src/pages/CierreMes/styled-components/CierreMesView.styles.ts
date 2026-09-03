import Animated from "react-native-reanimated";
import styled from "styled-components/native";

export const CierreCabecera = styled.View`
  padding: ${({ theme }) => theme.spacing.lg}px 0 ${({ theme }) => theme.spacing.md}px;
  gap: 6px;
`;

export const CierreLista = styled.ScrollView`
  flex: 1;
`;

export const CierreContenido = styled.View`
  gap: ${({ theme }) => theme.spacing.md}px;
  padding-bottom: ${({ theme }) => theme.spacing.xl}px;
`;

export const VencidoTarjeta = styled(Animated.View)`
  padding: ${({ theme }) => theme.spacing.md}px;
  border-radius: ${({ theme }) => theme.radius.lg}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
  gap: ${({ theme }) => theme.spacing.md}px;
`;

export const VencidoEncabezado = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm}px;
`;

export const VencidoNombre = styled.Text`
  flex: 1;
  font-family: ${({ theme }) => theme.typography.display};
  font-size: 18px;
  color: ${({ theme }) => theme.colors.text};
`;

export const VencidoResultado = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyBold};
  font-size: 14px;
  color: ${({ theme }) => theme.colors.accentDark};
`;

export const BarraProgreso = styled.View`
  height: 8px;
  border-radius: 4px;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.empty};
`;

export const BarraProgresoRelleno = styled(Animated.View)<{ tono: string }>`
  height: 8px;
  border-radius: 4px;
  background-color: ${({ tono }) => tono};
`;

export const OpcionesDecision = styled.View`
  flex-direction: row;
  gap: ${({ theme }) => theme.spacing.sm}px;
`;

export const OpcionDecision = styled.Pressable<{ activa: boolean }>`
  flex: 1;
  align-items: center;
  padding: 12px 8px;
  border-radius: ${({ theme }) => theme.radius.md}px;
  border-width: 1.5px;
  border-color: ${({ theme, activa }) =>
    activa ? theme.colors.accentDark : theme.colors.border};
  background-color: ${({ theme, activa }) =>
    activa ? theme.colors.surfaceAlt : "transparent"};
`;

export const OpcionDecisionTexto = styled.Text<{ activa: boolean }>`
  font-family: ${({ theme, activa }) =>
    activa ? theme.typography.bodyBold : theme.typography.body};
  font-size: 13px;
  text-align: center;
  color: ${({ theme }) => theme.colors.text};
`;

export const CierrePie = styled.View`
  padding: ${({ theme }) => theme.spacing.md}px 0 ${({ theme }) => theme.spacing.lg}px;
  gap: ${({ theme }) => theme.spacing.sm}px;
`;
