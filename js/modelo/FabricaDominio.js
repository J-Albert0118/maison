import { PrendaGala } from './PrendaGala.js';
import { PrendaNovia } from './PrendaNovia.js';
import { PrendaQuince } from './PrendaQuince.js';
import { Prenda } from './Prenda.js';
import { Coleccion } from './Coleccion.js';
import { Cliente } from './Cliente.js';
import { Cita } from './Cita.js';
import { Configuracion } from './Configuracion.js';
import { Cotizacion } from './Cotizacion.js';
import { Encargo } from './Encargo.js';
import { ContenidoEditorial } from './ContenidoEditorial.js';

/**
 * @file FabricaDominio.js
 * @description Fábrica para crear y reconstruir entidades del dominio Maison Élégance.
 */
export class FabricaDominio {

    static crearPrenda(datos = {}) {
        const fuente = datos || {};
        const division = String(fuente.division || '').trim().toLowerCase();
        if (division === 'gala') return new PrendaGala(fuente);
        if (division === 'novia') return new PrendaNovia(fuente);
        if (division === 'quinceanera' || division === 'quinceañera' || division === 'quince') return new PrendaQuince(fuente);
        return new Prenda(fuente);
    }

    static crearColeccion(datos = {}) {
        const fuente = datos || {};
        const temporada = String(fuente.temporada ?? '').trim()
            ? fuente.temporada
            : 'Alta Costura';
        return new Coleccion({ ...fuente, temporada });
    }

    static crearCliente(datos = {}) {
        return new Cliente(datos);
    }

    static crearCita(datos = {}) {
        return new Cita(datos);
    }

    static crearConfiguracion(datos = {}) {
        return new Configuracion(datos);
    }

    static crearCotizacion(datos = {}) {
        if (datos && !datos.configuracion && (datos.silueta || datos.tejido || datos.color || datos.prendaId)) {
            datos = {
                ...datos,
                configuracion: FabricaDominio.crearConfiguracion(datos)
            };
        }
        return new Cotizacion(datos);
    }

    static crearEncargo(datos = {}) {
        return new Encargo(datos);
    }

    static crearContenidoEditorial(datos = {}) {
        return new ContenidoEditorial(datos);
    }
}
