import { PanelFiltros } from '../componentes/PanelFiltros.js';
import { IndicadorEstado } from '../componentes/IndicadorEstado.js';
import { IMAGEN_FALLBACK_DARK, corregirRutaImagen } from '../componentes/ImagenFallback.js';

/**
 * @file VistaColecciones.js
 * @description Vista inmersiva cinematográfica para explorar colecciones de alta costura (Inspiración Honkai: Star Rail / Editorial de Lujo).
 */
export class VistaColecciones {
    #contenedor;
    #casaDeModas;
    #panelFiltros;
    #filtrosActuales;

    constructor(dependencias = {}) {
        this.#contenedor = document.createElement('div');
        this.#contenedor.className = 'vista-colecciones-inmersiva';
        this.#casaDeModas = dependencias.casaDeModas || null;
        this.#panelFiltros = new PanelFiltros({
            onCambioFiltros: (filtros) => this.aplicarFiltrosYOrden(filtros)
        });
        this.#filtrosActuales = { busqueda: '', orden: 'reciente' };
    }

    render(params = {}) {
        const colecciones = this.#casaDeModas ? this.#casaDeModas.consultarColecciones() : [];
        const prendas = this.#casaDeModas ? this.#casaDeModas.consultarPrendas() : [];
        const contarPrendas = coleccion => coleccion.numeroPrendas
            || prendas.filter(prenda => String(prenda.coleccionId) === String(coleccion.id)).length;
        const coleccionProtagonista = colecciones[0] || {
            nombre: 'Nocturne',
            division: 'Gala',
            temporada: 'Otoño-Invierno',
            anio: 2026,
            inspiracion: 'Arquitectura y luces nocturnas',
            descripcion: 'Una colección de siluetas sofisticadas inspiradas en el misterio de los firmamentos estelares.',
            imagen: IMAGEN_FALLBACK_DARK,
            numeroPrendas: 1,
            id: 'col-gala-2026'
        };
        const cantidadPiezasProtagonista = contarPrendas(coleccionProtagonista);

        this.#contenedor.innerHTML = `
            <!-- ESCENARIO PANORÁMICO PROTAGONISTA -->
            <section class="coleccion-hero-panoramico">
                <div class="panoramico-bg-wrapper">
                    <img src="${corregirRutaImagen(coleccionProtagonista.imagen || 'recursos/imagenes/ImgPortada2.jpg')}" alt="${coleccionProtagonista.nombre}" class="panoramico-imagen-fondo" onerror="this.onerror=null;this.src='${IMAGEN_FALLBACK_DARK}'" />
                    <div class="panoramico-gradient-overlay"></div>
                </div>
                <div class="panoramico-content">
                    <span class="editorial-eyebrow">Maison Élégance • Edición Panorámica</span>
                    <h1 class="panoramico-title font-cinzel">${coleccionProtagonista.nombre}</h1>
                    <p class="panoramico-subtitle font-playfair">${coleccionProtagonista.inspiracion}</p>
                    <p class="panoramico-descripcion font-montserrat">${coleccionProtagonista.descripcion}</p>
                    <div class="panoramico-actions">
                        <button class="btn-couture-primary" data-id="${coleccionProtagonista.id}">
                            Explorar Escenario Principal
                        </button>
                        <span class="panoramico-numeracion">01 / ${String(Math.max(colecciones.length, 1)).padStart(2, '0')} • Colección Insignia</span>
                    </div>
                </div>
                <div class="panoramico-floating-badge">
                    <span class="badge-label">Temporada</span>
                    <span class="badge-value font-cinzel">${coleccionProtagonista.temporada} ${coleccionProtagonista.anio}</span>
                    <span class="badge-piezas">${cantidadPiezasProtagonista} ${cantidadPiezasProtagonista === 1 ? 'pieza' : 'piezas'}</span>
                </div>
            </section>

            <!-- SECCIÓN DE FILTRADO Y COMPOSICIONES ASIMÉTRICAS -->
            <section class="colecciones-galeria-seccion">
                <div class="colecciones-header-container">
                    <div class="editorial-header-info">
                        <span class="sub-eyebrow">Archivo de Temporadas</span>
                        <h2 class="font-cinzel">Colecciones Exclusivas</h2>
                        <p class="font-playfair">Navegación inmersiva por los universos creativos de la casa.</p>
                    </div>
                    <div class="panel-filtros-container"></div>
                </div>

                <div class="lista-colecciones asimetrica-grid"></div>
            </section>
        `;

        const btnHero = this.#contenedor.querySelector('.panoramico-actions .btn-couture-primary');
        if (btnHero) {
            btnHero.addEventListener('click', () => {
                this.abrirDetalleColeccion(coleccionProtagonista.id);
            });
        }

        const contenedorFiltros = this.#contenedor.querySelector('.panel-filtros-container');
        if (contenedorFiltros) {
            contenedorFiltros.appendChild(this.#panelFiltros.render());
            const orden = contenedorFiltros.querySelector('.select-orden');
            if (orden) {
                orden.innerHTML = `
                    <option value="reciente">Más reciente</option>
                    <option value="antiguo">Más antigua</option>
                `;
                orden.value = this.#filtrosActuales.orden;
            }
            const busqueda = contenedorFiltros.querySelector('.input-busqueda');
            if (busqueda) busqueda.value = this.#filtrosActuales.busqueda;
        }

        this.renderizarListaColecciones();
        return this.#contenedor;
    }
    unmount() {
        this.#contenedor.remove();
    }

    renderizaColeccionesFiltradas() {
        this.renderizarListaColecciones();
    }

    renderizarListaColecciones() {
        const listaEl = this.#contenedor.querySelector('.lista-colecciones');
        if (!listaEl) return;

        listaEl.innerHTML = '';
        const colecciones = this.#casaDeModas ? this.#casaDeModas.consultarColecciones() : [];
        const prendas = this.#casaDeModas ? this.#casaDeModas.consultarPrendas() : [];
        const contarPrendas = coleccion => coleccion.numeroPrendas
            || prendas.filter(prenda => String(prenda.coleccionId) === String(coleccion.id)).length;

        // Filtrado y orden
        let filtradas = colecciones.filter(col => {
            const termino = this.#filtrosActuales.busqueda.toLowerCase();
            const nombre = col.nombre.toLowerCase();
            const inspiracion = col.inspiracion.toLowerCase();
            const division = col.division.toLowerCase();
            return nombre.includes(termino) || inspiracion.includes(termino) || division.includes(termino);
        });

        if (this.#filtrosActuales.orden === 'reciente') {
            filtradas.sort((a, b) => b.anio - a.anio);
        } else if (this.#filtrosActuales.orden === 'antiguo') {
            filtradas.sort((a, b) => a.anio - b.anio);
        }

        if (filtradas.length === 0) {
            const indicador = new IndicadorEstado();
            listaEl.appendChild(indicador.mostrarVacio('No se encontraron colecciones con los criterios seleccionados.'));
            return;
        }

        filtradas.forEach((col, index) => {
            const card = document.createElement('article');
            card.className = `tarjeta-coleccion-editorial ${index % 2 === 0 ? 'layout-par' : 'layout-impar'}`;
            const numStr = String(index + 1).padStart(2, '0');
            const cantidadPiezas = contarPrendas(col);

            card.innerHTML = `
                <div class="tarjeta-imagen-wrapper marco-couture">
                    <img src="${corregirRutaImagen(col.imagen || IMAGEN_FALLBACK_DARK)}" alt="${col.nombre}" loading="lazy" onerror="this.onerror=null;this.src='${IMAGEN_FALLBACK_DARK}'" />
                    <div class="tarjeta-numeracion-flotante">${numStr}</div>
                </div>
                <div class="tarjeta-contenido-panel">
                    <span class="tarjeta-division-temporada">${col.division} • ${col.temporada} ${col.anio} · ${cantidadPiezas} ${cantidadPiezas === 1 ? 'pieza' : 'piezas'}</span>
                    <h3 class="font-cinzel">${col.nombre}</h3>
                    <p class="tarjeta-inspiracion font-playfair"><span>Inspiración:</span> ${col.inspiracion}</p>
                    <p class="tarjeta-descripcion font-montserrat">${col.descripcion}</p>
                    <div class="tarjeta-footer-actions">
                        <button class="btn-couture-secondary btn-ver-coleccion" data-id="${col.id}">
                            Explorar Escenario
                        </button>
                    </div>
                </div>
            `;

            card.querySelector('.btn-ver-coleccion').addEventListener('click', () => {
                this.abrirDetalleColeccion(col.id);
            });

            listaEl.appendChild(card);
        });
    }

    aplicarFiltrosYOrden(filtros = {}) {
        this.#filtrosActuales = { ...this.#filtrosActuales, ...filtros };
        this.renderizarListaColecciones();
    }

    abrirDetalleColeccion(coleccionId) {
        if (window.maisonApp) {
            window.maisonApp.navegarA('catalogo', { coleccionId, origen: 'colecciones' });
        }
    }

    volverACatalogo() {
        if (window.maisonApp) {
            window.maisonApp.navegarA('catalogo');
        }
    }
}

