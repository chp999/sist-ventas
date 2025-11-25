# Menú Digital - Prototipo

Este es un prototipo mínimo de un menú digital interactivo en español (latino). Permite seleccionar cantidades, agregar al carrito y ver un resumen simple del pedido. Las imágenes son placeholders para pruebas.

Archivos:
- `index.html` — Interfaz principal.
- `styles.css` — Estilos básicos y responsive.
- `app.js` — Lógica: productos, carrito y checkout (sin pago).

Cómo probar:
1. Abre `index.html` en un navegador (arrastrando el archivo o con "Abrir con").
2. En móvil, escanea la ruta o sirve la carpeta con un pequeño servidor si quieres compartir en red local.

Notas:
- Es un prototipo estático; para producción se recomienda servirlo por HTTPS.
- Puedo añadir: guardado en backend, pasarela de pago, integración con POS, QR dinámico y PWA.

PWA y QR de pago
- Este prototipo incluye soporte PWA básico: `manifest.json` y `sw.js` (service worker) para cachear los activos. Nota: los service workers solo se registran cuando la página se sirve por HTTP/HTTPS (no funcionan correctamente desde `file://`).
- Botón "Generar QR de pago (Mercado Pago)": abre un prompt para pegar la URL de pago o el `pref_id` de Mercado Pago. Si se deja vacío, genera un QR de ejemplo. El QR se genera usando la API pública `https://api.qrserver.com`.

Cómo probar PWA y QR en tu máquina (recomendado)
1. Abre PowerShell en la carpeta del proyecto:

```powershell
cd C:\Users\Chapa\Desktop\clases\prueba
python -m http.server 8000
```

2. Abre en el navegador: `http://localhost:8000` y carga `index.html`. De esta forma se registrará el service worker y podrás probar la instalación como PWA.
3. Para generar un QR de pago, abre el carrito y pulsa "Generar QR de pago (Mercado Pago)". Pega tu `pref_id` o la URL de Mercado Pago y el QR se mostrará. También puedes copiar el enlace.

Notas sobre Mercado Pago
- Para generar pagos reales en Mercado Pago necesitas crear una preferencia (pref_id) desde tu backend o panel de Mercado Pago. Aquí usamos la URL de redirect como demo: `https://www.mercadopago.com/checkout/v1/redirect?pref_id=...`.

Backend de ejemplo (Node.js)
- He añadido un backend de ejemplo `server.js` que expone un endpoint `POST /create_preference`. El servidor recibe un JSON con los items del carrito y crea una preferencia usando el Access Token de Mercado Pago (guardado en `.env`).

Pasos para probar el backend local (sandbox o producción):
1. Copia `.env.example` en `.env` y coloca tu `MP_ACCESS_TOKEN` (token de pruebas o real, según quieras). También ajusta la `CURRENCY` si lo necesitas.
2. Instala dependencias y arranca el servidor:

```powershell
cd C:\Users\Chapa\Desktop\clases\prueba
npm install
npm start
```

3. Abre en el navegador: `http://localhost:3000` y prueba el flujo: agrega items al carrito y pulsa "Generar QR de pago (Mercado Pago)" o "Finalizar pedido". El frontend enviará el carrito a `/create_preference`, el backend creará la preferencia y te devolverá la URL de Mercado Pago (init_point). El frontend abrirá la URL en una nueva pestaña y opcionalmente mostrará el QR.

Captura de datos del cliente
- El frontend ahora incluye un formulario dentro del carrito para capturar: nombre, teléfono, tipo (recoger/enviar) y dirección (si aplica). Estos datos se guardan temporalmente en `localStorage` y se envían al backend junto con el carrito.
- El backend incluirá estos datos en la preferencia de Mercado Pago bajo `payer` cuando sea posible, y añadirá un `external_reference` que combina tu alias (`MP_ALIAS` o el alias enviado) con el nombre y un timestamp para rastrear la orden.

Ejemplo de flujo final:
1. Cliente selecciona items y completa el formulario de contacto.
2. Al pulsar "Finalizar pedido" o "Generar QR", el frontend valida los datos, guarda el carrito y cliente en `localStorage` y llama a `/create_preference` con `items`, `customer` y `alias`.
3. El backend crea la preferencia con Mercado Pago usando tu `MP_ACCESS_TOKEN` (desde `.env`) y devuelve `init_point`.
4. El frontend abre `init_point` (Mercado Pago) en una nueva pestaña para completar el pago; adicionalmente puede mostrar un QR para escanear.

Seguridad:
- No expongas tu `MP_ACCESS_TOKEN` en el frontend. El token debe quedarse en el backend (.env) y el frontend solo llama al endpoint que crea la preferencia.

Pantalla de mostrador (signage)
- Se añadió `signage.html` y `signage.js` para mostrar un modo de pantalla fullscreen con rotación automática de productos. Abre `http://localhost:3000/signage.html` para probar en una pantalla.


