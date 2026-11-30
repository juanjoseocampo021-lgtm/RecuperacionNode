# PROMPT.md — Cómo construí `versos-ia`

## A. Declaración

**Usé IA: sí.** La usé como apoyo para generar y revisar el código, y luego fui ajustando y
entendiendo cada parte. No pegué claves reales en ningún prompt.

## B. Herramienta y modelo

- Herramienta: **opencode** (asistente de programación en la terminal).
- Modelo: **deepseek-v4.1-flash-free**.

## C. Prompt inicial (literal)

```text
Actúa como un instructor de Node.js para principiantes del SENA.
Quiero construir un programa de consola llamado "versos-ia".

CONTEXTO: solo conozco estos temas: process.argv, módulos con require,
el módulo nativo fs (writeFileSync, readFileSync, existsSync, mkdirSync),
path, npm (init, install, scripts), el paquete object-hash, variables de
entorno con .env y process.loadEnvFile, async/await con try/catch y el fetch
nativo de Node.

OBJETIVO:
1. Recibir por parámetros una situación, un mundo y 3 sentimientos, y
   guardarlos en un objeto JSON en data/mundo_<id>.json.
2. Leer ese JSON y enviarlo con fetch a la API de un modelo de lenguaje para
   que escriba un verso literario corto (máximo 200 caracteres). Guardarlo en
   versos/mundo_<id>.txt.
3. Enviar ese verso con fetch a la API de un modelo de texto a voz y guardar
   el audio (bytes) en audios/mundo_<id>.wav.

RESTRICCIONES:
- No uses dotenv, axios, SDK de proveedores, librerías de audio, readline,
  commander ni frameworks.
- Código simple, con comentarios en español numerados ("paso 1", "paso 2"...).
- Las API keys se leen del archivo .env y nunca se escriben en el código.
- Si el .txt o el audio ya existen, no vuelvas a llamar a las APIs.
- Divide el código en src/index.js, src/mundo.js, src/verso.js y src/voz.js.
- Usa CommonJS (require / module.exports) en todo el proyecto.

SERVICIOS: texto con Groq (modelo openai/gpt-oss-20b, URL
https://api.groq.com/openai/v1/chat/completions); voz con Cloudflare Workers AI
(modelo @cf/deepgram/aura-2-es, voz aquila, encoding linear16, container wav).
El verso debe ir en español (VERSO_IDIOMA=español).

FORMA DE RESPONDER: dame un archivo a la vez, explica cada bloque en 2 líneas
y no uses nada que no esté en el CONTEXTO.
```

## D. Prompts siguientes y qué hice con las respuestas

**1. "Genera `src/mundo.js` con las validaciones (5 argumentos, vacíos y sentimientos
distintos) y el id con object-hash sin incluir creadoEn."**
La IA propuso validar con `Set` y usar encadenamiento opcional. Cambié el `Set` por
`map` + `indexOf` + `some` porque `Set` no lo vimos en clase, y dejé el hash solo con
`{ situacion, mundo, sentimientos }`.

**2. "Ahora `src/verso.js`: mensaje de sistema que pida un verso de 2 a 4 líneas en
español, máximo 180 caracteres, sin markdown; valida vacío y recorta a 200."**
La respuesta traía bien el `fetch`, el `AbortSignal.timeout(30000)` y la validación. Le
agregué la traducción de estados HTTP a mensajes en español y comprobé que el mensaje de
usuario fuera `JSON.stringify(mundo)`.

**3. "Genera `src/voz.js` para Cloudflare Aura-2, guardando los bytes del WAV."**
La IA devolvía el audio con `arrayBuffer`. Añadí el caso en que Cloudflare responde
`application/json` con el audio en base64 (`Buffer.from(base64, 'base64')`) y la validación
de la marca `RIFF` y de bytes vacíos.

**4. "Genera `src/index.js` que orqueste los tres pasos, lea el JSON desde el archivo y no
repita llamadas si el .txt o el .wav ya existen."**
La IA propuso la estructura con `main()` y `try/catch`. Agregué `cargarEnv()` con
`process.loadEnvFile` y `exigirVariables()` para avisar si faltan variables antes de cada
API, sin exponer la clave.

**5. "Ayúdame a probar sin claves reales: quiero ver validaciones y la reutilización de
archivos."**
La IA sugirió ejecutar con argumentos inválidos y luego crear un `.txt` y un `.wav` de
prueba para comprobar que no se llaman las APIs. Verifiqué que el id fuera el mismo en dos
ejecuciones y que los mensajes de los pasos coincidieran con los del enunciado.

## E. Cambios que hice yo (y por qué)

1. **Quité `Set`** de la validación de sentimientos repetidos y usé `map` + `indexOf` +
   `some`, porque `Set` no estaba entre las herramientas vistas en clase.
2. **Evité el encadenamiento opcional (`?.`)** en la lectura de `choices[0]`, porque el
   material de clase usa accesos directos y validaciones con `&&`.
3. **Agregué `exigirVariables()`** en `index.js` para que, si falta una clave en `.env`, el
   programa explique qué copiar en vez de fallar con un `TypeError` de `fetch`.
4. **Ajusté la detección del servicio de voz por la URL** (`cloudflare.com`), para que el
   cuerpo de la petición fuera el correcto (`text`/`speaker` en Cloudflare y
   `input`/`voice`/`response_format` en Groq).
5. **No guardé el audio con `'utf-8'`**: se escribe el `Buffer` tal cual para no dañar el
   WAV.

## F. Una línea que no entendía al principio

```js
const bytes = Buffer.from(await respuesta.arrayBuffer());
```

La entiendo así: `fetch` guarda el cuerpo de la respuesta como datos binarios y
`respuesta.arrayBuffer()` los entrega en un formato de bajo nivel. `Buffer.from(...)` los
convierte en un `Buffer` de Node, que es lo que `fs.writeFileSync` necesita para escribir
los bytes del audio sin dañarlos. Es el proceso inverso a leer un audio con
`readFileSync`, que también devuelve un `Buffer`.

## G. Un error y cómo lo resolví

Al ejecutar con una clave de ejemplo, el programa mostró:

```text
Paso 1: mundo guardado en data/mundo_62ed257a.json
La API key no es válida. Revisa tu archivo .env.
```

Era un **401** porque la clave del `.env` era un texto de ejemplo. Lo resolví leyendo el
estado HTTP en el `catch` y mostrando un mensaje claro en español, y entendí que para la
prueba real debo poner mi clave de Groq. También probé a propósito una URL mal escrita y
`fetch` lanzó un `TypeError`, que el programa convierte en
"No se pudo conectar. Revisa tu internet o la URL.".
