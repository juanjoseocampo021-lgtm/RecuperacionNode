# Evidencias

Capturas y archivos de las pruebas del taller **versos-ia**.

## Capturas de pantalla

| Archivo | Qué muestra |
| --- | --- |
| `01_mundo1_ejecucion.png` | Comando y salida completa del Mundo 1 (Aerópolis). |
| `02_mundo1_archivos.png` | Archivos generados del Mundo 1: JSON, verso `.txt` y audio `.wav`. |
| `03_mundo1_audio.png` | Propiedades/detalles del audio del Mundo 1 (tamaño y duración). |
| `04_mundo2_ejecucion.png` | Comando y salida completa del Mundo 2 (Lumeria). |
| `05_mundo2_archivos.png` | Archivos generados del Mundo 2: JSON, verso `.txt` y audio `.wav`. |
| `06_mundo2_audio.png` | Propiedades/detalles del audio del Mundo 2 (tamaño y duración). |
| `07_reutilizacion.png` | Segunda ejecución del mismo comando: reutiliza `.txt` y `.wav` sin llamar a las APIs. |
| `08_error_401.png` | Error 401: API key inválida. |
| `09_error_404.png` | Error 404: URL inexistente. |
| `10_error_conexion.png` | Error de conexión: URL mal escrita. |
| `11_dryrun_con_gitignore.png` | `npm publish --dry-run` con `.gitignore`: no aparece `.env` ni las carpetas generadas. |
| `12_dryrun_sin_gitignore.png` | `npm publish --dry-run` sin `.gitignore`: **sí aparece** `.env` (experimento). |

## Audios de los dos mundos

| Archivo | Mundo |
| --- | --- |
| `mundo_62ed257a.wav` | Mundo 1 · Aerópolis (nostalgia, miedo, esperanza). |
| `mundo_4c696ffc.wav` | Mundo 2 · Lumeria (soledad, asombro, ternura). |

## Seguridad

El archivo `.env` **no** está versionado. Se comprueba con:

```bat
git ls-files
git check-ignore -v .env
```

La salida de estos comandos está en `13_git_ls_files.txt`.

> Nunca dejes tus claves visibles en las capturas. Si vas a mostrar el `.env`,
> tapa las claves.
