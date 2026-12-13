
import { Prenda } from './Prenda.js';
import { ValidadorReglas } from '../core/ValidadorReglas.js';

/**
 * @file PrendaQuince.js
 * @description Entidad especializada para prendas de quinceañera.
 */
export class PrendaQuince extends Prenda {

    #lineaTematica;
    #complementosAdmitidos;

    constructor(params = {}) {

        // Inicializar atributos heredados
        super({ ...params, division: 'quinceanera' });

        const especifica = params.especifico || {};

        // Inicializar atributos particulares
        this.#lineaTematica = params.lineaTematica || especifica.lineaTematica || especifica.linea_tematica || 'real';

        const compsRaw = params.complementosAdmitidos || especifica.complementosAdmitidos || especifica.complementos_admitidos;
        this.#complementosAdmitidos = Array.isArray(compsRaw) && compsRaw.length > 0
            ? [...compsRaw]
            : [
                'Tiara imperial',
                'Cetro de cristales',
                'Ramos de rosas'
            ];

        // Validar atributos específicos
        const resultado = this.validarEspecifico();

        if (!resultado.valido) {
            throw new Error(resultado.mensaje);
        }
    }

    // =====================================
    // GETTERS
    // =====================================

    get lineaTematica() {
        return this.#lineaTematica;
    }

    get complementosAdmitidos() {
        return [...this.#complementosAdmitidos];
    }

    // =====================================
    // VALIDACIÓN ESPECÍFICA
    // =====================================

    validarEspecifico() {

        const resultado = ValidadorReglas.validarTexto(
            this.#lineaTematica,
            'Línea temática'
        );

        if (!resultado.valido) {
            return resultado;
        }

        const complementosValidos =
            Array.isArray(this.#complementosAdmitidos) &&
            this.#complementosAdmitidos.length > 0 &&
            this.#complementosAdmitidos.every(
                complemento =>
                    typeof complemento === 'string' &&
                    complemento.trim().length > 0
            );

        if (!complementosValidos) {
            return {
                valido: false,
                mensaje: 'Los complementos admitidos deben contener textos válidos'
            };
        }

        return {
            valido: true,
            mensaje: ''
        };
    }

    // =====================================
    // POLIMORFISMO
    // =====================================

    obtenerDetalleEspecifico() {

        return {
            ...super.obtenerDetalleEspecifico(),
            lineaTematica: this.#lineaTematica,
            complementosAdmitidos: [...this.#complementosAdmitidos]
        };
    }

    obtenerComplementosPermitidos() {

        return [...this.#complementosAdmitidos];
    }

    // =====================================
    // SERIALIZACIÓN
    // =====================================

    toJSON() {

        return {
            ...super.toJSON(),
            tipoPrenda: 'quinceanera',
            lineaTematica: this.#lineaTematica,
            complementosAdmitidos: [
                ...this.#complementosAdmitidos
            ]
        };
    }
}
