# versos-ia

Programa de consola que crea versos para **mundos imaginarios** y los convierte en audio.
Recibe una situación, un mundo y tres sentimientos, guarda el mundo en un JSON, pide un
verso a un modelo de lenguaje y luego convierte ese verso en voz con un modelo de texto a
audio.

Taller integrador de Node.js (SENA) · Sesiones 0 a 5.

## ¿Qué hace?

1. Recibe por parámetros una **situación**, un **mundo** y **3 sentimientos**.
2. Los valida y guarda en `data/mundo_<id>.json`.
3. Vuelve a leer ese JSON y se lo envía a un modelo de lenguaje para que escriba un verso
   literario corto. El verso se guarda en `versos/mundo_<id>.txt`.
4. Envía el verso a un modelo de voz y guarda el audio en `audios/mundo_<id>.wav`.
5. Si el `.txt` o el `.wav` ya existen, **no vuelve a llamar a las APIs** (ahorra cuota).

## Requisitos

- Node.js **20.12 o superior** (`node -v`). En este proyecto se probó con Node 24.
- npm y Git.
- Cuentas gratuitas en los servicios elegidos (ver abajo).
- Un reproductor de audio que abra archivos `.wav`.

## Servicios gratuitos usados

| Uso | Servicio | Modelo / voz |
| --- | --- | --- |
| Texto | **Groq** | `openai/gpt-oss-20b` |
| Voz | **Cloudflare Workers AI** | `@cf/deepgram/aura-2-es` (voz `aquila`) |

Enlaces:

- Groq · claves: <https://console.groq.com/keys>
- Groq · modelos: <https://console.groq.com/docs/models>
- Groq · límites: <https://console.groq.com/docs/rate-limits>
- Cloudflare · modelo Aura-2 en español: <https://developers.cloudflare.com/workers-ai/models/aura-2-es/>
- Cloudflare · API REST y token: <https://developers.cloudflare.com/workers-ai/get-started/rest-api/>
- Cloudflare · precios y cuota: <https://developers.cloudflare.com/workers-ai/platform/pricing/>

Con esta combinación el verso se escribe en **español** (`VERSO_IDIOMA=español`) para que
coincida con el idioma de la voz.

## Configuración

1. Clona el repositorio y entra en la carpeta:

   ```bash
   git clone https://github.com/juanjoseocampo021-lgtm/RecuperacionNode.git versos-ia
   cd versos-ia
   ```

2. Instala la única dependencia externa (`object-hash`):

   ```bash
   npm install
   ```

3. Copia el archivo de ejemplo y completa tus claves:

   ```bash
   copy .env.example .env      # Windows
   # cp .env.example .env      # Linux / macOS
   ```

4. Edita `.env` con tus datos:

   ```env
   TEXTO_API_KEY=tu_clave_de_groq
   TEXTO_URL=https://api.groq.com/openai/v1/chat/completions
   TEXTO_MODELO=openai/gpt-oss-20b
   VOZ_API_KEY=tu_token_de_cloudflare
   VOZ_URL=https://api.cloudflare.com/client/v4/accounts/TU_ACCOUNT_ID/ai/run/@cf/deepgram/aura-2-es
   VOZ_NOMBRE=aquila
   VERSO_IDIOMA=español
   ```

   Para Cloudflare necesitas el **Account ID** y un **token** con acceso a Workers AI.
   La URL de voz lleva el Account ID y el modelo dentro de la misma URL.

> **Nunca** subas el archivo `.env` a Git. Ya está en `.gitignore`.

## Uso

Las comillas son obligatorias para que la situación y el mundo lleguen como un solo
argumento. El doble guion `--` permite pasar argumentos a `npm start`.

```bash
npm start -- "Una tormenta eléctrica amenaza la ciudad flotante" "Aerópolis, un archipiélago de islas que flotan sobre las nubes" nostalgia miedo esperanza
```

Salida esperada la primera vez:

```text
Paso 1: mundo guardado en data/mundo_62ed257a.json
Paso 2: verso guardado en versos/mundo_62ed257a.txt
Paso 3: audio guardado en audios/mundo_62ed257a.wav
Listo. Escucha la carpeta audios/
```

Si ejecutas el mismo comando otra vez, se reutilizan los archivos:

```text
Paso 1: mundo guardado en data/mundo_62ed257a.json
Paso 2: el verso ya existía, no se llamó al modelo de texto.
Paso 3: el audio ya existía, no se llamó al modelo de voz.
Listo. Escucha la carpeta audios/
```

## Estructura del proyecto

