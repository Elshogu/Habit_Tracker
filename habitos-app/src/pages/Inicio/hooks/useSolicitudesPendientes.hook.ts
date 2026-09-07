import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";

import { obtenerSolicitudesPendientes } from "@/services";

// Se relee cada vez que la pantalla vuelve al frente. Sin sondeo: el aviso
// puede tardar hasta el siguiente foco y eso es suficiente para una solicitud
// de amistad; sondear cada pocos segundos gastaria bateria y cuota del plan.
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
