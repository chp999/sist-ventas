/*
  Ejemplo de backend para crear preferencia en Mercado Pago
  - Requiere NODE_ENV variables: MP_ACCESS_TOKEN
  - Endpoint: POST /create_preference
    body: { items: [{ title, quantity, unit_price }] }
  - Responde: JSON con init_point devuelto por Mercado Pago

  NOTA: Guarda tu Access Token en una variable de entorno. No lo pongas en el frontend.
*/

const express = require('express');
const axios = require('axios');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const MP_TOKEN = process.env.MP_ACCESS_TOKEN; // pon tu access token en .env
const CURRENCY = process.env.CURRENCY || 'ARS';

if(!MP_TOKEN){
  console.warn('Advertencia: MP_ACCESS_TOKEN no está definido. El endpoint fallará hasta que lo configures en .env');
}

app.use(express.json());
// Servir archivos estáticos (frontend)
app.use('/', express.static(path.join(__dirname)));

app.post('/create_preference', async (req, res) => {
  try{
    const items = req.body.items || [];
    const customer = req.body.customer || null;
    if(!items.length) return res.status(400).json({ error: 'No items provided' });

    const mpItems = items.map(it => ({
      title: it.title,
      quantity: Number(it.quantity) || 1,
      unit_price: Number(it.unit_price) || 0,
      currency_id: CURRENCY
    }));

    const body = {
      items: mpItems,
      // Opcional: configurar back_urls para redirección después del pago
      back_urls: {
        success: process.env.BACK_URL_SUCCESS || 'https://www.yoursite.com/success',
        failure: process.env.BACK_URL_FAILURE || 'https://www.yoursite.com/failure',
        pending: process.env.BACK_URL_PENDING || 'https://www.yoursite.com/pending'
      },
      auto_return: 'approved'
    };

    // Si el alias (o external reference) está disponible en .env o en la petición, añadirlo para rastreo
    const externalRef = process.env.MP_ALIAS || req.body.alias;
    if(externalRef){
      // incluir nombre para facilitar identificación: alias|nombre|timestamp
      const namePart = customer && customer.name ? `|${customer.name}` : '';
      body.external_reference = `${externalRef}${namePart}|${Date.now()}`;
    }

    // Si se enviaron datos del cliente, mapearlos al objeto payer de Mercado Pago (si aplica)
    if(customer){
      const payer = {};
      if(customer.name) payer.name = customer.name;
      if(customer.phone) payer.phone = { number: String(customer.phone) };
      if(customer.address) payer.address = { street_name: customer.address };
      body.payer = payer;
    }

    const resp = await axios.post('https://api.mercadopago.com/checkout/preferences', body, {
      headers: {
        Authorization: `Bearer ${MP_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });

    // resp.data contiene init_point
    return res.json(resp.data);
  }catch(err){
    console.error('Error creando preferencia:', err.response ? err.response.data : err.message);
    return res.status(500).json({ error: 'Error creating preference', details: err.response ? err.response.data : err.message });
  }
});

app.listen(PORT, ()=>{
  console.log(`Backend de ejemplo escuchando en http://localhost:${PORT}`);
});
