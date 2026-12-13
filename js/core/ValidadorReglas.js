/**
 * Centraliza todas las reglas de validación del dominio.
 * Todos los métodos retornan un objeto estándar: { valido: boolean, mensaje: string }
 */
export class ValidadorReglas {

    /**
     * Valida que un texto no esté vacío y cumpla con la longitud.
     * @param {string} valor - Texto a evaluar.
     * @param {string} nombreCampo - Nombre legible para el mensaje de error.
     * @param {number} [max=255] - Longitud máxima permitida.
     * @param {number} [min=1] - Longitud mínima permitida.
     * @returns {{ valido: boolean, mensaje: string }}
     */
    static validarTexto(valor, nombreCampo, max = 255, min = 1) {

        if (typeof valor !== 'string') {
            return {
                valido: false,
                mensaje: `${nombreCampo} debe ser un texto`
            };
        }

        const texto = valor.trim();

        if (texto.length < min) {
            return {
                valido: false,
                mensaje: `${nombreCampo} debe tener al menos ${min} caracteres`
            };
        }

        if (texto.length > max) {
            return {
                valido: false,
                mensaje: `${nombreCampo} no debe superar ${max} caracteres`
            };
        }

        return { valido: true, mensaje: '' };
    }

    /**
     * @param {number} valor
     * @param {string} nombreCampo
     * @param {boolean} [permitirCero=false]
     * @returns {{ valido: boolean, mensaje: string }}
     */
    static validarNumeroPositivo(valor, nombreCampo, permitirCero = false) {

        if (typeof valor !== 'number' || !Number.isFinite(valor)) {
            return {
                valido: false,
                mensaje: `${nombreCampo} debe ser un número válido`
            };
        }

        if (permitirCero ? valor < 0 : valor <= 0) {
            return {
                valido: false,
                mensaje: permitirCero
                    ? `${nombreCampo} no puede ser negativo`
                    : `${nombreCampo} debe ser mayor que cero`
            };
        }

        return { valido: true, mensaje: '' };
    }

    /**
     * @param {string} correo
     * @returns {{ valido: boolean, mensaje: string }}
     */
    static validarCorreo(correo) {

        if (typeof correo !== 'string') {
            return {
                valido: false,
                mensaje: 'El correo debe ser un texto'
            };
        }

        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!regex.test(correo.trim())) {
            return {
                valido: false,
                mensaje: 'El correo electrónico no tiene un formato válido'
            };
        }

        return { valido: true, mensaje: '' };
    }

    static validarTelefono(telefono) {
        if (typeof telefono !== 'string') {
            return { valido: false, mensaje: 'El teléfono debe ser un texto' };
        }
        const normalizado = telefono.trim();
        if (normalizado && !/^\+?[\d\s()-]{7,20}$/.test(normalizado)) {
            return { valido: false, mensaje: 'El teléfono no tiene un formato válido' };
        }
        return { valido: true, mensaje: '' };
    }

    /**
     * @param {string} fechaISO - Formato esperado YYYY-MM-DD
     * @returns {{ valido: boolean, mensaje: string }}
     */
    static validarFechaISO(fechaISO) {

        if (typeof fechaISO !== 'string') {
            return {
                valido: false,
                mensaje: 'La fecha debe ser un texto'
            };
        }

        const regex = /^\d{4}-\d{2}-\d{2}$/;

        if (!regex.test(fechaISO)) {
            return {
                valido: false,
                mensaje: 'La fecha debe tener el formato YYYY-MM-DD'
            };
        }

        const [anio, mes, dia] = fechaISO.split('-').map(Number);

        const fecha = new Date(Date.UTC(anio, mes - 1, dia));

        if (
            fecha.getUTCFullYear() !== anio ||
            fecha.getUTCMonth() !== mes - 1 ||
            fecha.getUTCDate() !== dia
        ) {
            return {
                valido: false,
                mensaje: 'La fecha no existe en el calendario'
            };
        }

        return { valido: true, mensaje: '' };
    }

    /**
     * @param {number} anio
     * @param {number} [min=1900]
     * @param {number} [max=2100]
     * @returns {{ valido: boolean, mensaje: string }}
     */
    static validarRangoAnio(anio, min = 1900, max = 2100) {

        if (!Number.isInteger(anio)) {
            return {
                valido: false,
                mensaje: 'El año debe ser un número entero'
            };
        }

        if (anio < min || anio > max) {
            return {
                valido: false,
                mensaje: `El año debe estar entre ${min} y ${max}`
            };
        }

        return { valido: true, mensaje: '' };
    }

    /**
     * @param {string} fechaISO
     * @param {string} hora - Formato HH:MM
     * @param {Array<Object>} citasExistentes
     * @param {string|number|null} [idCitaActual=null] - Para ignorar la misma cita al editar
     * @returns {{ valido: boolean, mensaje: string }}
     */
