"use client"

const ITEMS: { abrev: string; nombre: string }[] = [
  { abrev: "S", nombre: "Sujeto" },
  { abrev: "P.V.", nombre: "Predicado Verbal" },
  { abrev: "N", nombre: "Núcleo del Sujeto" },
  { abrev: "N.V.", nombre: "Núcleo Verbal" },
  { abrev: "M.D.", nombre: "Modificador Directo" },
  { abrev: "M.I.", nombre: "Modificador Indirecto" },
  { abrev: "O.D.", nombre: "Objeto Directo" },
  { abrev: "O.I.", nombre: "Objeto Indirecto" },
  { abrev: "C.C.", nombre: "Complemento Circunstancial" },
  { abrev: "P.S.O.", nombre: "Predicativo Subjetivo Obligatorio" },
  { abrev: "S.T.", nombre: "Sujeto Tácito" },
  { abrev: "nx", nombre: "Nexo" },
]

export function Leyenda() {
  return (
    <div className="mt-8 rounded-xl border border-border bg-card p-6">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Referencias</h3>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
        {ITEMS.map((it) => (
          <li key={it.abrev} className="flex items-center gap-2 text-sm">
            <span
              className="inline-flex min-w-[3rem] justify-center rounded border-2 px-1.5 py-0.5 text-xs font-semibold"
              style={{ borderColor: "var(--pick)", color: "var(--pick)" }}
            >
              {it.abrev}
            </span>
            <span className="text-foreground">{it.nombre}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
