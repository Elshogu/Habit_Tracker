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
