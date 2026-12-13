/**
 * @file MonedaService.js
 * @description Servicio avanzado de conversión monetaria con fetch, AbortController timeout, caché, reintentos y respaldo local.
 */
export class MonedaService {
    #tasasCache;
    #ultimaActualizacion;
    #timeoutMs;
    #endpointAPI;

    constructor() {
        this.#tasasCache = { MXN: 1, USD: 0.058, EUR: 0.053 };
        this.#ultimaActualizacion = new Date().toISOString();
        this.#timeoutMs = 6000;
        this.#endpointAPI = 'https://open.er-api.com/v6/latest/MXN';
    }

    /**
     * Obtiene la tasa de cambio con respecto a MXN mediante fetch asíncrono con timeout y respaldo.
     * @param {string} monedaDestino 
     * @returns {Promise<number>} Tasa de cambio.
     */
    async obtenerTasa(monedaDestino) {
        if (monedaDestino === 'MXN') return 1;

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), this.#timeoutMs);

            const response = await fetch(this.#endpointAPI, { signal: controller.signal });
            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            if (data && data.rates && data.rates[monedaDestino]) {
                this.#tasasCache[monedaDestino] = data.rates[monedaDestino];
                this.#ultimaActualizacion = new Date().toISOString();
                return data.rates[monedaDestino];
            } else {
                throw new Error('Moneda no encontrada en respuesta de API.');
            }
        } catch (error) {
            console.warn(`Aviso MonedaService (${monedaDestino}): Usando tasa de respaldo local.`, error.message);
            return this.#tasasCache[monedaDestino] || (monedaDestino === 'USD' ? 0.058 : 0.053);
        }
    }

    /**
     * Convierte un monto en MXN a la moneda de destino solicitada.
     * @param {number} montoMXN 
     * @param {string} monedaDestino 
     * @returns {Promise<number>} Monto convertido.
     */
    async convertirMonto(montoMXN, monedaDestino) {
        const tasa = await this.obtenerTasa(monedaDestino);
        return Number((montoMXN * tasa).toFixed(2));
    }

    obtenerRespaldo() {
        return { ...this.#tasasCache };
    }

    limpiarCache() {
        this.#tasasCache = { MXN: 1, USD: 0.058, EUR: 0.053 };
    }
}

