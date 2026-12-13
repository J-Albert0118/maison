import { BocetoPrenda } from '../componentes/BocetoPrenda.js';
import { IndicadorEstado } from '../componentes/IndicadorEstado.js';

const SILUETAS_ATELIER = [
    'Corte Imperio',
    'Línea A Estructurada',
    'Columna Drapeada',
    'Corte Princesa',
    'Asimétrico Escultural',
    'Vestido de Gala Voluminoso',
    'Traje Sastre Arquitectónico',
    'Capa Etérea'
];

const TEJIDOS_ATELIER = [
    'Seda Pura',
    'Organza',
    'Terciopelo de Seda',
    'Brocado de Oro'
];

const COLORES_ATELIER = [
    'Negro Obsidiana',
    'Rojo Carmesí',
    'Borgoña Imperial',
    'Dorado Champagne',
    'Marfil Antiguo',
    'Verde Esmeralda',
    'Azul Medianoche',
    'Plata Lunar',
    'Rosa Empolvado',
    'Ciruela Profundo',
    'Azul Zafiro',
    'Verde Salvia',
    'Oro Rosado',
    'Perla Iridiscente',
    'Cobalto Real',
    'Granate',
    'Amatista',
    'Marfil Perlado',
    'Champagne',
    'Cobre Antiguo',
    'Bronce',
    'Plata Platino',
    'Blanco Ópalo',
    'Azul Noche',
    'Verde Bosque',
    'Verde Jade',
    'Rojo Rubí',
    'Coral',
    'Malva',
    'Lavanda',
    'Lila Nebulosa',
    'Gris Grafito',
    'Gris Perla',
    'Negro Azabache',
    'Oro Imperial',
    'Rosa Cuarzo',
    'Rosa Té',
    'Azul Hielo',
    'Turquesa',
    'Celadón',
    'Amarillo Azafrán',
    'Naranja Quemado',
    'Terracota',
    'Chocolate',
    'Café Mocha',
    'Azul Pavo Real',
    'Verde Oliva',
    'Vino Tinto',
    'Cristal Transparente',
    'Dorado Solar'
];

const COSTO_SILUETA_ATELIER = {
    'Línea A Estructurada': 1800,
    'Asimétrico Escultural': 3200,
    'Vestido de Gala Voluminoso': 6500,
    'Traje Sastre Arquitectónico': 2800,
    'Capa Etérea': 2400
};

const COSTO_TEJIDO_ATELIER = {
    'Organza': 1000,
    'Terciopelo de Seda': 4200,
    'Brocado de Oro': 5800
};

const COMPLEMENTOS_ATELIER = [
    { id: 'bordado', nombre: 'Bordado artesanal', precio: 2800 },
    { id: 'capa', nombre: 'Capa de tul', precio: 3500 },
    { id: 'ajuste', nombre: 'Ajuste de silueta a medida', precio: 1200 }
];

/**
 * @file VistaAtelier.js
 * @description Vista del atelier interactivo para personalización de prendas y cotización.
 */
export class VistaAtelier {
    #contenedor;
    #casaDeModas;
    #estado;
    #storageService;
    #monedaService;
    #configuracionActual;
    #bocetoComponente;
    #monedaSeleccionada;
    #cotizacionGuardada;

    constructor(dependencias = {}) {
        this.#contenedor = document.createElement('div');
        this.#contenedor.className = 'vista-atelier';
        this.#casaDeModas = dependencias.casaDeModas || null;
        this.#estado = dependencias.estado || null;
        this.#storageService = dependencias.storageService || null;
        this.#monedaService = dependencias.monedaService || null;
        this.#monedaSeleccionada = 'MXN';
        this.#cotizacionGuardada = null;

        this.#configuracionActual = {
            prendaId: null,
            nombrePrendaBase: 'Creación a Medida',
            silueta: 'Corte Princesa',
            tejido: 'Seda Pura',
            color: 'Negro Obsidiana',
            detallesBordado: 'Cristales Swarovski',
            complementos: [],
            precioBase: 45000,  
            horasConfeccion: 180,
            moneda: 'MXN'
        };

