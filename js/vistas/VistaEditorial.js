import { IndicadorEstado } from '../componentes/IndicadorEstado.js';
import { IMAGEN_FALLBACK_DARK } from '../componentes/ImagenFallback.js';

/**
 * @file VistaEditorial.js
 * @description Vista editorial para técnicas artesanales, pasarelas y artículos.
 */
export class VistaEditorial {
    #contenedor;
    #casaDeModas;
    #seccionActiva;
    #filtro;
    #articuloExpandido;
    #contenidoSemillas;
    #cargandoSemillas;

    constructor(dependencias = {}) {
        this.#contenedor = document.createElement('div');
        this.#contenedor.className = 'vista-editorial';
        this.#casaDeModas = dependencias.casaDeModas || null;
        this.#seccionActiva = 'todos';
        this.#filtro = '';
        this.#articuloExpandido = null;
        this.#contenidoSemillas = null;
        this.#cargandoSemillas = false;
    }

    render(params = {}) {
        const seccionSolicitada = params.seccion || this.#seccionActiva;
        this.#seccionActiva = ['todos', 'tecnica', 'evento', 'articulo'].includes(seccionSolicitada)
            ? seccionSolicitada
            : 'todos';
        this.#filtro = params.filtro || '';
        this.#contenedor.innerHTML = `
            <h2>Editorial Maison Élégance</h2>
            <div class="editorial-controles">
                <nav class="editorial-pestanas" aria-label="Secciones editoriales">
                    <button type="button" data-seccion="todos">TODO</button>
                    <button type="button" data-seccion="tecnica">TÉCNICAS</button>
                    <button type="button" data-seccion="evento">EVENTOS</button>
                    <button type="button" data-seccion="articulo">ARTÍCULOS</button>
                </nav>
                <input class="editorial-filtro" type="search" placeholder="Buscar contenido editorial..." />
            </div>
            <div class="editorial-listado"></div>
        `;
        const filtro = this.#contenedor.querySelector('.editorial-filtro');
        if (filtro) filtro.value = this.#filtro;
        this.#actualizarPestanas();
        this.filtrarContenido(this.#filtro);
        this.#cargarContenidoEditorialDeSemillas();
        return this.#contenedor;
    }

    mount() {
        this.#contenedor.addEventListener('click', event => {
            const seccion = event.target.closest('[data-seccion]');
            if (seccion) {
                this.cambiarSeccion(seccion.dataset.seccion);
                return;
            }
            const accion = event.target.closest('[data-accion]');
            if (!accion) return;
            if (accion.dataset.accion === 'expandir') this.alternarArticulo(accion.dataset.id);
            else if (accion.dataset.accion === 'prenda') {
                window.maisonApp?.navegarA('fichaPrenda', {
                    prendaId: accion.dataset.id,
                    origen: 'editorial'
                });
            }
        });
        this.#contenedor.querySelector('.editorial-filtro')?.addEventListener('input', event => {
            this.filtrarContenido(event.currentTarget.value);
        });
    }

    unmount() {
        this.#contenedor.remove();
    }

    cambiarSeccion(seccion) {
        if (!['todos', 'tecnica', 'evento', 'articulo'].includes(seccion)) return;
        this.#seccionActiva = seccion;
        this.#actualizarPestanas();
        this.filtrarContenido(this.#filtro);
    }

    filtrarContenido(filtro = '') {
        this.#filtro = String(filtro || '').trim().toLowerCase();
        const listado = this.#contenedor.querySelector('.editorial-listado');
        if (!listado) return;
        const contenidosModelo = this.#casaDeModas?.consultarContenidoEditorial() || [];
        const contenidos = Array.isArray(contenidosModelo) && contenidosModelo.length
            ? contenidosModelo
            : this.#contenidoSemillas || [];
        const filtrados = (Array.isArray(contenidos) ? contenidos : []).filter(item => {
            if (!item || typeof item !== 'object') return false;
            const tipo = String(item.tipo || 'articulo').trim().toLowerCase();
            const coincideSeccion = this.#seccionActiva === 'todos' || tipo === this.#seccionActiva;
            const texto = `${item.titulo || ''} ${item.descripcion || ''} ${item.contenidoCompleto || ''}`.toLowerCase();
            return coincideSeccion && texto.includes(this.#filtro);
        });

        listado.replaceChildren();
        if (!filtrados.length) {
            listado.appendChild(new IndicadorEstado().mostrarVacio('No hay contenido editorial para los filtros seleccionados.'));
            return;
        }
        const etiquetas = { tecnica: 'Técnica', evento: 'Evento', articulo: 'Artículo' };
        listado.innerHTML = filtrados.map(item => {
            const expandido = String(this.#articuloExpandido) === String(item.id);
            const tipo = String(item.tipo || 'articulo').trim().toLowerCase();
            const imagen = (Array.isArray(item.imagenes) ? item.imagenes[0] : '') || IMAGEN_FALLBACK_DARK;
            const contenidoCompleto = this.#escaparHTML(item.contenidoCompleto || item.descripcion)
                .replace(/\r?\n/g, '<br>');
            const prendasRelacionadas = Array.isArray(item.referenciaPrendasIds)
                ? item.referenciaPrendasIds[0]
                : null;
            return `
                <article class="editorial-item marco-couture">
                    <div class="editorial-imagen-wrapper">
                        <img src="${this.#escaparHTML(imagen)}" alt="${this.#escaparHTML(item.titulo)}"
                            loading="lazy" onerror="this.onerror=null;this.src='${IMAGEN_FALLBACK_DARK}'" />
                    </div>
                    <div class="editorial-item-contenido">
                        <span class="editorial-tipo">${etiquetas[tipo] || 'Editorial'}</span>
                        <h3>${this.#escaparHTML(item.titulo)}</h3>
                        <p class="editorial-resumen">${this.#escaparHTML(item.descripcion)}</p>
                        <div class="editorial-contenido-completo ${expandido ? 'is-open' : ''}"
                            aria-hidden="${String(!expandido)}" ${expandido ? '' : 'inert'}>
                            <div class="editorial-contenido-inner">
                                <p>${contenidoCompleto}</p>
                                ${prendasRelacionadas ? `
                                    <button type="button" class="btn-prenda-editorial" data-accion="prenda"
                                        data-id="${this.#escaparHTML(prendasRelacionadas)}">
                                        Ver prenda relacionada
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                        <button type="button" class="btn-leer-editorial" data-accion="expandir"
                            data-id="${this.#escaparHTML(item.id)}" aria-expanded="${String(expandido)}">
                            ${expandido ? 'CERRAR ARTÍCULO' : 'LEER MÁS'}
                        </button>
                    </div>
                </article>
            `;
        }).join('');
    }

    alternarArticulo(id) {
        this.#articuloExpandido = String(this.#articuloExpandido) === String(id) ? null : id;
        this.filtrarContenido(this.#filtro);
    }

    async #cargarContenidoEditorialDeSemillas() {
        const contenidos = this.#casaDeModas?.consultarContenidoEditorial();
        if ((Array.isArray(contenidos) && contenidos.length)
            || this.#contenidoSemillas !== null
            || this.#cargandoSemillas) return;

        this.#cargandoSemillas = true;
        try {
            const respuesta = await fetch('../data/semillas.json');
            if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
            const semillas = await respuesta.json();
            this.#contenidoSemillas = [
                ...(Array.isArray(semillas.tecnicas) ? semillas.tecnicas : []).map(item => this.#normalizarSemilla(item, 'tecnica')),
                ...(Array.isArray(semillas.eventos) ? semillas.eventos : []).map(item => this.#normalizarSemilla(item, 'evento')),
                ...(Array.isArray(semillas.articulos) ? semillas.articulos : []).map(item => this.#normalizarSemilla(item, 'articulo'))
            ];
            this.filtrarContenido(this.#filtro);
        } catch (error) {
            console.error('No se pudieron cargar las semillas editoriales:', error);
        } finally {
            this.#cargandoSemillas = false;
        }
    }

    #normalizarSemilla(item, tipo) {
        return {
            ...item,
            tipo: String(item.tipo || tipo).trim().toLowerCase(),
            contenidoCompleto: item.contenidoCompleto || item.contenido || item.descripcion || item.resumen || '',
            referenciaPrendasIds: item.referenciaPrendasIds || item.prendasRelacionadas || item.prendasIds || []
        };
    }

    #actualizarPestanas() {
        this.#contenedor.querySelectorAll('[data-seccion]').forEach(boton => {
            const activo = boton.dataset.seccion === this.#seccionActiva;
            boton.classList.toggle('activo', activo);
            boton.setAttribute('aria-pressed', String(activo));
        });
    }

    #escaparHTML(valor) {
        const entidades = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
        return String(valor ?? '').replace(/[&<>"']/g, caracter => entidades[caracter]);
    }
}
