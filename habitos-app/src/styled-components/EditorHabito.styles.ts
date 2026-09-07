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

// Interruptor de hábito privado. Lila apagado en vez de rojo: es una
// preferencia, no una advertencia.
export const PrivadoFila = styled.Pressable`
  flex-direction: row;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm}px;
  padding-top: ${({ theme }) => theme.spacing.xs}px;
`;

export const PrivadoCasilla = styled(Animated.View)<{ activa: boolean }>`
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: ${({ theme }) => theme.radius.sm}px;
  border-width: 1.5px;
  border-color: ${({ theme, activa }) =>
    activa ? theme.colors.privado : theme.colors.border};
  background-color: ${({ theme, activa }) =>
    activa ? theme.colors.privado : "transparent"};
`;

export const PrivadoMarca = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyBold};
  font-size: 13px;
  color: ${({ theme }) => theme.colors.surface};
`;

export const PrivadoTextos = styled.View`
  flex: 1;
  gap: 1px;
`;

export const PrivadoTitulo = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
`;

export const PrivadoNota = styled.Text`
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 12px;
  line-height: 17px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

// Rejilla de horas en vez de un selector nativo: son 24 toques como mucho y
// evita arrastrar una dependencia de calendario para elegir una hora en punto.
export const HoraRejilla = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 6px;
`;

export const HoraCelda = styled.Pressable<{ activa: boolean }>`
  padding: 6px 9px;
  border-radius: ${({ theme }) => theme.radius.sm}px;
  border-width: 1px;
  border-color: ${({ theme, activa }) =>
    activa ? theme.colors.accent : theme.colors.border};
  background-color: ${({ theme, activa }) =>
    activa ? theme.colors.accentSoft : theme.colors.surface};
`;

export const HoraTexto = styled.Text<{ activa: boolean }>`
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 12px;
  color: ${({ theme, activa }) =>
    activa ? theme.colors.accentDark : theme.colors.textMuted};
`;

export const ModoFila = styled.View`
  flex-direction: row;
  gap: 6px;
`;

export const ModoCelda = styled.Pressable<{ activa: boolean }>`
  flex: 1;
  align-items: center;
  padding: 8px 6px;
  border-radius: ${({ theme }) => theme.radius.sm}px;
  border-width: 1px;
  border-color: ${({ theme, activa }) =>
    activa ? theme.colors.accent : theme.colors.border};
  background-color: ${({ theme, activa }) =>
    activa ? theme.colors.accentSoft : theme.colors.surface};
`;

export const ModoTexto = styled.Text<{ activa: boolean }>`
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 12px;
  color: ${({ theme, activa }) =>
    activa ? theme.colors.accentDark : theme.colors.textMuted};
`;

// Circulos para los dias: siete caben en una fila sin apretar.
export const DiaCelda = styled.Pressable<{ activa: boolean }>`
  width: 34px;
  height: 34px;
  align-items: center;
  justify-content: center;
  border-radius: 17px;
  border-width: 1px;
  border-color: ${({ theme, activa }) =>
    activa ? theme.colors.accent : theme.colors.border};
  background-color: ${({ theme, activa }) =>
    activa ? theme.colors.accentSoft : theme.colors.surface};
`;

export const DiaTexto = styled.Text<{ activa: boolean }>`
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 12px;
  color: ${({ theme, activa }) =>
    activa ? theme.colors.accentDark : theme.colors.textMuted};
`;

// Rueda de hora, como la de un cronometro: se arrastra arriba y abajo y el
// valor del centro es el elegido. Se hace con ScrollView y snapToInterval en
// vez de un selector nativo, que seria otro modulo y otro APK.
export const RuedaFila = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm}px;
`;

export const RuedaColumna = styled.View`
  width: 68px;
  position: relative;
`;

// La banda del centro marca cual es el valor elegido sin tener que pintarlo
// distinto. Va detras y sin capturar toques, o se comeria el arrastre.
export const RuedaBanda = styled.View`
  position: absolute;
  left: 0;
  right: 0;
  border-radius: ${({ theme }) => theme.radius.sm}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.accent};
  background-color: ${({ theme }) => theme.colors.accentSoft};
`;

export const RuedaValor = styled.Text<{ activa: boolean }>`
  font-family: ${({ theme, activa }) =>
    activa ? theme.typography.displayBold : theme.typography.body};
  font-size: ${({ activa }) => (activa ? 22 : 17)}px;
  text-align: center;
  color: ${({ theme, activa }) =>
    activa ? theme.colors.accentDark : theme.colors.textMuted};
`;

export const RuedaSeparador = styled.Text`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 22px;
  color: ${({ theme }) => theme.colors.textMuted};
`;
