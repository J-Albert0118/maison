
import { ValidadorReglas } from '../core/ValidadorReglas.js';

/**
 * @file ContenidoEditorial.js
 * @description Administra artículos editoriales,
 * técnicas artesanales y eventos de pasarela.
 */
export class ContenidoEditorial {

    #id;
    #tipo;
    #titulo;
    #descripcion;
    #contenidoCompleto;
    #imagenes;
    #fecha;
    #referenciaPrendasIds;
    #estado;

    constructor({
        id = null,
        tipo = 'articulo',
        titulo = '',
        descripcion = '',
        contenidoCompleto = '',
        imagenes = [],
        fecha = '',
        referenciaPrendasIds = [],
        estado = 'publicado'
    } = {}) {

        this.#id = id;
        this.#tipo = tipo;
        this.#titulo = titulo;
        this.#descripcion = descripcion;
        this.#contenidoCompleto = contenidoCompleto || descripcion;
        this.#imagenes = Array.isArray(imagenes)
            ? [...imagenes] : [];
        const hoy = new Date().toISOString().split('T')[0];
        this.#fecha = (typeof fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(fecha)) ? fecha : hoy;
        this.#referenciaPrendasIds = Array.isArray(
            referenciaPrendasIds
        ) ? [...referenciaPrendasIds] : [];
        this.#estado = estado;

        // Validar al crear
        const resultado = this.validar();

