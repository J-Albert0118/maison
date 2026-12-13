import { ValidadorReglas } from '../core/ValidadorReglas.js';
import { Configuracion } from './Configuracion.js';

/**
 * @file Cotizacion.js
 * @description Representa una cotización generada en el atelier con conversiones de divisa.
 */
export class Cotizacion {
    #id;
    #fecha;
    #clienteId;
    #configuracion;
    #desglose;
    #totalMXN;
    #conversion;
    #historialConversiones;

    constructor({
        id = null,
        fecha = new Date().toISOString().split('T')[0],
        clienteId = null,
        configuracion = null,
        desglose = {},
        totalMXN = 0,
        conversion = null,
        historialConversiones = []
    } = {}) {
        this.#id = id;
        this.#fecha = fecha;
        this.#clienteId = clienteId;
        this.#configuracion = configuracion instanceof Configuracion ? configuracion.clonar() : new Configuracion(configuracion);
        this.#desglose = { ...desglose };
        this.#totalMXN = Number(totalMXN);
        this.#conversion = conversion ? { ...conversion } : null;
        this.#historialConversiones = Array.isArray(historialConversiones) ? [...historialConversiones] : [];
    }

    get id() { return this.#id; }
    get fecha() { return this.#fecha; }
    get clienteId() { return this.#clienteId; }
    get configuracion() { return this.#configuracion.clonar(); }
    get desglose() { return { ...this.#desglose }; }
    get totalMXN() { return this.#totalMXN; }
    get conversion() { return this.#conversion ? { ...this.#conversion } : null; }
    get historialConversiones() { return [...this.#historialConversiones]; }

    validar(contexto = {}) {
        return ValidadorReglas.evaluarLote([
            ValidadorReglas.validarNumeroPositivo(this.#totalMXN, 'Total MXN'),
            ValidadorReglas.validarFechaISO(this.#fecha, 'Fecha de cotización')
        ]);
    }

    registrarConversion(moneda, tasa, totalConvertido) {
        const registro = { moneda, tasa, totalConvertido, fecha: new Date().toISOString() };
        this.#conversion = registro;
        this.#historialConversiones.push(registro);
    }

    toJSON() {
        return {
            id: this.#id,
            fecha: this.#fecha,
            clienteId: this.#clienteId,
            configuracion: this.#configuracion.toJSON(),
            desglose: { ...this.#desglose },
            totalMXN: this.#totalMXN,
            conversion: this.#conversion ? { ...this.#conversion } : null,
            historialConversiones: [...this.#historialConversiones]
        };
    }
}
