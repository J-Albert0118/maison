# Arquitectura y Clases — Maison Élégance

## 1. Introducción y Arquitectura SPA por Capas
La aplicación web de Alta Costura y Atelier Privé **"Maison Élégance"** está construida bajo una arquitectura robusta organizada mediante una **Portada Editorial en la raíz** (`index.html` y `css/inicioStyle.css`) y la **Aplicación Principal SPA** en `pages/coleccion.html`, utilizando Vanilla JavaScript (ES6+) con resolución de rutas relativas (`../`), aplicando principios de Programación Orientada a Objetos (POO), separación de incumbencias y modularidad por capas.

La estructura se organiza en seis capas principales dentro de la carpeta `js/`:
1. **`core/`**: Núcleo del framework SPA. Administra el estado global (`EstadoAplicacion`), el enrutamiento y ciclo de vida de vistas (`GestorVistas`) y el validador de reglas de negocio (`ValidadorReglas`).
2. **`modelo/`**: Entidades de dominio POO con encapsulamiento (`#`), getters, validaciones, actualización y serialización `toJSON`. Incluye jerarquía de prendas y fábrica (`FabricaDominio`).
3. **`servicios/`**: Servicios de infraestructura. Gestiona persistencia versionada (`StorageService`), conversión monetaria en tiempo real con respaldo (`MonedaService`), consulta de países (`PaisesService`) y gestión de audio ambiental dinámico con pausa inteligente en el Atelier.
4. **`componentes/`**: Elementos visuales reutilizables e independientes (tarjetas, bocetos, filtros, modales).
5. **`vistas/`**: Pantallas funcionales de la SPA (`VistaMaison`, `VistaColecciones`, `VistaCatalogo`, `VistaAtelier`, `VistaEditorial`, `VistaSalonPrivado`, `VistaInnovacion`, `VistaMiMaison`, `VistaBackstage`, `VistaFichaPrenda`).
6. **`innovacion/`**: Módulo de valor V4.0 (`AsesorEstilismo`) para recomendaciones heurísticas.

---

## 2. Ciclo de Vida de Vistas (`GestorVistas`) y Transiciones
Cada vista implementa un ciclo de vida estandarizado, complementado con animaciones y micro-interacciones CSS nativas (`--transition-lujo`, `@keyframes entradaEditorial`):
*   **`render(params)`**: Construye y retorna el nodo DOM de la vista mediante plantillas literales.
*   **`mount(contenedor, params)`**: Se ejecuta tras insertar la vista en el DOM, registrando eventos y activando interactividad.
*   **`unmount()`**: Limpia nodos, eventos y recursos al abandonar la vista para prevenir fugas de memoria.

---

## 3. Manejo de Estado, Persistencia y Audio Dinámico
*   **`EstadoAplicacion` (`js/core/EstadoAplicacion.js`)**: Mantiene la instancia central de la agregación del dominio (`CasaDeModas`), el cliente/perfil activo seleccionado y los parámetros de navegación actuales.
*   **`StorageService` (`js/servicios/StorageService.js`)**: Administra la persistencia en `localStorage` bajo una clave versionada (`maison_elegance_db` / v1.0.0). Permite leer, guardar, exportar respaldos en formato JSON, importar respaldos de usuarios y restablecer las semillas originales (`../data/semillas.json`).
*   **Audio Ambiental y Portada**: Sincronización entre la portada editorial (`index.html`) y la SPA (`pages/coleccion.html`) mediante parámetro URL `?audio=on`. Cambio automático a música de elevador (*Elevator Music*) al ingresar al **Atelier**, reanudando la pista de pasarela al salir.


---

## 4. Diagrama de Clases y Arquitectura (Mermaid)

