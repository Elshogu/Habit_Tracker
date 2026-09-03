import { SafeAreaView } from "react-native-safe-area-context";
import styled from "styled-components/native";

export const Pantalla = styled(SafeAreaView)`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.background};
`;

export const Contenido = styled.View`
  flex: 1;
  padding: 0 ${({ theme }) => theme.spacing.lg}px;
`;

export const Titulo = styled.Text`
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 30px;
  line-height: 36px;
  color: ${({ theme }) => theme.colors.text};
`;

export const Subtitulo = styled.Text`
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 15px;
  line-height: 22px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const TextoCuerpo = styled.Text`
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 15px;
  color: ${({ theme }) => theme.colors.text};
`;

export const Etiqueta = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 12px;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const Fila = styled.View`
  flex-direction: row;
  align-items: center;
`;

export const Separador = styled.View<{ alto?: number }>`
  height: ${({ alto = 16 }) => alto}px;
`;

export const TextoError = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 14px;
  color: ${({ theme }) => theme.colors.danger};
`;
