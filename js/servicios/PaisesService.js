/**
 * @file PaisesService.js
 * @description Servicio para consulta en vivo de países mediante API REST pública, normalización, timeout, caché, prevención de llamadas duplicadas y respaldo local.
 */
export class PaisesService {
    #paisesCache;
    #endpointAPI;
    #timeoutMs;
    #origenDatos;
    #promesaEnCurso;

    constructor() {
        this.#endpointAPI = 'https://restcountries.com/v3.1/all?fields=name,cca2,idd';
        this.#timeoutMs = 5000;
        this.#origenDatos = 'No inicializado';
        this.#promesaEnCurso = null;
        this.#paisesCache = [
            { codigo: 'MX', nombre: 'México', lada: '+52' },
            { codigo: 'US', nombre: 'Estados Unidos', lada: '+1' },
            { codigo: 'ES', nombre: 'España', lada: '+34' },
            { codigo: 'FR', nombre: 'Francia', lada: '+33' },
            { codigo: 'IT', nombre: 'Italia', lada: '+39' },
            { codigo: 'GB', nombre: 'Reino Unido', lada: '+44' },
            { codigo: 'DE', nombre: 'Alemania', lada: '+49' }
        ];
    }

    /**
     * Obtiene el origen de los datos de la última consulta ('API' o 'Respaldo Local').
     * @returns {string}
     */
    obtenerOrigenDatos() {
        return this.#origenDatos;
    }

    /**
     * Obtiene el listado de países desde la API REST con prevención de llamadas duplicadas y respaldo local por CORS/Timeout/Conexión.
     * @returns {Promise<Array<Object>>} Lista normalizada de países.
     */
    async obtenerPaises() {
        // Evitar solicitudes repetidas innecesarias si ya tenemos una promesa en curso
        if (this.#promesaEnCurso) {
            return this.#promesaEnCurso;
        }

        this.#promesaEnCurso = (async () => {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), this.#timeoutMs);

                const response = await fetch(this.#endpointAPI, { signal: controller.signal });
                clearTimeout(timeoutId);

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                if (Array.isArray(data) && data.length > 0) {
                    const normalizados = data.map(p => {
                        const ladaRoot = p.idd?.root || '';
                        const ladaSuffix = (p.idd?.suffixes && p.idd.suffixes.length > 0) ? p.idd.suffixes[0] : '';
                        const lada = ladaRoot ? `${ladaRoot}${ladaSuffix}` : '+';
                        return {
                            codigo: p.cca2 || '',
                            nombre: p.name?.common || 'Desconocido',
                            lada: lada !== '+' ? lada : '+52'
                        };
                    }).sort((a, b) => a.nombre.localeCompare(b.nombre));

                    this.#paisesCache = normalizados;
                    this.#origenDatos = 'API (REST Countries)';
                    return normalizados;
                } else {
                    throw new Error('Estructura de datos de países vacía o inválida.');
                }
            } catch (error) {
                this.#origenDatos = 'Respaldo Local (CORS/Red/Timeout)';
                console.warn(`[PaisesService] Aviso: Usando listado de respaldo local (${error.message}). Nota: Las restricciones CORS en restcountries.com son externas al navegador.`);
                return [...this.#paisesCache];
            } finally {
                this.#promesaEnCurso = null;
            }
        })();

        return this.#promesaEnCurso;
    }
}


