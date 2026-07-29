// Analizador sintáctico heurístico para oraciones en español.
// Pensado como herramienta de apoyo para clases de Lengua y Literatura de secundaria.
// No es un parser perfecto: aplica reglas y diccionarios para aproximar el análisis.

export type ClasePalabra =
  | "artículo"
  | "sustantivo"
  | "verbo"
  | "adjetivo"
  | "adverbio"
  | "preposición"
  | "pronombre"
  | "conjunción"
  | "determinante"
  | "desconocido"

export interface Token {
  texto: string
  clase: ClasePalabra
}

export interface Segmento {
  etiqueta: string
  abreviatura: string
  inicio: number // índice de palabra (incluido)
  fin: number // índice de palabra (incluido)
}

export interface Resultado {
  tokens: Token[]
  // Capas de constituyentes, de arriba (más general) hacia abajo (más específico)
  capaOracion: Segmento[]
  capaFunciones: Segmento[]
  tipoOracion: string
  sujetoTacito: string | null
  esValida: boolean
  mensaje?: string
}

// ----------------------- Diccionarios -----------------------

const ARTICULOS = new Set([
  "el", "la", "los", "las", "un", "una", "unos", "unas", "lo", "al", "del",
])

const PREPOSICIONES = new Set([
  "a", "ante", "bajo", "cabe", "con", "contra", "de", "desde", "durante",
  "en", "entre", "hacia", "hasta", "mediante", "para", "por", "según",
  "sin", "so", "sobre", "tras", "versus", "vía",
])

const CONJUNCIONES = new Set([
  "y", "e", "o", "u", "pero", "sino", "aunque", "porque", "pues", "ni",
  "que", "mas", "conque", "luego", "mientras", "cuando", "como", "si",
])

const PRON_SUJETO = new Set([
  "yo", "tú", "vos", "él", "ella", "usted", "nosotros", "nosotras",
  "vosotros", "vosotras", "ellos", "ellas", "ustedes",
])

const PRON_ATONOS = new Set([
  "me", "te", "se", "nos", "os", "le", "les", "lo", "la", "los", "las",
])

const DETERMINANTES = new Set([
  "mi", "mis", "tu", "tus", "su", "sus", "nuestro", "nuestra", "nuestros",
  "nuestras", "vuestro", "vuestra", "vuestros", "vuestras", "este", "esta",
  "estos", "estas", "ese", "esa", "esos", "esas", "aquel", "aquella",
  "aquellos", "aquellas", "esto", "eso", "aquello", "cada", "todo", "toda",
  "todos", "todas", "alguno", "alguna", "algunos", "algunas", "ningún",
  "ninguno", "ninguna", "algún", "otro", "otra", "otros", "otras", "mucho",
  "mucha", "muchos", "muchas", "poco", "poca", "pocos", "pocas", "varios",
  "varias", "cierto", "cierta", "ciertos", "ciertas", "tanto", "tanta",
  "tantos", "tantas", "cuyo", "cuya", "cuyos", "cuyas", "dos", "tres",
  "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "primer",
  "primera", "segundo", "segunda",
])

const ADVERBIOS = new Set([
  "no", "sí", "muy", "más", "menos", "ya", "también", "tampoco", "siempre",
  "nunca", "jamás", "aquí", "allí", "ahí", "acá", "allá", "hoy", "ayer",
  "mañana", "bien", "mal", "así", "ahora", "luego", "después", "antes",
  "demasiado", "casi", "tan", "apenas", "quizá", "quizás", "acaso",
  "solamente", "solo", "sólo", "incluso", "encima", "debajo", "delante",
  "detrás", "cerca", "lejos", "arriba", "abajo", "dentro", "fuera", "temprano",
  "tarde", "pronto", "despacio", "deprisa", "rápidamente", "lentamente",
  "felizmente", "claramente",
])

