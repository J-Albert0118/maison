/**
 * @file PanelFiltros.js
 * @description Componente para filtrado y ordenamiento de colecciones y catálogo.
 */
export class PanelFiltros {
    #contenedor;
    #onCambioFiltros;

    constructor({ onCambioFiltros = () => {} } = {}) {
        this.#onCambioFiltros = onCambioFiltros;
        this.#contenedor = document.createElement('div');
        this.#contenedor.className = 'panel-filtros';
    }

    render() {
        this.#contenedor.innerHTML = `
            <div class="filtros-wrapper">
                <input type="text" placeholder="Buscar..." class="input-busqueda" />
                <select class="select-orden">
                    <option value="reciente">Más reciente</option>
                    <option value="precio-asc">Precio: Menor a Mayor</option>
                    <option value="precio-desc">Precio: Mayor a Menor</option>
                </select>
            </div>
        `;
        this.#contenedor.querySelector('.input-busqueda')?.addEventListener('input', () => {
            this.aplicarFiltros();
        });
        this.#contenedor.querySelector('.select-orden')?.addEventListener('change', () => {
            this.aplicarFiltros();
        });
        return this.#contenedor;
    }

    obtenerFiltros() {
        const busqueda = this.#contenedor.querySelector('.input-busqueda')?.value || '';
        const orden = this.#contenedor.querySelector('.select-orden')?.value || 'reciente';
        return { busqueda, orden };
    }

    aplicarFiltros() {
        this.#onCambioFiltros(this.obtenerFiltros());
    }

    limpiarFiltros() {
        const input = this.#contenedor.querySelector('.input-busqueda');
        const orden = this.#contenedor.querySelector('.select-orden');
        if (input) input.value = '';
        if (orden) orden.value = 'reciente';
        this.aplicarFiltros();
    }
}
