import { IMAGEN_FALLBACK_DARK, corregirRutaImagen } from '../componentes/ImagenFallback.js';

const FILTROS_LOOKBOOK = [
    { id: 'todos', etiqueta: 'TODOS' },
    { id: 'gala', etiqueta: 'GALA' },
    { id: 'novia', etiqueta: 'NOVIA' },
    { id: 'quinceañera', etiqueta: 'QUINCEAÑERA' },
    { id: 'atelier', etiqueta: 'ATELIER' }
];
const TARJETAS_POR_PAGINA = 4;

export class VistaMaison {
    #contenedor;
    #casaDeModas;
    #filtroActivo = 'todos';
    #paginaActual = 0;
    #montada = false;
    #manejarClick = event => {
        const control = event.target instanceof Element
            ? event.target.closest('[data-navegar], [data-filtro], [data-pagina], [data-prenda-id]')
            : null;
        if (!control || !this.#contenedor.contains(control)) return;

        if (control.dataset.navegar) {
            window.maisonApp?.navegarA(control.dataset.navegar);
            return;
        }
        if (control.dataset.prendaId) {
            window.maisonApp?.navegarA('fichaPrenda', {
                prendaId: control.dataset.prendaId,
                origen: 'maison'
            });
            return;
        }
        if (control.dataset.filtro) {
            this.#filtroActivo = control.dataset.filtro;
            this.#paginaActual = 0;
            this.#renderizarTarjetas();
            return;
        }
        if (control.dataset.pagina) {
            const paginas = this.#obtenerPaginas();
            this.#paginaActual = Math.max(0, Math.min(paginas - 1, this.#paginaActual + Number(control.dataset.pagina)));
            this.#renderizarTarjetas();
        }
    };

    constructor(dependencias = {}) {
        this.#contenedor = document.createElement('div');
        this.#contenedor.className = 'vista-maison';
        this.#casaDeModas = dependencias.casaDeModas || null;
    }

    render() {
        this.#contenedor.innerHTML = `
            <section class="maison-lookbook" aria-labelledby="maison-lookbook-titulo">
                <header class="maison-lookbook-encabezado">
                    <div>
                        <span class="maison-subtitulo-editorial">RUNWAY LOOKBOOK //</span>
                        <h2 id="maison-lookbook-titulo">SILUETAS DE TEMPORADA</h2>
                    </div>
                    <div class="maison-lookbook-paginacion" aria-label="Paginación del lookbook">
                        <span class="maison-lookbook-contador" aria-live="polite"></span>
                        <button type="button" data-pagina="-1" aria-label="Página anterior">←</button>
                        <button type="button" data-pagina="1" aria-label="Página siguiente">→</button>
                    </div>
                </header>
                <div class="maison-lookbook-controles">
                    <nav class="maison-lookbook-filtros" aria-label="Filtrar siluetas">
                        ${FILTROS_LOOKBOOK.map(filtro => `
                            <button type="button" data-filtro="${filtro.id}" aria-pressed="${filtro.id === this.#filtroActivo}">${filtro.etiqueta}</button>
                        `).join('')}
                    </nav>
                </div>
                <div class="maison-lookbook-grid" aria-live="polite"></div>
            </section>
        `;
        this.#renderizarTarjetas();
        return this.#contenedor;
    }

    mount() {
        if (this.#montada) return;
        this.#contenedor.addEventListener('click', this.#manejarClick);
        this.#montada = true;
    }

    unmount() {
        if (this.#montada) {
            this.#contenedor.removeEventListener('click', this.#manejarClick);
            this.#montada = false;
        }
        this.#contenedor.remove();
    }

    #obtenerPrendasFiltradas() {
        const prendas = this.#casaDeModas?.consultarPrendas() || [];
        if (this.#filtroActivo === 'todos') return prendas;

        if (this.#filtroActivo === 'atelier') {
            const seleccion = [];
            const divisionesIncluidas = new Set();
            for (const prenda of prendas) {
                const division = this.#normalizar(prenda.division);
                if (!divisionesIncluidas.has(division)) {
                    seleccion.push(prenda);
                    divisionesIncluidas.add(division);
                }
            }
            for (const prenda of prendas) {
                if (seleccion.length === TARJETAS_POR_PAGINA) break;
                if (!seleccion.includes(prenda)) seleccion.push(prenda);
            }
            return seleccion;
        }

        return prendas.filter(prenda => this.#normalizar(prenda.division) === this.#normalizar(this.#filtroActivo));
    }

    #obtenerPaginas() {
        return Math.max(1, Math.ceil(this.#obtenerPrendasFiltradas().length / TARJETAS_POR_PAGINA));
    }

    #renderizarTarjetas() {
        const grid = this.#contenedor.querySelector('.maison-lookbook-grid');
        if (!grid) return;

        const prendas = this.#obtenerPrendasFiltradas();
        const paginas = this.#obtenerPaginas();
        this.#paginaActual = Math.min(this.#paginaActual, paginas - 1);
        const inicio = this.#paginaActual * TARJETAS_POR_PAGINA;
        const visibles = prendas.length
            ? Array.from({ length: Math.min(TARJETAS_POR_PAGINA, prendas.length - inicio) }, (_, indice) =>
                prendas[inicio + indice])
            : [];

        grid.innerHTML = visibles.map((prenda, indice) => {
            const nombre = this.#escapar(prenda.nombre || 'Silueta de temporada');
            const imagen = this.#escapar(prenda.imagenes?.[0] || IMAGEN_FALLBACK_DARK);
            const precio = Number(prenda.precioBase || 0).toLocaleString('es-MX');
            const numero = String(inicio + indice + 1).padStart(2, '0');
            return `
                <article class="maison-lookbook-tarjeta">
                    <div class="maison-lookbook-imagen">
                        <span class="maison-lookbook-etiqueta">${numero} / ${this.#escapar(prenda.division || 'ATELIER')}</span>
                        <img src="${imagen}" alt="${nombre}" loading="lazy" onerror="this.onerror=null;this.src='${IMAGEN_FALLBACK_DARK}'" />
                    </div>
                    <div class="maison-lookbook-detalle">
                        <h3>${nombre}</h3>
                        <p>$${precio} MXN</p>
                    </div>
                    <button type="button" class="maison-lookbook-ficha" data-prenda-id="${this.#escapar(prenda.id)}">VER LA SILUETA <span aria-hidden="true">↗</span></button>
                </article>
            `;
        }).join('');

        this.#contenedor.querySelectorAll('[data-filtro]').forEach(button => {
            const activo = button.dataset.filtro === this.#filtroActivo;
            button.classList.toggle('activo', activo);
            button.setAttribute('aria-pressed', String(activo));
        });
        const contador = this.#contenedor.querySelector('.maison-lookbook-contador');
        if (contador) {
            contador.textContent = prendas.length === 0
                ? '00 — 00'
                : `${String(inicio + 1).padStart(2, '0')} — ${String(inicio + visibles.length).padStart(2, '0')}`;
        }
        this.#contenedor.querySelectorAll('[data-pagina]').forEach(button => {
            button.disabled = Number(button.dataset.pagina) < 0
                ? this.#paginaActual === 0
                : this.#paginaActual >= paginas - 1;
        });
    }

    #normalizar(valor) {
        return String(valor || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    }

    #escapar(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[caracter]);
    }
}
