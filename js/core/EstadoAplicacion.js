/**
 * @file EstadoAplicacion.js
 * @description Administra el estado global de la aplicación SPA Maison Élégance.
 */
export class EstadoAplicacion {
    #vistaActual;
    #filtrosVista;
    #perfilActivo;
    #suscriptores;
    #parametrosVista;

    constructor() {
        this.#vistaActual = 'maison';
        this.#filtrosVista = {};
        this.#perfilActivo = null;
        this.#suscriptores = [];
        this.#parametrosVista = {};
    }

    get vistaActual() { return this.#vistaActual; }
    get perfilActivo() { return this.#perfilActivo; }
    get parametrosVista() { return { ...this.#parametrosVista }; }

    establecerVista(vista, parametros = {}) {
        this.#vistaActual = vista;
        this.#parametrosVista = { ...parametros };
        this.notificarEstado();
    }

    guardarFiltrosVista(vista, filtros) {
        this.#filtrosVista[vista] = { ...filtros };
    }

    obtenerFiltrosVista(vista) {
        return this.#filtrosVista[vista] || {};
    }

    seleccionarPerfil(perfil, notificar = true) {
        this.#perfilActivo = perfil;
        if (notificar) this.notificarEstado();
    }

    notificarEstado() {
        for (const callback of this.#suscriptores) {
            callback({
                vistaActual: this.#vistaActual,
                perfilActivo: this.#perfilActivo,
                parametrosVista: this.parametrosVista
            });
        }
    }

    suscribir(callback) {
        if (typeof callback === 'function') {
            this.#suscriptores.push(callback);
        }
    }
}
