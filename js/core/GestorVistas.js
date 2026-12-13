/**
 * @file GestorVistas.js
 * @description Administra el ciclo de vida, renderizado y montaje de vistas de la SPA.
 */
export class GestorVistas {
    #vistasRegistradas;
    #vistaActivaNombre;
    #instanciaVistaActiva;
    #contenedorPrincipal;
    #dependencias;

    constructor(contenedorSelector = '#contenedor-principal', dependencias = {}) {
        this.#vistasRegistradas = new Map();
        this.#vistaActivaNombre = null;
        this.#instanciaVistaActiva = null;
        this.#contenedorPrincipal = document.querySelector(contenedorSelector);
        this.#dependencias = dependencias;
        
        if (!this.#contenedorPrincipal) {
            console.error(`Error: No se encontró el contenedor principal con el selector '${contenedorSelector}' en el DOM.`);
        }
    }

    registrarVista(nombre, ClaseVista) {
        this.#vistasRegistradas.set(nombre, ClaseVista);
    }

    mostrar(nombre, params = {}) {
        if (!this.#vistasRegistradas.has(nombre)) {
            console.error(`La vista '${nombre}' no se encuentra registrada.`);
            return;
        }

        this.desmontarActual();

        const ClaseVista = this.#vistasRegistradas.get(nombre);
        this.#instanciaVistaActiva = new ClaseVista(this.#dependencias);
        this.#vistaActivaNombre = nombre;

        if (this.#contenedorPrincipal) {
            const nodo = this.#instanciaVistaActiva.render(params);
            if (nodo instanceof Node) {
                this.#contenedorPrincipal.replaceChildren(nodo);
            }
            if (typeof this.#instanciaVistaActiva.mount === 'function') {
                this.#instanciaVistaActiva.mount(this.#contenedorPrincipal, params);
            }
        }
    }

    desmontarActual() {
        if (this.#instanciaVistaActiva && typeof this.#instanciaVistaActiva.unmount === 'function') {
            this.#instanciaVistaActiva.unmount();
        }
        this.#instanciaVistaActiva = null;
        this.#vistaActivaNombre = null;
    }
}
