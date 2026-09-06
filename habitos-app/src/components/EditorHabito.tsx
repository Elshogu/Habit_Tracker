import { Pressable } from "react-native";
import {
  FadeInDown,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";

import { colorDeHabito, IconoHabito } from "@/components/IconoHabito";
import type { HabitoElegido } from "@/models";
import {
  CampoTexto,
  CeldaIcono,
  EditorEncabezado,
  EditorEtiqueta,
  EditorFilaSeleccion,
  EditorTarjeta,
  HoraCelda,
  HoraRejilla,
  HoraTexto,
  PrivadoCasilla,
  PrivadoFila,
  PrivadoMarca,
  PrivadoNota,
  PrivadoTextos,
  PrivadoTitulo,
  PuntoColor,
  theme,
} from "@/styled-components";

const RESORTE = { damping: 14, stiffness: 190 } as const;

// De 5 a 23. Antes de las cinco de la manana un recordatorio diario no es un
// recordatorio, es una alarma.
const HORAS = Array.from({ length: 19 }, (_, i) => String(i + 5).padStart(2, "0") + ":00");

const IconoSeleccionable = ({
  nombre,
  activo,
  color,
  onPress,
}: {
  nombre: string;
  activo: boolean;
  color: string;
  onPress: () => void;
}) => {
  const estilo = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(activo ? 1.08 : 1, RESORTE) }],
  }));

  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      <CeldaIcono activa={activo} style={estilo}>
        <IconoHabito
          nombre={nombre}
          color={activo ? color : theme.colors.textMuted}
          tamano={24}
        />
      </CeldaIcono>
    </Pressable>
  );
};

const ColorSeleccionable = ({
  clave,
  activo,
  onPress,
}: {
  clave: string;
  activo: boolean;
  onPress: () => void;
}) => {
  const estilo = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(activo ? 1.15 : 1, RESORTE) }],
  }));

  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      <PuntoColor tono={colorDeHabito(clave)} activa={activo} style={estilo} />
    </Pressable>
  );
};

export interface EditorHabitoProps {
  readonly valor: HabitoElegido;
  readonly onChange: (valor: HabitoElegido) => void;
  readonly iconos: readonly string[];
  readonly colores: readonly string[];
  readonly etiqueta: string;
  readonly permitePrivado?: boolean;
  readonly indiceEntrada?: number;
  readonly derecha?: React.ReactNode;
}

// Vive en components/ y no en un feature porque la usan el onboarding, el
// cierre de mes y el perfil. Duplicarla lleva a tres criterios distintos.
export const EditorHabito = ({
  valor,
  onChange,
  iconos,
  colores,
  etiqueta,
  permitePrivado = false,
  indiceEntrada = 0,
  derecha,
}: EditorHabitoProps) => (
  <EditorTarjeta entering={FadeInDown.delay(indiceEntrada * 70).duration(260)}>
    <EditorEncabezado>
      <EditorEtiqueta>{etiqueta}</EditorEtiqueta>
      {derecha}
    </EditorEncabezado>

    <CampoTexto
      value={valor.nombre}
      onChangeText={(nombre: string) => onChange({ ...valor, nombre })}
      placeholder="Tomar 2 litros de agua"
      placeholderTextColor={theme.colors.textMuted}
      maxLength={40}
    />

    <EditorFilaSeleccion>
      {iconos.map((icono) => (
        <IconoSeleccionable
          key={icono}
          nombre={icono}
          activo={icono === valor.icono}
          color={colorDeHabito(valor.color)}
          onPress={() => onChange({ ...valor, icono })}
        />
      ))}
    </EditorFilaSeleccion>

    <EditorFilaSeleccion>
      {colores.map((color) => (
        <ColorSeleccionable
          key={color}
          clave={color}
          activo={color === valor.color}
          onPress={() => onChange({ ...valor, color })}
        />
      ))}
    </EditorFilaSeleccion>

    {permitePrivado ? (
      <>
        <EditorEtiqueta>Recordatorio</EditorEtiqueta>
        <HoraRejilla>
          <HoraCelda
            activa={!valor.recordatorio}
            onPress={() => onChange({ ...valor, recordatorio: null })}
          >
            <HoraTexto activa={!valor.recordatorio}>Sin aviso</HoraTexto>
          </HoraCelda>

          {HORAS.map((hora) => (
            <HoraCelda
              key={hora}
              activa={valor.recordatorio === hora}
              onPress={() => onChange({ ...valor, recordatorio: hora })}
            >
              <HoraTexto activa={valor.recordatorio === hora}>{hora}</HoraTexto>
            </HoraCelda>
          ))}
        </HoraRejilla>
      </>
    ) : null}

    {permitePrivado ? (
      <PrivadoFila
        onPress={() => onChange({ ...valor, privado: !valor.privado })}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: valor.privado === true }}
      >
        <PrivadoCasilla activa={valor.privado === true}>
          {valor.privado ? <PrivadoMarca>✓</PrivadoMarca> : null}
        </PrivadoCasilla>
        <PrivadoTextos>
          <PrivadoTitulo>Meta privada</PrivadoTitulo>
          <PrivadoNota>
            Solo tu la ves. No aparece ante tus amigos, pero su racha sigue
            contando para tus emblemas.
          </PrivadoNota>
        </PrivadoTextos>
      </PrivadoFila>
    ) : null}
  </EditorTarjeta>
);
