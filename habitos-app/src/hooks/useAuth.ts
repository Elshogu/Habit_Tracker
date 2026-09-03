import { useContext } from "react";

import { AuthContext, type AuthContextValue } from "@/contexts/Auth.context";

export const useAuth = (): AuthContextValue => {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error("useAuth se uso fuera de AuthProvider");
  }

  return contexto;
};
