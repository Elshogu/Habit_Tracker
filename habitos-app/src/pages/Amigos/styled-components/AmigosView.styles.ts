import Animated from "react-native-reanimated";
import styled from "styled-components/native";

export const AmigosCabecera = styled.View`
  padding-top: ${({ theme }) => theme.spacing.md}px;
  padding-bottom: ${({ theme }) => theme.spacing.md}px;
  gap: ${({ theme }) => theme.spacing.xs}px;
`;

// El código propio, grande y legible: está para dictarlo o copiarlo.
export const CodigoTarjeta = styled.Pressable`
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs}px;
  padding: ${({ theme }) => theme.spacing.md}px;
  border-radius: ${({ theme }) => theme.radius.lg}px;
  background-color: ${({ theme }) => theme.colors.accentSoft};
`;

export const CodigoTexto = styled.Text`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 26px;
  letter-spacing: 2px;
  color: ${({ theme }) => theme.colors.text};
`;

export const CodigoPie = styled.Text`
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const CampoFila = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm}px;
`;

export const CampoCodigo = styled.TextInput`
  flex: 1;
  padding: 14px 16px;
  border-radius: ${({ theme }) => theme.radius.md}px;
  border-width: 1.5px;
  border-color: ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.surface};
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 15px;
  letter-spacing: 1.5px;
  color: ${({ theme }) => theme.colors.text};
`;

export const BotonAgregar = styled.Pressable<{ deshabilitado: boolean }>`
  align-items: center;
  justify-content: center;
  padding: 14px 18px;
  border-radius: ${({ theme }) => theme.radius.md}px;
  background-color: ${({ theme, deshabilitado }) =>
    deshabilitado ? theme.colors.empty : theme.colors.accent};
`;

export const BotonAgregarTexto = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyBold};
  font-size: 15px;
  color: ${({ theme }) => theme.colors.surface};
`;

export const TextoAviso = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 14px;
  color: ${({ theme }) => theme.colors.success};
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

export const AmigoTarjeta = styled(Animated.View)`
  flex-direction: row;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md}px;
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
  padding: ${({ theme }) => theme.spacing.md}px;
  border-radius: ${({ theme }) => theme.radius.lg}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
`;

// La zona que abre la ficha: todo menos la medalla, que se queda fuera para
// que el numero no parezca otro boton.
export const AmigoToque = styled.Pressable`
  flex: 1;
  flex-direction: row;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md}px;
`;

export const AmigoAvatar = styled.View<{ tono: string }>`
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  border-radius: ${({ theme }) => theme.radius.pill}px;
  background-color: ${({ tono }) => tono};
  overflow: hidden;
`;

export const AmigoFoto = styled.Image`
  width: 46px;
  height: 46px;
`;

export const AmigoInicial = styled.Text`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 20px;
  color: ${({ theme }) => theme.colors.surface};
`;

export const AmigoDatos = styled.View`
  flex: 1;
  gap: 2px;
`;

export const AmigoNombre = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyBold};
  font-size: 16px;
  color: ${({ theme }) => theme.colors.text};
`;

export const AmigoDetalle = styled.Text`
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const RachaMedalla = styled.View`
  align-items: center;
  justify-content: center;
  min-width: 52px;
  padding: 8px 10px;
  border-radius: ${({ theme }) => theme.radius.md}px;
  background-color: ${({ theme }) => theme.colors.accentSoft};
`;

export const RachaNumero = styled.Text`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 20px;
  color: ${({ theme }) => theme.colors.accentDark};
`;

export const RachaEtiqueta = styled.Text`
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 10px;
  color: ${({ theme }) => theme.colors.accentDark};
`;

export const SolicitudAcciones = styled.View`
  flex-direction: row;
  gap: ${({ theme }) => theme.spacing.sm}px;
`;

export const BotonSolicitud = styled.Pressable<{ tono: "aceptar" | "rechazar" }>`
  align-items: center;
  justify-content: center;
  padding: 10px 14px;
  border-radius: ${({ theme }) => theme.radius.md}px;
  border-width: 1.5px;
  border-color: ${({ theme, tono }) =>
    tono === "aceptar" ? theme.colors.success : theme.colors.border};
  background-color: ${({ theme, tono }) =>
    tono === "aceptar" ? theme.colors.success : theme.colors.surface};
`;

export const BotonSolicitudTexto = styled.Text<{ tono: "aceptar" | "rechazar" }>`
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 14px;
  color: ${({ theme, tono }) =>
    tono === "aceptar" ? theme.colors.surface : theme.colors.textMuted};
`;

export const AvisoVacio = styled.Text`
  padding: ${({ theme }) => theme.spacing.lg}px 0;
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 14px;
  line-height: 21px;
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
`;

// Un toque recibido: quien lo manda y que quiso decir. Sin acciones: es un
// aviso, no una conversacion.
export const ToqueFila = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm}px;
  padding: 12px ${({ theme }) => theme.spacing.md}px;
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
  border-radius: ${({ theme }) => theme.radius.md}px;
  background-color: ${({ theme }) => theme.colors.surfaceAlt};
`;

export const ToqueRecibidoSimbolo = styled.Text`
  font-size: 22px;
`;

export const ToqueRecibidoTexto = styled.Text`
  flex: 1;
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
`;

export const ToqueRecibidoNombre = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyBold};
`;
