// src/verso.js
// Módulo encargado de pedir el verso al modelo de lenguaje y de
// guardar/leer el archivo .txt (Sesiones 0, 4 y 5).

const fs = require('fs');
const path = require('path');

// Límite que admite el servicio de voz.
const LIMITE_CARACTERES = 200;

// Traduce un estado HTTP a un mensaje claro en español (sin mostrar la clave).
function crearErrorHttp(status, retryAfter) {
  let mensaje;

  if (status === 401 || status === 403) {
    mensaje = 'La API key no es válida. Revisa tu archivo .env.';
  } else if (status === 402 || status === 429) {
    mensaje = retryAfter
      ? `Superaste el límite gratuito. Espera un momento (retry-after: ${retryAfter}).`
      : 'Superaste el límite gratuito. Espera un momento (revisa el encabezado retry-after si existe).';
  } else if (status === 404 || status === 410) {
    mensaje = 'El modelo o la URL no existen. Revisa tu configuración.';
  } else if (status === 400) {
    mensaje =
      'El servicio rechazó la petición. Revisa el modelo, la voz o que el verso no supere los 200 caracteres.';
  } else {
    mensaje = `El servicio de texto respondió con un error (estado ${status}).`;
  }

  const error = new Error(mensaje);
  error.status = status;
  return error;
}

// Mensaje de sistema que le indica al modelo cómo debe escribir el verso.
function mensajeSistema(idioma) {
  return (
    `Eres un poeta. Escribe UN SOLO verso literario de 2 a 4 líneas en ${idioma}. ` +
    'Debe ser poesía, no una explicación ni un cuento. ' +
    'Máximo 180 caracteres en total, contando espacios y saltos de línea. ' +
    'Evoca la situación y el mundo con imágenes y metáforas. ' +
    'Expresa los 3 sentimientos con imágenes, sin nombrarlos como una lista. ' +
    'No incluyas título, markdown, comillas, corchetes, emojis ni notas aclaratorias. ' +
    'Responde únicamente con el verso.'
  );
}

// paso 1: consultar el modelo de texto y devolver el verso limpio.
async function escribirVerso(mundo) {
  const apiKey = process.env.TEXTO_API_KEY;
  const url = process.env.TEXTO_URL;
  const modelo = process.env.TEXTO_MODELO;
  const idioma = process.env.VERSO_IDIOMA || 'español';

  const cuerpo = {
    model: modelo,
    messages: [
      { role: 'system', content: mensajeSistema(idioma) },
      { role: 'user', content: JSON.stringify(mundo) },
    ],
  };

  // paso 2: hacer la petición con fetch nativo y un timeout de 30 segundos.
  const respuesta = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(cuerpo),
    signal: AbortSignal.timeout(30000),
  });

  // paso 3: revisar que la respuesta sea correcta.
  if (!respuesta.ok) {
    throw crearErrorHttp(respuesta.status, respuesta.headers.get('retry-after'));
  }

  const datos = await respuesta.json();
  const eleccion = datos && datos.choices && datos.choices[0];
  const contenido = eleccion && eleccion.message && eleccion.message.content;

  // paso 4: validar que llegó texto.
  if (!contenido || contenido.trim() === '') {
    throw new Error('El modelo de texto devolvió una respuesta vacía. Intenta de nuevo.');
  }

  let verso = contenido.trim();

  // paso 5: recortar si supera el límite del servicio de voz.
  if (verso.length > LIMITE_CARACTERES) {
    const corte = verso.lastIndexOf('\n', LIMITE_CARACTERES);
    verso = corte > 0 ? verso.slice(0, corte) : verso.slice(0, LIMITE_CARACTERES);
    console.warn(
      `Aviso: el verso superaba los ${LIMITE_CARACTERES} caracteres y fue recortado.`
    );
  }

  return verso;
}

// paso 6: ruta del verso dentro de versos/.
function rutaVerso(id) {
  return path.join(__dirname, '..', 'versos', `mundo_${id}.txt`);
}

// paso 7: guardar el verso en versos/mundo_<id>.txt.
function guardarVerso(id, verso) {
  const carpeta = path.join(__dirname, '..', 'versos');
  fs.mkdirSync(carpeta, { recursive: true });
  const ruta = rutaVerso(id);
  fs.writeFileSync(ruta, verso);
  return ruta;
}

// paso 8: leer el verso guardado para enviarlo al modelo de voz.
function leerVerso(ruta) {
  return fs.readFileSync(ruta, 'utf-8').trim();
}

module.exports = { escribirVerso, guardarVerso, leerVerso, rutaVerso };
