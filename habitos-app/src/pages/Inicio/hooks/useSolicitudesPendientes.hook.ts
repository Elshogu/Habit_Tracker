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
          const { total: pendientes } = await obtenerSolicitudesPendientes();

          if (activo) {
            setTotal(pendientes);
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
