// Datos iniciales (placeholders)
const products = [
  {id:'p1', nombre:'Hamburguesa Clásica', descripcion:'Carne 100% vacuno, queso cheddar, lechuga y tomate', precio:5.50, foto:'https://via.placeholder.com/400x300?text=Hamburguesa'},
  {id:'p2', nombre:'Papas Fritas', descripcion:'Papas crujientes, sal al gusto', precio:2.00, foto:'https://via.placeholder.com/400x300?text=Papas'},
  {id:'p3', nombre:'Combo Familiar', descripcion:'2 hamburguesas + papas + 2 bebidas', precio:12.00, foto:'https://via.placeholder.com/400x300?text=Combo'},
  {id:'p4', nombre:'Bebida Gaseosa', descripcion:'Coca-Cola / Pepsi 500ml', precio:1.75, foto:'https://via.placeholder.com/400x300?text=Bebida'},
  {id:'p5', nombre:'Alitas BBQ', descripcion:'Alitas con salsa barbacoa', precio:6.50, foto:'https://via.placeholder.com/400x300?text=Alitas'},
  {id:'p6', nombre:'Ensalada César', descripcion:'Lechuga, pollo, crutones y aderezo', precio:4.50, foto:'https://via.placeholder.com/400x300?text=Ensalada'},
  {id:'p7', nombre:'Helado Vaso', descripcion:'Vainilla / Chocolate', precio:1.50, foto:'https://via.placeholder.com/400x300?text=Helado'},
  {id:'p8', nombre:'Aros de Cebolla', descripcion:'Aros empanizados y crujientes', precio:3.00, foto:'https://via.placeholder.com/400x300?text=Aros'}
];

// Estado del carrito: {productId: cantidad}
const cart = {};

// Enlace directo de Mercado Pago (link de pago). Si está definido, se usará para generar QR y redirección directa.
const DIRECT_MP_LINK = 'http://link.mercadopago.com.ar/refcomidas';

// Cargar carrito desde localStorage si existe
function loadCart(){
  try{
    const raw = localStorage.getItem('menu_cart');
    if(!raw) return;
    const obj = JSON.parse(raw);
    for(const k in obj){ cart[k] = obj[k]; }
  }catch(e){ console.warn('No se pudo cargar el carrito:', e); }
}

function saveCart(){
  try{ localStorage.setItem('menu_cart', JSON.stringify(cart)); }catch(e){ console.warn('No se pudo guardar el carrito:', e); }
}

function formatPrice(n){
  return `$${n.toFixed(2)}`;
}

function renderProducts(){
  const container = document.getElementById('products');
  container.innerHTML = '';
  products.forEach(p => {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <img src="${p.foto}" alt="${p.nombre}">
      <div class="card-body">
        <h3 class="product-title">${p.nombre}</h3>
        <p class="product-desc">${p.descripcion}</p>
        <div class="product-footer">
          <div>
            <div class="price">${formatPrice(p.precio)}</div>
          </div>
          <div class="qty-controls">
            <button class="btn-decrease" data-id="${p.id}">-</button>
            <span id="qty-${p.id}">0</span>
            <button class="btn-increase" data-id="${p.id}">+</button>
            <button class="btn add-to-cart" data-id="${p.id}">Agregar</button>
          </div>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

function updateQtyDisplay(){
  products.forEach(p=>{
    const el = document.getElementById(`qty-${p.id}`);
    el && (el.textContent = cart[p.id] || 0);
  });
  const count = Object.values(cart).reduce((s,n)=>s+n,0);
  document.getElementById('cart-count').textContent = count;
  saveCart();
}

function addEventListeners(){
  document.getElementById('products').addEventListener('click', (ev)=>{
    const inc = ev.target.closest('.btn-increase');
    const dec = ev.target.closest('.btn-decrease');
    const add = ev.target.closest('.add-to-cart');
    if(inc){ const id=inc.dataset.id; cart[id]=(cart[id]||0)+1; updateQtyDisplay(); }
    if(dec){ const id=dec.dataset.id; if(cart[id]){ cart[id]=Math.max(0,cart[id]-1); if(cart[id]===0) delete cart[id]; updateQtyDisplay(); }}
    if(add){ const id=add.dataset.id; if(!cart[id]) cart[id]=1; updateQtyDisplay(); }
  });

  document.getElementById('btn-toggle-cart').addEventListener('click', toggleCart);
  document.getElementById('btn-close-cart').addEventListener('click', toggleCart);
  document.getElementById('btn-checkout').addEventListener('click', ()=>{ sendPreference(); });
  // Customer form interactions
  const custType = document.getElementById('cust-type');
  const addrBlock = document.getElementById('addr-block');
  custType.addEventListener('change', ()=>{
    addrBlock.style.display = custType.value === 'delivery' ? 'block' : 'none';
  });
}

function toggleCart(){
  const cartEl = document.getElementById('cart');
  const hidden = cartEl.style.display === '' || cartEl.style.display === 'none' ? true : false;
  if(hidden){ renderCart(); cartEl.style.display = 'block'; cartEl.setAttribute('aria-hidden','false'); }
  else{ cartEl.style.display = 'none'; cartEl.setAttribute('aria-hidden','true'); }
}

function renderCart(){
  const list = document.getElementById('cart-items');
  list.innerHTML = '';
  let total = 0;
  for(const id in cart){
    const qty = cart[id];
    const p = products.find(x=>x.id===id);
    if(!p) continue;
    const li = document.createElement('li');
    li.className = 'cart-item';
    li.innerHTML = `
      <div class="meta">
        <div><strong>${p.nombre}</strong></div>
        <div style="color:var(--muted);font-size:0.95rem">${qty} x ${formatPrice(p.precio)}</div>
      </div>
      <div>${formatPrice(p.precio * qty)}</div>
    `;
    list.appendChild(li);
    total += p.precio * qty;
  }
  document.getElementById('cart-total').textContent = formatPrice(total);
  updateQtyDisplay();
}

function checkout(){
  // Mantengo por compatibilidad — ahora preferimos create preference / redirección
  if(Object.keys(cart).length === 0){ alert('Tu carrito está vacío.'); return; }
  let resumen = 'Resumen del pedido:\n\n';
  let total = 0;
  for(const id in cart){
    const qty = cart[id];
    const p = products.find(x=>x.id===id);
    resumen += `${qty} x ${p.nombre} — ${formatPrice(p.precio * qty)}\n`;
    total += p.precio * qty;
  }
  resumen += `\nTotal: ${formatPrice(total)}\n\nA continuación se intentará crear la preferencia y redirigirte a Mercado Pago.`;
  alert(resumen);
  sendPreference();
}

// Init
renderProducts();
addEventListeners();
updateQtyDisplay();

// Register service worker (solo funcionará si sirves los archivos por HTTP/HTTPS)
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js').then(reg=>{
    console.log('Service Worker registrado', reg.scope);
  }).catch(err=>{
    console.log('Service Worker no registrado (necesita servir por HTTP):', err);
  });
}