// Verbos irregulares / formas frecuentes muy usadas (finitas)
const VERBOS_FRECUENTES = new Set([
  "es", "son", "soy", "eres", "somos", "sois", "era", "eran", "eras",
  "éramos", "fue", "fueron", "fui", "fuiste", "fuimos", "será", "serán",
  "sería", "serían", "sea", "sean",
  "está", "están", "estoy", "estás", "estamos", "estáis", "estaba",
  "estaban", "estuvo", "estuvieron", "estará", "estarán",
  "hay", "había", "habrá", "ha", "han", "he", "has", "hemos", "habéis",
  "tiene", "tienen", "tengo", "tienes", "tenemos", "tenía", "tenían",
  "tuvo", "tuvieron", "tendrá", "tendrán",
  "hace", "hacen", "hago", "haces", "hacemos", "hacía", "hacían", "hizo",
  "hicieron", "hará", "harán",
  "va", "van", "voy", "vas", "vamos", "iba", "iban", "fue", "irá", "irán",
  "ve", "ven", "veo", "ves", "vemos", "veía", "veían", "vio", "vieron",
  "da", "dan", "doy", "das", "damos", "daba", "daban", "dio", "dieron",
  "dice", "dicen", "digo", "dices", "decimos", "decía", "dijeron", "dijo",
  "puede", "pueden", "puedo", "puedes", "podemos", "podía", "pudo", "pudieron",
  "quiere", "quieren", "quiero", "quieres", "queremos", "quería", "quiso",
  "sabe", "saben", "sé", "sabes", "sabemos", "sabía", "supo",
  "viene", "vienen", "vengo", "vienes", "venimos", "venía", "vino", "vinieron",
  "pone", "ponen", "pongo", "pones", "ponemos", "puso", "pusieron",
  "sale", "salen", "salgo", "sales", "salimos", "salió", "salieron",
  "llega", "llegan", "llegó", "llegaron", "queda", "quedan", "quedó",
  // Verbos regulares de uso muy común (3ª persona y otras formas)
  "duerme", "duermen", "duermo", "duermes", "dormimos",
  "come", "comen", "como", "comes", "comemos", "comió", "comieron",
  "corre", "corren", "corro", "corres", "corremos", "corrió", "corrieron",
  "vive", "viven", "vivo", "vives", "vivimos", "vivió", "vivieron",
  "habla", "hablan", "hablo", "hablas", "hablamos", "habló", "hablaron",
  "canta", "cantan", "canto", "cantas", "cantamos", "cantó", "cantaron",
  "camina", "caminan", "caminó", "caminaron", "juega", "juegan", "jugó",
  "estudia", "estudian", "estudió", "estudiaron", "trabaja", "trabajan",
  "trabajó", "mira", "miran", "miró", "miraron", "escucha", "escuchan",
  "lee", "leen", "leyó", "leyeron", "leo", "lees", "leemos",
  "abre", "abren", "abrió", "abrieron", "cierra", "cierran", "cerró",
  "compra", "compran", "compró", "compraron", "vende", "venden", "vendió",
  "escribe", "escriben", "escribió", "escribieron", "lleva", "llevan", "llevó",
  "trae", "traen", "trajo", "trajeron", "busca", "buscan", "buscó",
  "encuentra", "encuentran", "encontró", "piensa", "piensan", "pensó",
  "necesita", "necesitan", "necesitó", "usa", "usan", "usó", "ayuda",
  "ayudan", "ayudó", "ama", "aman", "amó", "espera", "esperan", "esperó",
  "entra", "entran", "entró", "regresa", "regresan", "regresó", "vuelve",
  "vuelven", "volvió", "sube", "suben", "subió", "baja", "bajan", "bajó",
  "rompe", "rompen", "rompió", "toma", "toman", "tomó", "deja", "dejan",
  "dejó", "pierde", "pierden", "perdió", "gana", "ganan", "ganó", "juega",
  "siente", "sienten", "sintió", "muere", "mueren", "murió", "nace", "nacen",
  "nació", "crece", "crecen", "creció", "cae", "caen", "cayó", "cocina",
  "cocinan", "cocinó", "limpia", "limpian", "limpió", "pinta", "pintan",
  "pintó", "viaja", "viajan", "viajó", "baila", "bailan", "bailó", "salta",
  "saltan", "saltó", "nada", "nadan", "nadó", "ladra", "ladran", "ladró",
  "maúlla", "maúllan", "vuela", "vuelan", "voló",
])

// Verbos copulativos (núcleo + predicativo)
const VERBOS_COPULATIVOS = new Set([
  "es", "son", "soy", "eres", "somos", "sois", "era", "eran", "eras",
  "éramos", "fue", "fueron", "fui", "fuiste", "fuimos", "será", "serán",
  "sería", "serían", "sea", "sean",
  "está", "están", "estoy", "estás", "estamos", "estáis", "estaba",
  "estaban", "estuvo", "estuvieron", "estará", "estarán",
  "parece", "parecen", "parecía", "parecían", "pareció", "parecieron",
  "semeja", "semejan",
])