```mermaid
classDiagram
    direction TB

    class App {
        #casaDeModas
        #storage
        #gestorVistas
        #monedaService
        #paisesService
        +inicializar()
    }

    class EstadoAplicacion {
        #casaDeModas
        #perfilActivoId
        #vistaActual
        +obtenerCasaDeModas()
        +seleccionarPerfil(id)
    }

    class GestorVistas {
        #contenedorPrincipal
        #instanciaVistaActiva
        +navegar(ruta, params)
        +desmontarActual()
    }

    class ValidadorReglas {
        +validarTexto(val, campo, max)
        +validarNumeroPositivo(val, campo, decimal)
        +validarCorreo(correo)
        +validarUnicidad(val, propiedad, lista, idExcluido)
        +evaluarLote(validaciones)
    }

    class CasaDeModas {
        #prendas
        #colecciones
        #clientes
        #citas
        #cotizaciones
        #encargos
        +consultarPrendas(filtros)
        +obtenerPrenda(id)
        +agregarPrenda(datos)
        +consultarColecciones()
        +gestionarClientes(accion, datos)
        +gestionarCitas(accion, datos)
        +gestionarCotizaciones(accion, datos)
        +gestionarEncargos(accion, datos)
    }

    class Prenda {
        #id
        #codigo
        #nombre
        #division
        #precioBase
        #imagenes
        #disponibilidad
        #activo
        +validar(contexto)
        +actualizarDetalles(datos)
        +toJSON()
    }

    class PrendaGala {
        #nivelBordado
        #tipoCorte
        +obtenerDetalleEspecifico()
    }

    class PrendaNovia {
        #tipoCola
        #incluyeVelo
        +obtenerDetalleEspecifico()
    }

    class PrendaQuince {
        #lineaTematica
        #volumenFalda
        +obtenerDetalleEspecifico()
    }

    class Coleccion {
        #id
        #nombre
        #temporada
        +validar(contexto)
        +toJSON()
    }

    class Cliente {
        #id
        #nombre
        #correo
        #telefono
        +validar(contexto)
        +toJSON()
    }

    class Cita {
        #id
        #clienteId
        #fecha
        #hora
        #estado
        +confirmar()
        +cancelar()
        +marcarRealizada()
        +validar(contexto)
        +toJSON()
    }

    class Cotizacion {
        #id
        #clienteId
        #prendaId
        #configuracion
        #precioFinalMXN
        +toJSON()
    }

    class Encargo {
        #id
        #clienteId
        #cotizacionId
        #estado
        +toJSON()
    }

    class FabricaDominio {
        +crearPrenda(datos)
        +crearColeccion(datos)
        +crearCliente(datos)
        +crearCita(datos)
        +crearCotizacion(datos)
        +crearEncargo(datos)
    }

    class StorageService {
        #claveDatos
        #versionActual
        +leer()
        +guardar(datos)
        +exportarJSON()
        +importarJSON(archivo)
        +restablecerSemillas()
    }

    class MonedaService {
        #tasasCache
        #endpointAPI
        +obtenerTasa(moneda)
        +convertirMonto(monto, moneda)
    }

    class PaisesService {
        #paisesCache
        #endpointAPI
        +obtenerPaises()
        +obtenerOrigenDatos()
    }

    class AsesorEstilismo {
        +recomendarPrendas(prendas, preferencias)
        +calcularAfinidad(prenda, preferencias)
    }

    App --> EstadoAplicacion : utiliza
    App --> GestorVistas : utiliza
    App --> StorageService : utiliza
    App --> MonedaService : utiliza
    EstadoAplicacion --> CasaDeModas : contiene
    CasaDeModas --> FabricaDominio : instancia
    Prenda <|-- PrendaGala : hereda
    Prenda <|-- PrendaNovia : hereda
    Prenda <|-- PrendaQuince : hereda
    FabricaDominio ..> Prenda : crea
    FabricaDominio ..> Coleccion : crea
    FabricaDominio ..> Cliente : crea
    FabricaDominio ..> Cita : crea
    FabricaDominio ..> Cotizacion : crea
    FabricaDominio ..> Encargo : crea
    Prenda --> ValidadorReglas : valida
    AsesorEstilismo --> Prenda : evalúa
}
```


