import { AsesorEstilismo } from '../innovacion/AsesorEstilismo.js';
import { IndicadorEstado } from '../componentes/IndicadorEstado.js';
import { IMAGEN_FALLBACK_DARK } from '../componentes/ImagenFallback.js';

/**
 * @file VistaInnovacion.js
 * @description Vista del módulo de innovación (Asesor de Estilismo IA) completamente integrada.
 */
export class VistaInnovacion {
    #contenedor;
    #casaDeModas;
    #prendas;
    #asesor;
    #resultadosActuales;

    constructor(dependencias = {}) {
        this.#contenedor = document.createElement('div');
        this.#contenedor.className = 'vista-innovacion';
        this.#casaDeModas = dependencias.casaDeModas || null;
        this.#prendas = this.#casaDeModas ? this.#casaDeModas.consultarPrendas() : [];
        this.#asesor = new AsesorEstilismo(this.#prendas);
        this.#resultadosActuales = [];
    }

    render(params = {}) {
        this.#contenedor.innerHTML = `
            <header class="innovacion-encabezado">
                <span class="maison-subtitulo-editorial">ESTUDIO DE ESTILO</span>
                <h2>Una pieza que habla de usted</h2>
                <p class="subtitulo-asesor">Descubra propuestas afines a su estilo, seleccionadas entre las creaciones de Maison Élégance.</p>
            </header>
            <div class="panel-asesor-layout">
                <div class="form-preferencias">
                    <span class="maison-subtitulo-editorial">01 · PREFERENCIAS</span>
                    <h3>Cuéntenos qué busca</h3>
                    <div class="grupo-control">
                        <label>División de Alta Costura:</label>
                        <select name="division" class="select-division">
                            <option value="">Todas las divisiones</option>
                            <option value="Gala">Gala</option>
                            <option value="Novia">Novia</option>
                            <option value="Quinceañera">Quinceañera</option>
                        </select>
                    </div>
                    <div class="grupo-control">
                        <label>Tonalidad Preferida:</label>
                        <select name="color" class="select-color">
                            <option value="">Cualquier color</option>
                            <option value="Negro">Negro Noche</option>
                            <option value="Blanco">Blanco / Marfil</option>
                            <option value="Azul">Azul</option>
                        </select>
                    </div>
                    <button type="button" class="btn-ejecutar-ia">Ver recomendaciones</button>
                </div>
                <div class="resultados-asesor-container">
                    <div class="indicador-inicial">
                        <span class="maison-subtitulo-editorial">02 · SELECCIÓN DEL ATELIER</span>
                        <h3>Su próxima pieza comienza aquí</h3>
                        <p>Elija una división o tonalidad para recibir recomendaciones personalizadas.</p>
                    </div>
                </div>
            </div>
            <section class="innovacion-inspiracion">
                <div class="maison-seccion-titulo">
                    <span class="maison-subtitulo-editorial">MOODBOARD</span>
                    <h2>Inspiración del atelier</h2>
                </div>
                <div class="innovacion-inspiracion-grid">
                    ${this.#prendas.slice(0, 4).map(prenda => `
                        <article class="inspiracion-card">
                            <img src="${prenda.imagenes?.[0] || IMAGEN_FALLBACK_DARK}" alt="${prenda.nombre}"
                                loading="lazy" onerror="this.onerror=null;this.src='${IMAGEN_FALLBACK_DARK}'" />
                            <div><span>${prenda.division}</span><h3>${prenda.nombre}</h3></div>
                        </article>
                    `).join('')}
                </div>
            </section>
        `;
        return this.#contenedor;
    }

    mount(contenedor, params = {}) {
        const btn = this.#contenedor.querySelector('.btn-ejecutar-ia');
        if (btn) {
            btn.addEventListener('click', () => {
                this.ejecutarEvaluacion();
            });
        }
    }

    unmount() {
        this.#contenedor.remove();
    }

    capturarPreferencias() {
        const division = this.#contenedor.querySelector('.select-division')?.value || '';
        const color = this.#contenedor.querySelector('.select-color')?.value || '';
        return { division, color };
    }

    ejecutarEvaluacion() {
        const pref = this.capturarPreferencias();
        this.#resultadosActuales = this.#asesor.evaluarCandidatas(pref);
        this.renderizarResultados(this.#resultadosActuales);
    }

    renderizarResultados(resultados) {
        const contenedorResultados = this.#contenedor.querySelector('.resultados-asesor-container');
        if (!contenedorResultados) return;

        if (!resultados || resultados.length === 0) {
            const indicador = new IndicadorEstado();
            contenedorResultados.innerHTML = '';
            contenedorResultados.appendChild(indicador.mostrarVacio('No se encontraron recomendaciones con los criterios especificados.'));
            return;
        }

        contenedorResultados.innerHTML = `
            <h3>Creaciones Recomendadas (${resultados.length})</h3>
            <div class="grid-recomendaciones">
                ${resultados.map(({ prenda, afinidad }) => `
                    <div class="tarjeta-recomendacion">
                        <img src="${prenda.imagenes?.[0] || IMAGEN_FALLBACK_DARK}" alt="${prenda.nombre}"
                            loading="lazy" onerror="this.onerror=null;this.src='${IMAGEN_FALLBACK_DARK}'" />
                        <div class="tarjeta-recomendacion-info">
                        <span class="maison-subtitulo-editorial">${prenda.division}</span>
                        <h4>${prenda.nombre}</h4>
                        <p class="afinidad-badge">Afinidad IA: <strong>${afinidad}%</strong></p>
                        <p>División: ${prenda.division} • Precio: $${prenda.precioBase} MXN</p>
                        <div class="acciones-recomendacion">
                            <button class="btn-ver-ficha-ia" data-id="${prenda.id}">Ver Ficha</button>
                            <button class="btn-atelier-ia" data-id="${prenda.id}">Personalizar</button>
                        </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        contenedorResultados.querySelectorAll('.btn-ver-ficha-ia').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                this.abrirPrendaSeleccionada(id);
            });
        });

        contenedorResultados.querySelectorAll('.btn-atelier-ia').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                this.enviarAConfigurador(id);
            });
        });
    }

    abrirPrendaSeleccionada(prendaId) {
        if (window.maisonApp) {
            window.maisonApp.navegarA('fichaPrenda', { prendaId, origen: 'innovacion' });
        }
    }

    enviarAConfigurador(prendaId) {
        if (window.maisonApp) {
            window.maisonApp.navegarA('atelier', { prendaId });
        }
    }
}