// ----------------------- Tokenización -----------------------

function tokenizar(texto: string): string[] {
  const limpio = texto.replace(/[¿¡]/g, " ")
  const matches = limpio.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]+/g)
  return matches ?? []
}

// ----------------------- Clasificación de palabras -----------------------

function pareceVerbo(palabra: string): boolean {
  const p = palabra.toLowerCase()
  if (VERBOS_FRECUENTES.has(p)) return true
  // Infinitivos
  if (/(ar|er|ir)$/.test(p) && p.length > 3) {
    // pero evitar sustantivos comunes terminados en -ar/-er/-ir; heurística simple
    if (!ARTICULOS.has(p) && !PREPOSICIONES.has(p)) return /(ar|er|ir)$/.test(p)
  }
  // Gerundios y participios
  if (/(ando|iendo|yendo)$/.test(p)) return true
  if (/(ado|ido)$/.test(p) && p.length > 4) return true
  // Terminaciones de formas conjugadas frecuentes
  if (
    /(amos|emos|imos|áis|éis|aban|ían|aron|ieron|aría|ería|iría|aré|eré|iré|arán|erán|irán|aste|iste|abas|ías|aba|ase|iese|are|en|an)$/.test(
      p,
    ) &&
    p.length > 4
  ) {
    return true
  }
  return false
}

function clasificar(palabra: string): ClasePalabra {
  const p = palabra.toLowerCase()
  if (ARTICULOS.has(p)) return "artículo"
  if (PREPOSICIONES.has(p) && p !== "para") return "preposición"
  if (p === "para") return "preposición"
  if (CONJUNCIONES.has(p)) return "conjunción"
  if (PRON_SUJETO.has(p)) return "pronombre"
  if (PRON_ATONOS.has(p)) return "pronombre"
  if (DETERMINANTES.has(p)) return "determinante"
  if (ADVERBIOS.has(p)) return "adverbio"
  if (VERBOS_FRECUENTES.has(p)) return "verbo"
  if (/mente$/.test(p)) return "adverbio"
  if (pareceVerbo(p)) return "verbo"
  // Adjetivos: terminaciones frecuentes
  if (/(oso|osa|osos|osas|ble|bles|ico|ica|icos|icas|ante|ente|ivo|iva)$/.test(p)) return "adjetivo"
  // Por defecto, palabra de contenido -> sustantivo
  return "sustantivo"
}

// ----------------------- Análisis -----------------------

function esCopulativo(p: string): boolean {
  return VERBOS_COPULATIVOS.has(p.toLowerCase())
}

function pronombreTacito(verbo: string): string {
  const p = verbo.toLowerCase()
  if (/(o)$/.test(p) && !/(ado|ido|ando|iendo)$/.test(p)) return "yo"
  if (/(amos|emos|imos)$/.test(p)) return "nosotros/nosotras"
  if (/(as|es|aste|iste|ías|abas)$/.test(p)) return "tú"
  if (/(an|en|aron|ieron|aban|ían|arán|erán)$/.test(p)) return "ellos/ellas/ustedes"
  return "él/ella/usted"
}

