/**
 * @file ImagenFallback.js
 * @description Define rutas de imágenes de respaldo válidas existentes en el proyecto para evitar errores 404.
 */
export const IMAGEN_FALLBACK_DARK = '../recursos/imagenes/ImgPortada.jpg';
export const IMAGEN_FALLBACK_LIGHT = '../recursos/imagenes/ImgPortada.jpg';
export const IMAGEN_FALLBACK = '../recursos/imagenes/ImgPortada.jpg';

export default IMAGEN_FALLBACK;

export function corregirRutaImagen(ruta) {
    if (!ruta || typeof ruta !== 'string') return '';
    const limpio = ruta.trim();
    if (limpio.startsWith('recursos/') && !limpio.startsWith('../recursos/')) {
        return `../${limpio}`;
    }
    if (limpio.startsWith('./recursos/') && !limpio.startsWith('../recursos/')) {
        return `../${limpio.slice(2)}`;
    }
    return limpio;
}
