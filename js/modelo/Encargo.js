import { ValidadorReglas } from '../core/ValidadorReglas.js';

/**
 * @file Encargo.js
 * @description Representa un encargo de alta costura y su seguimiento secuencial de etapas.
 */
export class Encargo {
    #id;
    #codigo;
    #clienteId;
    #cotizacionId;
    #fechaCreacion;
    #fechaEstimada;
    #etapas;
    #etapasCompletadas;
    #historial;
    #estado; // 'en_proceso', 'completado', 'cancelado'

    constructor({
        id = null,
        codigo = '',
        clienteId = null,
        cotizacionId = null,
        fechaCreacion = new Date().toISOString().split('T')[0],
        fechaEstimada = '',
        etapas = ['Toma de medidas', 'Boceto y patronaje', 'Primera prueba', 'Prueba final', 'Entrega'],
        etapasCompletadas = 0,
        historial = [],
        estado = 'en_proceso'
    } = {}) {
        this.#id = id;
        this.#codigo = codigo;
        this.#clienteId = clienteId;
        this.#cotizacionId = cotizacionId;
        this.#fechaCreacion = fechaCreacion;
        this.#fechaEstimada = fechaEstimada;
        this.#etapas = Array.isArray(etapas) ? [...etapas] : [];
        this.#etapasCompletadas = Number(etapasCompletadas);
        this.#historial = Array.isArray(historial) ? [...historial] : [];
        this.#estado = estado;
    }

    get id() { return this.#id; }
    get codigo() { return this.#codigo; }
    get clienteId() { return this.#clienteId; }
    get cotizacionId() { return this.#cotizacionId; }
    get fechaCreacion() { return this.#fechaCreacion; }
    get fechaEstimada() { return this.#fechaEstimada; }
    get etapas() { return [...this.#etapas]; }
    get etapasCompletadas() { return this.#etapasCompletadas; }
    get historial() { return [...this.#historial]; }
    get estado() { return this.#estado; }

    validar(contexto = {}) {
        return ValidadorReglas.evaluarLote([
            ValidadorReglas.validarTexto(this.#codigo, 'Código de encargo', 30),
            ValidadorReglas.validarFechaISO(this.#fechaCreacion, 'Fecha de creación')
        ]);
    }

    avanzarEtapa() {
        if (this.#etapasCompletadas < this.#etapas.length) {
            this.#etapasCompletadas++;
            this.#historial.push({
                etapa: this.#etapas[this.#etapasCompletadas - 1],
                fecha: new Date().toISOString()
            });
            if (this.#etapasCompletadas === this.#etapas.length) {
                this.#estado = 'completado';
            }
        }
    }

    calcularProgreso() {
        if (this.#etapas.length === 0) return 0;
        return Math.round((this.#etapasCompletadas / this.#etapas.length) * 100);
    }

    toJSON() {
        return {
            id: this.#id,
            codigo: this.#codigo,
            clienteId: this.#clienteId,
            cotizacionId: this.#cotizacionId,
            fechaCreacion: this.#fechaCreacion,
            fechaEstimada: this.#fechaEstimada,
            etapas: [...this.#etapas],
            etapasCompletadas: this.#etapasCompletadas,
            historial: [...this.#historial],
            estado: this.#estado
        };
    }
}