export function analizarOracion(texto: string): Resultado {
  const palabras = tokenizar(texto)
  const tokens: Token[] = palabras.map((w) => ({ texto: w, clase: clasificar(w) }))

  if (tokens.length === 0) {
    return {
      tokens: [],
      capaOracion: [],
      capaFunciones: [],
      tipoOracion: "",
      sujetoTacito: null,
      esValida: false,
      mensaje: "Escribí una oración para analizar.",
    }
  }

  // Buscar el verbo núcleo (primer verbo finito)
  let idxVerbo = tokens.findIndex((t) => t.clase === "verbo")

  // Fallback: si no se halló verbo, intentar detección morfológica relajada.
  // Buscamos una palabra (no función) terminada en vocal típica de conjugación,
  // preferentemente después de la primera palabra de contenido.
  if (idxVerbo === -1) {
    for (let i = tokens.length - 1; i >= 0; i--) {
      const c = tokens[i].clase
      if (c === "sustantivo" || c === "adjetivo") {
        const p = tokens[i].texto.toLowerCase()
        if (/(a|e|an|en|ó|ía|aba)$/.test(p) && p.length > 3 && i > 0) {
          tokens[i].clase = "verbo"
          idxVerbo = i
          break
        }
      }
    }
  }

  if (idxVerbo === -1) {
    // Oración sin verbo -> unimembre / construcción nominal
    return {
      tokens,
      capaOracion: [
        { etiqueta: "Oración Unimembre", abreviatura: "O.U.", inicio: 0, fin: tokens.length - 1 },
      ],
      capaFunciones: [],
      tipoOracion: "Oración Unimembre (no se reconoció un verbo conjugado)",
      sujetoTacito: null,
      esValida: true,
      mensaje:
        "No se detectó un verbo conjugado, por lo que se interpreta como oración unimembre o frase nominal.",
    }
  }

  const capaFunciones: Segmento[] = []

  // ---- Sujeto: palabras antes del verbo (descartando clíticos / adverbios iniciales) ----
  let sujetoInicio = 0
  let sujetoFin = idxVerbo - 1

  // Quitar adverbios y pronombres átonos iniciales del sujeto (pasan al predicado)
  while (
    sujetoInicio <= sujetoFin &&
    (tokens[sujetoInicio].clase === "adverbio" ||
      PRON_ATONOS.has(tokens[sujetoInicio].texto.toLowerCase()))
  ) {
    sujetoInicio++
  }

  const hayUnSujetoExpreso = sujetoFin >= sujetoInicio
  let sujetoTacito: string | null = null

  const capaOracion: Segmento[] = []

  if (hayUnSujetoExpreso) {
    capaOracion.push({
      etiqueta: "Sujeto",
      abreviatura: "S",
      inicio: sujetoInicio,
      fin: sujetoFin,
    })
    analizarSujeto(tokens, sujetoInicio, sujetoFin, capaFunciones)
  } else {
    sujetoTacito = pronombreTacito(tokens[idxVerbo].texto)
  }

  // ---- Predicado: desde el primer elemento del predicado hasta el final ----
  const predicadoInicio = hayUnSujetoExpreso ? sujetoFin + 1 : 0
  const predicadoFin = tokens.length - 1

  capaOracion.push({
    etiqueta: "Predicado Verbal",
    abreviatura: "P.V.",
    inicio: predicadoInicio,
    fin: predicadoFin,
  })

  analizarPredicado(tokens, predicadoInicio, idxVerbo, predicadoFin, capaFunciones)

  const tipoOracion = hayUnSujetoExpreso
    ? "Oración Bimembre · Sujeto Expreso"
    : `Oración Bimembre · Sujeto Tácito (${sujetoTacito})`

  return {
    tokens,
    capaOracion,
    capaFunciones,
    tipoOracion,
    sujetoTacito,
    esValida: true,
  }
}

// Analiza el sintagma nominal sujeto
function analizarSujeto(tokens: Token[], inicio: number, fin: number, out: Segmento[]) {
  // Núcleo: último sustantivo o pronombre del tramo
  let idxNucleo = -1
  for (let i = inicio; i <= fin; i++) {
    if (tokens[i].clase === "sustantivo" || tokens[i].clase === "pronombre") {
      idxNucleo = i
    }
  }
  if (idxNucleo === -1) idxNucleo = fin

  // Modificador directo: artículos/determinantes/adjetivos contiguos al núcleo
  for (let i = inicio; i <= fin; i++) {
    if (i === idxNucleo) {
      out.push({
        etiqueta: "Núcleo del Sujeto",
        abreviatura: "N",
        inicio: i,
        fin: i,
      })
      continue
    }
    const c = tokens[i].clase
    if (c === "artículo" || c === "determinante" || c === "adjetivo" || c === "adverbio") {
      out.push({ etiqueta: "Modificador Directo", abreviatura: "M.D.", inicio: i, fin: i })
    } else if (c === "preposición") {
      // Complemento del nombre (preposición + término hasta fin del tramo)
      out.push({ etiqueta: "Modificador Indirecto", abreviatura: "M.I.", inicio: i, fin })
      break
    }
  }
}

interface Chunk {
  inicio: number
  fin: number
  tipo: "nominal" | "preposicional" | "adverbial" | "nexo"
  prep?: string
}

