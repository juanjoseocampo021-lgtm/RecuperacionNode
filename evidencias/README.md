# Evidencias

En esta carpeta se guardan los registros de las pruebas del taller.

## Registros incluidos

| Archivo | Qué muestra |
| --- | --- |
| `02_ejecuciones_y_reutilizacion.txt` | Validaciones de argumentos, ejecución del Paso 1 y segunda ejecución que reutiliza los archivos sin llamar a las APIs. |
| `03_json_generado.txt` | Contenido del objeto JSON generado en `data/mundo_62ed257a.json`. |
| `04_errores_api.txt` | Tres errores provocados con su mensaje en español: 401 (clave inválida), 404 (URL inexistente) y error de conexión (URL mal escrita). |
| `05_npm_publish_dry_run_con_gitignore.txt` | `npm publish --dry-run` con `.gitignore`: no aparecen `.env`, `data/`, `versos/` ni `audios/`. |
| `06_npm_publish_dry_run_sin_gitignore.txt` | El mismo comando con `.gitignore` renombrado: **sí aparecen** `.env`, `data/`, `versos/` y `audios/`. |

## Capturas que debes agregar con tus claves reales

Estas capturas necesitan ejecutar el programa con claves válidas de Groq y Cloudflare:

1. Ejecución completa del **mundo 1** (comando y salida en consola).
2. Ejecución completa del **mundo 2** (comando y salida en consola).
3. Archivos generados de cada mundo: JSON, verso `.txt` y audio `.wav` (con tamaño y duración del audio).
4. Segunda ejecución del mismo comando mostrando la reutilización de archivos.
5. Tres errores provocados con su mensaje explicativo (puedes reutilizar `04_errores_api.txt` y agregar capturas).
6. `npm publish --dry-run` con y sin `.gitignore`.
7. `git ls-files` donde se vea que `.env` **no** está en el repositorio.
8. Copia de los audios de los dos mundos en esta carpeta.

> Recuerda: nunca dejes tus claves visibles en las capturas. Si vas a mostrar el `.env`,
> tapa las claves.
