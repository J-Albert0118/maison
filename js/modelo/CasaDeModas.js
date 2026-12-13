import { FabricaDominio } from './FabricaDominio.js';

/**
 * @file CasaDeModas.js
 * @description Agregado principal del dominio Maison Élégance.
 */
export class CasaDeModas {
    #prendas;
    #colecciones;
    #clientes;
    #citas;
    #cotizaciones;
    #encargos;
    #tecnicas;
    #eventos;
    #articulos;
    #favoritosPorCliente;

    constructor() {
        this.#prendas = [];
        this.#colecciones = [];
        this.#clientes = [];
        this.#citas = [];
        this.#cotizaciones = [];
        this.#encargos = [];
        this.#tecnicas = [];
        this.#eventos = [];
        this.#articulos = [];
        this.#favoritosPorCliente = new Map();
    }

    #generarId(prefijo) {
        return `${prefijo}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }

    consultarPrendas(filtros = {}) {
        let resultado = [...this.#prendas];
        if (!filtros || typeof filtros !== 'object') {
            return resultado;
        }
        if (filtros.division) {
            const divBusq = String(filtros.division).trim().toLowerCase();
            resultado = resultado.filter(p => String(p.division || '').trim().toLowerCase() === divBusq);
        }
        if (filtros.coleccionId) {
            resultado = resultado.filter(p => String(p.coleccionId) === String(filtros.coleccionId));
        }
        if (filtros.disponibilidad) {
            const dispBusq = String(filtros.disponibilidad).trim().toLowerCase();
            resultado = resultado.filter(p => String(p.disponibilidad || '').trim().toLowerCase() === dispBusq);
        }
        if (filtros.activo !== undefined) {
            resultado = resultado.filter(p => Boolean(p.activo) === Boolean(filtros.activo));
        }
        if (filtros.q) {
            const q = String(filtros.q).trim().toLowerCase();
            resultado = resultado.filter(p => 
                String(p.nombre || '').toLowerCase().includes(q) ||
                String(p.descripcion || '').toLowerCase().includes(q) ||
                String(p.codigo || '').toLowerCase().includes(q) ||
                String(p.categoria || '').toLowerCase().includes(q)
            );
        }
        return resultado;
    }

    obtenerPrenda(id) {
        return this.#prendas.find(p => p.id === id) || null;
    }

    agregarPrenda(datosPrenda) {
        const datos = {
            ...datosPrenda,
            id: datosPrenda.id || this.#generarId('prenda')
        };
        const prenda = FabricaDominio.crearPrenda(datos);
        const validacion = prenda.validar({ prendasExistentes: this.#prendas });
        if (!validacion.valido) return validacion;
        this.#prendas.push(prenda);
        return { valido: true, mensaje: '', prenda };
    }

    editarPrenda(id, datos) {
        const prenda = this.obtenerPrenda(id);
        if (!prenda) return { valido: false, mensaje: 'Prenda no encontrada.' };
        try {
            prenda.actualizarDetalles(datos);
            return { valido: true, mensaje: '', prenda };
        } catch (error) {
            return { valido: false, mensaje: error.message };
        }
    }

    desactivarPrenda(id) {
        const prenda = this.obtenerPrenda(id);
        if (prenda) prenda.establecerActivo(false);
    }

    consultarColecciones() {
        return [...this.#colecciones];
    }

    agregarColeccion(datos) {
        const col = FabricaDominio.crearColeccion({
            ...datos,
            id: datos.id || this.#generarId('coleccion')
        });
        const val = col.validar({ coleccionesExistentes: this.#colecciones });
        if (!val.valido) return val;
        this.#colecciones.push(col);
        return { valido: true, mensaje: '', coleccion: col };
    }

    editarColeccion(id, datos) {
        const col = this.#colecciones.find(c => c.id === id);
        if (!col) return { valido: false, mensaje: 'Colección no encontrada.' };
        try {
            col.actualizarDatos(datos);
            return { valido: true, mensaje: '', coleccion: col };
        } catch (error) {
            return { valido: false, mensaje: error.message };
        }
    }

    gestionarClientes(accion, datos) {
        if (accion === 'agregar') {
            const cliente = FabricaDominio.crearCliente({
                ...datos,
                id: datos.id || this.#generarId('cliente')
            });
            const val = cliente.validar({ clientesExistentes: this.#clientes });
            if (!val.valido) return val;
            this.#clientes.push(cliente);
            return { valido: true, cliente };
        }
        return [...this.#clientes];
    }

    obtenerCliente(id) {
        return this.#clientes.find(cliente => String(cliente.id) === String(id)) || null;
    }

    obtenerClientePorCorreo(correo) {
        const correoNormalizado = String(correo || '').trim().toLowerCase();
        return this.#clientes.find(cliente => cliente.correo.toLowerCase() === correoNormalizado) || null;
    }

    gestionarCitas(accion, datos) {
        if (accion === 'agregar') {
            const cita = FabricaDominio.crearCita({
                ...datos,
                id: datos.id || this.#generarId('cita')
            });
            const val = cita.validar({ citasExistentes: this.#citas });
            if (!val.valido) return val;
            this.#citas.push(cita);
            return { valido: true, cita };
        }
        if (accion !== undefined && accion !== null) {
            const { id, estado } = typeof datos === 'object' && datos !== null
                ? datos
                : { id: datos };
            const cita = this.#citas.find(item => String(item.id) === String(id));
            if (!cita) return { valido: false, mensaje: 'Cita no encontrada.' };
            const estadoAnterior = cita.estado;
            if (accion === 'cancelar') cita.cancelar();
            else if (accion === 'confirmar') cita.confirmar();
            else if (accion === 'realizada') cita.marcarRealizada();
            else if (accion === 'estado') {
                if (estado === 'cancelada') cita.cancelar();
                else if (estado === 'confirmada') cita.confirmar();
                else if (estado === 'realizada') cita.marcarRealizada();
                else return { valido: false, mensaje: 'Estado de cita no válido.' };
            } else {
                return { valido: false, mensaje: 'Acción de cita no válida.' };
            }
            if (cita.estado === estadoAnterior) {
                return { valido: false, mensaje: 'La cita no admite ese cambio de estado.' };
            }
            return { valido: true, cita };
        }
        return [...this.#citas];
    }

    gestionarCotizaciones(accion, datos) {
        if (accion === 'agregar') {
            const cot = FabricaDominio.crearCotizacion({
                ...datos,
                id: datos.id || this.#generarId('cotizacion')
            });
            this.#cotizaciones.push(cot);
            return { valido: true, cotizacion: cot };
        }
        if (accion === 'duplicar') {
            const original = this.obtenerCotizacion(datos);
            if (!original) return { valido: false, mensaje: 'Cotización no encontrada.' };
            const duplicada = FabricaDominio.crearCotizacion({
                ...original.toJSON(),
                id: this.#generarId('cotizacion'),
                fecha: new Date().toISOString().slice(0, 10)
            });
            this.#cotizaciones.push(duplicada);
            return { valido: true, cotizacion: duplicada };
        }
        if (accion === 'eliminar') {
            const indice = this.#cotizaciones.findIndex(item => String(item.id) === String(datos));
            if (indice < 0) return { valido: false, mensaje: 'Cotización no encontrada.' };
            const [cotizacion] = this.#cotizaciones.splice(indice, 1);
            return { valido: true, cotizacion };
        }
        return [...this.#cotizaciones];
    }

    gestionarEncargos(accion, datos) {
        if (accion === 'agregar') {
            const enc = FabricaDominio.crearEncargo({
                ...datos,
                id: datos.id || this.#generarId('encargo')
            });
            this.#encargos.push(enc);
            return { valido: true, encargo: enc };
        }
        if (accion === 'avanzar') {
            const encargo = this.#encargos.find(item => String(item.id) === String(datos));
            if (!encargo) return { valido: false, mensaje: 'Encargo no encontrado.' };
            if (encargo.estado === 'completado') {
                return { valido: false, mensaje: 'El encargo ya está completado.' };
            }
            encargo.avanzarEtapa();
            return { valido: true, encargo };
        }
        return [...this.#encargos];
    }

    gestionarFavoritos(clienteId, prendaId, accion = 'toggle') {
        if (!clienteId || !prendaId) return [];
        if (!this.#favoritosPorCliente.has(clienteId)) {
            this.#favoritosPorCliente.set(clienteId, new Set());
        }
        const favs = this.#favoritosPorCliente.get(clienteId);
        if (accion === 'add' || (accion === 'toggle' && !favs.has(prendaId))) {
            favs.add(prendaId);
        } else if (accion === 'remove' || (accion === 'toggle' && favs.has(prendaId))) {
            favs.delete(prendaId);
        }
        return Array.from(favs);
    }

    consultarFavoritos(clienteId) {
        return Array.from(this.#favoritosPorCliente.get(clienteId) || []);
    }

    obtenerCotizacion(id) {
        return this.#cotizaciones.find(item => String(item.id) === String(id)) || null;
    }

    consultarContenidoEditorial() {
        return [...this.#tecnicas, ...this.#eventos, ...this.#articulos];
    }

    gestionarContenidoEditorial(accion, datos) {
        if (accion === 'agregar') {
            const contenido = FabricaDominio.crearContenidoEditorial({
                ...datos,
                id: datos.id || this.#generarId('editorial')
            });
            const coleccion = contenido.tipo === 'tecnica'
                ? this.#tecnicas
                : contenido.tipo === 'evento'
                    ? this.#eventos
                    : this.#articulos;
            coleccion.push(contenido);
            return { valido: true, contenido };
        }
        if (accion === 'eliminar') {
            for (const coleccion of [this.#tecnicas, this.#eventos, this.#articulos]) {
                const indice = coleccion.findIndex(item => String(item.id) === String(datos));
                if (indice >= 0) {
                    const [contenido] = coleccion.splice(indice, 1);
                    return { valido: true, contenido };
                }
            }
            return { valido: false, mensaje: 'Contenido editorial no encontrado.' };
        }
        return this.consultarContenidoEditorial();
    }

    obtenerIndicadores() {
        return {
            totalPrendas: this.#prendas.length,
            totalColecciones: this.#colecciones.length,
            totalClientes: this.#clientes.length,
            totalCitas: this.#citas.length,
            totalEncargos: this.#encargos.length
        };
    }

    exportarEstado() {
        return {
            prendas: this.#prendas.map(p => p.toJSON()),
            colecciones: this.#colecciones.map(c => c.toJSON()),
            clientes: this.#clientes.map(cl => cl.toJSON()),
            citas: this.#citas.map(ci => ci.toJSON()),
            cotizaciones: this.#cotizaciones.map(co => co.toJSON()),
            encargos: this.#encargos.map(e => e.toJSON()),
            contenidoEditorial: this.consultarContenidoEditorial().map(item => item.toJSON()),
            favoritos: Array.from(this.#favoritosPorCliente, ([clienteId, prendas]) => ({
                clienteId,
                prendas: Array.from(prendas)
            }))
        };
    }

    cargarEstado(estadoJSON = {}) {
        if (Array.isArray(estadoJSON.prendas)) {
            this.#prendas = estadoJSON.prendas.map((prenda, indice) => FabricaDominio.crearPrenda({
                ...prenda,
                id: prenda.id || `prenda-${indice + 1}`,
                codigo: prenda.codigo || prenda.id || `PR-${indice + 1}`,
                material: prenda.material || (Array.isArray(prenda.tejidos) ? prenda.tejidos.join(', ') : ''),
                color: Array.isArray(prenda.color) ? prenda.color[0] : prenda.color || (Array.isArray(prenda.colores) ? prenda.colores[0] || '' : ''),
                silueta: Array.isArray(prenda.silueta) ? prenda.silueta[0] || '' : prenda.silueta || '',
                activo: prenda.activo ?? prenda.activa ?? true
            }));
        }
        if (Array.isArray(estadoJSON.colecciones)) {
            this.#colecciones = estadoJSON.colecciones.map(coleccion => FabricaDominio.crearColeccion({
                ...coleccion,
                activo: coleccion.activo ?? coleccion.activa ?? true
            }));
        }
        if (Array.isArray(estadoJSON.clientes)) {
            this.#clientes = estadoJSON.clientes.map(cliente => FabricaDominio.crearCliente({
                ...cliente,
                nombre: [cliente.nombre, cliente.apellido].filter(Boolean).join(' '),
                correo: cliente.correo || cliente.email || ''
            }));
        }
        if (Array.isArray(estadoJSON.citas)) {
            this.#citas = estadoJSON.citas.map(cita => FabricaDominio.crearCita({
                ...cita,
                servicio: cita.servicio || cita.tipo || '',
                referenciaId: cita.referenciaId || cita.prendaId || null,
                observaciones: cita.observaciones || cita.notas || '',
                estado: String(cita.estado || 'pendiente').toLowerCase()
            }));
        }
        if (Array.isArray(estadoJSON.cotizaciones)) {
            this.#cotizaciones = estadoJSON.cotizaciones.map(cotizacion => FabricaDominio.crearCotizacion({
                ...cotizacion,
                fecha: cotizacion.fecha || cotizacion.fechaCreacion || new Date().toISOString().slice(0, 10),
                totalMXN: cotizacion.totalMXN ?? cotizacion.desglose?.total ?? cotizacion.desglose?.subtotal ?? 0
            }));
        }
        if (Array.isArray(estadoJSON.encargos)) {
            this.#encargos = estadoJSON.encargos.map(encargo => {
                const historial = encargo.historial || encargo.historialEtapas || [];
                return FabricaDominio.crearEncargo({
                    ...encargo,
                    codigo: encargo.codigo || encargo.id || '',
                    fechaEstimada: encargo.fechaEstimada || encargo.fechaEstimadaEntrega || '',
                    etapasCompletadas: encargo.etapasCompletadas ?? Math.min(historial.length, (encargo.etapas || []).length || historial.length),
                    historial,
                    estado: String(encargo.estado || 'en_proceso').toLowerCase().replace(/ /g, '_')
                });
            });
        }
        const editorialPorCategoria = [
            ...(Array.isArray(estadoJSON.tecnicas) ? estadoJSON.tecnicas : []).map(item => ({ ...item, tipo: 'tecnica' })),
            ...(Array.isArray(estadoJSON.eventos) ? estadoJSON.eventos : []).map(item => ({ ...item, tipo: 'evento' })),
            ...(Array.isArray(estadoJSON.articulos) ? estadoJSON.articulos : []).map(item => ({ ...item, tipo: 'articulo' }))
        ];
        const editorialGuardado = Array.isArray(estadoJSON.contenidoEditorial)
            ? estadoJSON.contenidoEditorial
            : [];
        const editorialRaw = editorialGuardado.length || !editorialPorCategoria.length
            ? editorialGuardado
            : editorialPorCategoria;
        if (Array.isArray(estadoJSON.contenidoEditorial)
            || Array.isArray(estadoJSON.tecnicas)
            || Array.isArray(estadoJSON.eventos)
            || Array.isArray(estadoJSON.articulos)) {
            const hoy = new Date().toISOString().slice(0, 10);
            const contenidos = editorialRaw.map(item => {
                const tipo = String(item.tipo || 'articulo').trim().toLowerCase();
                const estadoOriginal = String(item.estado || '').toLowerCase();
                const estadosValidos = {
                    tecnica: ['activo', 'inactivo'],
                    evento: ['proximo', 'realizado', 'por_definir'],
                    articulo: ['publicado', 'borrador']
                };
                const estado = estadosValidos[tipo]?.includes(estadoOriginal)
                    ? estadoOriginal
                    : tipo === 'tecnica'
                        ? 'activo'
                        : tipo === 'evento'
                            ? (item.fecha && item.fecha >= hoy ? 'proximo' : item.fecha ? 'realizado' : 'por_definir')
                            : item.activo === false ? 'borrador' : 'publicado';
                return FabricaDominio.crearContenidoEditorial({
                    ...item,
                    tipo,
                    titulo: item.titulo || item.nombre || '',
                    descripcion: item.descripcion || item.resumen || '',
                    contenidoCompleto: item.contenidoCompleto || item.contenido || item.descripcion || item.resumen || '',
                    imagenes: item.imagenes || (item.imagen ? [item.imagen] : []),
                    fecha: item.fecha || item.fechaPublicacion || hoy,
                    referenciaPrendasIds: item.referenciaPrendasIds || item.prendasRelacionadas || item.prendasIds || [],
                    estado
                });
            });
            this.#tecnicas = contenidos.filter(item => item.tipo === 'tecnica');
            this.#eventos = contenidos.filter(item => item.tipo === 'evento');
            this.#articulos = contenidos.filter(item => item.tipo === 'articulo');
        }
        if (Array.isArray(estadoJSON.favoritos) || (estadoJSON.favoritosPorCliente && typeof estadoJSON.favoritosPorCliente === 'object')) {
            const favoritos = new Map();
            const fuenteFavs = Array.isArray(estadoJSON.favoritos)
                ? estadoJSON.favoritos
                : Object.entries(estadoJSON.favoritosPorCliente).map(([clienteId, prendas]) => ({ clienteId, prendas }));
            for (const favorito of fuenteFavs) {
                const clienteId = favorito.clienteId;
                const prendas = Array.isArray(favorito.prendas)
                    ? favorito.prendas
                    : favorito.prendaId
                        ? [favorito.prendaId]
                        : Array.isArray(favorito)
                            ? favorito
                            : [];
                if (clienteId) {
                    if (!favoritos.has(clienteId)) favoritos.set(clienteId, new Set());
                    for (const prendaId of prendas) {
                        if (prendaId) favoritos.get(clienteId).add(prendaId);
                    }
                }
            }
            this.#favoritosPorCliente = favoritos;
        }
    }
}
