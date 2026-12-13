
import { ValidadorReglas } from '../core/ValidadorReglas.js';

/**
 * @file Coleccion.js
 * @description Entidad que representa una colección de alta costura.
 */
export class Coleccion {

    #id;
    #nombre;
    #division;
    #temporada;
    #anio;
    #inspiracion;
    #descripcion;
    #imagen;
    #activo;
    #numeroPrendas;

    constructor({
        id = null,
        nombre = '',
        division = '',
        temporada = '',
        anio = new Date().getFullYear(),
        inspiracion = '',
        descripcion = '',
        imagen = '',
        activo = true,
        numeroPrendas = 0
    } = {}) {

        // Inicializar atributos
        this.#id = id;
        this.#nombre = nombre;
        this.#division = division;
        this.#temporada = temporada;
        this.#anio = Number(anio);
        this.#inspiracion = inspiracion;
        this.#descripcion = descripcion;
        this.#imagen = imagen;
        this.#activo = activo;
        this.#numeroPrendas = Math.max(0, Number(numeroPrendas) || 0);

        // Validar al crear la colección
        const resultado = this.validar();

        if (!resultado.valido) {
            throw new Error(resultado.mensaje);
        }
    }

    // =====================================
    // GETTERS
    // =====================================

    get id() { return this.#id; }
    get nombre() { return this.#nombre; }
    get division() { return this.#division; }
    get temporada() { return this.#temporada; }
    get anio() { return this.#anio; }
    get inspiracion() { return this.#inspiracion; }
    get descripcion() { return this.#descripcion; }
    get imagen() { return this.#imagen; }
    get activo() { return this.#activo; }
    get numeroPrendas() { return this.#numeroPrendas; }

    // =====================================
    // VALIDACIÓN
    // =====================================

    validar(contexto = {}) {

        const { coleccionesExistentes = [] } = contexto;

        return ValidadorReglas.evaluarLote([

            ValidadorReglas.validarTexto(
                this.#nombre,
                'Nombre de colección',
                100
            ),

            ValidadorReglas.validarTexto(
                this.#division,
                'División',
                50
            ),

            ValidadorReglas.validarTexto(
                this.#temporada,
                'Temporada',
                50
            ),

            ValidadorReglas.validarRangoAnio(
                this.#anio
            ),

            ValidadorReglas.validarTexto(
                this.#inspiracion,
                'Inspiración',
                255
            ),

            ValidadorReglas.validarTexto(
                this.#descripcion,
                'Descripción',
                1000
            )

        ]);
    }

    // =====================================
    // ACTUALIZAR DATOS
    // =====================================

    actualizarDatos(datos = {}) {

        const nuevoEstado = {
            nombre: datos.nombre ?? this.#nombre,
            division: datos.division ?? this.#division,
            temporada: datos.temporada ?? this.#temporada,
            anio: datos.anio !== undefined
                ? Number(datos.anio)
                : this.#anio,
            inspiracion: datos.inspiracion ?? this.#inspiracion,
            descripcion: datos.descripcion ?? this.#descripcion,
            imagen: datos.imagen ?? this.#imagen,
            numeroPrendas: datos.numeroPrendas !== undefined
                ? Math.max(0, Number(datos.numeroPrendas) || 0)
                : this.#numeroPrendas
        };

        // Validar antes de modificar
        const resultado = ValidadorReglas.evaluarLote([

            ValidadorReglas.validarTexto(
                nuevoEstado.nombre,
                'Nombre de colección',
                100
            ),

            ValidadorReglas.validarTexto(
                nuevoEstado.division,
                'División',
                50
            ),

            ValidadorReglas.validarTexto(
                nuevoEstado.temporada,
                'Temporada',
                50
            ),

            ValidadorReglas.validarRangoAnio(
                nuevoEstado.anio
            ),

            ValidadorReglas.validarTexto(
                nuevoEstado.inspiracion,
                'Inspiración',
                255
            ),

            ValidadorReglas.validarTexto(
                nuevoEstado.descripcion,
                'Descripción',
                1000
            )

        ]);

        if (!resultado.valido) {
            throw new Error(resultado.mensaje);
        }

        // Aplicar cambios solamente si todo es válido
        this.#nombre = nuevoEstado.nombre;
        this.#division = nuevoEstado.division;
        this.#temporada = nuevoEstado.temporada;
        this.#anio = nuevoEstado.anio;
        this.#inspiracion = nuevoEstado.inspiracion;
        this.#descripcion = nuevoEstado.descripcion;
        this.#imagen = nuevoEstado.imagen;
        this.#numeroPrendas = nuevoEstado.numeroPrendas;

        return this;
    }

    // =====================================
    // ESTADO ACTIVO
    // =====================================

    establecerActivo(estado) {

        if (typeof estado !== 'boolean') {
            throw new Error(
                'El estado activo debe ser verdadero o falso.'
            );
        }

        this.#activo = estado;

        return this;
    }

    // =====================================
    // SERIALIZACIÓN
    // =====================================

    toJSON() {

        return {
            id: this.#id,
            nombre: this.#nombre,
            division: this.#division,
            temporada: this.#temporada,
            anio: this.#anio,
            inspiracion: this.#inspiracion,
            descripcion: this.#descripcion,
            imagen: this.#imagen,
            activo: this.#activo,
            numeroPrendas: this.#numeroPrendas
        };
    }
}
