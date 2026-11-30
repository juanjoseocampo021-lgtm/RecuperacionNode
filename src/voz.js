// src/voz.js
// Módulo encargado de pedir el audio al modelo de voz y de guardar
// los bytes en audios/ (Sesiones 4 y 5).

const fs = require('fs');
const path = require('path');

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
    mensaje = `El servicio de voz respondió con un error (estado ${status}).`;
  }

  const error = new Error(mensaje);
  error.status = status;
  return error;
}

// paso 1: consultar el modelo de voz y devolver los bytes del audio.
async function generarVoz(verso) {
  const apiKey = process.env.VOZ_API_KEY;
  const url = process.env.VOZ_URL;
  const nombreVoz = process.env.VOZ_NOMBRE;
  const modelo = process.env.VOZ_MODELO;

  // Cloudflare y Groq piden cuerpos distintos; se detecta por la URL.
  const esCloudflare = url.includes('cloudflare.com');
  let cuerpo;

  if (esCloudflare) {
    cuerpo = {
      text: verso,
      speaker: nombreVoz,
      encoding: 'linear16',
      container: 'wav',
    };
  } else {
    cuerpo = {
      model: modelo,
      input: verso,
      voice: nombreVoz,
      response_format: 'wav',
    };
  }

  // paso 2: hacer la petición con fetch nativo y un timeout de 60 segundos.
  const respuesta = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(cuerpo),
    signal: AbortSignal.timeout(60000),
  });

  // paso 3: revisar que la respuesta sea correcta.
  if (!respuesta.ok) {
    throw crearErrorHttp(respuesta.status, respuesta.headers.get('retry-after'));
  }

  const tipoContenido = respuesta.headers.get('content-type') || '';
  let bytes;

  // paso 4: obtener los bytes. Si llega JSON, el audio viene en base64.
  if (tipoContenido.includes('application/json')) {
    const datos = await respuesta.json();
    let base64 = '';

    if (datos && datos.result && typeof datos.result.audio === 'string') {
      base64 = datos.result.audio;
    } else if (datos && typeof datos.audio === 'string') {
      base64 = datos.audio;
    }

    if (!base64) {
      console.error('Respuesta JSON del servicio de voz:', JSON.stringify(datos));
      throw new Error('El servicio de voz devolvió un JSON sin audio reconocible.');
    }

    // Quitar el prefijo tipo data:audio/wav;base64, si viniera.
    base64 = base64.replace(/^data:audio\/[^;]+;base64,/, '');
    bytes = Buffer.from(base64, 'base64');
  } else {
    bytes = Buffer.from(await respuesta.arrayBuffer());
  }

  // paso 5: validar que el audio no esté vacío y sea un WAV.
  if (!bytes || bytes.length === 0) {
    throw new Error('El servicio de voz devolvió un audio vacío.');
  }
  if (bytes.toString('ascii', 0, 4) !== 'RIFF') {
    throw new Error(
      'El archivo recibido no parece un WAV válido (no empieza por RIFF).'
    );
  }

  return bytes;
}

// paso 6: ruta del audio dentro de audios/.
function rutaAudio(id) {
  return path.join(__dirname, '..', 'audios', `mundo_${id}.wav`);
}

// paso 7: guardar los bytes tal cual, SIN pasar 'utf-8'.
function guardarAudio(id, bytes) {
  const carpeta = path.join(__dirname, '..', 'audios');
  fs.mkdirSync(carpeta, { recursive: true });
  const ruta = rutaAudio(id);
  fs.writeFileSync(ruta, bytes);
  return ruta;
}

module.exports = { generarVoz, guardarAudio, rutaAudio };
