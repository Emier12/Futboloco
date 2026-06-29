# ⚽ FÚTBOL·IA — Centro de Análisis Futbolístico con IA

Aplicación web **standalone** de análisis futbolístico inspirada en FBref, pero con
**análisis táctico interpretativo generado por IA** y **recomendaciones de apuestas
razonadas**. Usa la API de Anthropic (Claude) con **búsqueda web en tiempo real** para
obtener datos actuales de partidos, equipos y jugadores.

No depende de Claude.ai: es una app Next.js que ejecutas localmente o despliegas en
Vercel/Netlify con **tu propia API key**.

> ⚠️ **Juego responsable.** Las recomendaciones de apuesta son un análisis informativo
> generado por IA, **no** una predicción garantizada. Apostar conlleva riesgo de pérdida.
> Solo para mayores de 18 años. Si el juego es un problema para ti, busca ayuda
> (España: **900 200 225** · jugarbien.es).

---

## ✨ Módulos

| Módulo | Ruta | Qué hace |
| --- | --- | --- |
| **1. Analizador de Partidos** | `/partido` | Forma reciente, estadísticas comparadas (goles, posesión, tiros, xG/xGA), bajas y contexto, lectura táctica, H2H y recomendación de apuesta con apuestas agrupadas por confianza (alta/media/baja) + combinadas. |
| **2. Choque de Estilos** | `/choque-estilos` | Perfil táctico de dos equipos (posesión, PPDA, pressing…), radar comparativo, tabla de métricas y conclusión de "¿quién impone su estilo?". |
| **3. Comparador de Jugadores** | `/comparar-jugadores` | Compara 2-3 jugadores por categorías (ofensivo, defensivo, disciplina, creación) con radar y veredicto del scout. Datos por 90'. |
| **4. Ficha Individual** | `/ficha` | Scouting report de un jugador o equipo: datos generales, stats de temporada, forma, fortalezas/debilidades y contexto de mercado. |
| **5. Tendencias por Liga** | `/tendencias` | Rachas por mercado (over de goles, BTTS, portería a cero…) con **dos fuentes**: **IA** (búsqueda web + detección de cruces de doble tendencia que enlazan al Módulo 1) o **Datos reales** (porcentajes deterministas calculados de resultados de football-data.co.uk, gratis y sin alucinaciones). Caché manual en disco. |
| **6. Dashboard** | `/` | Buscador central, accesos a todos los módulos y favoritos guardados. |
| **Base de Datos** | `/datos` | Dos fuentes reales con caché en disco y botón de actualizar: **API-Football** (en vivo, clasificación + resultados + próximos partidos que enlazan al Analizador; requiere key gratis) y **football-data.co.uk** (datos abiertos sin key: clasificación calculada + tendencias deterministas de mercado over/BTTS/portería a cero). |

### 🔗 La función estrella: doble confirmación

En **Tendencias** (`/tendencias`), si dos equipos que cumplen el filtro se enfrentan
próximamente, aparece un botón **"Analizar este partido"** que abre el Módulo 1 con el
contexto de la tendencia precargado. El análisis indica entonces si la lectura táctica
**refuerza** (doble confirmación), es ambigua (señales mixtas) o **contradice** la
tendencia estadística.

---

## 🛠️ Stack

- **Next.js 14** (App Router) + **React 18** + **TypeScript**
- **Tailwind CSS** (tema oscuro "centro de mando de analista")
- **Anthropic SDK** (`@anthropic-ai/sdk`) — modelo `claude-sonnet-4-6` con la tool
  `web_search_20250305`
- **recharts** (radares) · **lucide-react** (iconos)
- API key **solo en el servidor** (API Routes de Next.js); nunca llega al cliente
- Persistencia local de favoritos en **localStorage**
- Caché de tendencias en **disco** (`data/trends-cache/`)

---

## 🚀 Instalación

