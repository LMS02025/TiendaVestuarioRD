# Vestuario RD Girls

Tienda online de moda para mujer (San Cristóbal, República Dominicana). Pedidos por WhatsApp.
Eslogan: *Visita tu tienda y viste a tu gusto.*

Proyecto Vercel independiente (`vestuario-rd-girls`) cuyo directorio raíz es esta carpeta `girls/`.
La tienda infantil (raíz del repositorio) no se modifica.

## Estructura

| Archivo            | Función                                                                   |
|--------------------|---------------------------------------------------------------------------|
| `index.html`       | Tienda completa: portada, ofertas de temporada, tendencias, catálogo, bolsa y modo dueña |
| `api/login.js`     | Verifica la clave de la dueña (variable de entorno `OWNER_KEY`)            |
| `api/products.js`  | Lee (público) y guarda (solo dueña) el catálogo en Vercel Blob             |
| `api/upload.js`    | Recibe las fotos procesadas en el celular y las guarda en Vercel Blob       |
| `img/`             | Foto de la tienda: fondo permanente (`fondo.webp`) y portada por defecto (`portada.webp`) |
| `vercel.json`      | Cabeceras de seguridad y permiso de cámara                                  |

## Modo dueña

1. Abrir la tienda en el celular y tocar el candado.
2. Ingresar la clave (la misma de la tienda infantil).
3. **+ Agregar producto** → **Cámara** → completar nombre, precio, sección, tallas → **Guardar y publicar**.
   El cambio queda en línea de inmediato, sin subir archivos a GitHub.

Cada foto se procesa en el propio celular antes de subirla: orientación correcta, recorte 4:5
con encuadre ajustable, corrección automática de luz, color y nitidez, y dos versiones
(grande de hasta 1920 × 2400 px y miniatura de 720 × 900 px) en WebP.

## Configuración en Vercel

- Variable `OWNER_KEY` (tipo *sensitive*): clave de la dueña. Para cambiarla, editar la variable y volver a desplegar.
- Almacenamiento **Vercel Blob** conectado al proyecto (crea `BLOB_READ_WRITE_TOKEN`).
- La clave nunca se escribe en el código de la página; se valida en el servidor.
- El catálogo guarda las últimas 6 versiones como respaldo (`data/catalogo-*.json` en Blob).