function trozarPredicado(tokens: Token[], desde: number, fin: number): Chunk[] {
  const chunks: Chunk[] = []
  let i = desde
  while (i <= fin) {
    const c = tokens[i].clase
    if (c === "conjunción") {
      chunks.push({ inicio: i, fin: i, tipo: "nexo" })
      i++
    } else if (c === "preposición") {
      const start = i
      i++
      while (i <= fin && tokens[i].clase !== "preposición" && tokens[i].clase !== "conjunción") i++
      chunks.push({ inicio: start, fin: i - 1, tipo: "preposicional", prep: tokens[start].texto.toLowerCase() })
    } else if (c === "adverbio") {
      chunks.push({ inicio: i, fin: i, tipo: "adverbial" })
      i++
    } else {
      const start = i
      while (
        i <= fin &&
        tokens[i].clase !== "preposición" &&
        tokens[i].clase !== "conjunción" &&
        tokens[i].clase !== "adverbio"
      )
        i++
      chunks.push({ inicio: start, fin: i - 1, tipo: "nominal" })
    }
  }
  return chunks
}

function analizarPredicado(
  tokens: Token[],
  inicio: number,
  idxVerbo: number,
  fin: number,
  out: Segmento[],
) {
  // Clíticos antes del verbo dentro del predicado
  for (let i = inicio; i < idxVerbo; i++) {
    out.push({ etiqueta: "Objeto (pronombre átono)", abreviatura: "O.D./O.I.", inicio: i, fin: i })
  }

  // Núcleo verbal
  out.push({ etiqueta: "Núcleo Verbal", abreviatura: "N.V.", inicio: idxVerbo, fin: idxVerbo })

  const copul = esCopulativo(tokens[idxVerbo].texto)
  const chunks = trozarPredicado(tokens, idxVerbo + 1, fin)

  let yaHayOD = false
  let predicativoHecho = false

  for (const ch of chunks) {
    if (ch.tipo === "nexo") {
      out.push({ etiqueta: "Nexo", abreviatura: "nx", inicio: ch.inicio, fin: ch.fin })
      continue
    }

    if (copul && !predicativoHecho && (ch.tipo === "nominal" || ch.tipo === "adverbial")) {
      out.push({
        etiqueta: "Predicativo Subjetivo Obligatorio",
        abreviatura: "P.S.O.",
        inicio: ch.inicio,
        fin: ch.fin,
      })
      predicativoHecho = true
      continue
    }

    if (ch.tipo === "adverbial") {
      out.push({
        etiqueta: "Complemento Circunstancial",
        abreviatura: "C.C.",
        inicio: ch.inicio,
        fin: ch.fin,
      })
      continue
    }

    if (ch.tipo === "nominal") {
      if (!yaHayOD && !copul) {
        out.push({ etiqueta: "Objeto Directo", abreviatura: "O.D.", inicio: ch.inicio, fin: ch.fin })
        yaHayOD = true
      } else {
        out.push({
          etiqueta: "Complemento Circunstancial",
          abreviatura: "C.C.",
          inicio: ch.inicio,
          fin: ch.fin,
        })
      }
      continue
    }

    if (ch.tipo === "preposicional") {
      if (ch.prep === "a") {
        out.push({ etiqueta: "Objeto Indirecto", abreviatura: "O.I.", inicio: ch.inicio, fin: ch.fin })
      } else {
        out.push({
          etiqueta: clasificarCircunstancial(tokens, ch),
          abreviatura: "C.C.",
          inicio: ch.inicio,
          fin: ch.fin,
        })
      }
    }
  }
}

const LUGAR = new Set(["en", "sobre", "bajo", "tras", "hacia", "desde", "hasta", "entre", "ante"])
const TIEMPO_PALABRAS = new Set([
  "hoy", "ayer", "mañana", "tarde", "noche", "lunes", "martes", "miércoles",
  "jueves", "viernes", "sábado", "domingo", "año", "años", "día", "días",
  "hora", "horas", "semana", "mes", "siempre", "nunca",
])

function clasificarCircunstancial(tokens: Token[], ch: Chunk): string {
  const palabras = tokens.slice(ch.inicio, ch.fin + 1).map((t) => t.texto.toLowerCase())
  if (palabras.some((w) => TIEMPO_PALABRAS.has(w))) return "Complemento Circunstancial de Tiempo"
  if (ch.prep === "con") return "Complemento Circunstancial de Compañía/Instrumento"
  if (ch.prep === "por") return "Complemento Circunstancial de Causa"
  if (ch.prep === "para") return "Complemento Circunstancial de Finalidad"
  if (ch.prep && LUGAR.has(ch.prep)) return "Complemento Circunstancial de Lugar"
  return "Complemento Circunstancial"
}
