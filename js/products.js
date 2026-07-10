/* =========================================================================
   STRS™ — CATÁLOGO DE PRODUCTOS
   =========================================================================
   ESTE ES EL ÚNICO ARCHIVO QUE TIENES QUE TOCAR PARA EL CATÁLOGO.
   Añade / edita / borra objetos de la lista. El diseño se adapta solo.

   CAMPOS de cada producto:
     name        (obligatorio) Nombre de la prenda. Ej: 'CAMISETA STARSTREETS'
     price       (obligatorio) Precio. Ej: 24  ->  se muestra "24€"
     sizes       (obligatorio) Tallas disponibles. Ej: ['S','M','L','XL']
     images      Lista de fotos para el CARRUSEL de la página de producto.
                 Ej: ['img/products/tee-01.jpg', 'img/products/tee-02.jpg']
                 La PRIMERA foto es la que sale en la tarjeta del catálogo.
                 Déjalo [] (vacío) y saldrá un placeholder hasta que las tengas.
     description Texto de características (se ve en la página de producto).
     ref         CÓDIGO/SKU REAL. Déjalo '' y se autogenera (REF·001, REF·002…).
                 Cuando tu amigo te pase los códigos reales, ponlos aquí.
     soldOut     true si está agotado (se muestra atenuado, sin reserva).
   ========================================================================= */

const PRODUCTS = [
  {
    ref: '',                         // <- pon aquí el código real cuando lo tengas
    name: 'CAMISETA STARSTREETS',
    price: 24,
    sizes: ['S', 'M', 'L', 'XL'],
    images: [],                      // <- ['img/products/foto-1.jpg', 'img/products/foto-2.jpg', ...]
    description: 'Corte boxy, algodón pesado 220gr. Serigrafía del mark en el pecho y las tres estrellas a la espalda.',
    soldOut: false,
  },
  {
    ref: '',
    name: 'TEE 3 ESTRELLAS',
    price: 26,
    sizes: ['M', 'L', 'XL'],
    images: [],
    description: 'Las tres estrellas del logo a la espalda con glow verde. Tirada corta, numerada.',
    soldOut: false,
  },
  {
    ref: '',
    name: 'HOODIE STRS',
    price: 45,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: [],
    description: 'Sudadera con capucha, interior perchado, cordón grueso. Bordado del logo en el pecho.',
    soldOut: false,
  },
  {
    ref: '',
    name: 'GORRA BARBER',
    price: 20,
    sizes: ['ÚNICA'],
    images: [],
    description: 'Gorra ajustable con el logo bordado. El guiño directo a la barbería donde nació la marca.',
    soldOut: false,
  },
  {
    ref: '',
    name: 'TEE NEGRO CRUDO',
    price: 24,
    sizes: ['S', 'M', 'L'],
    images: [],
    description: 'Negro sobre negro, mark en tono sobre tono. Para los que no quieren gritar.',
    soldOut: true,                   // <- ejemplo de agotado
  },
  {
    ref: '',
    name: 'CAMISETA LIME',
    price: 26,
    sizes: ['M', 'L', 'XL'],
    images: [],
    description: 'El verde lima del logo llevado a la prenda entera. Alto voltaje.',
    soldOut: false,
  },
];

/* No toques esto: expone la lista al resto de la web */
window.PRODUCTS = PRODUCTS;
