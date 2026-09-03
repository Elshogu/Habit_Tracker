// Se importa la ruta exacta de cada peso y no el barril del paquete: el barril
// re-exporta los 18 pesos de la familia y Metro los mete todos en el bundle,
// mas de 1 MB de tipografia que nunca se usa.
import { DMSans_400Regular } from "@expo-google-fonts/dm-sans/400Regular";
import { DMSans_500Medium } from "@expo-google-fonts/dm-sans/500Medium";
import { DMSans_700Bold } from "@expo-google-fonts/dm-sans/700Bold";
import { Fraunces_600SemiBold } from "@expo-google-fonts/fraunces/600SemiBold";
import { Fraunces_700Bold } from "@expo-google-fonts/fraunces/700Bold";

/**
 * Fraunces para los titulos y los numeros de la espiral: tiene serifas suaves
 * y se ve escrito a mano, no generado. DM Sans para el texto corrido, que
 * necesita leerse rapido.
 */
export const fontAssets = {
  Fraunces: Fraunces_600SemiBold,
  FrauncesBold: Fraunces_700Bold,
  DMSans: DMSans_400Regular,
  DMSansMedium: DMSans_500Medium,
  DMSansBold: DMSans_700Bold,
} as const;
