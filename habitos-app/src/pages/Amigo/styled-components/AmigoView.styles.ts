import Animated from "react-native-reanimated";
import styled from "styled-components/native";

export const AmigoCabecera = styled.View`
  padding-top: ${({ theme }) => theme.spacing.md}px;
  padding-bottom: ${({ theme }) => theme.spacing.sm}px;
`;

export const Ficha = styled.View`
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs}px;
  padding-bottom: ${({ theme }) => theme.spacing.md}px;
`;

export const FichaAvatar = styled.View<{ tono: string }>`
  width: 96px;
  height: 96px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radius.pill}px;
  background-color: ${({ tono }) => tono};
`;

export const FichaFoto = styled.Image`
  width: 96px;
  height: 96px;
`;

export const FichaInicial = styled.Text`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 40px;
  color: ${({ theme }) => theme.colors.surface};
`;

export const FichaNombre = styled.Text`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 24px;
  text-align: center;
  color: ${({ theme }) => theme.colors.text};
`;

export const FichaDesde = styled.Text`
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textMuted};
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
  flex-direction: row;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md}px;
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
  padding: 14px ${({ theme }) => theme.spacing.md}px;
  border-radius: ${({ theme }) => theme.radius.lg}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
`;

export const HabitoDatos = styled.View`
  flex: 1;
  gap: 2px;
`;

export const HabitoNombre = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyBold};
  font-size: 15px;
  color: ${({ theme }) => theme.colors.text};
`;

export const HabitoDetalle = styled.Text`
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

// La racha del hábito, al borde derecho: es lo que se compara de un vistazo.
export const RachaMedalla = styled.View`
  align-items: center;
  min-width: 52px;
  padding: 6px 10px;
  border-radius: ${({ theme }) => theme.radius.md}px;
  background-color: ${({ theme }) => theme.colors.accentSoft};
`;

export const RachaNumero = styled.Text`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 18px;
  color: ${({ theme }) => theme.colors.accentDark};
`;

export const RachaEtiqueta = styled.Text`
  font-family: ${({ theme }) => theme.typography.body};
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

// Los dos botones de animo, uno al lado del otro bajo el resumen.
export const ToquesFila = styled.View`
  flex-direction: row;
  gap: ${({ theme }) => theme.spacing.sm}px;
  margin-bottom: ${({ theme }) => theme.spacing.lg}px;
`;

export const ToqueBoton = styled.Pressable`
  flex: 1;
  align-items: center;
  padding: 14px ${({ theme }) => theme.spacing.sm}px;
  border-radius: ${({ theme }) => theme.radius.md}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.surface};
`;

export const ToqueSimbolo = styled.Text`
  font-size: 20px;
  margin-bottom: 2px;
`;

export const ToqueEtiqueta = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 13px;
  color: ${({ theme }) => theme.colors.text};
`;
