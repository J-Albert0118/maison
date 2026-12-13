import { IndicadorEstado } from '../componentes/IndicadorEstado.js';

/**
 * @file VistaBackstage.js
 * @description Vista del panel de administración Backstage para la gestión de entidades y catálogos.
 */
export class VistaBackstage {
    #contenedor;
    #casaDeModas;
    #storageService;
    #moduloActual;
    #entidadEditando;

    constructor(dependencias = {}) {
        this.#contenedor = document.createElement('div');
        this.#contenedor.className = 'vista-backstage';
        this.#casaDeModas = dependencias.casaDeModas || null;
        this.#storageService = dependencias.storageService || null;
        this.#moduloActual = 'prendas';
        this.#entidadEditando = null;
    }

    render(params = {}) {
        this.#contenedor.innerHTML = `
            <header class="backstage-encabezado">
                <span class="maison-subtitulo-editorial">OPERACIÓN DEL ATELIER</span>
                <h2>Backstage</h2>
                <p>Indicadores y seguimiento de las operaciones de Maison Élégance.</p>
            </header>
            <div class="backstage-indicadores"></div>
            <nav class="backstage-modulos" aria-label="Módulos de administración">
                <button type="button" data-modulo="prendas">Prendas</button>
                <button type="button" data-modulo="colecciones">Colecciones</button>
                <button type="button" data-modulo="editorial">Editorial</button>
                <button type="button" data-modulo="citas">Citas</button>
                <button type="button" data-modulo="encargos">Encargos</button>
                <button type="button" data-modulo="cotizaciones">Cotizaciones</button>
            </nav>
            <div class="backstage-herramientas">
                <button type="button" data-accion="exportar">Exportar respaldo</button>
                <label class="btn-importar-respaldo">Importar respaldo
                    <input type="file" accept="application/json,.json" data-importar hidden />
                </label>
                <button type="button" data-accion="semillas">Restablecer semillas</button>
            </div>
            <div class="backstage-mensaje" aria-live="polite"></div>
            <section class="modulos-backstage"></section>
        `;
        this.actualizarIndicadores();
        this.cambiarModulo(params.modulo || this.#moduloActual);
        return this.#contenedor;
    }

    mount() {
        this.#contenedor.addEventListener('click', event => {
            const modulo = event.target.closest('[data-modulo]');
            if (modulo) {
                this.cambiarModulo(modulo.dataset.modulo);
                return;
            }
            const accion = event.target.closest('[data-accion]');
            if (!accion) return;
            const { accion: tipo, id, estado } = accion.dataset;
            if (tipo === 'editar') this.editarEntidad(id);
            else if (tipo === 'baja' || tipo === 'eliminar') this.confirmarBajaODesactivacion(id);
            else if (tipo === 'estado-cita') this.cambiarEstadoCita(id, estado);
            else if (tipo === 'avanzar-encargo') this.avanzarEtapaEncargo(id);
            else if (tipo === 'cancelar-edicion') this.cancelarEdicion();
            else if (tipo === 'exportar') this.exportarRespaldo();
            else if (tipo === 'semillas') this.restablecerSemillas();
        });
        this.#contenedor.addEventListener('submit', event => {
            if (event.target.matches('.form-backstage')) {
                event.preventDefault();
                this.guardarEntidad(Object.fromEntries(new FormData(event.target).entries()));
            }
        });
        this.#contenedor.querySelector('[data-importar]')?.addEventListener('change', event => {
            const archivo = event.currentTarget.files?.[0];
            if (archivo) this.importarRespaldo(archivo);
            event.currentTarget.value = '';
        });
    }

    unmount() {
        this.#contenedor.remove();
    }

    actualizarIndicadores() {
        const contenedor = this.#contenedor.querySelector('.backstage-indicadores');
        if (!contenedor) return;
        const indicadores = this.#casaDeModas?.obtenerIndicadores();
        if (!indicadores) {
            contenedor.replaceChildren(new IndicadorEstado().mostrarError('No se pudieron consultar los indicadores.'));
            return;
        }
        contenedor.innerHTML = `
            <article class="backstage-indicador"><span>Prendas</span><strong>${indicadores.totalPrendas}</strong><small>En catálogo</small></article>
            <article class="backstage-indicador"><span>Colecciones</span><strong>${indicadores.totalColecciones}</strong><small>En el archivo</small></article>
            <article class="backstage-indicador"><span>Clientes</span><strong>${indicadores.totalClientes}</strong><small>Perfiles registrados</small></article>
            <article class="backstage-indicador"><span>Citas</span><strong>${indicadores.totalCitas}</strong><small>En agenda</small></article>
            <article class="backstage-indicador"><span>Encargos activos</span><strong>${indicadores.totalEncargos}</strong><small>Capacidad según agenda</small></article>
        `;
    }

    cambiarModulo(modulo) {
        const modulos = ['prendas', 'colecciones', 'editorial', 'citas', 'encargos', 'cotizaciones'];
        if (!modulos.includes(modulo)) return;
        this.#moduloActual = modulo;
        this.#entidadEditando = null;
        this.#contenedor.querySelectorAll('[data-modulo]').forEach(boton => {
            boton.classList.toggle('activo', boton.dataset.modulo === modulo);
        });
        this.#renderizarModulo();
    }

    guardarEntidad(datos = {}) {
        if (!this.#casaDeModas) {
            this.#mostrarMensaje('El modelo de la casa no está disponible.', 'error');
            return;
        }
        let resultado;
        if (this.#moduloActual === 'prendas') {
            const entidad = {
                ...datos,
                precioBase: Number(datos.precioBase),
                coleccionId: datos.coleccionId || null
            };
            resultado = this.#entidadEditando
                ? this.#casaDeModas.editarPrenda(this.#entidadEditando, entidad)
                : this.#casaDeModas.agregarPrenda(entidad);
        } else if (this.#moduloActual === 'colecciones') {
            const entidad = { ...datos, anio: Number(datos.anio) };
            resultado = this.#entidadEditando
                ? this.#casaDeModas.editarColeccion(this.#entidadEditando, entidad)
                : this.#casaDeModas.agregarColeccion(entidad);
        } else if (this.#moduloActual === 'editorial' && !this.#entidadEditando) {
            resultado = this.#casaDeModas.gestionarContenidoEditorial('agregar', {
                ...datos,
                estado: datos.estado || (datos.tipo === 'tecnica' ? 'activo' : datos.tipo === 'evento' ? 'proximo' : 'publicado'),
                imagenes: datos.imagen ? [datos.imagen] : [],
                referenciaPrendasIds: []
            });
        } else {
            this.#mostrarMensaje('Este módulo no permite crear o editar este tipo de registro.', 'error');
            return;
        }

        if (!resultado?.valido) {
            this.#mostrarMensaje(resultado?.mensaje || 'No se pudo guardar el registro.', 'error');
            return;
        }
        this.#entidadEditando = null;
        this.limpiarFormulario();
        const guardado = this.#guardarEstado();
        this.#mostrarMensaje(
            guardado ? 'Registro guardado correctamente.' : 'Registro aplicado, pero no se pudo guardar en el almacenamiento local.',
            guardado ? 'exito' : 'error'
        );
        this.actualizarIndicadores();
        this.#renderizarModulo();
    }

    editarEntidad(id) {
        const entidad = this.#obtenerEntidadActual(id);
        if (!entidad) {
            this.#mostrarMensaje('No se encontró el registro para editar.', 'error');
            return;
        }
        this.#entidadEditando = id;
        this.#renderizarModulo();
        const form = this.#contenedor.querySelector('.form-backstage');
        if (!form) return;
        for (const [campo, valor] of Object.entries(entidad.toJSON())) {
            const control = form.elements.namedItem(campo);
            if (control && typeof valor !== 'object') control.value = valor ?? '';
        }
        const boton = form.querySelector('[type="submit"]');
        if (boton) boton.textContent = 'Guardar cambios';
    }

    cancelarEdicion() {
        this.#entidadEditando = null;
        this.limpiarFormulario();
        this.#renderizarModulo();
    }

    limpiarFormulario() {
        this.#contenedor.querySelector('.form-backstage')?.reset();
        this.#entidadEditando = null;
    }

    confirmarBajaODesactivacion(id) {
        if (!window.confirm('¿Confirma esta acción?')) return;
        let resultado = { valido: false, mensaje: 'No se pudo completar la acción.' };
        if (this.#moduloActual === 'prendas') {
            const prenda = this.#casaDeModas?.obtenerPrenda(id);
            if (prenda) {
                this.#casaDeModas.desactivarPrenda(id);
                resultado = { valido: true };
            }
        } else if (this.#moduloActual === 'colecciones') {
            const coleccion = this.#casaDeModas?.consultarColecciones().find(item => String(item.id) === String(id));
            if (coleccion) {
                coleccion.establecerActivo(false);
                resultado = { valido: true };
            }
        } else if (this.#moduloActual === 'cotizaciones') {
            resultado = this.#casaDeModas?.gestionarCotizaciones('eliminar', id) || resultado;
        } else if (this.#moduloActual === 'editorial') {
            resultado = this.#casaDeModas?.gestionarContenidoEditorial('eliminar', id) || resultado;
        }
        if (!resultado.valido) {
            this.#mostrarMensaje(resultado.mensaje, 'error');
            return;
        }
        const guardado = this.#guardarEstado();
        this.#mostrarMensaje(
            guardado ? 'La acción se completó correctamente.' : 'La acción se aplicó, pero no se pudo guardar en el almacenamiento local.',
            guardado ? 'exito' : 'error'
        );
        this.actualizarIndicadores();
        this.#renderizarModulo();
    }

    cambiarEstadoCita(citaId, estado) {
        const resultado = this.#casaDeModas?.gestionarCitas('estado', { id: citaId, estado });
        if (!resultado?.valido) {
            this.#mostrarMensaje(resultado?.mensaje || 'No se pudo cambiar el estado de la cita.', 'error');
            return;
        }
        const guardado = this.#guardarEstado();
        this.#mostrarMensaje(
            guardado ? `Cita actualizada: ${estado}.` : 'La cita se actualizó, pero no se pudo guardar localmente.',
            guardado ? 'exito' : 'error'
        );
        this.#renderizarModulo();
    }

    avanzarEtapaEncargo(encargoId) {
        const resultado = this.#casaDeModas?.gestionarEncargos('avanzar', encargoId);
        if (!resultado?.valido) {
            this.#mostrarMensaje(resultado?.mensaje || 'No se pudo avanzar el encargo.', 'error');
            return;
        }
        const guardado = this.#guardarEstado();
        this.#mostrarMensaje(
            guardado ? 'El encargo avanzó a la siguiente etapa.' : 'El encargo avanzó, pero no se pudo guardar localmente.',
            guardado ? 'exito' : 'error'
        );
        this.#renderizarModulo();
    }

    exportarRespaldo() {
        if (!this.#storageService?.exportarJSON()) {
            this.#mostrarMensaje('No se pudo exportar el respaldo.', 'error');
            return;
        }
        this.#mostrarMensaje('Respaldo exportado correctamente.', 'exito');
    }

    async importarRespaldo(archivo) {
        if (!this.#storageService || !this.#casaDeModas) {
            this.#mostrarMensaje('Los servicios de respaldo no están disponibles.', 'error');
            return;
        }
        const estadoAnterior = this.#casaDeModas.exportarEstado();
        try {
            const resultado = await this.#storageService.importarJSON(archivo);
            this.#casaDeModas.cargarEstado(resultado.datos);
            const guardado = this.#guardarEstado();
            this.actualizarIndicadores();
            this.#renderizarModulo();
            this.#mostrarMensaje(
                guardado ? resultado.mensaje : 'Respaldo importado, pero no se pudo normalizar en el almacenamiento local.',
                guardado ? 'exito' : 'error'
            );
        } catch (error) {
            this.#restaurarEstado(estadoAnterior);
            this.#mostrarMensaje(error.mensaje || error.message || 'No se pudo importar el respaldo.', 'error');
        }
    }

    async restablecerSemillas() {
        if (!this.#storageService || !this.#casaDeModas) {
            this.#mostrarMensaje('Los servicios de respaldo no están disponibles.', 'error');
            return;
        }
        if (!window.confirm('Se reemplazarán los datos actuales por los datos de ejemplo. ¿Desea continuar?')) return;
        const estadoAnterior = this.#casaDeModas.exportarEstado();
        try {
            const resultado = await this.#storageService.restablecerSemillas();
            if (!resultado.valido) throw new Error(resultado.mensaje || 'No se pudieron restaurar los datos de ejemplo.');
            this.#casaDeModas.cargarEstado(resultado.datos);
            const guardado = this.#guardarEstado();
            this.actualizarIndicadores();
            this.#renderizarModulo();
            this.#mostrarMensaje(
                guardado ? 'Datos de ejemplo restaurados.' : 'Datos restaurados en la sesión, pero no se pudieron guardar localmente.',
                guardado ? 'exito' : 'error'
            );
        } catch (error) {
            this.#restaurarEstado(estadoAnterior);
            this.#mostrarMensaje(error.message || 'No se pudieron restaurar los datos de ejemplo.', 'error');
        }
    }

    #obtenerEntidadActual(id) {
        if (this.#moduloActual === 'prendas') return this.#casaDeModas?.obtenerPrenda(id);
        if (this.#moduloActual === 'colecciones') {
            return this.#casaDeModas?.consultarColecciones().find(item => String(item.id) === String(id));
        }
        if (this.#moduloActual === 'editorial') {
            return this.#casaDeModas?.consultarContenidoEditorial().find(item => String(item.id) === String(id));
        }
        return null;
    }

    #renderizarModulo() {
        const modulo = this.#contenedor.querySelector('.modulos-backstage');
        if (!modulo) return;
        const formulario = this.#renderizarFormulario();
        const contenido = this.#obtenerListadoModulo();
        modulo.innerHTML = `
            <div class="backstage-editor">${formulario}</div>
            <section class="backstage-listado-panel">
                <header><span class="maison-subtitulo-editorial">REGISTROS</span><h3>Seguimiento</h3></header>
                <div class="backstage-listado">${contenido}</div>
            </section>
        `;
    }

    #renderizarFormulario() {
        const soloLectura = this.#entidadEditando ? 'disabled' : '';
        const campos = {
            prendas: `
                <label>Código<input name="codigo" required maxlength="30" ${soloLectura} /></label>
                <label>Nombre<input name="nombre" required maxlength="120" /></label>
                <label>División<input name="division" required value="Gala" ${soloLectura} /></label>
                <label>Categoría<input name="categoria" ${soloLectura} /></label>
                <label>Colección<input name="coleccionId" ${soloLectura} /></label>
                <label>Precio base<input name="precioBase" type="number" min="1" step="0.01" required /></label>
                <label>Material<input name="material" ${soloLectura} /></label>
                <label>Color<input name="color" ${soloLectura} /></label>
                <label>Silueta<input name="silueta" ${soloLectura} /></label>
                <label>Descripción<textarea name="descripcion"></textarea></label>
            `,
            colecciones: `
                <label>Nombre<input name="nombre" required maxlength="100" /></label>
                <label>División<input name="division" required /></label>
                <label>Temporada<input name="temporada" required /></label>
                <label>Año<input name="anio" type="number" min="1900" max="2100" required /></label>
                <label>Inspiración<input name="inspiracion" required /></label>
                <label>Descripción<textarea name="descripcion" required></textarea></label>
                <label>Imagen<input name="imagen" /></label>
            `,
            editorial: `
                <label>Tipo<select name="tipo"><option value="tecnica">Técnica</option><option value="evento">Evento</option><option value="articulo">Artículo</option></select></label>
                <label>Título<input name="titulo" required maxlength="150" /></label>
                <label>Descripción<textarea name="descripcion" required></textarea></label>
                <label>Fecha<input name="fecha" type="date" required /></label>
                <label>Imagen<input name="imagen" /></label>
            `
        }[this.#moduloActual];
        if (!campos) return '';
        return `
            <form class="form-backstage">
                <h3>${this.#entidadEditando ? 'Editar registro' : 'Nuevo registro'}</h3>
                ${campos}
                <div class="acciones-backstage-form">
                    <button type="submit">${this.#entidadEditando ? 'Guardar cambios' : 'Crear registro'}</button>
                    ${this.#entidadEditando ? '<button type="button" data-accion="cancelar-edicion">Cancelar</button>' : ''}
                </div>
            </form>
        `;
    }

    #obtenerListadoModulo() {
        if (!this.#casaDeModas) return '<p>No está disponible el modelo de la casa.</p>';
        if (this.#moduloActual === 'prendas') {
            return this.#casaDeModas.consultarPrendas().map(item => `
                <article class="backstage-registro">
                    <h3>${item.nombre}</h3><p>${item.codigo} · ${item.division} · $${item.precioBase} MXN · ${item.activo ? 'Activa' : 'Inactiva'}</p>
                    <button type="button" data-accion="editar" data-id="${item.id}">Editar</button>
                    <button type="button" data-accion="baja" data-id="${item.id}">Desactivar</button>
                </article>
            `).join('') || '<p>No hay prendas registradas.</p>';
        }
        if (this.#moduloActual === 'colecciones') {
            return this.#casaDeModas.consultarColecciones().map(item => `
                <article class="backstage-registro">
                    <h3>${item.nombre}</h3><p>${item.division} · ${item.temporada} ${item.anio} · ${item.activo ? 'Activa' : 'Inactiva'}</p>
                    <button type="button" data-accion="editar" data-id="${item.id}">Editar</button>
                    <button type="button" data-accion="baja" data-id="${item.id}">Desactivar</button>
                </article>
            `).join('') || '<p>No hay colecciones registradas.</p>';
        }
        if (this.#moduloActual === 'editorial') {
            return this.#casaDeModas.consultarContenidoEditorial().map(item => `
                <article class="backstage-registro">
                    <h3>${item.titulo}</h3><p>${item.tipo} · ${item.estado} · ${item.fecha}</p>
                    <button type="button" data-accion="baja" data-id="${item.id}">Eliminar</button>
                </article>
            `).join('') || '<p>No hay contenido editorial registrado.</p>';
        }
        if (this.#moduloActual === 'citas') {
            return this.#casaDeModas.gestionarCitas().map(item => `
                <article class="backstage-registro">
                    <h3>${item.servicio}</h3><p>${item.fecha} · ${item.hora} · ${item.estado}</p>
                    <button type="button" data-accion="estado-cita" data-estado="confirmada" data-id="${item.id}">Confirmar</button>
                    <button type="button" data-accion="estado-cita" data-estado="realizada" data-id="${item.id}">Marcar realizada</button>
                    <button type="button" data-accion="estado-cita" data-estado="cancelada" data-id="${item.id}">Cancelar</button>
                </article>
            `).join('') || '<p>No hay citas registradas.</p>';
        }
        if (this.#moduloActual === 'encargos') {
            return this.#casaDeModas.gestionarEncargos().map(item => `
                <article class="backstage-registro">
                    <h3>Encargo ${item.codigo}</h3><p>${item.estado} · ${item.calcularProgreso()}%</p>
                    <button type="button" data-accion="avanzar-encargo" data-id="${item.id}" ${item.estado === 'completado' ? 'disabled' : ''}>Avanzar etapa</button>
                </article>
            `).join('') || '<p>No hay encargos registrados.</p>';
        }
        return this.#casaDeModas.gestionarCotizaciones().map(item => `
            <article class="backstage-registro">
                <h3>Cotización ${item.id}</h3><p>${item.fecha} · $${item.totalMXN} MXN</p>
                <button type="button" data-accion="eliminar" data-id="${item.id}">Eliminar</button>
            </article>
        `).join('') || '<p>No hay cotizaciones registradas.</p>';
    }

    #guardarEstado() {
        if (this.#storageService && !this.#storageService.guardar(this.#casaDeModas.exportarEstado())) {
            return false;
        }
        return true;
    }

    #restaurarEstado(estado) {
        try {
            this.#casaDeModas.cargarEstado(estado);
            if (!this.#storageService.guardar(estado)) {
                console.error('No se pudo restaurar el respaldo anterior en el almacenamiento local.');
            }
            this.actualizarIndicadores();
            this.#renderizarModulo();
        } catch (error) {
            console.error('No se pudo recuperar el estado anterior después de la operación fallida:', error);
        }
    }

    #mostrarMensaje(mensaje, tipo) {
        const contenedor = this.#contenedor.querySelector('.backstage-mensaje');
        if (contenedor) contenedor.replaceChildren(new IndicadorEstado().render(mensaje, tipo));
    }
}
