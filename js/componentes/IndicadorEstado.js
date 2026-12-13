/**
 * @file IndicadorEstado.js
 * @description Componente visual para mostrar estados de carga, error, vacío o éxito.
 */
export class IndicadorEstado {
    #elemento;

    constructor() {
        this.#elemento = document.createElement('div');
        this.#elemento.className = 'indicador-estado';
    }

    render(mensaje = '', tipo = 'info') {
        this.#elemento.textContent = mensaje;
        this.#elemento.className = `indicador-estado indicador-${tipo}`;
        return this.#elemento;
    }

    mostrarCarga(mensaje = 'Cargando...') {
        return this.render(mensaje, 'carga');
    }

    mostrarError(mensaje = 'Ocurrió un error.') {
        return this.render(mensaje, 'error');
    }

    mostrarVacio(mensaje = 'No hay elementos disponibles.') {
        return this.render(mensaje, 'vacio');
    }

    mostrarExito(mensaje = 'Operación exitosa.') {
        return this.render(mensaje, 'exito');
    }
}
