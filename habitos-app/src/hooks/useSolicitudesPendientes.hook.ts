import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";

import { obtenerSolicitudesPendientes } from "@/services";

// Cuenta lo que espera respuesta: solicitudes de amistad y toques sin ver.
//
// Vive en hooks/ y no dentro de una pagina porque lo usan Inicio, para el
// globo del avatar, y Perfil, para el del boton de Amigos.
//
// Se relee cada vez que la pantalla vuelve al frente. Sin sondeo: el aviso
// puede tardar hasta el siguiente foco y eso es suficiente; sondear cada pocos
// segundos gastaria bateria y cuota del plan.
export const useSolicitudesPendientes = () => {
  const [total, setTotal] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let activo = true;

      const consultar = async (): Promise<void> => {
        try {
          const pendientes = await obtenerSolicitudesPendientes();

          if (activo) {
            // Un solo globo para las dos cosas: solicitudes y toques sin ver.
            // `toques` puede faltar contra una API vieja.
            setTotal(pendientes.total + (pendientes.toques ?? 0));
          }
        } catch {
          // Un fallo aqui no merece molestar: el globo simplemente no aparece.
        }
      };

      void consultar();

      return () => {
        activo = false;
      };
    }, [])
  );

  return total;
};
