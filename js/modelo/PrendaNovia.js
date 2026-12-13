
import { Prenda } from './Prenda.js';
import { ValidadorReglas } from '../core/ValidadorReglas.js';

/**
 * @file PrendaNovia.js
 * @description Entidad especializada para prendas de novia.
 */
export class PrendaNovia extends Prenda {

    #tipoCola;
    #tipoEscote;
    #estiloNovia;

    constructor(params = {}) {

        // Inicializar atributos heredados
        super({ ...params, division: 'novia' });

        const especifica = params.especifico || {};

        // Inicializar atributos particulares
        this.#tipoCola = params.tipoCola || especifica.tipoCola || especifica.tipo_cola || 'catedral';
        this.#tipoEscote = params.tipoEscote || especifica.escote || especifica.tipoEscote || 'corazon';
        this.#estiloNovia = params.estiloNovia || especifica.estiloTraje || especifica.estiloNovia || 'clasico';

        // Validar atributos específicos
        const resultado = this.validarEspecifico();

        if (!resultado.valido) {
            throw new Error(resultado.mensaje);
        }
    }

    // =====================================
    // GETTERS
    // =====================================

    get tipoCola() {
        return this.#tipoCola;
    }

    get tipoEscote() {
        return this.#tipoEscote;
    }

    get estiloNovia() {
        return this.#estiloNovia;
    }

    // =====================================
    // VALIDACIÓN ESPECÍFICA
    // =====================================

    validarEspecifico() {

        return ValidadorReglas.evaluarLote([

            ValidadorReglas.validarTexto(
                this.#tipoCola,
                'Tipo de cola'
            ),

            ValidadorReglas.validarTexto(
                this.#tipoEscote,
                'Tipo de escote'
            ),

            ValidadorReglas.validarTexto(
                this.#estiloNovia,
                'Estilo de novia'
            )

        ]);
    }

    // =====================================
    // POLIMORFISMO
    // =====================================

    obtenerDetalleEspecifico() {

        return {
            ...super.obtenerDetalleEspecifico(),
            tipoCola: this.#tipoCola,
            tipoEscote: this.#tipoEscote,
            estiloNovia: this.#estiloNovia
        };
    }

    obtenerComplementosPermitidos() {

        return [
            'Velo catedral',
            'Tiaras de cristales',
            'Cinturón de pedrería',
            'Ramo cascada'
        ];
    }

    // =====================================
    // SERIALIZACIÓN
    // =====================================

    toJSON() {

        return {
            ...super.toJSON(),
            tipoPrenda: 'novia',
            tipoCola: this.#tipoCola,
            tipoEscote: this.#tipoEscote,
            estiloNovia: this.#estiloNovia
        };
    }
}
