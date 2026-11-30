// src/index.js
// Orquesta los tres pasos: guardar el mundo, pedir el verso y generar el audio
// (Sesiones 0 y 5).

const fs = require('fs');
const path = require('path');

const { crearMundo, guardarMundo, leerMundo, rutaMundo } = require('./mundo');
const { escribirVerso, guardarVerso, leerVerso, rutaVerso } = require('./verso');
const { generarVoz, guardarAudio, rutaAudio } = require('./voz');

const RAIZ = path.join(__dirname, '..');

// paso 0: cargar las variables del archivo .env si existe.
function cargarEnv() {
  const rutaEnv = path.join(RAIZ, '.env');
  if (fs.existsSync(rutaEnv)) {
    process.loadEnvFile(rutaEnv);
  }
}

// Mostrar rutas relativas al proyecto (data/..., versos/..., audios/...).
function rutaRelativa(ruta) {
  return path.relative(RAIZ, ruta).split(path.sep).join('/');
}

// Revisar que las variables necesarias existan antes de llamar a una API.
function exigirVariables(nombres) {
  const faltantes = nombres.filter((nombre) => !process.env[nombre]);
  if (faltantes.length > 0) {
    throw new Error(
      `Faltan variables en el archivo .env: ${faltantes.join(', ')}. ` +
        'Copia .env.example a .env y completa tus claves.'
    );
  }
}

async function main() {
  cargarEnv();

  const args = process.argv.slice(2);

  // paso 1: validar los argumentos y guardar el mundo en data/.
  let mundo;
  try {
    mundo = crearMundo(args);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
    return;
  }

  const rutaJson = guardarMundo(mundo);
  console.log(`Paso 1: mundo guardado en ${rutaRelativa(rutaJson)}`);

  // paso 2: leer el JSON desde el archivo y pedir el verso (si no existe).
  const mundoLeido = leerMundo(rutaMundo(mundo.id));
  const rutaTxt = rutaVerso(mundo.id);

  if (fs.existsSync(rutaTxt)) {
    console.log('Paso 2: el verso ya existía, no se llamó al modelo de texto.');
  } else {
    exigirVariables(['TEXTO_API_KEY', 'TEXTO_URL', 'TEXTO_MODELO']);
    const verso = await escribirVerso(mundoLeido);
    const rutaGuardada = guardarVerso(mundo.id, verso);
    console.log(`Paso 2: verso guardado en ${rutaRelativa(rutaGuardada)}`);
  }

  // paso 3: leer el verso del .txt y generar el audio (si no existe).
  const rutaWav = rutaAudio(mundo.id);

  if (fs.existsSync(rutaWav)) {
    console.log('Paso 3: el audio ya existía, no se llamó al modelo de voz.');
  } else {
    exigirVariables(['VOZ_API_KEY', 'VOZ_URL', 'VOZ_NOMBRE']);
    const versoGuardado = leerVerso(rutaTxt);
    const bytes = await generarVoz(versoGuardado);
    const rutaAudioGuardada = guardarAudio(mundo.id, bytes);
    console.log(`Paso 3: audio guardado en ${rutaRelativa(rutaAudioGuardada)}`);
  }

  console.log('Listo. Escucha la carpeta audios/');
}

// paso 4: ejecutar main y traducir los errores a mensajes claros.
main().catch((error) => {
  if (error.name === 'TimeoutError') {
    console.error('El servicio tardó demasiado en responder.');
  } else if (error instanceof TypeError) {
    console.error('No se pudo conectar. Revisa tu internet o la URL.');
  } else {
    console.error(error.message || 'Ocurrió un error inesperado.');
  }
  process.exitCode = 1;
});