static validarCita(fechaISO, hora, citasExistentes = [], idCitaActual = null) {

    // 1. Validar que la fecha sea correcta
    const resultadoFecha = this.validarFechaISO(fechaISO);

    if (!resultadoFecha.valido) {
        return resultadoFecha;
    }

    // 2. Validar el formato de la hora
    const regexHora = /^([01]\d|2[0-3]):([0-5]\d)$/;

    if (typeof hora !== 'string' || !regexHora.test(hora)) {
        return {
            valido: false,
            mensaje: 'La hora debe tener el formato HH:MM'
        };
    }

    // 3. Convertir la hora a minutos
    const [horas, minutos] = hora.split(':').map(Number);

    const inicio = horas * 60 + minutos;
    const duracion = 60;
    const fin = inicio + duracion;

    // 4. Validar horario laboral: 09:00 a 18:00
    const apertura = 9 * 60;
    const cierre = 18 * 60;

    if (inicio < apertura || fin > cierre) {
        return {
            valido: false,
            mensaje: 'Las citas deben estar entre las 09:00 y las 18:00'
        };
    }

    // 5. Comprobar que la lista sea válida
    if (!Array.isArray(citasExistentes)) {
        return {
            valido: false,
            mensaje: 'La lista de citas no es válida'
        };
    }

    // 6. Buscar conflictos de horario
    const existeConflicto = citasExistentes.some(cita => {
        if (String(cita.estado || '').toLowerCase() === 'cancelada') {
            return false;
        }

        // Ignorar la cita actual cuando estamos editando
        if (
            idCitaActual !== null &&
            String(cita.id) === String(idCitaActual)
        ) {
            return false;
        }

        // Solo comparar citas de la misma fecha
        if (cita.fecha !== fechaISO) {
            return false;
        }

        // Obtener la hora de la cita existente
        if (
            typeof cita.hora !== 'string' ||
            !regexHora.test(cita.hora)
        ) {
            return false;
        }

        const [h, m] = cita.hora.split(':').map(Number);

        const inicioExistente = h * 60 + m;
        const finExistente = inicioExistente + duracion;

        // Comprobar si los horarios se traslapan
        return inicio < finExistente && fin > inicioExistente;
    });

    if (existeConflicto) {
        return {
            valido: false,
            mensaje: 'Ya existe una cita que se traslapa con ese horario'
        };
    }

    return { valido: true, mensaje: '' };
}

    /**
     * @param {string} valor
     * @param {string} campo - Propiedad del objeto a comparar (ej. 'codigo', 'correo')
     * @param {Array<Object>} listaRegistros
     * @param {string|number|null} [idActual=null]
     * @returns {{ valido: boolean, mensaje: string }}
     */
static validarUnicidad(
    valor,
    campo,
    listaRegistros = [],
    idActual = null
) {

    if (valor === null || valor === undefined) {
        return {
            valido: false,
            mensaje: `El campo ${campo} es obligatorio`
        };
    }

    if (!Array.isArray(listaRegistros)) {
        return {
            valido: false,
            mensaje: 'La lista de registros no es válida'
        };
    }

    const valorNormalizado = String(valor)
        .trim()
        .toLowerCase();

    const existe = listaRegistros.some(registro => {

        // Ignorar el registro que estamos editando
        if (
            idActual !== null &&
            String(registro.id) === String(idActual)
        ) {
            return false;
        }

        const existente = registro[campo];

        if (existente === null || existente === undefined) {
            return false;
        }

        return String(existente)
            .trim()
            .toLowerCase() === valorNormalizado;
    });

    if (existe) {
        return {
            valido: false,
            mensaje: `El campo ${campo} ya está registrado`
        };
    }

    return { valido: true, mensaje: '' };
}

    /**
     * @param {string|number} idReferencia
     * @param {Array<Object>} catalogo
     * @param {string} nombreEntidad
     * @returns {{ valido: boolean, mensaje: string }}
     */
