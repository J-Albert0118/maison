/**
 * @file AsesorEstilismo.js
 * @description Módulo de innovación y recomendación inteligente de estilismo.
 */
export class AsesorEstilismo {
    #catalogoPrendas;

    constructor(catalogoPrendas = []) {
        this.#catalogoPrendas = Array.isArray(catalogoPrendas) ? [...catalogoPrendas] : [];
    }

    evaluarCandidatas(preferencias = {}) {
        return this.#catalogoPrendas.map(prenda => ({
            prenda,
            afinidad: this.calcularAfinidad(prenda, preferencias)
        })).sort((a, b) => b.afinidad - a.afinidad);
    }

    calcularAfinidad(prenda, preferencias = {}) {
        let puntuacion = 50;
        if (preferencias.division && prenda.division === preferencias.division) {
            puntuacion += 30;
        }
        if (preferencias.color && prenda.color === preferencias.color) {
            puntuacion += 20;
        }
        return Math.min(puntuacion, 100);
    }

    compararPrendas(prendaIdA, prendaIdB) {
        const pA = this.#catalogoPrendas.find(p => p.id === prendaIdA);
        const pB = this.#catalogoPrendas.find(p => p.id === prendaIdB);
        return { prendaA: pA, prendaB: pB };
    }

    sugerirAlternativas(prendaId) {
        return this.#catalogoPrendas.filter(p => p.id !== prendaId).slice(0, 3);
    }
}
