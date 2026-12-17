import { TarjetaPrenda } from '../componentes/TarjetaPrenda.js';
import { IndicadorEstado } from '../componentes/IndicadorEstado.js';

/**
 * @file VistaCatalogo.js
 * @description Vista del catálogo general de prendas.
 */
export class VistaCatalogo {
    #contenedor;
    #casaDeModas;
    #storageService;
    #filtrosActuales;
    #tarjetasPrendas;
    #cargaSemillasEnCurso;

    constructor(dependencias = {}) {
        this.#contenedor = document.createElement('div');
        this.#contenedor.className = 'vista-catalogo';
        this.#casaDeModas = dependencias.casaDeModas || null;
        this.#storageService = dependencias.storageService || null;
        this.#filtrosActuales = {
            coleccionId: '',
            division: '',
            categoria: ''
        };
        this.#tarjetasPrendas = [];
        this.#cargaSemillasEnCurso = false;
    }

    render(params = {}) {
        for (const filtro of ['coleccionId', 'division', 'categoria']) {
            if (params[filtro] !== undefined) this.#filtrosActuales[filtro] = params[filtro];
        }

        const prendas = this.#casaDeModas?.consultarPrendas() || [];
        this.#contenedor.innerHTML = `
            <header class="catalogo-encabezado">
                <span class="maison-subtitulo-editorial">EL ARCHIVO DE LA CASA</span>
                <h2>Catálogo de Alta Costura</h2>
                <p>Piezas concebidas en el atelier, con atención a cada línea y cada detalle.</p>
            </header>
            <nav class="catalogo-filtros-rapidos" aria-label="Filtrar por división">
                <button type="button" data-filtro-rapido="division" data-valor="" aria-pressed="false">Todas las divisiones</button>
                <button type="button" data-filtro-rapido="division" data-valor="Gala" aria-pressed="false">Gala</button>
                <button type="button" data-filtro-rapido="division" data-valor="Novia" aria-pressed="false">Novia</button>
                <button type="button" data-filtro-rapido="division" data-valor="Quinceañera" aria-pressed="false">Quinceañera</button>
            </nav>
            <nav class="catalogo-categorias-rapidas" aria-label="Filtrar por categoría">
            </nav>
            <p class="catalogo-resultados" aria-live="polite"></p>
            <div class="grid-catalogo"></div>
        `;

        this.#renderizarCategoriasRapidas(prendas);
        this.renderizarGridPrendas();
        this.#actualizarFiltrosRapidos();
        return this.#contenedor;
    }

    mount() {
        this.#contenedor.addEventListener('click', event => {
            const button = event.target.closest('[data-filtro-rapido]');
            if (!button || !this.#contenedor.contains(button)) return;
            const { filtroRapido, valor } = button.dataset;
            this.#filtrosActuales[filtroRapido] = valor;
            if (filtroRapido === 'division' && !valor) {
                this.#filtrosActuales.coleccionId = '';
            }
            this.#actualizarFiltrosRapidos();
            this.renderizarGridPrendas();
        });
    }

    unmount() {
        for (const tarjeta of this.#tarjetasPrendas) {
            if (typeof tarjeta.destruir === 'function') {
                tarjeta.destruir();
            }
        }
        this.#tarjetasPrendas = [];
        this.#contenedor.remove();
    }

    renderizarGridPrendas() {
        const gridEl = this.#contenedor.querySelector('.grid-catalogo');
        if (!gridEl) return;

        gridEl.innerHTML = '';
        this.#tarjetasPrendas = [];

        const prendas = this.#casaDeModas?.consultarPrendas() || [];

        let filtradas = prendas.filter(prenda => {
            if (this.#filtrosActuales.coleccionId && prenda.coleccionId !== this.#filtrosActuales.coleccionId) {
                return false;
            }
            if (this.#filtrosActuales.division
                && this.#normalizar(prenda.division) !== this.#normalizar(this.#filtrosActuales.division)) {
                return false;
            }
            if (this.#filtrosActuales.categoria && prenda.categoria !== this.#filtrosActuales.categoria) {
                return false;
            }
            return true;
        });

        if (filtradas.length === 0) {
            const resultados = this.#contenedor.querySelector('.catalogo-resultados');
            if (resultados) resultados.textContent = '0 piezas';
            const indicador = new IndicadorEstado();
            gridEl.appendChild(indicador.mostrarVacio('No se encontraron prendas con los filtros aplicados.'));
            if (prendas.length === 0) this.#cargarPrendasSemilla();
            return;
        }

        const resultados = this.#contenedor.querySelector('.catalogo-resultados');
        if (resultados) resultados.textContent = `${filtradas.length} ${filtradas.length === 1 ? 'pieza' : 'piezas'}`;

        for (const prenda of filtradas) {
            const tarjeta = new TarjetaPrenda(prenda, {
                onSeleccionar: (p) => this.abrirFicha(p.id)
            });
            this.#tarjetasPrendas.push(tarjeta);
            gridEl.appendChild(tarjeta.render());
        }
    }

    configurarPorDivision(division) {
        this.#filtrosActuales.division = division;
        this.#actualizarFiltrosRapidos();
        this.renderizarGridPrendas();
    }

    async #cargarPrendasSemilla() {
        if (this.#cargaSemillasEnCurso || !this.#casaDeModas) return;
        this.#cargaSemillasEnCurso = true;
        try {
            const respuesta = await fetch('../data/semillas.json');
            if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
            const semillas = await respuesta.json();
            if (!Array.isArray(semillas.prendas) || semillas.prendas.length === 0) {
                throw new Error('Las semillas no contienen prendas.');
            }
            this.#casaDeModas.cargarEstado({ prendas: semillas.prendas });
            if (this.#storageService
                && !this.#storageService.guardar(this.#casaDeModas.exportarEstado())) {
                console.error('No se pudo guardar la restauración de las prendas semilla.');
            }
            this.#renderizarCategoriasRapidas(semillas.prendas);
            this.renderizarGridPrendas();
            this.#actualizarFiltrosRapidos();
        } catch (error) {
            console.error('No se pudieron restaurar las prendas semilla del catálogo:', error);
        } finally {
            this.#cargaSemillasEnCurso = false;
        }
    }

    #renderizarCategoriasRapidas(prendas) {
        const nav = this.#contenedor.querySelector('.catalogo-categorias-rapidas');
        if (!nav) return;
        const categorias = [...new Set(prendas.map(prenda => prenda.categoria).filter(Boolean))].sort();
        const botones = [['', 'Todas las categorías'], ...categorias.map(categoria => [categoria, categoria])]
            .map(([valor, texto]) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.dataset.filtroRapido = 'categoria';
                button.dataset.valor = valor;
                button.setAttribute('aria-pressed', 'false');
                button.textContent = texto;
                return button;
            });
        nav.replaceChildren(...botones);
    }

    #texto(valor) {
        return Array.isArray(valor) ? valor.join(', ') : String(valor ?? '');
    }

    #normalizar(valor) {
        return this.#texto(valor).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    }

    #actualizarFiltrosRapidos() {
        this.#contenedor.querySelectorAll('[data-filtro-rapido]').forEach(button => {
            const { filtroRapido, valor } = button.dataset;
            const activo = this.#normalizar(this.#filtrosActuales[filtroRapido]) === this.#normalizar(valor);
            button.classList.toggle('activo', activo);
            button.setAttribute('aria-pressed', String(activo));
        });
    }

    abrirFicha(prendaId) {
        if (window.maisonApp) {
            window.maisonApp.navegarA('fichaPrenda', {
                prendaId,
                origen: 'catalogo',
                parametrosRetorno: { ...this.#filtrosActuales }
            });
        }
    }
}

