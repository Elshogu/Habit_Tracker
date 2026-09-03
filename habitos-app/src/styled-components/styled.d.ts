import "styled-components/native";

import type { AppTheme } from "@/styled-components/theme";

declare module "styled-components/native" {
  // eslint-disable-next-line @typescript-eslint/no-empty-interface
  export interface DefaultTheme extends AppTheme {}
}
