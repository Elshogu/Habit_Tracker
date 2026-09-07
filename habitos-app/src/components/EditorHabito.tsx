import { Pressable } from "react-native";
import {
  FadeInDown,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { useTheme } from "styled-components/native";

import { IconoHabito, useColorDeHabito } from "@/components/IconoHabito";
import { FRECUENCIA_DIARIA } from "@/models";
import type { Frecuencia, ModoFrecuencia, HabitoElegido } from "@/models";
import {
  CampoTexto,
  CeldaIcono,
  EditorEncabezado,
  EditorEtiqueta,
  EditorFilaSeleccion,
  DiaCelda,
  DiaTexto,
  EditorTarjeta,
  ModoCelda,
  ModoFila,
  ModoTexto,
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
} from "@/styled-components";

const RESORTE = { damping: 14, stiffness: 190 } as const;

// De 5 a 23. Antes de las cinco de la manana un recordatorio diario no es un
// recordatorio, es una alarma.
// getUTCDay usa 0 para domingo, asi que la fila arranca en domingo aunque se
// lea de lunes a domingo. Se reordena al pintar.
const DIAS = [
  { valor: 1, letra: "L" },
  { valor: 2, letra: "M" },
  { valor: 3, letra: "X" },
  { valor: 4, letra: "J" },
  { valor: 5, letra: "V" },
  { valor: 6, letra: "S" },
  { valor: 0, letra: "D" },
] as const;

const MODOS: readonly { valor: ModoFrecuencia; texto: string }[] = [
  { valor: "diario", texto: "Diario" },
  { valor: "diasSemana", texto: "Dias fijos" },
  { valor: "vecesSemana", texto: "N por semana" },
];

// De 5 a 23. Antes de las cinco de la manana un recordatorio diario no es un
// recordatorio, es una alarma.
const HORAS = Array.from({ length: 19 }, (_, i) => String(i + 5).padStart(2, "0"));

// De cinco en cinco. La hora en punto es justo cuando suenan los avisos de
// todas las demas apps, asi que conviene poder correrse unos minutos.
const MINUTOS = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0"));

const partesDe = (recordatorio: string | null): { hora: string; minuto: string } => {
  const [hora, minuto] = (recordatorio ?? "").split(":");

  return { hora: hora ?? "", minuto: minuto ?? "" };
};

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
  const { colors } = useTheme();
  const estilo = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(activo ? 1.08 : 1, RESORTE) }],
  }));

  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      <CeldaIcono activa={activo} style={estilo}>
        <IconoHabito
          nombre={nombre}
          color={activo ? color : colors.textMuted}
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
  const colorDeHabito = useColorDeHabito();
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
  /** Muestra frecuencia, recordatorio y la casilla de privado. */
  readonly mostrarAjustes?: boolean;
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
  mostrarAjustes = false,
  indiceEntrada = 0,
  derecha,
}: EditorHabitoProps) => {
  const { colors } = useTheme();
  const colorDeHabito = useColorDeHabito();
  const frecuencia = valor.frecuencia ?? FRECUENCIA_DIARIA;
  const partes = partesDe(valor.recordatorio ?? null);

  // Al cambiar de modo se limpian los campos del anterior: si no, un habito
  // que fue de dias fijos arrastraria esos dias al pasar a N por semana.
  const cambiarModo = (modo: ModoFrecuencia): void => {
    const nueva: Frecuencia =
      modo === "diasSemana"
        ? { modo, diasSemana: [1, 3, 5], vecesPorSemana: 0 }
        : modo === "vecesSemana"
          ? { modo, diasSemana: [], vecesPorSemana: 3 }
          : FRECUENCIA_DIARIA;

    onChange({ ...valor, frecuencia: nueva });
  };

  // Nunca se queda sin ningun dia: el backend lo rechazaria y el usuario se
  // quedaria sin poder guardar sin saber por que.
  const alternarDia = (dia: number): void => {
    const actuales = frecuencia.diasSemana;
    const siguientes = actuales.includes(dia)
      ? actuales.filter((cada) => cada !== dia)
      : [...actuales, dia];

    if (siguientes.length === 0) {
      return;
    }

    onChange({ ...valor, frecuencia: { ...frecuencia, diasSemana: siguientes } });
  };

  return (
  <EditorTarjeta entering={FadeInDown.delay(indiceEntrada * 70).duration(260)}>
    <EditorEncabezado>
      <EditorEtiqueta>{etiqueta}</EditorEtiqueta>
      {derecha}
    </EditorEncabezado>

    <CampoTexto
      value={valor.nombre}
      onChangeText={(nombre: string) => onChange({ ...valor, nombre })}
      placeholder="Tomar 2 litros de agua"
      placeholderTextColor={colors.textMuted}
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

    {mostrarAjustes ? (
      <>
        <EditorEtiqueta>Cada cuanto</EditorEtiqueta>
        <ModoFila>
          {MODOS.map((modo) => (
            <ModoCelda
              key={modo.valor}
              activa={frecuencia.modo === modo.valor}
              onPress={() => cambiarModo(modo.valor)}
            >
              <ModoTexto activa={frecuencia.modo === modo.valor}>
                {modo.texto}
              </ModoTexto>
            </ModoCelda>
          ))}
        </ModoFila>

        {frecuencia.modo === "diasSemana" ? (
          <EditorFilaSeleccion>
            {DIAS.map((dia) => (
              <DiaCelda
                key={dia.valor}
                activa={frecuencia.diasSemana.includes(dia.valor)}
                onPress={() => alternarDia(dia.valor)}
              >
                <DiaTexto activa={frecuencia.diasSemana.includes(dia.valor)}>
                  {dia.letra}
                </DiaTexto>
              </DiaCelda>
            ))}
          </EditorFilaSeleccion>
        ) : null}

        {frecuencia.modo === "vecesSemana" ? (
          <EditorFilaSeleccion>
            {[1, 2, 3, 4, 5, 6, 7].map((veces) => (
              <DiaCelda
                key={veces}
                activa={frecuencia.vecesPorSemana === veces}
                onPress={() =>
                  onChange({
                    ...valor,
                    frecuencia: { ...frecuencia, vecesPorSemana: veces },
                  })
                }
              >
                <DiaTexto activa={frecuencia.vecesPorSemana === veces}>
                  {veces}
                </DiaTexto>
              </DiaCelda>
            ))}
          </EditorFilaSeleccion>
        ) : null}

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
              activa={partes.hora === hora}
              onPress={() =>
                onChange({
                  ...valor,
                  // Al elegir hora por primera vez se asume en punto; el minuto
                  // se afina abajo. Sin esto habria que tocar dos filas para
                  // dejar cualquier aviso puesto.
                  recordatorio: `${hora}:${partes.minuto || "00"}`,
                })
              }
            >
              <HoraTexto activa={partes.hora === hora}>{hora}</HoraTexto>
            </HoraCelda>
          ))}
        </HoraRejilla>

        {valor.recordatorio ? (
          <>
            <EditorEtiqueta>Minutos</EditorEtiqueta>
            <HoraRejilla>
              {MINUTOS.map((minuto) => (
                <HoraCelda
                  key={minuto}
                  activa={partes.minuto === minuto}
                  onPress={() =>
                    onChange({
                      ...valor,
                      recordatorio: `${partes.hora || "08"}:${minuto}`,
                    })
                  }
                >
                  <HoraTexto activa={partes.minuto === minuto}>
                    :{minuto}
                  </HoraTexto>
                </HoraCelda>
              ))}
            </HoraRejilla>
          </>
        ) : null}
      </>
    ) : null}

    {mostrarAjustes ? (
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
};
