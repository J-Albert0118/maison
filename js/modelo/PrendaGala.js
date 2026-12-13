import { Prenda } from './Prenda.js';
import { ValidadorReglas } from '../core/ValidadorReglas.js';

/**
 * @file PrendaGala.js
 * @description Entidad especializada para prendas de gala.
 */
export class PrendaGala extends Prenda {
    #nivelBordado;
    #tipoCorte;

    constructor(params = {}) {
        super({ ...params, division: 'gala' });
        this.#nivelBordado = params.nivelBordado || 'estandar';
        this.#tipoCorte = params.tipoCorte || 'recto';
    }

    get nivelBordado() { return this.#nivelBordado; }
    get tipoCorte() { return this.#tipoCorte; }

        validarEspecifico() {

        return ValidadorReglas.evaluarLote([

            ValidadorReglas.validarTexto(
                this.#nivelBordado,
                'Nivel de bordado'
            ),

            ValidadorReglas.validarTexto(
                this.#tipoCorte,
                'Tipo de corte'
            )

        ]);
    }

    obtenerDetalleEspecifico() {
        return {
            ...super.obtenerDetalleEspecifico(),
            nivelBordado: this.#nivelBordado,
            tipoCorte: this.#tipoCorte
        };
    }

    obtenerComplementosPermitidos() {
        return ['Estola de seda', 'Clutch joya', 'Guantes largos'];
    }

    toJSON() {
        return {
            ...super.toJSON(),
            tipoPrenda: 'gala',
            nivelBordado: this.#nivelBordado,
            tipoCorte: this.#tipoCorte
        };
    }
}
