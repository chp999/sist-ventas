const signageEl = document.getElementById('signage');
let idx = 0;
const items = [
  {nombre:'Hamburguesa Clásica', descripcion:'Carne 100% vacuno, queso cheddar', foto:'https://via.placeholder.com/800x600?text=Hamburguesa'},
  {nombre:'Papas Fritas', descripcion:'Papas crujientes', foto:'https://via.placeholder.com/800x600?text=Papas'},
  {nombre:'Combo Familiar', descripcion:'2 hamburguesas + papas + 2 bebidas', foto:'https://via.placeholder.com/800x600?text=Combo'},
  {nombre:'Bebida Gaseosa', descripcion:'Coca-Cola / Pepsi 500ml', foto:'https://via.placeholder.com/800x600?text=Bebida'}
];

function renderSignage(i){
  const it = items[i];
  signageEl.innerHTML = `
    <img src="${it.foto}" alt="${it.nombre}">
    <h2>${it.nombre}</h2>
    <p>${it.descripcion}</p>
  `;
}

function next(){ idx = (idx + 1) % items.length; renderSignage(idx); }

renderSignage(idx);
setInterval(next, 5000);
