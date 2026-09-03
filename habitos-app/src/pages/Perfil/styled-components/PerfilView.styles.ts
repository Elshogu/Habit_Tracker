import Animated from "react-native-reanimated";
import styled from "styled-components/native";

export const PerfilCabecera = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: ${({ theme }) => theme.spacing.md}px 0;
`;

export const PerfilScroll = styled.ScrollView`
  flex: 1;
`;

export const PerfilBloque = styled.View`
  gap: ${({ theme }) => theme.spacing.md}px;
  padding-bottom: ${({ theme }) => theme.spacing.lg}px;
`;

export const FotoBoton = styled.Pressable`
  align-self: center;
  width: 108px;
  height: 108px;
  border-radius: 54px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.surfaceAlt};
  border-width: 2px;
  border-color: ${({ theme }) => theme.colors.border};
`;

export const FotoImagen = styled.Image`
  width: 108px;
  height: 108px;
`;

export const FotoInicial = styled.Text`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 40px;
  color: ${({ theme }) => theme.colors.text};
`;

export const FotoPie = styled.Text`
  text-align: center;
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 13px;
  color: ${({ theme }) => theme.colors.accentDark};
`;

export const SeccionTitulo = styled.Text`
  font-family: ${({ theme }) => theme.typography.display};
  font-size: 19px;
  color: ${({ theme }) => theme.colors.text};
`;

export const VitrinaEmblemas = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.sm}px;
`;

/**
 * El contenedor externo es el unico que lleva la animacion de entrada, y no
 * define opacity. Reanimated avisa ("Property opacity ... may be overwritten by
 * a layout animation") cuando un mismo componente tiene entering y una opacity
 * fija: la animacion escribe esa propiedad y se pelean.
 */
export const EmblemaSlot = styled(Animated.View)`
  width: 30%;
`;

export const EmblemaTarjeta = styled.View<{ obtenido: boolean }>`
  align-items: center;
  gap: 6px;
  padding: ${({ theme }) => theme.spacing.md}px 6px;
  border-radius: ${({ theme }) => theme.radius.md}px;
  background-color: ${({ theme, obtenido }) =>
    obtenido ? theme.colors.surface : "transparent"};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
  opacity: ${({ obtenido }) => (obtenido ? 1 : 0.45)};
`;

export const EmblemaTitulo = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyBold};
  font-size: 12px;
  text-align: center;
  color: ${({ theme }) => theme.colors.text};
`;

export const EmblemaDetalle = styled.Text`
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 10px;
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const HabitoFila = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md}px;
  padding: 14px ${({ theme }) => theme.spacing.md}px;
  border-radius: ${({ theme }) => theme.radius.md}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
`;

export const HabitoNombre = styled.Text`
  flex: 1;
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 15px;
  color: ${({ theme }) => theme.colors.text};
`;

export const HabitoInsignia = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 10px;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.accentDark};
`;
