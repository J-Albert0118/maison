import { IMAGEN_FALLBACK_DARK, corregirRutaImagen } from './ImagenFallback.js';

/**
 * @file TarjetaPrenda.js
 * @description Componente visual para representar una tarjeta de prenda.
 */
export class TarjetaPrenda {
    #prenda;
    #elemento;
    #onSeleccionar;

    constructor(prenda, { onSeleccionar = () => {} } = {}) {
        this.#prenda = prenda;
        this.#onSeleccionar = onSeleccionar;
        this.#elemento = document.createElement('div');
        this.#elemento.className = 'tarjeta-prenda';
    }

    render() {
        const imagenCruda = this.#prenda.imagenes?.[0] || IMAGEN_FALLBACK_DARK;
        const imagen = corregirRutaImagen(imagenCruda);
        const precio = Number(this.#prenda.precioBase || 0).toLocaleString('es-MX');

        this.#elemento.innerHTML = `
            <div class="tarjeta-imagen-wrapper">
                <img src="${imagen}" alt="${this.#prenda.nombre}" onerror="this.onerror=null;this.src='${IMAGEN_FALLBACK_DARK}'" />
            </div>
            <div class="tarjeta-info">
                <p class="tarjeta-division">${this.#prenda.division} · ${this.#prenda.categoria || 'Alta costura'}</p>
                <h3>${this.#prenda.nombre}</h3>
                <p><strong>Diseñador / Atelier:</strong> ${this.#prenda.disenador || 'Maison Élégance'}</p>
                <p><strong>Confección artesanal:</strong> ${this.#prenda.horasConfeccion || 0} horas</p>
                <p><strong>Material:</strong> ${this.#prenda.material || 'Tejido noble'}</p>
                <p><strong>Disponibilidad:</strong> ${this.#prenda.disponibilidad || 'Disponible'}${this.#prenda.edicionLimitada ? ' · Edición limitada' : ''}</p>
                <p class="tarjeta-precio">$${precio} MXN</p>
                <button type="button" class="btn-ver-ficha">Ver Ficha</button>
            </div>
        `;
        this.configurarEventos();
        return this.#elemento;
    }

    configurarEventos() {
        this.#elemento.querySelector('.btn-ver-ficha')?.addEventListener('click', () => {
            this.#onSeleccionar(this.#prenda);
        });
    }

    destruir() {
        this.#elemento.remove();
    }
}