        if (!resultado.valido) {
            throw new Error(resultado.mensaje);
        }
    }

    // =====================================
    // GETTERS
    // =====================================

    get id() { return this.#id; }
    get tipo() { return this.#tipo; }
    get titulo() { return this.#titulo; }
    get descripcion() { return this.#descripcion; }
    get contenidoCompleto() { return this.#contenidoCompleto; }
    get imagenes() { return [...this.#imagenes]; }
    get fecha() { return this.#fecha; }

    get referenciaPrendasIds() {
        return [...this.#referenciaPrendasIds];
    }

    get estado() { return this.#estado; }

    // =====================================
    // VALIDACIÓN
    // =====================================

    validar(contexto = {}) {

        const { prendasExistentes = [] } = contexto;

        const tiposPermitidos = [
            'tecnica',
            'evento',
            'articulo'
        ];

        if (!tiposPermitidos.includes(this.#tipo)) {
            return {
                valido: false,
                mensaje: 'El tipo de contenido editorial no es válido.'
            };
        }

        const resultado = ValidadorReglas.evaluarLote([

            ValidadorReglas.validarTexto(
                this.#titulo,
                'Título editorial',
                150
            ),

            ValidadorReglas.validarTexto(
                this.#descripcion,
                'Descripción editorial',
                2000
            ),

            ValidadorReglas.validarFechaISO(
                this.#fecha
            )

        ]);

        if (!resultado.valido) {
            return resultado;
        }

        if (typeof this.#contenidoCompleto !== 'string' || this.#contenidoCompleto.length > 10000) {
            return { valido: false, mensaje: 'El contenido editorial debe ser texto de hasta 10000 caracteres.' };
        }

        // Validar imágenes
        if (!Array.isArray(this.#imagenes) ||
            !this.#imagenes.every(
                imagen =>
                    typeof imagen === 'string' &&
                    imagen.trim().length > 0
            )) {

            return {
                valido: false,
                mensaje: 'Las imágenes deben contener rutas válidas.'
            };
        }

        // Validar referencias
        if (!Array.isArray(this.#referenciaPrendasIds)) {
            return {
                valido: false,
                mensaje: 'Las referencias de prendas deben ser una lista.'
            };
        }

        // Comprobar existencia de prendas cuando se proporciona catálogo
        if (prendasExistentes.length > 0) {

            for (const prendaId of this.#referenciaPrendasIds) {

                const resultadoReferencia =
                    ValidadorReglas.validarIntegridadReferencial(
                        prendaId,
                        prendasExistentes,
                        'Prenda'
                    );

                if (!resultadoReferencia.valido) {
                    return resultadoReferencia;
                }
            }
        }

        // Estados permitidos según el tipo
        const estadosPermitidos = {
            tecnica: ['activo', 'inactivo'],
            evento: ['proximo', 'realizado'],
            articulo: ['publicado', 'borrador']
        };

        if (!estadosPermitidos[this.#tipo].includes(this.#estado)) {
            return {
                valido: false,
                mensaje: 'El estado no corresponde al tipo de contenido.'
            };
        }

        return {
            valido: true,
            mensaje: ''
        };
    }

    // =====================================
    // ACTUALIZAR CONTENIDO
    // =====================================

    actualizarContenido(datos = {}) {

        const hoy = new Date().toISOString().split('T')[0];
        const fechaIngresada = datos.fecha ?? this.#fecha;
        const fechaValida = (typeof fechaIngresada === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(fechaIngresada)) ? fechaIngresada : hoy;

        const nuevoEstado = {
            titulo: datos.titulo ?? this.#titulo,
            descripcion: datos.descripcion ?? this.#descripcion,
            contenidoCompleto: datos.contenidoCompleto ?? this.#contenidoCompleto,
            fecha: fechaValida,
            imagenes: datos.imagenes ?? this.#imagenes,
            referenciaPrendasIds:
                datos.referenciaPrendasIds ??
                this.#referenciaPrendasIds,
            estado: datos.estado ?? this.#estado
        };

        // Validar antes de modificar
        const estadosPermitidos = {
            tecnica: ['activo', 'inactivo'],
            evento: ['proximo', 'realizado'],
            articulo: ['publicado', 'borrador']
        };

        const resultado = ValidadorReglas.evaluarLote([

            ValidadorReglas.validarTexto(
                nuevoEstado.titulo,
                'Título editorial',
                150
            ),

            ValidadorReglas.validarTexto(
                nuevoEstado.descripcion,
                'Descripción editorial',
                2000
            ),

            ValidadorReglas.validarFechaISO(
                nuevoEstado.fecha
            )

        ]);

        if (!resultado.valido) {
            throw new Error(resultado.mensaje);
        }

        if (typeof nuevoEstado.contenidoCompleto !== 'string' || nuevoEstado.contenidoCompleto.length > 10000) {
            throw new Error('El contenido editorial debe ser texto de hasta 10000 caracteres.');
        }

        if (!Array.isArray(nuevoEstado.imagenes) ||
            !nuevoEstado.imagenes.every(
                imagen =>
                    typeof imagen === 'string' &&
                    imagen.trim().length > 0
            )) {
            throw new Error('La lista de imágenes no es válida.');
        }

        if (!Array.isArray(nuevoEstado.referenciaPrendasIds)) {
            throw new Error('Las referencias de prendas no son válidas.');
        }

        if (!estadosPermitidos[this.#tipo].includes(nuevoEstado.estado)) {
            throw new Error('El estado no corresponde al tipo de contenido.');
        }

        // Aplicar cambios
        this.#titulo = nuevoEstado.titulo;
        this.#descripcion = nuevoEstado.descripcion;
        this.#contenidoCompleto = nuevoEstado.contenidoCompleto;
        this.#fecha = nuevoEstado.fecha;
        this.#imagenes = [...nuevoEstado.imagenes];
        this.#referenciaPrendasIds = [
            ...nuevoEstado.referenciaPrendasIds
        ];
        this.#estado = nuevoEstado.estado;

        return this;
    }

    // =====================================
    // SERIALIZACIÓN
    // =====================================

    toJSON() {

        return {
            id: this.#id,
            tipo: this.#tipo,
            titulo: this.#titulo,
            descripcion: this.#descripcion,
            contenidoCompleto: this.#contenidoCompleto,
            imagenes: [...this.#imagenes],
            fecha: this.#fecha,
            referenciaPrendasIds: [
                ...this.#referenciaPrendasIds
            ],
            estado: this.#estado
        };
    }
}
