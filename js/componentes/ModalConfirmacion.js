/**
 * @file ModalConfirmacion.js
 * @description Componente modal accesible para confirmaciones de usuario.
 */
export class ModalConfirmacion {
    #modalElemento;
    #onConfirmar;

    constructor({ onConfirmar = () => {} } = {}) {
        this.#onConfirmar = onConfirmar;
        this.#modalElemento = document.createElement('div');
        this.#modalElemento.className = 'modal-confirmacion';
    }

    render(titulo = 'Confirmación', mensaje = '¿Está seguro de realizar esta acción?') {
        this.#modalElemento.innerHTML = `
            <div class="modal-contenido" role="dialog" aria-modal="true">
                <h3>${titulo}</h3>
                <p>${mensaje}</p>
                <div class="modal-acciones">
                    <button class="btn-cancelar">Cancelar</button>
                    <button class="btn-aceptar">Aceptar</button>
                </div>
            </div>
        `;
        this.configurarEventos();
        return this.#modalElemento;
    }

    configurarEventos() {
        this.#modalElemento.querySelector('.btn-cancelar')?.addEventListener('click', () => this.cerrar());
        this.#modalElemento.querySelector('.btn-aceptar')?.addEventListener('click', () => {
            this.#onConfirmar();
            this.cerrar();
        });
    }

    abrir(contenedor = document.body) {
        contenedor.appendChild(this.#modalElemento);
    }

    cerrar() {
        if (this.#modalElemento.parentElement) {
            this.#modalElemento.parentElement.removeChild(this.#modalElemento);
        }
    }

    destruir() {
        this.cerrar();
    }
}
