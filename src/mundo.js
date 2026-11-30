// src/mundo.js
// Módulo encargado de validar los argumentos, crear el objeto del mundo
// y guardarlo/leerlo como JSON (Sesiones 0, 2 y 4).

const fs = require('fs');
const path = require('path');
const hash = require('object-hash');

// Ejemplo de uso que se muestra cuando algo está mal escrito.
const EJEMPLO_USO =
  'npm start -- "Una tormenta eléctrica amenaza la ciudad flotante" ' +
  '"Aerópolis, un archipiélago de islas que flotan sobre las nubes" ' +
  'nostalgia miedo esperanza';

// paso 1: revisar que los argumentos sean correctos antes de crear el mundo.
function validarArgumentos(args) {
  // Deben llegar exactamente 5 argumentos.
  if (args.length !== 5) {
    throw new Error(
      'Debes enviar exactamente 5 argumentos: situación, mundo y 3 sentimientos. ' +
        `Recibí ${args.length}.\nEjemplo:\n${EJEMPLO_USO}`
    );
  }

  // Ningún argumento puede estar vacío ni tener solo espacios.
  for (const valor of args) {
    if (valor.trim() === '') {
      throw new Error(
        `Ningún argumento puede estar vacío ni tener solo espacios.\nEjemplo:\n${EJEMPLO_USO}`
      );
    }
  }

  // Los 3 sentimientos deben ser distintos (sin distinguir mayúsculas).
  const sentimientos = args.slice(2).map((s) => s.trim().toLowerCase());
  const hayRepetido = sentimientos.some(
    (sentimiento, indice) => sentimientos.indexOf(sentimiento) !== indice
  );
  if (hayRepetido) {
    throw new Error(
      `Los 3 sentimientos deben ser distintos entre sí.\nEjemplo:\n${EJEMPLO_USO}`
    );
  }
}

// paso 2: construir el objeto del mundo con su id único.
function crearMundo(args) {
  validarArgumentos(args);

  const situacion = args[0].trim();
  const mundo = args[1].trim();
  const sentimientos = args.slice(2).map((s) => s.trim());

  // El id se calcula solo con los datos estables (sin creadoEn),
  // para que los mismos datos produzcan siempre el mismo id.
  const id = hash({ situacion, mundo, sentimientos }).slice(0, 8);

  return {
    id,
    situacion,
    mundo,
    sentimientos,
    creadoEn: new Date().toISOString(),
  };
}

// paso 3: ruta del JSON dentro de data/.
function rutaMundo(id) {
  return path.join(__dirname, '..', 'data', `mundo_${id}.json`);
}

// paso 4: guardar el objeto en data/mundo_<id>.json.
function guardarMundo(mundo) {
  const carpeta = path.join(__dirname, '..', 'data');
  fs.mkdirSync(carpeta, { recursive: true });
  const ruta = rutaMundo(mundo.id);
  fs.writeFileSync(ruta, JSON.stringify(mundo, null, 2));
  return ruta;
}

// paso 5: leer el JSON guardado y convertirlo a objeto.
function leerMundo(ruta) {
  const contenido = fs.readFileSync(ruta, 'utf-8');
  return JSON.parse(contenido);
}

module.exports = { crearMundo, guardarMundo, leerMundo, rutaMundo };
