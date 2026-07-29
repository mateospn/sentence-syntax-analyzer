"use client"

import type { Resultado, ClasePalabra } from "@/lib/analisis-sintactico"

// Etiquetas cortas para la clase de palabra mostrada bajo cada término
const ABREV_CLASE: Record<ClasePalabra, string> = {
  artículo: "art.",
  sustantivo: "sust.",
  verbo: "verbo",
  adjetivo: "adj.",
  adverbio: "adv.",
  preposición: "prep.",
  pronombre: "pron.",
  conjunción: "conj.",
  determinante: "det.",
  desconocido: "?",
}

interface Props {
  resultado: Resultado
}

export function DiagramaAnalisis({ resultado }: Props) {
  const { tokens, capaOracion, capaFunciones, tipoOracion, sujetoTacito } = resultado
  const n = tokens.length

  if (n === 0) return null

  const gridStyle = {
    gridTemplateColumns: `repeat(${n}, auto)`,
  } as React.CSSProperties

  return (
    <div className="w-full overflow-x-auto pb-4">
      <div className="mx-auto inline-block min-w-full">
        {/* Tipo de oración */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded-full border-2 px-3 py-1 font-medium" style={{ borderColor: "var(--pick)" }}>
            {tipoOracion}
          </span>
        </div>

        <div className="grid items-end gap-x-3" style={gridStyle}>
          {/* Capa 1 (fila 1): Sujeto / Predicado */}
          {capaOracion.map((seg, i) => (
            <Corchete
              key={`o-${i}`}
              colStart={seg.inicio + 1}
              colEnd={seg.fin + 2}
              row={1}
              etiqueta={seg.etiqueta}
              abreviatura={seg.abreviatura}
              enfasis
            />
          ))}

          {/* Capa 2 (fila 2): Funciones sintácticas */}
          {capaFunciones.map((seg, i) => (
            <Corchete
              key={`f-${i}`}
              colStart={seg.inicio + 1}
              colEnd={seg.fin + 2}
              row={2}
              etiqueta={seg.etiqueta}
              abreviatura={seg.abreviatura}
            />
          ))}

          {/* Capa 3 (fila 3): las palabras */}
          {tokens.map((t, i) => (
            <div
              key={`w-${i}`}
              className="px-1 pt-3 text-center text-lg font-semibold leading-tight"
              style={{ gridColumn: `${i + 1} / ${i + 2}`, gridRow: 3 }}
            >
              {t.texto}
            </div>
          ))}

          {/* Capa 4 (fila 4): clase de palabra */}
          {tokens.map((t, i) => (
            <div
              key={`c-${i}`}
              className="px-1 text-center text-[11px] uppercase tracking-wide text-muted-foreground"
              style={{ gridColumn: `${i + 1} / ${i + 2}`, gridRow: 4 }}
            >
              {ABREV_CLASE[t.clase]}
            </div>
          ))}
        </div>

        {sujetoTacito && (
          <p className="mt-6 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Sujeto Tácito (S.T.):</span> el sujeto no aparece escrito;
            se deduce del verbo y equivale a{" "}
            <span className="font-medium" style={{ color: "var(--pick)" }}>
              {sujetoTacito}
            </span>
            .
          </p>
        )}
      </div>
    </div>
  )
}

function Corchete({
  colStart,
  colEnd,
  row,
  etiqueta,
  abreviatura,
  enfasis,
}: {
  colStart: number
  colEnd: number
  row: number
  etiqueta: string
  abreviatura: string
  enfasis?: boolean
}) {
  return (
    <div
      className="flex flex-col items-center justify-end px-1 pb-1"
      style={{ gridColumn: `${colStart} / ${colEnd}`, gridRow: row }}
    >
      <span
        className={`mb-1 text-center font-medium leading-tight ${enfasis ? "text-sm" : "text-xs"}`}
        style={{ color: "var(--pick)" }}
      >
        {etiqueta}
        <span className="ml-1 opacity-70">({abreviatura})</span>
      </span>
      {/* corchete que abraza hacia abajo */}
      <div
        className="w-full rounded-t-md"
        style={{
          height: enfasis ? 14 : 10,
          borderTopWidth: enfasis ? 3 : 2,
          borderLeftWidth: enfasis ? 3 : 2,
          borderRightWidth: enfasis ? 3 : 2,
          borderColor: "var(--pick)",
          borderStyle: "solid",
        }}
      />
    </div>
  )
}