// --- QR de Pago (Mercado Pago) ---
const qrModal = document.getElementById('qr-modal');
const qrImage = document.getElementById('qr-image');
document.getElementById('btn-generate-qr').addEventListener('click', ()=>{
  // Si hay un link directo configurado, usarlo (flujo rápido sin backend)
  if(DIRECT_MP_LINK){
    const url = DIRECT_MP_LINK;
    const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}`;
    qrImage.src = qrSrc;
    qrImage.dataset.link = url;
    qrModal.style.display = 'block';
    // Abrir en nueva pestaña también para que el cliente pueda pagar inmediatamente
    window.open(url, '_blank');
    return;
  }

  // En caso de no haber link directo, enviar carrito al backend para crear la preferencia y obtener init_point
  sendPreference(true);
});

document.getElementById('btn-close-qr').addEventListener('click', ()=>{
  qrModal.style.display = 'none';
});

document.getElementById('btn-copy-link').addEventListener('click', async ()=>{
  const link = qrImage.dataset.link;
  if(!link) return alert('No hay enlace para copiar');
  try{
    await navigator.clipboard.writeText(link);
    alert('Enlace copiado al portapapeles');
  }catch(e){
    // fallback
    prompt('Copia este enlace:', link);
  }
});

// Enviar carrito al backend para crear preferencia en Mercado Pago
async function sendPreference(showQrModal){
  if(Object.keys(cart).length === 0){ alert('Tu carrito está vacío.'); return; }
  // Construir items para Mercado Pago
  const items = [];
  for(const id in cart){
    const qty = cart[id];
    const p = products.find(x=>x.id===id);
    if(!p) continue;
    items.push({
      title: p.nombre,
      quantity: qty,
      unit_price: Number(p.precio)
    });
  }

  // Capturar datos de cliente
  const customer = {
    name: (document.getElementById('cust-name') || {}).value || '',
    phone: (document.getElementById('cust-phone') || {}).value || '',
    type: (document.getElementById('cust-type') || {}).value || 'pickup',
    address: (document.getElementById('cust-address') || {}).value || ''
  };

  // Validaciones básicas
  if(!customer.name){ alert('Por favor ingresa el nombre del cliente.'); return; }
  if(!customer.phone){ alert('Por favor ingresa un teléfono de contacto.'); return; }
  if(customer.type === 'delivery' && !customer.address){ alert('Por favor ingresa la dirección de envío.'); return; }

  try{
    // Si existe un enlace directo configurado, usarlo (flujo rápido sin backend)
    if(DIRECT_MP_LINK){
      const url = DIRECT_MP_LINK;
      if(showQrModal){
        const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}`;
        qrImage.src = qrSrc;
        qrImage.dataset.link = url;
        qrModal.style.display = 'block';
      }
      // Abrir Mercado Pago en nueva pestaña para que usuario complete el pago
      window.open(url, '_blank');
      return;
    }
  // Enviar alias para que el backend pueda adjuntarlo como external_reference si lo desea
  const resp = await fetch('/create_preference',{ method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({items, alias: 'chp999', customer}) });
    if(!resp.ok) throw new Error('Error en el servidor al crear preferencia');
    const data = await resp.json();
    const url = data.init_point || data.sandbox_init_point || data.preference?.init_point;
    if(!url) throw new Error('Respuesta inválida del servidor: no se recibió init_point');

    // Mostrar QR si se pide
    if(showQrModal){
      const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}`;
      qrImage.src = qrSrc;
      qrImage.dataset.link = url;
      qrModal.style.display = 'block';
    }

    // Abrir Mercado Pago en nueva pestaña para que usuario complete el pago
    window.open(url, '_blank');
  }catch(err){
    console.error(err);
    alert('No se pudo crear la preferencia en el servidor. Revisa la consola y la configuración del backend.');
  }
}

// Cargar carrito al inicio
loadCart();
updateQtyDisplay();

