"use client"

import { useState } from "react"
import { ArrowLeft, ArrowRight, Moon, Sun } from "lucide-react"
import { analizarOracion, type Resultado } from "@/lib/analisis-sintactico"
import { DiagramaAnalisis } from "@/components/diagrama-analisis"
import { Leyenda } from "@/components/leyenda"

type Tema = "claro" | "oscuro"

const COLORES: { nombre: string; valor: string }[] = [
  { nombre: "amarillo", valor: "#eab308" },
  { nombre: "rojo", valor: "#dc2626" },
  { nombre: "azul", valor: "#2563eb" },
  { nombre: "verde", valor: "#16a34a" },
  { nombre: "violeta", valor: "#7c3aed" },
]

export function AnalizadorSintactico() {
  const [tema, setTema] = useState<Tema>("claro")
  const [color, setColor] = useState(COLORES[2].valor) // azul por defecto
  const [oracion, setOracion] = useState("")
  const [resultado, setResultado] = useState<Resultado | null>(null)

  function analizar() {
    if (!oracion.trim()) return
    setResultado(analizarOracion(oracion))
  }

  function reiniciar() {
    setResultado(null)
    setOracion("")
  }

  return (
    <div
      className={`${tema === "oscuro" ? "dark" : ""} min-h-screen bg-background text-foreground transition-colors`}
      style={{ ["--pick" as string]: color }}
    >
      {/* Barra de controles arriba a la izquierda */}
      <header className="flex flex-col gap-4 border-b border-border px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-3">
          {resultado && (
            <button
              onClick={reiniciar}
              className="inline-flex w-fit items-center gap-1.5 rounded-md border-2 px-2.5 py-1 text-xs font-medium transition-colors hover:opacity-80"
              style={{ borderColor: "var(--pick)", color: "var(--pick)" }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Analizar otra oración
            </button>
          )}

          {/* Cambiar tono */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Cambiar tono</span>
            <div className="flex gap-2">
              <button
                onClick={() => setTema("claro")}
                aria-pressed={tema === "claro"}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  tema === "claro" ? "text-background" : "border-border text-foreground hover:bg-muted"
                }`}
                style={tema === "claro" ? { backgroundColor: "var(--pick)", borderColor: "var(--pick)" } : undefined}
              >
                <Sun className="h-3.5 w-3.5" /> Claro
              </button>
              <button
                onClick={() => setTema("oscuro")}
                aria-pressed={tema === "oscuro"}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  tema === "oscuro" ? "text-background" : "border-border text-foreground hover:bg-muted"
                }`}
                style={tema === "oscuro" ? { backgroundColor: "var(--pick)", borderColor: "var(--pick)" } : undefined}
              >
                <Moon className="h-3.5 w-3.5" /> Oscuro
              </button>
            </div>
          </div>

          {/* Colores seleccionables */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Colores seleccionables
            </span>
            <div className="flex gap-2">
              {COLORES.map((c) => (
                <button
                  key={c.nombre}
                  onClick={() => setColor(c.valor)}
                  aria-label={`Color ${c.nombre}`}
                  aria-pressed={color === c.valor}
                  className="h-6 w-6 rounded-full transition-transform hover:scale-110"
                  style={{
                    backgroundColor: c.valor,
                    outline: color === c.valor ? `2px solid var(--foreground)` : "none",
                    outlineOffset: "2px",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col items-center px-5 py-10 sm:py-16">
        {!resultado ? (
          <section className="flex w-full max-w-2xl flex-col items-center text-center">
            <h1 className="text-balance text-3xl font-bold sm:text-4xl">¡Hola! Bienvenida/o al Analizador Sintáctico</h1>
            <p className="mt-3 text-pretty text-muted-foreground">
              Soy tu profe de Lengua y Literatura digital. Escribí una oración y la separo en sujeto, predicado y todas
              sus funciones.
            </p>

            <label htmlFor="oracion" className="mt-10 text-lg font-medium">
              ¿Qué oración necesitás analizar?
            </label>
            <div className="mt-4 flex w-full items-center gap-2">
              <input
                id="oracion"
                value={oracion}
                onChange={(e) => setOracion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") analizar()
                }}
                placeholder="Ej.: El gato negro duerme en el sofá."
                className="flex-1 rounded-lg border-2 bg-card px-4 py-3 text-base outline-none transition-colors placeholder:text-muted-foreground focus:border-[var(--pick)]"
                style={{ borderColor: "var(--border)" }}
              />
              <button
                onClick={analizar}
                aria-label="Analizar oración"
                className="inline-flex h-[52px] items-center justify-center gap-1.5 rounded-lg px-5 font-semibold text-background transition-opacity hover:opacity-90"
                style={{ backgroundColor: "var(--pick)" }}
              >
                Enter
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Presioná Enter o el botón para analizar.</p>
          </section>
        ) : (
          <section className="w-full">
            <p className="mb-2 text-sm text-muted-foreground">Oración analizada:</p>
            <h2 className="mb-8 text-balance text-2xl font-bold">{oracion}</h2>

            {resultado.mensaje && resultado.tokens.length > 0 && (
              <p className="mb-6 rounded-md border border-border bg-muted px-4 py-2 text-sm text-muted-foreground">
                {resultado.mensaje}
              </p>
            )}

            <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
              <DiagramaAnalisis resultado={resultado} />
            </div>

            <Leyenda />
          </section>
        )}
      </main>
    </div>
  )
}
