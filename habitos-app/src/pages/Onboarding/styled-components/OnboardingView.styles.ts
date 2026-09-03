import styled from "styled-components/native";

export const OnboardingCabecera = styled.View`
  padding: ${({ theme }) => theme.spacing.lg}px 0 ${({ theme }) => theme.spacing.md}px;
  gap: 6px;
`;

export const OnboardingPaso = styled.Text`
  font-family: ${({ theme }) => theme.typography.bodyMedium};
  font-size: 11px;
  letter-spacing: 1.6px;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.accentDark};
`;

export const OnboardingLista = styled.ScrollView`
  flex: 1;
`;

export const OnboardingListaContenido = styled.View`
  gap: ${({ theme }) => theme.spacing.md}px;
  padding-bottom: ${({ theme }) => theme.spacing.xl}px;
`;

export const OnboardingPie = styled.View`
  padding: ${({ theme }) => theme.spacing.md}px 0 ${({ theme }) => theme.spacing.lg}px;
  gap: ${({ theme }) => theme.spacing.sm}px;
`;

export const OnboardingAviso = styled.Text`
  font-family: ${({ theme }) => theme.typography.body};
  font-size: 13px;
  line-height: 19px;
  color: ${({ theme }) => theme.colors.textMuted};
`;
