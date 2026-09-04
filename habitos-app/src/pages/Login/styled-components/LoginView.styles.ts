import styled from "styled-components/native";

export const LoginContenido = styled.View`
  flex: 1;
  padding: 0 ${({ theme }) => theme.spacing.lg}px;
  justify-content: space-between;
`;

export const LoginCabecera = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
`;

export const LoginTitulo = styled.Text`
  margin-top: ${({ theme }) => theme.spacing.lg}px;
  font-family: ${({ theme }) => theme.typography.displayBold};
  font-size: 40px;
  line-height: 46px;
  text-align: center;
  color: ${({ theme }) => theme.colors.text};
`;

export const LoginBajada = styled.Text`
  margin-top: ${({ theme }) => theme.spacing.sm}px;
  max-width: 280px;
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 16px;
  line-height: 24px;
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const LoginPie = styled.View`
  padding-bottom: ${({ theme }) => theme.spacing.xl}px;
  gap: ${({ theme }) => theme.spacing.md}px;
`;

export const LoginNota = styled.Text`
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 12px;
  line-height: 18px;
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
`;

// Fondo claro y borde ámbar. El relleno naranja competía con la ilustración,
// que es lo que debe mirarse en esta pantalla.
export const BotonGoogle = styled.Pressable<{ deshabilitado?: boolean }>`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px 22px;
  border-radius: ${({ theme }) => theme.radius.pill}px;
  border-width: 1.5px;
  border-color: ${({ theme, deshabilitado }) =>
    deshabilitado ? theme.colors.border : theme.colors.accent};
  background-color: ${({ theme }) => theme.colors.surface};
`;

export const BotonGoogleTexto = styled.Text<{ deshabilitado?: boolean }>`
  font-family: ${({ theme }) => theme.typography.bodyBold};
  font-size: 16px;
  color: ${({ theme, deshabilitado }) =>
    deshabilitado ? theme.colors.textMuted : theme.colors.accentDark};
`;