### 1. Requisitos
- **Node.js 18.17+** (recomendado 20+)
- Una cuenta en [console.anthropic.com](https://console.anthropic.com)

### 2. Instala dependencias
```bash
npm install
```

### 3. Configura tu API key
1. Entra en [console.anthropic.com](https://console.anthropic.com) → **Settings → API Keys**.
2. Crea una key nueva (empieza por `sk-ant-...`).
3. Copia la plantilla de entorno y pega tu key:
   ```bash
   cp .env.local.example .env.local
   ```
   Edita `.env.local`:
   ```env
   ANTHROPIC_API_KEY=sk-ant-tu_api_key_real_aqui
   ```

> 🔒 `.env.local` está en `.gitignore`. **Nunca** lo subas a git ni compartas tu key.
> Si crees que tu key se ha expuesto, **revócala** en la consola y genera una nueva.

### 4. Arranca en desarrollo
```bash
npm run dev
```
Abre [http://localhost:3000](http://localhost:3000).

### 5. Build de producción
```bash
npm run build
npm start
```

---

## ⚙️ Variables de entorno

Solo `ANTHROPIC_API_KEY` es obligatoria. Las demás tienen valores por defecto.

| Variable | Por defecto | Descripción |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | — | **Obligatoria.** Tu key de Anthropic. |
| `ANTHROPIC_MODEL` | `claude-sonnet-4-6` | Modelo de Claude a usar. |
| `MAX_WEB_SEARCHES` | `6` | Tope de búsquedas web por análisis cuando una ruta no define el suyo (controla coste). |
| `RATE_LIMIT_MAX` | `8` | Máximo de peticiones por ventana e IP. |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Duración de la ventana de rate limit (ms). |
| `API_FOOTBALL_KEY` | — | Opcional. Key gratis de [dashboard.api-football.com](https://dashboard.api-football.com) para el módulo **/datos**. Sin ella, el resto de la app funciona igual. El plan gratuito se limita a temporadas **2022–2024** (archivo histórico); para la temporada actual usa la fuente “Datos abiertos” (football-data.co.uk). |

---

## 💸 Costes de API (importante)

Cada análisis hace **una o varias llamadas** a la API de Anthropic **con búsqueda web
activada**, lo cual **consume créditos de tu cuenta**. Un análisis típico usa entre
**5 y 10 búsquedas web** más los tokens de entrada/salida. Cada respuesta muestra al pie
las **fuentes consultadas**, el **número de búsquedas** y el **uso de tokens** para que
controles el gasto.

Para limitar costes:
- El **Módulo 5 (Tendencias) no busca automáticamente**: solo se actualiza al pulsar
  **"Actualizar datos"**, y guarda el resultado en caché en disco.
- Ajusta `MAX_WEB_SEARCHES` a la baja.
- Mantén el **rate limiting** activado.

Consulta precios actuales en [anthropic.com/pricing](https://www.anthropic.com/pricing).

---

## 🗂️ Estructura del proyecto

```
app/
  page.tsx                 # Dashboard (buscador central + módulos + favoritos)
  partido/                 # Módulo 1
  choque-estilos/          # Módulo 2
  comparar-jugadores/      # Módulo 3
  ficha/                   # Módulo 4
  tendencias/              # Módulo 5
  api/
    analyze-match/         # Módulo 1 (acepta trendContext → trendCheck)
    team-style/            # Módulo 2
    compare-players/       # Módulo 3
    scout/                 # Módulo 4
    trends/                # Módulo 5 (GET caché · POST refresca + escribe caché)
components/                # UI, charts, y vistas por módulo
lib/
  anthropic.ts             # Cliente Claude + parseo de web_search
  handler.ts               # Wrapper común (rate limit + JSON + respuesta)
  json.ts                  # Extracción robusta de JSON
  ratelimit.ts             # Rate limiting en memoria por IP
  trendsCache.ts           # Caché en disco del Módulo 5
  useAnalysis.ts           # Hook cliente para los módulos
  useShortlist.ts          # Favoritos en localStorage
  types.ts                 # Tipos compartidos API/frontend
data/trends-cache/         # Caché JSON de tendencias (ignorada por git)
```

---

## 🧠 Cómo funciona

1. El **frontend** envía la consulta a una **API Route** interna (`/api/...`).
2. La ruta construye un **prompt de sistema específico** del módulo (con esquema JSON
   estricto) y llama a Claude con la tool `web_search`.
3. Claude **busca en internet**, recopila datos reales y responde en **JSON estructurado**.
4. La ruta extrae el JSON de forma robusta y lo devuelve como `{ data, meta }`.
5. El frontend lo **renderiza** en tarjetas, tablas y radares.

**Transparencia y honestidad de datos:** los prompts obligan a usar `null` cuando un dato
no se verifica (en vez de inventarlo) y a marcar `dataAvailable: false` si no hay
información suficiente. Cada análisis avisa de que los datos provienen de búsqueda en
tiempo real y pueden no coincidir con bases verificadas como FBref.

---

## ☁️ Despliegue

### Vercel (recomendado)
1. Sube el repo a GitHub (sin `.env.local`).
2. Importa el proyecto en [vercel.com](https://vercel.com).
3. En **Settings → Environment Variables** añade `ANTHROPIC_API_KEY` (y las opcionales
   que quieras).
4. Deploy.

> **Nota sobre la caché del Módulo 5 en serverless:** el sistema de archivos de Vercel es
> de solo lectura salvo `/tmp`. La app **degrada con elegancia**: si no puede escribir la
> caché en disco, muestra los datos igualmente y avisa de que no se guardarán entre
> recargas. Para caché persistente en producción, considera un store externo (KV/Redis).
> En local funciona sin limitaciones.

### Netlify / otros
Funciona en cualquier plataforma que soporte Next.js 14 App Router con funciones de
servidor. Define `ANTHROPIC_API_KEY` en las variables de entorno del proyecto.

---

## ⚠️ Limitaciones y avisos

- **No es una base de datos verificada.** Los datos los obtiene la IA por búsqueda web en
  tiempo real y **pueden variar según la fuente o contener errores**.
- **El rate limiting es en memoria**: en serverless con múltiples instancias el límite es
  por instancia. Para algo robusto, usa un store compartido.
- Las **recomendaciones de apuesta son informativas**, no consejo financiero. Juega con
  responsabilidad.

---

## 📄 Licencia

Proyecto de uso personal/educativo. Revisa los términos de uso de la API de Anthropic y de
las fuentes consultadas.
