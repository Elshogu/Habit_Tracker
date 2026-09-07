import Animated from "react-native-reanimated";
import styled from "styled-components/native";

export const EstadisticasCabecera = styled.View`
  padding-top: ${({ theme }) => theme.spacing.md}px;
  padding-bottom: ${({ theme }) => theme.spacing.md}px;
  gap: ${({ theme }) => theme.spacing.xs}px;
`;

export const ResumenFila = styled.View`
  flex-direction: row;
  gap: ${({ theme }) => theme.spacing.sm}px;
`;

export const ResumenTarjeta = styled.View`
  flex: 1;
  align-items: center;
  gap: 2px;
  padding: ${({ theme }) => theme.spacing.md}px ${({ theme }) => theme.spacing.sm}px;
  border-radius: ${({ theme }) => theme.radius.lg}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
`;

export const ResumenNumero = styled.Text`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 26px;
  color: ${({ theme }) => theme.colors.text};
`;

export const ResumenEtiqueta = styled.Text`
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 11px;
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const SeccionTitulo = styled.Text`
  margin-top: ${({ theme }) => theme.spacing.lg}px;
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 11px;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const HabitoTarjeta = styled(Animated.View)`
  gap: ${({ theme }) => theme.spacing.sm}px;
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
  padding: ${({ theme }) => theme.spacing.md}px;
  border-radius: ${({ theme }) => theme.radius.lg}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
`;

export const HabitoCabecera = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm}px;
`;

export const HabitoNombre = styled.Text`
  flex: 1;
  font-family: ${({ theme }) => theme.typography.bodyBold};
  font-size: 15px;
  color: ${({ theme }) => theme.colors.text};
`;

export const HabitoPorcentaje = styled.Text`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 18px;
  color: ${({ theme }) => theme.colors.accentDark};
`;

// Barra de progreso sin librería: dos vistas y un ancho en porcentaje.
export const BarraFondo = styled.View`
  height: 8px;
  border-radius: ${({ theme }) => theme.radius.pill}px;
  background-color: ${({ theme }) => theme.colors.empty};
  overflow: hidden;
`;

export const BarraRelleno = styled.View<{ porcentaje: number; tono: string }>`
  width: ${({ porcentaje }) => porcentaje}%;
  height: 8px;
  border-radius: ${({ theme }) => theme.radius.pill}px;
  background-color: ${({ tono }) => tono};
`;

export const HabitoDetalle = styled.Text`
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

// Cada mes es una columna cuya altura es su porcentaje. Con seis meses caben
// sin apretar y sin necesitar desplazamiento.
export const MesesFila = styled.View`
  flex-direction: row;
  align-items: flex-end;
  justify-content: space-between;
  height: 130px;
  padding: ${({ theme }) => theme.spacing.md}px;
  border-radius: ${({ theme }) => theme.radius.lg}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
`;

export const MesColumna = styled.View`
  flex: 1;
  align-items: center;
  gap: 4px;
`;

export const MesBarra = styled(Animated.View)<{ alto: number }>`
  width: 22px;
  height: ${({ alto }) => Math.max(alto, 3)}px;
  border-radius: ${({ theme }) => theme.radius.sm}px;
  background-color: ${({ theme }) => theme.colors.accent};
`;

export const MesEtiqueta = styled.Text`
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 10px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const MesValor = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 10px;
  color: ${({ theme }) => theme.colors.accentDark};
`;

export const AvisoVacio = styled.Text`
  padding: ${({ theme }) => theme.spacing.lg}px 0;
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 14px;
  line-height: 21px;
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
`;
