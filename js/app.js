import { ValidadorReglas } from './core/ValidadorReglas.js';
import { EstadoAplicacion } from './core/EstadoAplicacion.js';
import { GestorVistas } from './core/GestorVistas.js';
import { CasaDeModas } from './modelo/CasaDeModas.js';
import { StorageService } from './servicios/StorageService.js';
import { MonedaService } from './servicios/MonedaService.js';
import { PaisesService } from './servicios/PaisesService.js';
import { VistaMaison } from './vistas/VistaMaison.js';
import { VistaColecciones } from './vistas/VistaColecciones.js';
import { VistaCatalogo } from './vistas/VistaCatalogo.js';
import { VistaFichaPrenda } from './vistas/VistaFichaPrenda.js';
import { VistaAtelier } from './vistas/VistaAtelier.js';
import { VistaEditorial } from './vistas/VistaEditorial.js';
import { VistaSalonPrivado } from './vistas/VistaSalonPrivado.js';
import { VistaMiMaison } from './vistas/VistaMiMaison.js';
import { VistaBackstage } from './vistas/VistaBackstage.js';
import { VistaInnovacion } from './vistas/VistaInnovacion.js';

/**
 * @file app.js
 * @description Orquestador principal de la aplicación SPA Maison Élégance.
 */
export class App {
    #estado;
    #gestorVistas;
    #casaDeModas;
    #storageService;
    #monedaService;
    #paisesService;

    constructor() {
        this.#estado = new EstadoAplicacion();
        this.#casaDeModas = new CasaDeModas();
        this.#storageService = new StorageService();
        this.#monedaService = new MonedaService();
        this.#paisesService = new PaisesService();
        
        this.#gestorVistas = new GestorVistas('#contenedor-principal', {
            estado: this.#estado,
            casaDeModas: this.#casaDeModas,
            storageService: this.#storageService,
            monedaService: this.#monedaService,
            paisesService: this.#paisesService
        });
    }

    /**
     * Inicia la aplicación cargando estados y registrando vistas.
     */
    async iniciar() {
        const estadoGuardado = this.#storageService.leer();
        if (estadoGuardado) {
            try {
                let estadoInicial = estadoGuardado;
                const articulosAntiguos = Array.isArray(estadoGuardado.contenidoEditorial)
                    && estadoGuardado.contenidoEditorial.some(item => item.tipo === 'articulo' && !item.contenidoCompleto);
                if (articulosAntiguos) {
                    try {
                        const respuesta = await fetch('../data/semillas.json');
                        if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
                        const semillas = await respuesta.json();
                        const articulosSemilla = new Map((semillas.articulos || []).map(item => [String(item.id), item]));
                        estadoInicial = {
                            ...estadoGuardado,
                            contenidoEditorial: estadoGuardado.contenidoEditorial.map(item => {
                                const articuloSemilla = articulosSemilla.get(String(item.id));
                                return item.tipo === 'articulo' && !item.contenidoCompleto && articuloSemilla?.contenido
                                    ? { ...item, contenidoCompleto: articuloSemilla.contenido }
                                    : item;
                            })
                        };
                    } catch (error) {
                        console.error('No se pudo migrar el contenido editorial guardado:', error);
                    }
                }
                this.#casaDeModas.cargarEstado(estadoInicial);
                if (estadoInicial !== estadoGuardado && !this.#storageService.guardar(this.#casaDeModas.exportarEstado())) {
                    console.error('No se pudo guardar la migración del contenido editorial.');
                }
            } catch (error) {
                console.error('No se pudo restaurar el estado guardado de Maison Élégance:', error);
            }
        } else {
            try {
                const respuesta = await fetch('../data/semillas.json');
                if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
                this.#casaDeModas.cargarEstado(await respuesta.json());
                if (!this.#storageService.guardar(this.#casaDeModas.exportarEstado())) {
                    console.error('No se pudo guardar el estado inicial de Maison Élégance.');
                }
            } catch (error) {
                console.error('No se pudieron cargar los datos iniciales de Maison Élégance:', error);
            }
        }
        const clientes = this.#casaDeModas.gestionarClientes();
        if (clientes.length) this.#estado.seleccionarPerfil(clientes[0].id, false);

        this.#gestorVistas.registrarVista('maison', VistaMaison);
        this.#gestorVistas.registrarVista('colecciones', VistaColecciones);
        this.#gestorVistas.registrarVista('catalogo', VistaCatalogo);
        this.#gestorVistas.registrarVista('fichaPrenda', VistaFichaPrenda);
        this.#gestorVistas.registrarVista('atelier', VistaAtelier);
        this.#gestorVistas.registrarVista('editorial', VistaEditorial);
        this.#gestorVistas.registrarVista('salonPrivado', VistaSalonPrivado);
        this.#gestorVistas.registrarVista('miMaison', VistaMiMaison);
        this.#gestorVistas.registrarVista('backstage', VistaBackstage);
        this.#gestorVistas.registrarVista('innovacion', VistaInnovacion);

        this.#estado.suscribir((estado) => {
            this.#gestorVistas.mostrar(estado.vistaActual, estado.parametrosVista);
        });

        this.#gestorVistas.mostrar(this.#estado.vistaActual);
    }

    get perfilActivo() {
        return this.#estado.perfilActivo;
    }

    /**
     * Navega a una vista específica del sistema.
     * @param {string} nombreVista 
     * @param {Object} [params={}] 
     */
    navegarA(nombreVista, params = {}) {
        this.#estado.establecerVista(nombreVista, params);
    }

    /**
     * Alterna la visibilidad o modo backstage de administración.
     */
    alternarBackstage() {
        if (this.#estado.vistaActual === 'backstage') {
            this.navegarA('maison');
        } else {
            this.navegarA('backstage');
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
    app.iniciar();
    window.maisonApp = app;

    // Vincular navegación y botón Backstage
    document.querySelectorAll('[data-nav]').forEach(enlace => {
        enlace.addEventListener('click', (e) => {
            e.preventDefault();
            const vista = e.currentTarget.getAttribute('data-nav');
            app.navegarA(vista);
        });
    });

    const btnBackstage = document.getElementById('btn-backstage');
    if (btnBackstage) {
        btnBackstage.addEventListener('click', () => {
            app.alternarBackstage();
        });
    }
});


