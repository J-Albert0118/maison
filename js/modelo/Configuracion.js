import { ValidadorReglas } from '../core/ValidadorReglas.js';

/**
 * @file Configuracion.js
 * @description Administra la configuración o personalización de una prenda en el atelier.
 */
export class Configuracion {
    #id;
    #prendaId;
    #tipo;
    #silueta;
    #tejido;
    #color;
    #detalles;
    #complementos;
    #confeccion;
    #medidas;
    #borrador;

    constructor({
        id = null,
        prendaId = null,
        tipo = '',
        silueta = '',
        tejido = '',
        color = '',
        detalles = '',
        complementos = [],
        confeccion = '',
        medidas = {},
        borrador = true
    } = {}) {
        this.#id = id;
        this.#prendaId = prendaId;
        this.#tipo = tipo;
        this.#silueta = silueta;
        this.#tejido = tejido;
        this.#color = color;
        this.#detalles = detalles;
        this.#complementos = Array.isArray(complementos) ? [...complementos] : [];
        this.#confeccion = confeccion;
        this.#medidas = { ...medidas };
        this.#borrador = Boolean(borrador);
    }

    get id() { return this.#id; }
    get prendaId() { return this.#prendaId; }
    get tipo() { return this.#tipo; }
    get silueta() { return this.#silueta; }
    get tejido() { return this.#tejido; }
    get color() { return this.#color; }
    get detalles() { return this.#detalles; }
    get complementos() { return [...this.#complementos]; }
    get confeccion() { return this.#confeccion; }
    get medidas() { return { ...this.#medidas }; }
    get borrador() { return this.#borrador; }

    validar(contexto = {}) {
        if (this.#borrador && (!this.#medidas || Object.keys(this.#medidas).length === 0)) {
            return { valido: true, mensaje: '' };
        }
        return ValidadorReglas.evaluarLote([
            ValidadorReglas.validarMedidasCorporales(this.#medidas)
        ]);
    }

    actualizarPaso(pasoDatos = {}) {
        if (pasoDatos.silueta) this.#silueta = pasoDatos.silueta;
        if (pasoDatos.tejido) this.#tejido = pasoDatos.tejido;
        if (pasoDatos.color) this.#color = pasoDatos.color;
        if (pasoDatos.detalles) this.#detalles = pasoDatos.detalles;
        if (pasoDatos.complementos) this.#complementos = [...pasoDatos.complementos];
        if (pasoDatos.medidas) this.#medidas = { ...pasoDatos.medidas };
    }

    depurarCompatibilidad(prenda = null) {
        if (!prenda || typeof prenda.obtenerComplementosPermitidos !== 'function') {
            return { compatible: false, mensaje: 'Se requiere una prenda para verificar la configuración.' };
        }
        const permitidos = prenda.obtenerComplementosPermitidos();
        const incompatibles = this.#complementos.filter(complemento => !permitidos.includes(complemento));
        return incompatibles.length
            ? { compatible: false, mensaje: `Complementos no permitidos: ${incompatibles.join(', ')}.` }
            : { compatible: true, mensaje: '' };
    }

    clonar() {
        return new Configuracion({
            id: null,
            prendaId: this.#prendaId,
            tipo: this.#tipo,
            silueta: this.#silueta,
            tejido: this.#tejido,
            color: this.#color,
            detalles: this.#detalles,
            complementos: [...this.#complementos],
            confeccion: this.#confeccion,
            medidas: { ...this.#medidas },
            borrador: true
        });
    }

    toJSON() {
        return {
            id: this.#id,
            prendaId: this.#prendaId,
            tipo: this.#tipo,
            silueta: this.#silueta,
            tejido: this.#tejido,
            color: this.#color,
            detalles: this.#detalles,
            complementos: [...this.#complementos],
            confeccion: this.#confeccion,
            medidas: { ...this.#medidas },
            borrador: this.#borrador
        };
    }
}