```text
versos-ia/
├── src/
│   ├── index.js     # orquesta los pasos 1 a 3 y maneja los errores
│   ├── mundo.js     # valida argumentos, crea el objeto y guarda/lee el JSON
│   ├── verso.js     # consulta el modelo de lenguaje y guarda/lee el .txt
│   └── voz.js       # consulta el modelo de voz y guarda el .wav
├── data/            # JSON de cada mundo (no se versiona)
├── versos/          # versos en .txt (no se versiona)
├── audios/          # audios .wav (no se versiona)
├── evidencias/      # capturas y registros de pruebas
├── .env             # tus claves (NO se versiona)
├── .env.example     # nombres de variables sin claves reales
├── .gitignore
├── package.json
├── PROMPT.md        # declaración del uso de IA
└── README.md
```

## Cómo funciona el id

El `id` son los primeros 8 caracteres del hash de `object-hash` calculado sobre
`{ situacion, mundo, sentimientos }`. **No** se incluye `creadoEn`, así que los mismos datos
producen siempre el mismo id y los archivos se pueden reutilizar.

## Manejo de errores

El programa traduce los errores técnicos a mensajes claros en español:

| Situación | Mensaje |
| --- | --- |
| Estado 401 o 403 | La API key no es válida. Revisa tu archivo .env. |
| Estado 402 o 429 | Superaste el límite gratuito. Espera un momento. |
| Estado 404 o 410 | El modelo o la URL no existen. Revisa tu configuración. |
| Estado 400 | El servicio rechazó la petición. Revisa el modelo, la voz o el largo del verso. |
| Sin conexión / URL mal escrita | No se pudo conectar. Revisa tu internet o la URL. |
| Timeout | El servicio tardó demasiado en responder. |

Si un paso falla, los archivos de los pasos anteriores se conservan y el programa termina
con `process.exitCode = 1`.

## Experimento obligatorio: `npm publish --dry-run`

Con el `.gitignore` presente, npm lo usa para excluir archivos (no hay `.npmignore`).
El listado del paquete **no** incluye `.env`, `data/`, `versos/` ni `audios/`.

Al renombrar temporalmente `.gitignore` a `.gitignore.off`, npm deja de tener reglas de
exclusión y el `.env` **aparece** en la lista de archivos que se publicarían. Esto es
peligroso porque el paquete quedaría publicado con tus claves y cualquier persona podría
leerlas. Por eso el `.gitignore` debe existir siempre y `.env` nunca debe versionarse ni
publicarse. Después del experimento se restauró el nombre `.gitignore`.

Las capturas de ambos resultados están en `evidencias/`.

## Preguntas de reflexión

**¿Por qué el id se calcula sin la fecha? ¿Qué pasaría si la incluyeras?**
Porque el id debe depender solo de los datos del mundo. Si incluyera `creadoEn`, el hash
cambiaría en cada ejecución y se crearían archivos nuevos siempre, sin poder reutilizar el
verso ni el audio. Además se gastaría la cuota gratuita en cada intento.

**¿Por qué el idioma del verso debe coincidir con el idioma de la voz?**
Porque el modelo de voz pronuncia el texto con las reglas fonéticas de su idioma. Un verso
en español leído por una voz en inglés suena con acento extraño y muchas palabras se
vuelven ininteligibles, porque la voz interpreta las letras como si fueran inglesas.

**¿Qué diferencia hay entre una respuesta JSON de texto y una respuesta con los bytes de un audio? ¿Qué es base64?**
El JSON es texto (UTF-8) con datos estructurados. El audio es binario: una secuencia de
bytes que no representa caracteres. Base64 es una forma de convertir esos bytes binarios en
texto ASCII para poder enviarlos dentro de un JSON; al recibirlo se recupera con
`Buffer.from(textoBase64, 'base64')`.

**¿Qué pasaría si guardas el audio con 'utf-8'? ¿Por qué?**
El archivo quedaría dañado y no se reproduciría. Al pasar `'utf-8'`, `writeFileSync` intenta
interpretar y recodificar los bytes como texto, y los bytes binarios del audio se alteran.
Los bytes deben guardarse tal cual, sin indicar codificación.

**¿Qué pasos consumen cuota gratuita y cómo evitaste repetirlos?**
Consumen cuota la llamada al modelo de texto (Paso 2) y la llamada al modelo de voz
(Paso 3). Se evitan repitiéndolas solo si el `.txt` o el `.wav` ya existen, usando
`fs.existsSync` antes de cada llamada. El Paso 1 (guardar el JSON) no consume cuota.

**Si usaste IA: ¿qué fue lo más difícil de pedirle y qué parte tuviste que corregir tú?**
Lo más difícil fue que respetara solo las herramientas vistas en clase y el formato exacto
del verso. Toqué corregir el uso de `Set` y del encadenamiento opcional por alternativas
más básicas, y ajustar la lectura del audio cuando Cloudflare responde en JSON con base64.

## Evidencias

En la carpeta `evidencias/` están los registros de las pruebas y la lista de capturas
requeridas. Los audios de los dos mundos se copian allí después de ejecutar el programa
con claves reales.

## Autor

Juan José Ocampo · SENA · Ficha 3406211 / 3406204

## Licencia

MIT
