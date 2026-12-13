
import { ValidadorReglas } from '../core/ValidadorReglas.js';

/**
 * @file Cliente.js
 * @description Entidad que representa un cliente de la casa de modas.
 */
export class Cliente {

    #id;
    #nombre;
    #correo;
    #telefono;

    constructor({
        id = null,
        nombre = '',
        correo = '',
        telefono = ''
    } = {}) {

        // Inicializar atributos
        this.#id = id;
        this.#nombre = nombre;
        this.#correo = correo;
        this.#telefono = telefono;

        // Validar información inicial
        const resultado = this.validar();

        if (!resultado.valido) {
            throw new Error(resultado.mensaje);
        }
    }

    // =====================================
    // GETTERS
    // =====================================

    get id() {
        return this.#id;
    }

    get nombre() {
        return this.#nombre;
    }

    get correo() {
        return this.#correo;
    }

    get telefono() {
        return this.#telefono;
    }

    // =====================================
    // VALIDACIÓN
    // =====================================

    validar(contexto = {}) {

        const { clientesExistentes = [] } = contexto;

        if (!this.#nombre || !this.#nombre.trim() && (!this.#correo || !this.#correo.trim())) {
            return { valido: true, mensaje: '' };
        }

        return ValidadorReglas.evaluarLote([

            ValidadorReglas.validarTexto(
                this.#nombre,
                'Nombre de cliente',
                100
            ),

            ValidadorReglas.validarCorreo(
                this.#correo
            ),

            ValidadorReglas.validarUnicidad(
                this.#correo,
                'correo',
                clientesExistentes,
                this.#id
            ),

            ValidadorReglas.validarTelefono(
                this.#telefono
            )

        ]);
    }

    // =====================================
    // ACTUALIZAR CONTACTO
    // =====================================

    actualizarContacto(datos = {}) {

        const nuevoNombre = datos.nombre ?? this.#nombre;
        const nuevoCorreo = datos.correo ?? this.#correo;
        const nuevoTelefono = datos.telefono ?? this.#telefono;

        // Validar todos los datos antes de actualizar
        const resultado = ValidadorReglas.evaluarLote([

            ValidadorReglas.validarTexto(
                nuevoNombre,
                'Nombre de cliente',
                100
            ),

            ValidadorReglas.validarCorreo(
                nuevoCorreo
            ),

            ValidadorReglas.validarTelefono(
                nuevoTelefono
            )

        ]);

        if (!resultado.valido) {
            throw new Error(resultado.mensaje);
        }

        // Aplicar cambios cuando todo sea válido
        this.#nombre = nuevoNombre;
        this.#correo = nuevoCorreo;
        this.#telefono = nuevoTelefono;

        return this;
    }

    // =====================================
    // SERIALIZACIÓN
    // =====================================

    toJSON() {

        return {
            id: this.#id,
            nombre: this.#nombre,
            correo: this.#correo,
            telefono: this.#telefono
        };
    }
}
