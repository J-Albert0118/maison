import { IndicadorEstado } from '../componentes/IndicadorEstado.js';
import { ValidadorReglas } from '../core/ValidadorReglas.js';

/**
 * @file VistaSalonPrivado.js
 * @description Vista para la solicitud y agendamiento de citas en salón privado, integrada con PaisesService y CasaDeModas.
 */
export class VistaSalonPrivado {
    #contenedor;
    #casaDeModas;
    #estado;
    #storageService;
    #paisesService;
    #paisesLista;

    constructor(dependencias = {}) {
        this.#contenedor = document.createElement('div');
        this.#contenedor.className = 'vista-salon-privado';
        this.#casaDeModas = dependencias.casaDeModas || null;
        this.#estado = dependencias.estado || null;
        this.#storageService = dependencias.storageService || null;
        this.#paisesService = dependencias.paisesService || null;
        this.#paisesLista = [];
    }

    render(params = {}) {
        const prendaInteres = params.prendaInteres || params.cotizacion?.nombrePrendaBase || '';

        this.#contenedor.innerHTML = `
            <header class="salon-encabezado">
                <span class="maison-subtitulo-editorial">ATENCIÓN PERSONALIZADA</span>
                <h2>Salón Privado</h2>
                <p>Reserve un encuentro con nuestros especialistas de atelier.</p>
            </header>
            ${prendaInteres ? `<div class="alerta-contexto">Prenda / Cotización de interés: <strong>${prendaInteres}</strong></div>` : ''}
            <div class="salon-reserva-layout">
                <form class="form-cita salon-form-card">
                    <div class="salon-form-seccion">
                        <span class="maison-subtitulo-editorial">01 · SUS DATOS</span>
                        <div class="grupo-form">
                            <label>Nombre Completo
                                <input type="text" name="nombre" placeholder="Ej. Sofía García" autocomplete="name" required />
                            </label>
                        </div>
                        <div class="grupo-form">
                            <label>Correo Electrónico
                                <input type="email" name="email" placeholder="nombre@correo.com" autocomplete="email" required />
                            </label>
                        </div>
                    </div>
                    <div class="form-row-cita">
                    <div class="grupo-form">
                        <label>País de Residencia
                        <select name="pais" class="select-pais" required>
                            <option value="MX">México (+52)</option>
                        </select>
                        </label>
                    </div>
                    <div class="grupo-form">
                        <label>Número Telefónico
                        <input type="tel" name="telefono" placeholder="+52 443 123 4567"
                            autocomplete="tel" required />
                        </label>
                    </div>
                </div>
                    <div class="salon-form-seccion">
                        <span class="maison-subtitulo-editorial">02 · FECHA Y HORARIO</span>
                        <div class="form-row-cita">
                            <div class="grupo-form">
                                <label>Fecha Preferida
                                    <input type="date" name="fecha" required />
                                </label>
                            </div>
                            <div class="grupo-form">
                                <label>Horario disponible
                                    <select name="hora" required>
                                        <option value="">Seleccione un horario</option>
                                        <option value="10:00">10:00</option>
                                        <option value="12:00">12:00</option>
                                        <option value="14:00">14:00</option>
                                        <option value="16:00">16:00</option>
                                    </select>
                                </label>
                            </div>
                        </div>
                    </div>
                    <div class="salon-form-seccion">
                        <span class="maison-subtitulo-editorial">03 · MOTIVO DE SU VISITA</span>
                        <div class="grupo-form">
                            <label>Tipo de Cita
                                <select name="tipoCita" required>
                                    <option value="Asesoría de Diseño en Salón Privado">Asesoría de Diseño en Salón Privado</option>
                                    <option value="Toma de Medidas y Patronaje a Medida">Toma de Medidas & Patronaje a Medida</option>
                                    <option value="Primera Prueba de Toile">Primera Prueba de Toile (Prototipo)</option>
                                    <option value="Prueba Final y Ajustes de Alta Costura">Prueba Final & Ajustes de Alta Costura</option>
                                    <option value="Selección Privada de Tejidos y Bordados">Selección Privada de Tejidos y Bordados</option>
                                    <option value="Consulta Virtual VIP">Consulta Virtual VIP con Director Creativo</option>
                                    <option value="Cita Bridal">Cita Bridal / Vestido de Novia a Medida</option>
                                    <option value="Presentación Privada de Colección">Presentación Privada de Colección</option>
                                </select>
                            </label>
                        </div>
                    </div>
                    <input type="hidden" name="referenciaId" />
                    <div class="acciones-form">
                        <button type="submit" class="btn-enviar-cita">Confirmar solicitud</button>
                    </div>
                </form>
                <aside class="salon-resumen">
                    <span class="maison-subtitulo-editorial">SU RESERVA</span>
                    <h3>Un momento para usted</h3>
                    <p class="salon-resumen-servicio">Asesoría de Diseño en Salón Privado</p>
                    <dl>
                        <div><dt>Fecha</dt><dd class="salon-resumen-fecha">Por elegir</dd></div>
                        <div><dt>Hora</dt><dd class="salon-resumen-hora">Por elegir</dd></div>
                        <div><dt>Interés</dt><dd class="salon-resumen-prenda">${prendaInteres || 'Asesoría personalizada'}</dd></div>
                    </dl>
                    <p class="salon-resumen-nota">Nuestro equipo confirmará los detalles de su visita personalmente.</p>
                </aside>
            </div>
            <div class="resultado-cita-container"></div>
            <div class="mensaje-cita" aria-live="polite"></div>
        `;

        this.precargarContexto(params);
        this.actualizarResumenCita();
        this.cargarPaisesAsync();
        return this.#contenedor;
    }

    async cargarPaisesAsync() {
        if (!this.#paisesService) return;
        const selectPais = this.#contenedor.querySelector('.select-pais');
        if (!selectPais) return;

        try {
            this.#paisesLista = await this.#paisesService.obtenerPaises();
            selectPais.innerHTML = this.#paisesLista.map(p => `
                <option value="${p.codigo}">${p.nombre} (${p.lada})</option>
            `).join('');
            selectPais.value = 'MX';
        } catch (error) {
            console.error('Error al cargar países:', error);
        }
    }


    mount(contenedor, params = {}) {
        const form = this.#contenedor.querySelector('.form-cita');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.enviarSolicitudCita(e.target, params);
            });
            form.addEventListener('input', () => this.actualizarResumenCita());
            form.addEventListener('change', () => this.actualizarResumenCita());
        }
    }

    unmount() {
        this.#contenedor.remove();
    }

    precargarContexto(params = {}) {
        const referencia = this.#contenedor.querySelector('[name="referenciaId"]');
        if (referencia) referencia.value = params.prendaId || params.cotizacion?.prendaId || '';
        const fecha = this.#contenedor.querySelector('[name="fecha"]');
        if (fecha && !fecha.value) {
            fecha.min = new Date().toISOString().slice(0, 10);
        }
    }

    actualizarResumenCita() {
        const formulario = this.#contenedor.querySelector('.form-cita');
        if (!formulario) return;
        const fecha = this.#contenedor.querySelector('.salon-resumen-fecha');
        const hora = this.#contenedor.querySelector('.salon-resumen-hora');
        const servicio = this.#contenedor.querySelector('.salon-resumen-servicio');
        if (fecha) fecha.textContent = formulario.elements.fecha.value || 'Por elegir';
        if (hora) hora.textContent = formulario.elements.hora.value || 'Por elegir';
        if (servicio) servicio.textContent = formulario.elements.tipoCita.value;
    }

    validarFormulario(formData) {
        if (!formData.nombre || !formData.email || !formData.telefono || !formData.fecha || !formData.hora) {
            this.#mostrarMensaje('Por favor complete todos los campos obligatorios.', 'error');
            return false;
        }
        const validacionTelefono = ValidadorReglas.validarTelefono(formData.telefono);
        if (!validacionTelefono.valido) {
            this.#mostrarMensaje(validacionTelefono.mensaje, 'error');
            return false;
        }
        return true;
    }

    enviarSolicitudCita(formElement, params = {}) {
        const formData = {
            nombre: formElement.nombre.value,
            email: formElement.email.value,
            pais: formElement.pais.value,
            telefono: formElement.elements.telefono.value.trim(),
            fecha: formElement.fecha.value,
            hora: formElement.hora.value,
            servicio: formElement.tipoCita.value,
            referenciaId: formElement.referenciaId.value || null,
            prendaInteres: params.prendaInteres || params.cotizacion?.nombrePrendaBase || 'General'
        };

        if (!this.validarFormulario(formData)) return;

        if (this.#casaDeModas) {
            let cliente = this.#casaDeModas.obtenerClientePorCorreo(formData.email);
            if (!cliente) {
                const resultadoCliente = this.#casaDeModas.gestionarClientes('agregar', {
                    nombre: formData.nombre,
                    correo: formData.email,
                    telefono: formData.telefono
                });
                if (!resultadoCliente.valido) {
                    this.#mostrarMensaje(resultadoCliente.mensaje || 'No se pudo registrar el perfil del cliente.', 'error');
                    return;
                }
                cliente = resultadoCliente.cliente;
            } else {
                try {
                    cliente.actualizarContacto({ telefono: formData.telefono });
                } catch (error) {
                    this.#mostrarMensaje(`No se pudo actualizar el teléfono de contacto: ${error.message}`, 'error');
                    return;
                }
            }
            this.#estado?.seleccionarPerfil(cliente.id, false);
            const res = this.#casaDeModas.gestionarCitas('agregar', {
                clienteId: cliente.id,
                ...formData,
                division: '',
                observaciones: `Interés: ${formData.prendaInteres}`,
                estado: 'pendiente'
            });

            if (res.valido) {
                if (this.#storageService && !this.#storageService.guardar(this.#casaDeModas.exportarEstado())) {
                    this.#mostrarMensaje('La cita fue registrada, pero no se pudo guardar localmente.', 'error');
                }
                this.mostrarResumenCita(res.cita);
            } else {
                this.#mostrarMensaje(`Error al agendar cita: ${res.mensaje}`, 'error');
            }
        } else {
            this.#mostrarMensaje('No se puede guardar una cita: el modelo de la casa no está disponible.', 'error');
        }
    }

    limpiarFormulario() {
        const form = this.#contenedor.querySelector('.form-cita');
        if (form) form.reset();
    }

    mostrarResumenCita(cita) {
        const contenedorResultado = this.#contenedor.querySelector('.resultado-cita-container');
        if (!contenedorResultado) return;

        const cliente = this.#casaDeModas?.obtenerCliente(cita.clienteId);
        contenedorResultado.innerHTML = `
            <div class="resumen-exito-cita">
                <h3>✨ ¡Cita Solicitada con Éxito!</h3>
                <p>Estimado/a <strong>${cliente?.nombre || 'Cliente'}</strong>, su cita ha sido agendada para el <strong>${cita.fecha}</strong> a las <strong>${cita.hora}</strong>.</p>
                <p>Nuestro equipo de Concierge se pondrá en contacto en <strong>${cliente?.correo || ''}</strong> o al <strong>${cliente?.telefono || ''}</strong>.</p>
                <button type="button" class="btn-nueva-cita">Agendar otra cita</button>
            </div>
        `;
        const form = this.#contenedor.querySelector('.form-cita');
        if (form) form.style.display = 'none';
        contenedorResultado.querySelector('.btn-nueva-cita')?.addEventListener('click', () => {
            contenedorResultado.replaceChildren();
            if (form) {
                form.reset();
                if (form.pais) form.pais.value = 'MX';
                form.style.display = '';
            }
        });
    }

    #mostrarMensaje(mensaje, tipo) {
        const contenedor = this.#contenedor.querySelector('.mensaje-cita');
        if (contenedor) contenedor.replaceChildren(new IndicadorEstado().render(mensaje, tipo));
    }
}

