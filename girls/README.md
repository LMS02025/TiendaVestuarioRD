# Vestuario RD Girls

Tienda online de moda para mujer (San Cristóbal, República Dominicana). Pedidos por WhatsApp.
Eslogan: *Visita tu tienda y viste a tu gusto.*

Proyecto Vercel independiente (`vestuario-rd-girls`) cuyo directorio raíz es esta carpeta `girls/`.
La tienda infantil (raíz del repositorio) no se modifica.

## Estructura

| Archivo            | Función                                                                   |
|--------------------|---------------------------------------------------------------------------|
| `index.html`       | Tienda completa: portada, catálogo, cómo comprar, bolsa y modo dueña |
| `api/login.js`     | Verifica la clave de la dueña (variable de entorno `OWNER_KEY`)            |
| `api/products.js`  | Lee (público) y guarda (solo dueña) el catálogo en Vercel Blob             |
| `api/upload.js`    | Recibe las fotos procesadas en el celular y las guarda en Vercel Blob       |
| `img/`             | Foto de la tienda: fondo permanente (`fondo.webp`) y portada por defecto (`portada.webp`) |
| `manifest.webmanifest`, `sw.js` | App instalable y recepción de fotos compartidas desde WhatsApp |
| `vercel.json`      | Cabeceras de seguridad y permiso de cámara                                  |

## Modo dueña (candado)

- Candado **cerrado** (ícono normal): tocarlo pide la clave (la misma de la tienda infantil).
- Candado **abierto** (ícono abierto, fondo rosado y punto verde): modo dueña activo. Queda abierto
  en ese celular hasta que se toque de nuevo el candado o **Cerrar candado** en la barra de la dueña.

Publicar un producto: **+ Agregar producto** → **Cámara** o **Galería** → nombre, sección,
tallas → **Guardar y publicar**. El cambio queda en línea de inmediato, sin subir archivos a GitHub.
En **Galería** se pueden marcar varias fotos: el editor las presenta una tras otra ("foto 2 de 5").

### Fotos que llegan por WhatsApp

- **Android (recomendado):** instalar la tienda en el celular (barra de la dueña → *Instalar en el celular*).
  Luego, en WhatsApp: abrir la foto (o marcar varias) → Compartir → **RD Girls**. La tienda se abre con
  las fotos listas para publicar; si el candado está cerrado, pide la clave primero.
- **iPhone:** iOS no permite que una página web reciba fotos compartidas. Guardar la foto desde WhatsApp
  (Compartir → Guardar) y elegirla en **Galería**.
- WhatsApp comprime las fotos (≈1600 px). Para máxima calidad, pedir que se envíen como **Documento**.

Cada foto se procesa en el propio celular antes de subirla: orientación correcta, recorte 4:5
con encuadre ajustable, corrección automática de luz, color y nitidez, y dos versiones
(grande de hasta 1920 × 2400 px y miniatura de 720 × 900 px) en WebP.

## Códigos de producto

- Cada producto recibe un código automático al publicarse: **VRG-0001, VRG-0002…** para ropa y
  **VRP-0001, VRP-0002…** para perfumes. La dueña no tiene que escribirlo.
- El código aparece en la tarjeta, en la ficha, en la bolsa y en el editor, y se puede buscar en el catálogo.
- Toda consulta por WhatsApp (de un producto o de la bolsa completa) incluye el código, por ejemplo
  `• VRG-0003 · Vestido midi satinado (talla M) x1`.
- El código no cambia aunque se edite el producto o se mueva de sección, y no se reutiliza si se elimina.
- Los productos publicados antes de esta función se numeraron por orden de antigüedad.

## Perfumes (sección aparte)

- Botón **Perfumes** en el menú superior, en la portada y en la barra inferior del celular: lleva a una
  sección propia, separada del catálogo de ropa (los perfumes no aparecen en los filtros de prendas).
- Para cargar uno: barra de la dueña → **+ Agregar perfume** (o *+ Agregar aquí* dentro de la sección).
  El editor cambia a **Presentación** (p. ej. `30 ml, 50 ml, 100 ml`) y **Notas / aroma** en lugar de tallas y colores.
