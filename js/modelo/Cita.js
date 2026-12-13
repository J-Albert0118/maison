import { ValidadorReglas } from '../core/ValidadorReglas.js';

/**
 * @file Cita.js
 * @description Representa una cita agendada en el salón privado o atelier.
 */
export class Cita {
    #id;
    #clienteId;
    #servicio;
    #fecha;
    #hora;
    #division;
    #referenciaId;
    #observaciones;
    #estado; // 'pendiente', 'confirmada', 'realizada', 'cancelada'
    #fechaRegistro;

    constructor({
        id = null,
        clienteId = null,
        servicio = '',
        fecha = '',
        hora = '',
        division = '',
        referenciaId = null,
        observaciones = '',
        estado = 'pendiente',
        fechaRegistro = new Date().toISOString()
    } = {}) {
        this.#id = id;
        this.#clienteId = clienteId;
        this.#servicio = servicio;
        this.#fecha = fecha;
        this.#hora = hora;
        this.#division = division;
        this.#referenciaId = referenciaId;
        this.#observaciones = observaciones;
        this.#estado = estado;
        this.#fechaRegistro = fechaRegistro;
    }

    get id() { return this.#id; }
    get clienteId() { return this.#clienteId; }
    get servicio() { return this.#servicio; }
    get fecha() { return this.#fecha; }
    get hora() { return this.#hora; }
    get division() { return this.#division; }
    get referenciaId() { return this.#referenciaId; }
    get observaciones() { return this.#observaciones; }
    get estado() { return this.#estado; }
    get fechaRegistro() { return this.#fechaRegistro; }

    validar(contexto = {}) {
        const { citasExistentes = [] } = contexto;
        return ValidadorReglas.validarCita(
            this.#fecha,
            this.#hora,
            citasExistentes,
            this.#id
        );
    }

    confirmar() {
        if (this.#estado === 'pendiente') {
            this.#estado = 'confirmada';
        }
    }

    cancelar() {
        if (this.#estado !== 'realizada') {
            this.#estado = 'cancelada';
        }
    }

    marcarRealizada() {
        if (this.#estado === 'confirmada' || this.#estado === 'pendiente') {
            this.#estado = 'realizada';
        }
    }

    actualizarObservaciones(obs) {
        if (obs) this.#observaciones = obs;
    }

    toJSON() {
        return {
            id: this.#id,
            clienteId: this.#clienteId,
            servicio: this.#servicio,
            fecha: this.#fecha,
            hora: this.#hora,
            division: this.#division,
            referenciaId: this.#referenciaId,
            observaciones: this.#observaciones,
            estado: this.#estado,
            fechaRegistro: this.#fechaRegistro
        };
    }
}
