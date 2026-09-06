import { useEffect } from "react";
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";
import styled from "styled-components/native";

const MS_VISIBLE = 2200;

const Capa = styled(Animated.View)`
  position: absolute;
  left: ${({ theme }) => theme.spacing.lg}px;
  right: ${({ theme }) => theme.spacing.lg}px;
  bottom: ${({ theme }) => theme.spacing.xl}px;
  align-items: center;
  padding: 12px 18px;
  border-radius: ${({ theme }) => theme.radius.pill}px;
  background-color: ${({ theme }) => theme.colors.text};
`;

const Texto = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 14px;
  text-align: center;
  color: ${({ theme }) => theme.colors.surface};
`;

// Va en capa absoluta a proposito: un aviso en el flujo empujaria el contenido
// y la pantalla daria un salto cada vez que aparece.
export const AvisoFlotante = ({
  texto,
  alTerminar,
}: {
  texto: string | undefined;
  alTerminar: () => void;
}) => {
  useEffect(() => {
    if (!texto) {
      return;
    }

    const temporizador = setTimeout(alTerminar, MS_VISIBLE);

    return () => clearTimeout(temporizador);
  }, [texto, alTerminar]);

  if (!texto) {
    return null;
  }

  return (
    <Capa
      pointerEvents="none"
      entering={FadeInDown.duration(260)}
      exiting={FadeOutDown.duration(220)}
    >
      <Texto>{texto}</Texto>
    </Capa>
  );
};
