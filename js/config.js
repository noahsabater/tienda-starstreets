/* =========================================================================
   STRS™ — CONFIGURACIÓN
   =========================================================================
   ESTE ES EL ÚNICO ARCHIVO DE AJUSTES. Lo usan el catálogo Y las páginas de
   producto. Rellena aquí las dos cosas técnicas:
   ========================================================================= */

/* --- 1) WEBHOOK DE MAKE.COM ------------------------------------------------
   PEGA AQUÍ la URL de tu webhook de Make (guarda en Google Sheets + avisa a tu
   amigo). Mientras esté vacía, la reserva funciona en "modo demo": muestra la
   confirmación pero NO envía nada (verás un aviso en la consola del navegador). */
const MAKE_WEBHOOK_URL = 'https://hook.eu1.make.com/0w8otagp499rdelzf0ec2msidymuvuf3';

/* --- 2) HERO: VÍDEO O IMAGEN (solo afecta a la portada) --------------------
   Cambia SOLO 'mode' entre 'image' y 'video'. Rellena las rutas.
   Si el archivo no existe todavía, se ve un placeholder gráfico con estrellas. */
const HERO_CONFIG = {
  mode:  'image',            // 'image'  ó  'video'
  image: 'img/hero.jpg',     // <- foto de cabecera
  video: 'img/hero.mp4',     // <- vídeo (bucle, sin sonido)
  poster:'img/hero.jpg',     // <- imagen de respaldo mientras carga el vídeo
};

/* --- 3) DOMINIO (para SEO: canonical y compartir en redes) -----------------
   Cuando tengas el dominio final, ponlo aquí SIN barra al final.
   Déjalo vacío y las páginas de producto usarán el dominio actual
   automáticamente. (Para los archivos estáticos —index.html, producto.html,
   sitemap.xml, robots.txt— busca y reemplaza el texto "TU-DOMINIO.com".) */
const SITE_URL = 'https://tienda-starstreets.vercel.app'; // dominio de Vercel (cámbialo si pones dominio propio)