        this.#bocetoComponente = new BocetoPrenda(this.#configuracionActual);
    }

    render(params = {}) {
        if (params.prendaId && this.#casaDeModas) {
            const prenda = this.#casaDeModas.obtenerPrenda(params.prendaId);
            if (prenda) {
                this.#configuracionActual.prendaId = prenda.id;
                this.#configuracionActual.nombrePrendaBase = prenda.nombre;
                this.#configuracionActual.precioBase = prenda.precioBase;
                this.#configuracionActual.horasConfeccion = Math.max(120, prenda.horasConfeccion || 180);
                this.#configuracionActual.silueta = SILUETAS_ATELIER.includes(prenda.silueta)
                    ? prenda.silueta
                    : prenda.silueta === 'Sirena' ? 'Columna Drapeada' : 'Corte Princesa';
                this.#configuracionActual.color = COLORES_ATELIER.includes(prenda.color)
                    ? prenda.color
                    : /marfil|blanco/i.test(prenda.color || '') ? 'Marfil Antiguo' : 'Negro Obsidiana';
            }
        }


        this.#contenedor.innerHTML = `
            <header class="atelier-encabezado">
                <span class="maison-subtitulo-editorial">UNA PIEZA, A SU MEDIDA</span>
                <h2>Atelier de Creación & Personalización</h2>
                <p>Defina cada detalle con el acompañamiento de nuestros artesanos.</p>
            </header>
            <div class="atelier-layout">
                <div class="atelier-controles">
                    <div class="grupo-control atelier-paso-control">
                        <span class="atelier-numero-paso">01</span>
                        <label>Silueta
                        <select class="select-silueta" data-campo="silueta" data-paso="silueta">
                            ${SILUETAS_ATELIER.map(silueta => `<option value="${silueta}" ${this.#configuracionActual.silueta === silueta ? 'selected' : ''}>${silueta}</option>`).join('')}
                        </select>
                        </label>
                    </div>
                    <div class="grupo-control atelier-paso-control">
                        <span class="atelier-numero-paso">02</span>
                        <label>Tejido
                        <select class="select-tejido" data-campo="tejido" data-paso="tejido">
                            ${TEJIDOS_ATELIER.map(tejido => `<option value="${tejido}" ${this.#configuracionActual.tejido === tejido ? 'selected' : ''}>${tejido}</option>`).join('')}
                        </select>
                        </label>
                    </div>
                    <div class="grupo-control atelier-paso-control">
                        <span class="atelier-numero-paso">03</span>
                        <label>Color
                        <select class="select-color" data-campo="color" data-paso="color">
                            ${COLORES_ATELIER.map(color => `<option value="${color}" ${this.#configuracionActual.color === color ? 'selected' : ''}>${color}</option>`).join('')}
                        </select>
                        </label>
                    </div>
                    <fieldset class="atelier-complementos">
                        <legend><span class="atelier-numero-paso">04</span> Complementos</legend>
                        ${COMPLEMENTOS_ATELIER.map(item => `
                            <label class="atelier-complemento">
                                <input type="checkbox" data-complemento value="${item.id}"
                                    ${this.#configuracionActual.complementos?.includes(item.id) ? 'checked' : ''} />
                                <span>${item.nombre}</span>
                                <strong>+$${item.precio.toLocaleString('es-MX')} MXN</strong>
                            </label>
                        `).join('')}
                    </fieldset>
                    <div class="atelier-moneda-control">
                        <label for="atelier-moneda">Moneda de cotización</label>
                        <select id="atelier-moneda" data-moneda>
                            <option value="MXN">MXN · Peso mexicano</option>
                            <option value="USD">USD · Dólar</option>
                            <option value="EUR">EUR · Euro</option>
                        </select>
                    </div>
                    <p class="atelier-total" aria-live="polite"></p>
                    <ul class="atelier-desglose" aria-label="Desglose de precios"></ul>
                    <p class="atelier-resumen-cotizacion" aria-live="polite"></p>
                    <div class="atelier-acciones">
                        <button class="btn-guardar-cotizacion"> Guardar Cotización</button>
                        <button class="btn-solicitar-cita"> Solicitar Cita</button>
                        <button class="btn-reiniciar"> Reiniciar</button>
                    </div>
                </div>
                <div class="atelier-boceto"></div>
            </div>
            <div class="atelier-feedback" aria-live="polite"></div>
        `;

        const bocetoContainer = this.#contenedor.querySelector('.atelier-boceto');
        if (bocetoContainer) {
            bocetoContainer.appendChild(this.#bocetoComponente.render());
        }

        this.actualizarBocetoYTotal();
        return this.#contenedor;
    }

    mount(contenedor, params = {}) {
        this.#contenedor.querySelectorAll('select[data-campo]').forEach(select => {
            select.addEventListener('change', (e) => {
                const campo = e.currentTarget.getAttribute('data-campo');
                const valor = e.currentTarget.value;
                this.actualizarCampo(campo, valor);
            });
        });
        this.#contenedor.querySelectorAll('[data-complemento]').forEach(control => {
            control.addEventListener('change', () => {
                this.#configuracionActual.complementos = Array.from(
                    this.#contenedor.querySelectorAll('[data-complemento]:checked'),
                    complemento => complemento.value
                );
                this.actualizarBocetoYTotal();
            });
        });

        this.#contenedor.querySelector('.btn-guardar-cotizacion')?.addEventListener('click', () => {
            this.guardarCotizacion();
        });

        this.#contenedor.querySelector('.btn-solicitar-cita')?.addEventListener('click', () => {
            this.solicitarCitaDesdeCotizacion();
        });

        this.#contenedor.querySelector('.btn-reiniciar')?.addEventListener('click', () => {
            this.reiniciarConfiguracion();
        });
        this.#contenedor.querySelector('[data-moneda]')?.addEventListener('change', event => {
            this.convertirMoneda(event.currentTarget.value);
        });
    }

    unmount() {
        this.#contenedor.remove();
    }

    iniciarConfiguracion(config = {}) {
        this.#configuracionActual = { ...this.#configuracionActual, ...config };
        this.actualizarBocetoYTotal();
    }

    irAPaso(paso) {
        const campos = ['silueta', 'tejido', 'color'];
        const campo = campos.includes(paso) ? paso : campos[Number(paso) - 1];
        if (!campo) return;
        this.#contenedor.dataset.pasoActivo = campo;
        this.#contenedor.querySelector(`[data-paso="${campo}"]`)?.focus();
    }

    actualizarCampo(campo, valor) {
        const opciones = {
            silueta: SILUETAS_ATELIER,
            tejido: TEJIDOS_ATELIER,
            color: COLORES_ATELIER
        };
        if (!opciones[campo]?.includes(valor)) return;
        this.#configuracionActual[campo] = valor;
        this.actualizarBocetoYTotal();
    }

    actualizarBocetoYTotal() {
        const desglose = this.#calcularDesglose();
        const totalMXN = desglose.reduce((total, item) => total + item.precio, 0);
        this.#bocetoComponente.actualizarConfiguracion({
            ...this.#configuracionActual,
            horasEstimadas: this.#calcularHorasEstimadas(),
            precioTotalMXN: totalMXN
        });
        for (const campo of ['silueta', 'tejido', 'color']) {
            const control = this.#contenedor.querySelector(`[data-campo="${campo}"]`);
            if (control) control.value = this.#configuracionActual[campo];
        }
        const total = this.#contenedor.querySelector('.atelier-total');
        const resumen = this.#contenedor.querySelector('.atelier-resumen-cotizacion');
        const listaDesglose = this.#contenedor.querySelector('.atelier-desglose');
        if (total) {
            total.textContent = `Total estimado: ${totalMXN.toLocaleString('es-MX')} MXN`;
        }
        if (listaDesglose) {
            listaDesglose.innerHTML = desglose.map(item => `
                <li><span>${item.nombre}</span><strong>$${item.precio.toLocaleString('es-MX')} MXN</strong></li>
            `).join('');
        }
        if (resumen) resumen.textContent = `${this.#configuracionActual.silueta} · ${this.#configuracionActual.tejido} · ${this.#configuracionActual.color}`;
        if (this.#monedaSeleccionada !== 'MXN') this.convertirMoneda(this.#monedaSeleccionada);
    }

    #calcularTotalMXN() {
        return this.#calcularDesglose().reduce((total, item) => total + item.precio, 0);
    }

    #calcularDesglose() {
        const complementosSeleccionados = COMPLEMENTOS_ATELIER.filter(item =>
            this.#configuracionActual.complementos?.includes(item.id)
        );
        return [
            { nombre: 'Confección base', precio: Number(this.#configuracionActual.precioBase) },
            { nombre: `Silueta · ${this.#configuracionActual.silueta}`, precio: COSTO_SILUETA_ATELIER[this.#configuracionActual.silueta] || 0 },
            { nombre: `Tejido · ${this.#configuracionActual.tejido}`, precio: COSTO_TEJIDO_ATELIER[this.#configuracionActual.tejido] || 0 },
            ...complementosSeleccionados.map(item => ({ nombre: item.nombre, precio: item.precio }))
        ].filter((item, index) => index === 0 || item.precio > 0);
    }

    #calcularHorasEstimadas() {
        const adicionalesSilueta = {
            'Línea A Estructurada': 30,
            'Columna Drapeada': 20,
            'Asimétrico Escultural': 55,
            'Vestido de Gala Voluminoso': 90,
            'Traje Sastre Arquitectónico': 45,
            'Capa Etérea': 50
        };
        const adicionalesTejido = {
            'Organza': 15,
            'Terciopelo de Seda': 45,
            'Brocado de Oro': 55
        };
        const base = Number(this.#configuracionActual.horasConfeccion) || 180;
        const estimadas = base
            + (adicionalesSilueta[this.#configuracionActual.silueta] || 0)
            + (adicionalesTejido[this.#configuracionActual.tejido] || 0);
        return Math.max(120, Math.min(480, estimadas));
    }

    async convertirMoneda(moneda) {
        if (!['MXN', 'USD', 'EUR'].includes(moneda)) return;
        this.#monedaSeleccionada = moneda;
        this.#configuracionActual.moneda = moneda;
        const total = this.#contenedor.querySelector('.atelier-total');
        const feedback = this.#contenedor.querySelector('.atelier-feedback');
        try {
            const monto = moneda === 'MXN'
                ? this.#calcularTotalMXN()
                : await this.#monedaService?.convertirMonto(this.#calcularTotalMXN(), moneda);
            if (typeof monto !== 'number' || !Number.isFinite(monto)) {
                throw new Error('El servicio de conversión monetaria no está disponible.');
            }
            if (total) total.textContent = `Total estimado: ${monto.toLocaleString('es-MX', { minimumFractionDigits: 2 })} ${moneda}`;
            if (feedback) feedback.textContent = '';
        } catch (error) {
            this.#monedaSeleccionada = 'MXN';
            this.#configuracionActual.moneda = 'MXN';
            const selector = this.#contenedor.querySelector('[data-moneda]');
            if (selector) selector.value = 'MXN';
            this.actualizarBocetoYTotal();
            if (feedback) feedback.replaceChildren(new IndicadorEstado().mostrarError(error.message));
        }
    }

    guardarCotizacion() {
        if (!this.#casaDeModas) {
            this.#mostrarFeedback('No se pudo guardar: el modelo de la casa no está disponible.', 'error');
            return;
        }
        const res = this.#casaDeModas.gestionarCotizaciones('agregar', {
            clienteId: this.#estado?.perfilActivo?.id || this.#estado?.perfilActivo || null,
            fecha: new Date().toISOString().slice(0, 10),
            configuracion: {
                prendaId: this.#configuracionActual.prendaId,
                silueta: this.#configuracionActual.silueta,
                tejido: this.#configuracionActual.tejido,
                color: this.#configuracionActual.color,
                detalles: this.#configuracionActual.detallesBordado,
                complementos: this.#configuracionActual.complementos || []
            },
            desglose: {
                precioBase: this.#configuracionActual.precioBase,
                total: this.#calcularTotalMXN()
            },
            totalMXN: this.#calcularTotalMXN()
        });
        if (res.valido) {
            this.#cotizacionGuardada = res.cotizacion;
            if (this.#storageService && !this.#storageService.guardar(this.#casaDeModas.exportarEstado())) {
                this.#mostrarFeedback('Cotización guardada en la sesión, pero no en el almacenamiento local.', 'error');
                return;
            }
            this.#mostrarFeedback('Cotización guardada exitosamente en Mi Maison.', 'exito');
        } else {
            this.#mostrarFeedback(res.mensaje || 'No se pudo guardar la cotización.', 'error');
        }
    }

    reiniciarConfiguracion() {
        this.#configuracionActual = {
            prendaId: null,
            nombrePrendaBase: 'Creación a Medida',
            silueta: 'Corte Princesa',
            tejido: 'Seda Pura',
            color: 'Negro Obsidiana',
            detallesBordado: 'Cristales Swarovski',
            complementos: [],
            precioBase: 45000,
            horasConfeccion: 180,
            moneda: 'MXN'
        };
        this.#monedaSeleccionada = 'MXN';
        const padre = this.#contenedor.parentNode;
        this.render();
        if (padre) {
            this.mount(padre);
        }
    }

    solicitarCitaDesdeCotizacion() {
        if (window.maisonApp) {
            window.maisonApp.navegarA('salonPrivado', { cotizacion: this.#configuracionActual });
        }
    }

    #mostrarFeedback(mensaje, tipo) {
        const feedback = this.#contenedor.querySelector('.atelier-feedback');
        if (feedback) feedback.replaceChildren(new IndicadorEstado().render(mensaje, tipo));
    }
}

