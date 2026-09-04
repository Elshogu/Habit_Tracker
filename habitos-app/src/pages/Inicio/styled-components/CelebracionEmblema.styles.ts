import Animated from "react-native-reanimated";
import styled from "styled-components/native";

export const CelebracionCapa = styled(Animated.View)`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing.lg}px;
  background-color: ${({ theme }) => theme.colors.overlay};
`;

export const CelebracionTarjeta = styled(Animated.View)`
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm}px;
  padding: ${({ theme }) => theme.spacing.xl}px ${({ theme }) => theme.spacing.lg}px;
  border-radius: ${({ theme }) => theme.radius.lg}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
`;

export const CelebracionMedalla = styled.View`
  align-items: center;
  justify-content: center;
  width: 92px;
  height: 92px;
  border-radius: ${({ theme }) => theme.radius.pill}px;
  background-color: ${({ theme }) => theme.colors.accentSoft};
`;

// Anillo que se expande y se desvanece detrás de la medalla.
export const CelebracionHalo = styled(Animated.View)`
  position: absolute;
  width: 92px;
  height: 92px;
  border-radius: ${({ theme }) => theme.radius.pill}px;
  border-width: 2px;
  border-color: ${({ theme }) => theme.colors.accent};
`;

export const CelebracionEtiqueta = styled(Animated.Text)`
  margin-top: ${({ theme }) => theme.spacing.sm}px;
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 11px;
  letter-spacing: 1.6px;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.accentDark};
`;

export const CelebracionTitulo = styled(Animated.Text)`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 28px;
  text-align: center;
  color: ${({ theme }) => theme.colors.text};
`;

export const CelebracionDetalle = styled(Animated.Text)`
  max-width: 240px;
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 15px;
  line-height: 22px;
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const CelebracionPie = styled(Animated.Text)`
  margin-top: ${({ theme }) => theme.spacing.md}px;
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const CelebracionPuntos = styled.View`
  flex-direction: row;
  gap: 6px;
  margin-top: ${({ theme }) => theme.spacing.sm}px;
`;

export const CelebracionPunto = styled.View<{ activo: boolean }>`
  width: 6px;
  height: 6px;
  border-radius: ${({ theme }) => theme.radius.pill}px;
  background-color: ${({ theme, activo }) =>
    activo ? theme.colors.accent : theme.colors.empty};
`;
