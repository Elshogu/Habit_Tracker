import styled from "styled-components/native";

export const BotonPrincipal = styled.Pressable<{ deshabilitado?: boolean }>`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px 22px;
  border-radius: ${({ theme }) => theme.radius.pill}px;
  background-color: ${({ theme, deshabilitado }) =>
    deshabilitado ? theme.colors.empty : theme.colors.accent};
`;

export const BotonPrincipalTexto = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyBold};
  font-size: 16px;
  color: ${({ theme }) => theme.colors.surface};
`;

export const BotonSecundario = styled.Pressable`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px 20px;
  border-radius: ${({ theme }) => theme.radius.pill}px;
  border-width: 1.5px;
  border-color: ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.surface};
`;

export const BotonSecundarioTexto = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 15px;
  color: ${({ theme }) => theme.colors.text};
`;

export const BotonTexto = styled.Pressable`
  padding: 10px 4px;
`;

export const BotonTextoEtiqueta = styled.Text<{ tono?: "normal" | "peligro" }>`
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 14px;
  color: ${({ theme, tono }) =>
    tono === "peligro" ? theme.colors.danger : theme.colors.accentDark};
`;
