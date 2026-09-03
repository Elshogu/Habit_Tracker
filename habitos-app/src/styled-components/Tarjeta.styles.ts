import styled from "styled-components/native";

export const Tarjeta = styled.View`
  padding: ${({ theme }) => theme.spacing.md}px;
  border-radius: ${({ theme }) => theme.radius.lg}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
`;

export const TarjetaTitulo = styled.Text`
  font-family: ${({ theme }) => theme.typography.display};
  font-size: 18px;
  color: ${({ theme }) => theme.colors.text};
`;

export const CampoTexto = styled.TextInput`
  padding: 14px 16px;
  border-radius: ${({ theme }) => theme.radius.md}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1.5px;
  border-color: ${({ theme }) => theme.colors.border};
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 16px;
  color: ${({ theme }) => theme.colors.text};
`;
