import Animated from "react-native-reanimated";
import styled from "styled-components/native";

export const InicioCabecera = styled.View`
  padding: ${({ theme }) => theme.spacing.md}px 0 ${({ theme }) => theme.spacing.sm}px;
`;

// Envuelve al avatar para poder colgarle el globo fuera de su recorte: el
// avatar lleva overflow hidden por la foto redonda y el globo se cortaria.
export const AvatarConAviso = styled.View`
  position: relative;
`;

export const AvisoGlobo = styled.View`
  position: absolute;
  top: -4px;
  right: -4px;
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

// El avatar va en su propia fila. Antes compartia fila con el nombre del
// habito y un nombre largo lo empujaba fuera de la pantalla.
export const InicioFilaAvatar = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
`;

// Alto fijo para dos lineas: asi la espiral no sube ni baja segun lo largo
// que sea el nombre del habito.
export const InicioBloqueHabito = styled.View`
  min-height: 74px;
  justify-content: center;
  padding-top: ${({ theme }) => theme.spacing.sm}px;
`;

export const InicioTituloHabito = styled.Text`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 24px;
  line-height: 30px;
  color: ${({ theme }) => theme.colors.text};
`;

export const InicioEtiquetaTipo = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 11px;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.accentDark};
`;

export const AvatarBoton = styled.Pressable`
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: 22px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.surfaceAlt};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
`;

export const AvatarImagen = styled.Image`
  width: 44px;
  height: 44px;
`;

export const AvatarInicial = styled.Text`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 18px;
  color: ${({ theme }) => theme.colors.text};
`;

export const BarraMes = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.md}px;
`;

export const MesTexto = styled.Text`
  min-width: 150px;
  text-align: center;
  font-family: ${({ theme }) => theme.typography.display};
  font-size: 17px;
  text-transform: capitalize;
  color: ${({ theme }) => theme.colors.text};
`;

export const FlechaMes = styled.Pressable<{ apagada?: boolean }>`
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  border-radius: 18px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
  opacity: ${({ apagada }) => (apagada ? 0.35 : 1)};
`;

export const FlechaTexto = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyBold};
  font-size: 16px;
  color: ${({ theme }) => theme.colors.text};
`;

export const EspiralContenedor = styled(Animated.View)`
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing.sm}px 0;
`;

export const EspiralCentro = styled.View`
  position: absolute;
  align-items: center;
  justify-content: center;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1.5px;
  border-color: ${({ theme }) => theme.colors.border};
`;

export const EspiralCentroNumero = styled.Text`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 30px;
  color: ${({ theme }) => theme.colors.text};
`;

export const EspiralCentroEtiqueta = styled.Text`
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 9px;
  line-height: 11px;
  letter-spacing: 0.8px;
  text-align: center;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const Carrusel = styled.ScrollView`
  flex-grow: 0;
`;

export const CarruselContenido = styled.View`
  flex-direction: row;
  gap: ${({ theme }) => theme.spacing.sm}px;
  padding: ${({ theme }) => theme.spacing.sm}px 0
    ${({ theme }) => theme.spacing.md}px;
`;

export const Chip = styled(Animated.View)<{ activo: boolean; tono: string }>`
  flex-direction: row;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: ${({ theme }) => theme.radius.pill}px;
  background-color: ${({ theme, activo }) =>
    activo ? theme.colors.surface : "transparent"};
  border-width: 1.5px;
  border-color: ${({ theme, activo, tono }) =>
    activo ? tono : theme.colors.border};
`;

export const ChipTexto = styled.Text<{ activo: boolean }>`
  font-family: ${({ theme, activo }) =>
    activo ? theme.typography.bodyBold : theme.typography.body};
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
`;

export const ChipPunto = styled.View<{ tono: string }>`
  width: 6px;
  height: 6px;
  border-radius: 3px;
  background-color: ${({ tono }) => tono};
`;

// La hoja de marcado se dibuja como hermana de <Pantalla>, no dentro, para que
// su fondo pase por debajo de la barra de navegacion.
export const RaizInicio = styled.View`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.background};
`;

// Antes era un <Modal>, que en Android abre otra ventana. React Native le
// fuerza isNavigationBarContrastEnforced = true (WindowUtil.kt), asi que el
// sistema pintaba un velo blanco tras la barra y el enforceNavigationBarContrast
// de app.json no llegaba ahi. Dibujandola en el propio arbol no hay segunda
// ventana y la barra conserva el fondo de la app.
export const CapaSelector = styled(Animated.View)`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
`;

export const Fondo = styled(Animated.View)`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background-color: ${({ theme }) => theme.colors.overlay};
`;

export const Hoja = styled(Animated.View)`
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  padding: ${({ theme }) => theme.spacing.lg}px
    ${({ theme }) => theme.spacing.lg}px ${({ theme }) => theme.spacing.xl}px;
  border-top-left-radius: 28px;
  border-top-right-radius: 28px;
  background-color: ${({ theme }) => theme.colors.background};
  gap: ${({ theme }) => theme.spacing.md}px;
`;

export const HojaTitulo = styled.Text`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 20px;
  color: ${({ theme }) => theme.colors.text};
`;

export const HojaFila = styled.View`
  flex-direction: row;
  gap: ${({ theme }) => theme.spacing.md}px;
`;

export const OpcionDia = styled.Pressable<{ tono: string }>`
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 20px 0;
  border-radius: ${({ theme }) => theme.radius.lg}px;
  background-color: ${({ tono }) => tono};
`;

export const OpcionDiaTexto = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyBold};
  font-size: 15px;
  color: ${({ theme }) => theme.colors.surface};
`;

export const OpcionDiaSimbolo = styled.Text`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 26px;
  color: ${({ theme }) => theme.colors.surface};
`;

export const AvisoVacio = styled.Text`
  padding: ${({ theme }) => theme.spacing.lg}px 0;
  text-align: center;
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 15px;
  line-height: 22px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const PieMotivacion = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm}px;
  padding: ${({ theme }) => theme.spacing.sm}px 0
    ${({ theme }) => theme.spacing.md}px;
`;

export const LineaDivisoria = styled.View`
  width: 44px;
  height: 1px;
  background-color: ${({ theme }) => theme.colors.border};
`;

export const FraseTexto = styled.Text`
  max-width: 300px;
  text-align: center;
  font-family: ${({ theme }) => theme.typography.display};
  font-size: 16px;
  line-height: 24px;
  color: ${({ theme }) => theme.colors.text};
`;

export const FraseAutor = styled.Text`
  margin-top: 6px;
  text-align: center;
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 12px;
  letter-spacing: 0.4px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const AvanceMes = styled.Text`
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 12px;
  letter-spacing: 0.8px;
  color: ${({ theme }) => theme.colors.textMuted};
`;
