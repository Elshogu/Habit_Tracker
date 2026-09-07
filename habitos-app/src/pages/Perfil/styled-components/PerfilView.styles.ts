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

// Solo el contenedor externo lleva la animacion de entrada, y sin opacity fija:
// Reanimated avisa cuando entering y opacity se pelean por la misma propiedad.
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

// Los dos botones del pie comparten fila: el mismo BotonTexto a ambos lados
// para que arranquen a la misma altura y con el mismo margen.
export const PieAcciones = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

export const PieAccionPeligro = styled.View`
  margin-top: ${({ theme }) => theme.spacing.md}px;
  align-items: flex-start;
`;

// El mismo globo del avatar de Inicio, pero sobre el boton de Amigos: el del
// avatar avisa de que hay algo, este dice donde.
export const BotonConAviso = styled.View`
  position: relative;
`;

export const AvisoGlobo = styled.View`
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  border-width: 2px;
  border-color: ${({ theme }) => theme.colors.background};
  background-color: ${({ theme }) => theme.colors.danger};
`;

export const AvisoGloboTexto = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyBold};
  font-size: 11px;
  line-height: 14px;
  color: ${({ theme }) => theme.colors.surface};
`;
