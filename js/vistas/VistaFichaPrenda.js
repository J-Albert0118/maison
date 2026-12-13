import { IndicadorEstado } from '../componentes/IndicadorEstado.js';
import { IMAGEN_FALLBACK_DARK } from '../componentes/ImagenFallback.js';

/**
 * @file VistaFichaPrenda.js
 * @description Vista detallada de una prenda de alta costura.
 */
export class VistaFichaPrenda {
    #contenedor;
    #casaDeModas;
    #storageService;
    #estado;
    #prendaActual;
    #indiceImagen;
    #origenRetorno;
    #parametrosRetorno;

    constructor(dependencias = {}) {
        this.#contenedor = document.createElement('div');
        this.#contenedor.className = 'vista-ficha-prenda';
        this.#casaDeModas = dependencias.casaDeModas || null;
        this.#storageService = dependencias.storageService || null;
        this.#estado = dependencias.estado || null;
        this.#prendaActual = null;
        this.#indiceImagen = 0;
        this.#origenRetorno = 'catalogo';
        this.#parametrosRetorno = {};
    }

    render(params = {}) {
        const prendaId = params.prendaId || null;
        this.#origenRetorno = params.origen || 'catalogo';
        this.#parametrosRetorno = params.parametrosRetorno || {};

        if (this.#casaDeModas && prendaId) {
            if (String(this.#prendaActual?.id) !== String(prendaId)) this.#indiceImagen = 0;
            this.#prendaActual = this.#casaDeModas.obtenerPrenda(prendaId);
        }

        this.#contenedor.innerHTML = `
            <div class="ficha-acciones-superior">
                <button type="button" class="btn-volver">← Volver</button>
            </div>
            <div class="ficha-contenido-principal"></div>
        `;

        const contenidoEl = this.#contenedor.querySelector('.ficha-contenido-principal');

        if (!this.#prendaActual) {
            const indicador = new IndicadorEstado();
            contenidoEl.appendChild(indicador.mostrarError('Prenda no encontrada o ID inválido.'));
            return this.#contenedor;
        }

        const imagenes = this.#prendaActual.imagenes || [];
        const imagenActualUrl = imagenes[this.#indiceImagen] || IMAGEN_FALLBACK_DARK;
        const perfil = this.#estado?.perfilActivo;
        const primerCliente = this.#casaDeModas?.gestionarClientes()[0];
        const clienteId = (typeof perfil === 'object' ? perfil?.id : perfil) || primerCliente?.id || 'cliente_activo_default';
        const esFavorita = this.#casaDeModas?.consultarFavoritos(clienteId).includes(this.#prendaActual.id) || false;

        contenidoEl.innerHTML = `
            <div class="galeria-prenda">
                <div class="imagen-principal-wrapper">
                    <img class="imagen-prenda-principal" src="${imagenActualUrl}" alt="${this.#prendaActual.nombre}" onerror="this.onerror=null;this.src='${IMAGEN_FALLBACK_DARK}'" />
                </div>
                ${imagenes.length > 1 ? `
                    <div class="minaturas-galeria">
                        ${imagenes.map((img, idx) => `
                            <button type="button" class="miniatura-btn ${idx === this.#indiceImagen ? 'activo' : ''}" data-indice="${idx}" aria-label="Ver imagen ${idx + 1}">
                                <img src="${img}" alt="" onerror="this.onerror=null;this.src='${IMAGEN_FALLBACK_DARK}'" />
                            </button>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
            <div class="detalles-prenda">
                <h2>${this.#prendaActual.nombre}</h2>
                <p class="codigo-prenda">Código: ${this.#prendaActual.codigo}</p>
                <p class="precio-prenda">$${this.#prendaActual.precioBase} MXN</p>
                <div class="especificaciones">
                    <p><strong>División:</strong> ${this.#prendaActual.division}</p>
                    <p><strong>Categoría:</strong> ${this.#prendaActual.categoria}</p>
                    <p><strong>Material:</strong> ${this.#prendaActual.material || 'No especificado'}</p>
                    <p><strong>Color:</strong> ${this.#prendaActual.color || 'No especificado'}</p>
                    <p><strong>Silueta:</strong> ${this.#prendaActual.silueta || 'No especificada'}</p>
                    <p><strong>Atelier:</strong> ${this.#prendaActual.disenador || 'Maison Élégance'}</p>
                    <p><strong>Confección artesanal:</strong> ${this.#prendaActual.horasConfeccion || 0} horas</p>
                    <p><strong>Disponibilidad:</strong> ${this.#prendaActual.disponibilidad || 'Disponible'}${this.#prendaActual.edicionLimitada ? ' · Edición limitada' : ''}</p>
                </div>
                <p class="descripcion-prenda">${this.#prendaActual.descripcion}</p>
                <div class="acciones-ficha">
                    <button type="button" class="btn-favorito" aria-pressed="${esFavorita}">${esFavorita ? '❤️ En Favoritos' : '🤍 Añadir a Favoritos'}</button>
                    <button type="button" class="btn-configurador">✨ Personalizar en Atelier</button>
                    <button type="button" class="btn-cita">📅 Agendar Cita Privada</button>
                </div>
            </div>
        `;

        return this.#contenedor;
    }

    mount(contenedor, params = {}) {
        this.#contenedor.querySelector('.btn-volver')?.addEventListener('click', () => {
            this.volverConContexto();
        });

        this.#contenedor.querySelectorAll('.miniatura-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = Number(e.currentTarget.getAttribute('data-indice'));
                this.cambiarImagenGaleria(idx);
            });
        });

        this.#contenedor.querySelector('.btn-favorito')?.addEventListener('click', () => {
            this.alternarFavorito();
        });

        this.#contenedor.querySelector('.btn-configurador')?.addEventListener('click', () => {
            this.irAConfigurador();
        });

        this.#contenedor.querySelector('.btn-cita')?.addEventListener('click', () => {
            this.irACita();
        });
    }

    unmount() {
        this.#contenedor.remove();
    }

    cambiarImagenGaleria(indice) {
        if (!this.#prendaActual || !Number.isInteger(indice) || indice < 0 || indice >= this.#prendaActual.imagenes.length) return;
        this.#indiceImagen = indice;
        const imagenes = this.#prendaActual.imagenes || [];
        const imagenActualUrl = imagenes[this.#indiceImagen] || IMAGEN_FALLBACK_DARK;
        
        const imgPrincipal = this.#contenedor.querySelector('.imagen-prenda-principal');
        if (imgPrincipal) {
            imgPrincipal.src = imagenActualUrl;
            imgPrincipal.alt = this.#prendaActual.nombre;
        }

        this.#contenedor.querySelectorAll('.miniatura-btn').forEach((btn, idx) => {
            if (idx === this.#indiceImagen) {
                btn.classList.add('activo');
            } else {
                btn.classList.remove('activo');
            }
        });
    }

    alternarFavorito() {
        if (!this.#prendaActual || !this.#casaDeModas) return;
        const perfil = this.#estado?.perfilActivo;
        const primerCliente = this.#casaDeModas.gestionarClientes()[0];
        const clienteId = (typeof perfil === 'object' ? perfil?.id : perfil) || primerCliente?.id || 'cliente_activo_default';
        const favs = this.#casaDeModas.gestionarFavoritos(clienteId, this.#prendaActual.id, 'toggle');
        if (this.#storageService && !this.#storageService.guardar(this.#casaDeModas.exportarEstado())) {
            console.error('El favorito cambió en la sesión, pero no se pudo guardar localmente.');
        }
        const esFav = favs.includes(this.#prendaActual.id);
        const btnFav = this.#contenedor.querySelector('.btn-favorito');
        if (btnFav) {
            btnFav.textContent = esFav ? '❤️ En Favoritos' : '🤍 Añadir a Favoritos';
            btnFav.setAttribute('aria-pressed', String(esFav));
        }
    }

    irAConfigurador() {
        if (!this.#prendaActual) return;
        if (window.maisonApp) {
            window.maisonApp.navegarA('atelier', { prendaId: this.#prendaActual.id });
        }
    }

    irACita() {
        if (!this.#prendaActual) return;
        if (window.maisonApp) {
            window.maisonApp.navegarA('salonPrivado', {
                prendaInteres: this.#prendaActual.nombre,
                prendaId: this.#prendaActual.id
            });
        }
    }

    volverConContexto() {
        if (window.maisonApp) {
            window.maisonApp.navegarA(this.#origenRetorno, this.#parametrosRetorno);
        }
    }
}

