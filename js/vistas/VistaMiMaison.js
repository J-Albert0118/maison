import { IndicadorEstado } from '../componentes/IndicadorEstado.js';

/**
 * @file VistaMiMaison.js
 * @description Vista del panel de cliente 'Mi Maison' para gestión de favoritos, cotizaciones y citas.
 */
export class VistaMiMaison {
    #contenedor;
    #casaDeModas;
    #storageService;
    #estado;
    #pestanaActiva;
    #clienteActivoId;

    constructor(dependencias = {}) {
        this.#contenedor = document.createElement('div');
        this.#contenedor.className = 'vista-mi-maison';
        this.#casaDeModas = dependencias.casaDeModas || null;
        this.#storageService = dependencias.storageService || null;
        this.#estado = dependencias.estado || null;
        this.#pestanaActiva = 'favoritos';
        this.#clienteActivoId = 'cliente_activo_default';
    }

    render(params = {}) {
        const perfil = this.#estado?.perfilActivo;
        this.#clienteActivoId = params.clienteId
            || (typeof perfil === 'object' ? perfil?.id : perfil)
            || this.#clienteActivoId;
        this.#contenedor.innerHTML = `
            <header class="mimaison-encabezado">
                <span class="maison-subtitulo-editorial">SU ESPACIO PRIVADO</span>
                <h2>Mi Maison</h2>
                <p>Un resumen personal de sus piezas y encuentros con el atelier.</p>
            </header>
            <div class="selector-perfil-mimaison">
                <label for="perfil-mimaison">Perfil:</label>
                <select id="perfil-mimaison" class="select-perfil-mimaison"></select>
            </div>
            <section class="mimaison-dashboard" aria-label="Resumen de su cuenta">
                <div class="mimaison-indicadores"></div>
                <section class="mimaison-seguimiento"></section>
                <div class="mimaison-actividad-grid">
                    <section class="mimaison-actividad"><h3>Cotizaciones recientes</h3><div class="mimaison-cotizaciones-recientes"></div></section>
                    <section class="mimaison-actividad"><h3>Próximas citas</h3><div class="mimaison-citas-proximas"></div></section>
                </div>
            </section>
            <nav class="pestanas-mimaison" role="tablist" aria-label="Mi Maison">
                <button type="button" class="btn-pestana" data-pestana="favoritos" role="tab">Favoritos</button>
                <button type="button" class="btn-pestana" data-pestana="cotizaciones" role="tab">Cotizaciones</button>
                <button type="button" class="btn-pestana" data-pestana="citas" role="tab">Citas</button>
                <button type="button" class="btn-pestana" data-pestana="encargos" role="tab">Encargos</button>
            </nav>
            <div class="mensaje-mimaison" aria-live="polite"></div>
            <section class="contenido-mimaison" role="tabpanel"></section>
        `;
        this.#pestanaActiva = params.pestana || 'favoritos';
        this.#renderizarPerfiles();
        this.#renderizarResumen();
        this.cambiarPestana(this.#pestanaActiva);
        return this.#contenedor;
    }

    mount() {
        this.#contenedor.addEventListener('click', event => {
            const pestana = event.target.closest('[data-pestana]');
            if (pestana) {
                this.cambiarPestana(pestana.dataset.pestana);
                return;
            }

            const accion = event.target.closest('[data-accion]');
            if (!accion) return;
            const { accion: tipo, id } = accion.dataset;
            if (tipo === 'quitar-favorito') this.quitarFavorito(id);
            else if (tipo === 'duplicar-cotizacion') this.duplicarCotizacion(id);
            else if (tipo === 'eliminar-cotizacion') this.eliminarCotizacion(id);
            else if (tipo === 'cancelar-cita') this.cancelarCita(id);
            else if (tipo === 'detalle-encargo') this.verDetalleEncargo(id);
            else if (tipo === 'ver-prenda') {
                window.maisonApp?.navegarA('fichaPrenda', { prendaId: id, origen: 'miMaison' });
            }
        });
        this.#contenedor.querySelector('.select-perfil-mimaison')?.addEventListener('change', event => {
            this.cambiarPerfilActivo(event.currentTarget.value);
        });
    }

    unmount() {
        this.#contenedor.remove();
    }

    #renderizarPerfiles() {
        const selector = this.#contenedor.querySelector('.select-perfil-mimaison');
        if (!selector) return;
        const clientes = this.#casaDeModas?.gestionarClientes() || [];
        const perfiles = clientes.length
            ? clientes
            : [{ id: 'cliente_activo_default', nombre: 'Perfil actual', correo: '' }];
        selector.innerHTML = perfiles.map(perfil => `
            <option value="${perfil.id}">${perfil.nombre}</option>
        `).join('');
        if (!perfiles.some(perfil => String(perfil.id) === String(this.#clienteActivoId))) {
            this.#clienteActivoId = perfiles[0].id;
        }
        selector.value = this.#clienteActivoId;
        this.#estado?.seleccionarPerfil(this.#clienteActivoId, false);
    }

    #renderizarResumen() {
        const indicadores = this.#contenedor.querySelector('.mimaison-indicadores');
        const seguimiento = this.#contenedor.querySelector('.mimaison-seguimiento');
        const cotizacionesRecientes = this.#contenedor.querySelector('.mimaison-cotizaciones-recientes');
        const citasProximas = this.#contenedor.querySelector('.mimaison-citas-proximas');
        if (!indicadores || !seguimiento || !cotizacionesRecientes || !citasProximas || !this.#casaDeModas) return;

        const favoritos = this.#casaDeModas.consultarFavoritos(this.#clienteActivoId);
        const cotizaciones = this.#casaDeModas.gestionarCotizaciones()
            .filter(item => !item.clienteId || String(item.clienteId) === String(this.#clienteActivoId));
        const citas = this.#casaDeModas.gestionarCitas()
            .filter(item => String(item.clienteId) === String(this.#clienteActivoId) && item.estado !== 'cancelada')
            .sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
        const encargos = this.#casaDeModas.gestionarEncargos()
            .filter(item => String(item.clienteId) === String(this.#clienteActivoId));
        const encargo = encargos[0];
        const etapas = encargo?.etapas?.length
            ? encargo.etapas
            : ['Diseño', 'Corte', 'Costura/Bordado', 'Prueba', 'Entrega'];
        const completadas = encargo?.etapasCompletadas || 0;
        const progreso = encargo?.calcularProgreso() || 0;
        const historial = encargo?.historial || [];
        const ultimaNota = historial[historial.length - 1];
        const escapar = valor => String(valor ?? '').replace(/[&<>"']/g, caracter => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[caracter]);

        indicadores.innerHTML = `
            <article><span>Favoritos</span><strong>${favoritos.length}</strong></article>
            <article><span>Cotizaciones</span><strong>${cotizaciones.length}</strong></article>
            <article><span>Citas</span><strong>${citas.length}</strong></article>
            <article><span>Encargos</span><strong>${encargos.length}</strong></article>
        `;

        seguimiento.innerHTML = `
            <div class="mimaison-seguimiento-cabecera">
                <div>
                    <span class="maison-subtitulo-editorial">SEGUIMIENTO DEL ATELIER</span>
                    <h3>${encargo ? `Encargo ${escapar(encargo.codigo)}` : 'El recorrido de su pieza'}</h3>
                    <p>${encargo ? `${encargo.calcularProgreso()}% completado · Entrega estimada: ${escapar(encargo.fechaEstimada || 'Por definir')}` : 'Las etapas se activarán al iniciar un encargo.'}</p>
                </div>
                ${encargo ? `<span class="mimaison-progreso-valor">${progreso}%</span>` : ''}
            </div>
            <ol class="mimaison-etapas" aria-label="Etapas del encargo">
                ${etapas.map((etapa, indice) => `
                    <li class="${indice < completadas ? 'completada' : indice === completadas && encargo ? 'actual' : ''}">
                        <span class="mimaison-etapa-punto">${indice < completadas ? '✓' : String(indice + 1).padStart(2, '0')}</span>
                        <span>${escapar(etapa)}</span>
                    </li>
                `).join('')}
            </ol>
            <p class="mimaison-nota-atelier">
                <strong>Nota del atelier</strong>
                ${ultimaNota
                    ? `${escapar(ultimaNota.etapa || 'Actualización')} · ${escapar(ultimaNota.fecha || '')}`
                    : encargo ? 'Nuestro equipo actualizará aquí el avance de su pieza.' : 'Las notas y actualizaciones de su equipo aparecerán aquí.'}
            </p>
        `;

        cotizacionesRecientes.innerHTML = cotizaciones.length
            ? cotizaciones.slice(0, 3).map(item => `
                <p><span>${escapar(item.fecha)} · ${escapar(item.id)}</span><strong>$${Number(item.totalMXN || 0).toLocaleString('es-MX')} MXN</strong></p>
            `).join('')
            : '<p class="mimaison-vacio">Aún no hay cotizaciones guardadas.</p>';
        citasProximas.innerHTML = citas.length
            ? citas.slice(0, 3).map(item => `
                <p><span>${escapar(item.fecha)} · ${escapar(item.hora)}</span><strong>${escapar(item.servicio || 'Cita privada')}</strong></p>
            `).join('')
            : '<p class="mimaison-vacio">No hay citas programadas.</p>';
    }

    cambiarPerfilActivo(perfilId) {
        if (!perfilId) return;
        this.#clienteActivoId = perfilId;
        this.#estado?.seleccionarPerfil(perfilId, false);
        this.#renderizarPerfiles();
        this.cambiarPestana(this.#pestanaActiva);
    }

    cambiarPestana(pestana) {
        const permitidas = ['favoritos', 'cotizaciones', 'citas', 'encargos'];
        if (!permitidas.includes(pestana)) return;
        this.#pestanaActiva = pestana;
        this.#contenedor.querySelectorAll('[data-pestana]').forEach(boton => {
            const activo = boton.dataset.pestana === pestana;
            boton.classList.toggle('activo', activo);
            boton.setAttribute('aria-selected', String(activo));
        });
        this.#renderizarPestana();
    }

    #renderizarPestana() {
        this.#renderizarResumen();
        const contenido = this.#contenedor.querySelector('.contenido-mimaison');
        if (!contenido) return;
        if (!this.#casaDeModas) {
            contenido.replaceChildren(new IndicadorEstado().mostrarError('El panel de cliente no está conectado al modelo.'));
            return;
        }

        if (this.#pestanaActiva === 'favoritos') {
            const prendas = this.#casaDeModas.consultarFavoritos(this.#clienteActivoId)
                .map(id => this.#casaDeModas.obtenerPrenda(id))
                .filter(Boolean);
            contenido.innerHTML = prendas.length ? prendas.map(prenda => `
                <article class="tarjeta-favorito">
                    <h3>${prenda.nombre}</h3>
                    <p>${prenda.division} · $${prenda.precioBase} MXN</p>
                    <button type="button" data-accion="ver-prenda" data-id="${prenda.id}">Ver prenda</button>
                    <button type="button" data-accion="quitar-favorito" data-id="${prenda.id}">Quitar de favoritos</button>
                </article>
            `).join('') : '';
            if (!prendas.length) contenido.appendChild(new IndicadorEstado().mostrarVacio('Aún no hay prendas favoritas.'));
            return;
        }

        if (this.#pestanaActiva === 'cotizaciones') {
            const cotizaciones = this.#casaDeModas.gestionarCotizaciones()
                .filter(item => !item.clienteId || String(item.clienteId) === String(this.#clienteActivoId));
            contenido.innerHTML = cotizaciones.map(cotizacion => `
                <article class="tarjeta-cotizacion">
                    <h3>Cotización ${cotizacion.id}</h3>
                    <p>Fecha: ${cotizacion.fecha} · Total: $${cotizacion.totalMXN} MXN</p>
                    <button type="button" data-accion="duplicar-cotizacion" data-id="${cotizacion.id}">Duplicar</button>
                    <button type="button" data-accion="eliminar-cotizacion" data-id="${cotizacion.id}">Eliminar</button>
                </article>
            `).join('');
            if (!cotizaciones.length) contenido.appendChild(new IndicadorEstado().mostrarVacio('Aún no hay cotizaciones.'));
            return;
        }

        if (this.#pestanaActiva === 'citas') {
            const citas = this.#casaDeModas.gestionarCitas()
                .filter(item => String(item.clienteId) === String(this.#clienteActivoId));
            contenido.innerHTML = citas.map(cita => `
                <article class="tarjeta-cita">
                    <h3>${cita.servicio || 'Cita privada'}</h3>
                    <p>${cita.fecha} · ${cita.hora} · Estado: ${cita.estado}</p>
                    ${cita.estado !== 'cancelada' && cita.estado !== 'realizada'
                        ? `<button type="button" data-accion="cancelar-cita" data-id="${cita.id}">Cancelar cita</button>`
                        : ''}
                </article>
            `).join('');
            if (!citas.length) contenido.appendChild(new IndicadorEstado().mostrarVacio('Aún no hay citas registradas.'));
            return;
        }

        const encargos = this.#casaDeModas.gestionarEncargos()
            .filter(item => String(item.clienteId) === String(this.#clienteActivoId));
        contenido.innerHTML = encargos.map(encargo => `
            <article class="tarjeta-encargo">
                <h3>Encargo ${encargo.codigo}</h3>
                <p>Estado: ${encargo.estado} · Progreso: ${encargo.calcularProgreso()}%</p>
                <button type="button" data-accion="detalle-encargo" data-id="${encargo.id}">Ver detalle</button>
                <div class="detalle-encargo" data-detalle="${encargo.id}" hidden></div>
            </article>
        `).join('');
        if (!encargos.length) contenido.appendChild(new IndicadorEstado().mostrarVacio('Aún no hay encargos en seguimiento.'));
    }

    quitarFavorito(prendaId) {
        if (!this.#casaDeModas) return;
        this.#casaDeModas.gestionarFavoritos(this.#clienteActivoId, prendaId, 'remove');
        const guardado = this.#guardarEstado();
        this.#mostrarMensaje(
            guardado ? 'La prenda se quitó de favoritos.' : 'La prenda se quitó, pero no se pudo guardar localmente.',
            guardado ? 'exito' : 'error'
        );
        this.#renderizarPestana();
    }

    duplicarCotizacion(cotizacionId) {
        const resultado = this.#casaDeModas?.gestionarCotizaciones('duplicar', cotizacionId);
        if (!resultado?.valido) {
            this.#mostrarMensaje(resultado?.mensaje || 'No se pudo duplicar la cotización.', 'error');
            return;
        }
        const guardado = this.#guardarEstado();
        this.#mostrarMensaje(
            guardado ? 'Cotización duplicada.' : 'La cotización se duplicó, pero no se pudo guardar localmente.',
            guardado ? 'exito' : 'error'
        );
        this.#renderizarPestana();
    }

    eliminarCotizacion(cotizacionId) {
        const resultado = this.#casaDeModas?.gestionarCotizaciones('eliminar', cotizacionId);
        if (!resultado?.valido) {
            this.#mostrarMensaje(resultado?.mensaje || 'No se pudo eliminar la cotización.', 'error');
            return;
        }
        const guardado = this.#guardarEstado();
        this.#mostrarMensaje(
            guardado ? 'Cotización eliminada.' : 'La cotización se eliminó, pero no se pudo guardar localmente.',
            guardado ? 'exito' : 'error'
        );
        this.#renderizarPestana();
    }

    cancelarCita(citaId) {
        const resultado = this.#casaDeModas?.gestionarCitas('cancelar', citaId);
        if (!resultado?.valido) {
            this.#mostrarMensaje(resultado?.mensaje || 'No se pudo cancelar la cita.', 'error');
            return;
        }
        const guardado = this.#guardarEstado();
        this.#mostrarMensaje(
            guardado ? 'La cita se canceló.' : 'La cita se canceló, pero no se pudo guardar localmente.',
            guardado ? 'exito' : 'error'
        );
        this.#renderizarPestana();
    }

    verDetalleEncargo(encargoId) {
        const encargo = this.#casaDeModas?.gestionarEncargos()
            .find(item => String(item.id) === String(encargoId));
        const detalle = this.#contenedor.querySelector(`[data-detalle="${encargoId}"]`);
        if (!encargo || !detalle) {
            this.#mostrarMensaje('No se encontró el detalle del encargo.', 'error');
            return;
        }
        detalle.hidden = false;
        detalle.innerHTML = `
            <p>Entrega estimada: ${encargo.fechaEstimada || 'Por definir'}</p>
            <ol>${encargo.etapas.map((etapa, indice) => `
                <li>${etapa}${indice < encargo.etapasCompletadas ? ' · Completada' : ''}</li>
            `).join('')}</ol>
        `;
    }

    #mostrarMensaje(mensaje, tipo) {
        const contenedor = this.#contenedor.querySelector('.mensaje-mimaison');
        if (!contenedor) return;
        contenedor.replaceChildren(new IndicadorEstado().render(mensaje, tipo));
    }

    #guardarEstado() {
        if (this.#storageService && !this.#storageService.guardar(this.#casaDeModas.exportarEstado())) {
            return false;
        }
        return true;
    }
}