- Un producto se puede mover entre ropa y perfumes cambiando su **Sección** en el editor.
- En la bolsa y en el mensaje de WhatsApp el perfume aparece con su presentación elegida.

## Video de la presentadora (portada)

- `video/presentadora.mp4` (recorte vertical 600×720 de un video de 10 s generado con Gemini, ~0,9 MB) y su
  primer cuadro `img/presentadora.jpg`.
- Saludo inicial: se reproduce **una sola vez y siempre con sonido** al llegar, sin botones ni bucle.
  Si el navegador bloquea el sonido automático (Chrome/Safari lo exigen hasta que la persona toca la página),
  arranca en silencio y al **primer toque** en cualquier parte vuelve al inicio con sonido. Se pausa fuera de pantalla.
- **Tocar a la modelo** repite el saludo desde el inicio, con sonido.
- Si la dueña sube una foto en **Portada**, la foto reemplaza al video; **Quitar foto (volver al video)** lo restaura.
  La portada espera a cargar la configuración guardada antes de mostrar video o foto (sin parpadeo).

## Logo VRD

- `img/logo-vrd.png` junto al nombre en el menú y el pie de página; íconos de la app (`img/icono-180/192/512.png`)
  y `img/favicon-64.png` hechos con el logo VRD (blanco sobre rojo #DB0036, con gancho).
- Para cambiar el video: reemplazar `video/presentadora.mp4` (vertical, H.264, `-movflags +faststart`) y el póster.

## Encuadre automático y movimiento de la modelo

- Al elegir una foto (cámara, galería o compartida desde WhatsApp), el celular detecta a la modelo con
  **MediaPipe Pose** (Google), que se descarga una sola vez desde `cdn.jsdelivr.net` y `storage.googleapis.com`
  y funciona dentro del navegador: la foto no se envía a ningún servicio externo.
- La foto se recorta en 4:5 centrada en la modelo (cabeza y pies con margen). Si la modelo no cabe en 4:5
  (fotos muy altas, típicas de WhatsApp), no se corta: se muestra completa con los costados de fondo difuminado. La barra **Acercar a la modelo**
  y **Encuadre vertical** permiten corregir. El acercamiento se limita para no bajar de 1000 px de alto.
- Se genera además una **silueta transparente** de la modelo (`fotos/capa-*.webp`), con la que el catálogo y la
  ficha muestran un movimiento sutil: balanceo y respiración de la modelo y un acercamiento lento de la cámara.
  Solo se anima lo que está en pantalla y se respeta la opción del sistema de reducir movimiento.
- Perfumes y fotos sin persona: sin silueta; solo el acercamiento lento.
- **✨ Animar fotos** (barra de la dueña): procesa las fotos ya publicadas (encuadre + silueta). Hay que dejar la
  página abierta hasta que termine; si se interrumpe, se vuelve a tocar y continúa con las pendientes.

## Precios y catálogo

- La tienda **no publica precios** ni la palabra *precio*: cada prenda tiene solo el **círculo +** para consultarla
  (la agrega a la bolsa); en la ficha hay un círculo **+** y un círculo de **chat** (WhatsApp). La bolsa envía por
  WhatsApp la lista de prendas para que la dueña responda con el valor.
- No hay secciones de ofertas ni tendencias: desde la portada se va directo al catálogo. Las etiquetas
  **Nuevo** y **Tendencia** siguen disponibles como distintivo en cada prenda (sin "Oferta": es un catálogo de consultas).

## Configuración en Vercel

- Variable `OWNER_KEY` (tipo *sensitive*): clave de la dueña. Para cambiarla, editar la variable y volver a desplegar.
- Almacenamiento **Vercel Blob** conectado al proyecto (crea `BLOB_READ_WRITE_TOKEN`).
- La clave nunca se escribe en el código de la página; se valida en el servidor.
- El catálogo guarda las últimas 6 versiones como respaldo (`data/catalogo-*.json` en Blob).