static validarIntegridadReferencial(
    idReferencia,
    catalogo = [],
    nombreEntidad = 'Registro'
) {

    if (
        idReferencia === null ||
        idReferencia === undefined ||
        idReferencia === ''
    ) {
        return {
            valido: false,
            mensaje: `La referencia de ${nombreEntidad} es obligatoria`
        };
    }

    if (!Array.isArray(catalogo)) {
        return {
            valido: false,
            mensaje: 'El catálogo proporcionado no es válido'
        };
    }

    const existe = catalogo.some(registro =>
        registro &&
        String(registro.id) === String(idReferencia)
    );

    if (!existe) {
        return {
            valido: false,
            mensaje: `${nombreEntidad} no existe en el catálogo`
        };
    }

    return { valido: true, mensaje: '' };
}

    /**
     * @param {Object} medidas - Ej: { busto, cintura, cadera, largo }
     * @returns {{ valido: boolean, mensaje: string }}
     */
static validarMedidasCorporales(medidas) {

    if (!medidas || typeof medidas !== 'object') {
        return {
            valido: false,
            mensaje: 'Las medidas son obligatorias'
        };
    }

    const rangos = {
        busto: [30, 250],
        cintura: [30, 250],
        cadera: [30, 250]
    };

    for (const campo of Object.keys(rangos)) {

        const resultado = this.validarNumeroPositivo(
            medidas[campo],
            campo
        );

        if (!resultado.valido) {
            return resultado;
        }

        const [min, max] = rangos[campo];

        if (medidas[campo] < min || medidas[campo] > max) {
            return {
                valido: false,
                mensaje: `${campo} debe estar entre ${min} y ${max} cm`
            };
        }
    }

    return { valido: true, mensaje: '' };
}

    /**
     * @param {string} siluetaId
     * @param {string} complementoId
     * @param {Object} matrizCompatibilidad
     * @returns {{ valido: boolean, mensaje: string }}
     */
static validarCompatibilidadSiluetaComplemento(
    siluetaId,
    complementoId,
    prenda
) {

    if (!prenda) {
        return {
            valido: false,
            mensaje: 'La prenda no existe'
        };
    }

    const siluetasPrenda = Array.isArray(prenda.siluetas)
        ? prenda.siluetas
        : prenda.silueta
            ? (Array.isArray(prenda.silueta) ? prenda.silueta : [prenda.silueta])
            : [];

    const siluetaValida = siluetasPrenda.some(
        s => String(s).toLowerCase() === String(siluetaId).trim().toLowerCase()
    );

    if (!siluetaValida) {
        return {
            valido: false,
            mensaje: 'La silueta no está permitida para esta prenda'
        };
    }

    const complementoValido = prenda.complementosPermitidos?.some(
        c => c.toLowerCase() === complementoId.trim().toLowerCase()
    );

    if (!complementoValido) {
        return {
            valido: false,
            mensaje: 'El complemento no está permitido para esta prenda'
        };
    }

    return { valido: true, mensaje: '' };
}

    /**
     * @param {Object} coleccion
     * @param {Object} division
     * @returns {{ valido: boolean, mensaje: string }}
     */
static validarCompatibilidadColeccionDivision(coleccion, division) {

    if (!coleccion || !division) {
        return {
            valido: false,
            mensaje: 'La colección y la división son obligatorias'
        };
    }

    const estaActiva = coleccion.activa ?? coleccion.activo;
    if (estaActiva === false) {
        return {
            valido: false,
            mensaje: 'La colección no está activa'
        };
    }

    const nombreDivision = typeof division === 'string'
        ? division
        : division.division;

    if (
        typeof nombreDivision !== 'string' ||
        coleccion.division.trim().toLowerCase() !==
        nombreDivision.trim().toLowerCase()
    ) {
        return {
            valido: false,
            mensaje: 'La división no corresponde a la colección'
        };
    }

    return { valido: true, mensaje: '' };
}

    /**
     * Utilidad interna para ejecutar múltiples validaciones en cadena y detenerse en el primer error.
     * @param {Array<{ valido: boolean, mensaje: string }>} resultados
     * @returns {{ valido: boolean, mensaje: string }}
     */
    static evaluarLote(resultados) {
        const error = resultados.find(r => !r.valido);
        return error ? error : { valido: true, mensaje: '' };
    }
}
