import { ValidadorReglas } from '../core/ValidadorReglas.js';

/**
 * @file Prenda.js
 * @description Entidad base de las prendas de alta costura Maison Élégance.
 */
export class Prenda {
    #id;
    #codigo;
    #nombre;
    #division;
    #categoria;
    #coleccionId;
    #descripcion;
    #inspiracion;
    #material;
    #color;
    #silueta;
    #precioBase;
    #imagenes;
    #disponibilidad;
    #activo;
    #disenador;
    #horasConfeccion;
    #edicionLimitada;


    constructor({
        id = null,
        codigo = '',
        nombre = '',
        division = '',
        categoria = '',
        coleccionId = null,
        descripcion = '',
        inspiracion = '',
        material = '',
        color = '',
        silueta = '',
        precioBase = 0,
        imagenes = [],
        disponibilidad = 'disponible',
        activo = true,
        disenador = 'Maison Élégance',
        horasConfeccion = 0,
        edicionLimitada = false
    } = {}) {

        // 1. Asignar los atributos
        this.#id = id;
        this.#codigo = codigo;
        this.#nombre = nombre;
        this.#division = division;
        this.#categoria = categoria;
        this.#coleccionId = coleccionId;
        this.#descripcion = descripcion;
        this.#inspiracion = inspiracion;
        this.#material = material;
        this.#color = color;
        this.#silueta = silueta;
        this.#precioBase = Number(precioBase);
        this.#imagenes = Array.isArray(imagenes) ? [...imagenes] : [];
        this.#disponibilidad = disponibilidad;
        this.#activo = activo;
        this.#disenador = disenador;
        this.#horasConfeccion = Number(horasConfeccion);
        this.#edicionLimitada = Boolean(edicionLimitada);

        // 2. Validar los datos de la prenda
        const resultado = this.validar();

        // 3. Si existe algún error, detener la creación
        if (!resultado.valido) {
            throw new Error(resultado.mensaje);
        }
    }


    get id() { return this.#id; }
    get codigo() { return this.#codigo; }
    get nombre() { return this.#nombre; }
    get division() { return this.#division; }
    get categoria() { return this.#categoria; }
    get coleccionId() { return this.#coleccionId; }
    get descripcion() { return this.#descripcion; }
    get inspiracion() { return this.#inspiracion; }
    get material() { return this.#material; }
    get color() { return this.#color; }
    get silueta() { return this.#silueta; }
    get precioBase() { return this.#precioBase; }
    get imagenes() { return [...this.#imagenes]; }
    get disponibilidad() { return this.#disponibilidad; }
    get activo() { return this.#activo; }
    get disenador() { return this.#disenador; }
    get horasConfeccion() { return this.#horasConfeccion; }
    get edicionLimitada() { return this.#edicionLimitada; }

    validar(contexto = {}) {
        const { prendasExistentes = [] } = contexto;

        const validacion = ValidadorReglas.evaluarLote([
            ValidadorReglas.validarTexto(this.#codigo, 'Código de prenda', 30),
            ValidadorReglas.validarUnicidad(
                this.#codigo,
                'codigo',
                prendasExistentes,
                this.#id
            ),
            ValidadorReglas.validarTexto(this.#nombre, 'Nombre de prenda', 120),
            ValidadorReglas.validarNumeroPositivo(this.#precioBase, 'Precio base', true),
            ValidadorReglas.validarTexto(this.#disenador, 'Diseñador / Atelier', 120)
        ]);
        if (!validacion.valido) return validacion;
        if (!Number.isInteger(this.#horasConfeccion) || this.#horasConfeccion < 0) {
            return { valido: false, mensaje: 'Las horas de confección deben ser un entero no negativo.' };
        }
        return { valido: true, mensaje: '' };
    }

    actualizarDetalles(datos = {}) {
        const nombre = datos.nombre ?? this.#nombre;
        const descripcion = datos.descripcion ?? this.#descripcion;
        const precioBase = datos.precioBase !== undefined ? Number(datos.precioBase) : this.#precioBase;
        const disenador = datos.disenador ?? this.#disenador;
        const horasConfeccion = datos.horasConfeccion !== undefined
            ? Number(datos.horasConfeccion)
            : this.#horasConfeccion;
        const validacion = ValidadorReglas.evaluarLote([
            ValidadorReglas.validarTexto(nombre, 'Nombre de prenda', 120),
            ValidadorReglas.validarNumeroPositivo(precioBase, 'Precio base', true),
            ValidadorReglas.validarTexto(disenador, 'Diseñador / Atelier', 120)
        ]);
        if (!validacion.valido) throw new Error(validacion.mensaje);
        if (!Number.isInteger(horasConfeccion) || horasConfeccion < 0) {
            throw new Error('Las horas de confección deben ser un entero no negativo.');
        }
        this.#nombre = nombre;
        this.#descripcion = descripcion;
        this.#precioBase = precioBase;
        this.#disenador = disenador;
        this.#horasConfeccion = horasConfeccion;
        if (datos.edicionLimitada !== undefined) this.#edicionLimitada = Boolean(datos.edicionLimitada);
        return this;
    }

    cambiarDisponibilidad(nuevaDisponibilidad) {
        this.#disponibilidad = nuevaDisponibilidad;
    }

    establecerActivo(estado) {
        this.#activo = Boolean(estado);
    }

    agregarImagen(urlImagen) {
        if (urlImagen && typeof urlImagen === 'string') {
            this.#imagenes.push(urlImagen);
        }
    }

    obtenerDetalleEspecifico() {
        return {
            division: this.#division,
            material: this.#material,
            silueta: this.#silueta
        };
    }

    obtenerComplementosPermitidos() {
        return [];
    }

    toJSON() {
        return {
            id: this.#id,
            codigo: this.#codigo,
            nombre: this.#nombre,
            division: this.#division,
            categoria: this.#categoria,
            coleccionId: this.#coleccionId,
            descripcion: this.#descripcion,
            inspiracion: this.#inspiracion,
            material: this.#material,
            color: this.#color,
            silueta: this.#silueta,
            precioBase: this.#precioBase,
            imagenes: [...this.#imagenes],
            disponibilidad: this.#disponibilidad,
            activo: this.#activo,
            disenador: this.#disenador,
            horasConfeccion: this.#horasConfeccion,
            edicionLimitada: this.#edicionLimitada
        };
    }
}
