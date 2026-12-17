# Maison Élégance — Alta Costura y Atelier Privé
**Equipo de desarrollo:** Los tilines insanos  
**URL pública desplegada:** [https://j-albert0118.github.io/maison/](https://j-albert0118.github.io/maison/)

## 1. Identidad del proyecto y Arquitectura Actualizada
* **Nombre de la marca:** Maison Élégance
* **Propósito:** Desarrollar una aplicación web de Alta Costura y Atelier Privé integrando una portada editorial inicial en la raíz (`index.html` y `css/inicioStyle.css`) y la aplicación principal SPA trasladada a `pages/coleccion.html`, implementando POO, encapsulamiento, persistencia versionada y consumo de APIs REST.
* **Navegación y Rutas:**
  1. **Portada Editorial (`index.html`):** Carrusel diagonal infinito con vista previa de colecciones y prendas, y controles de audio ambiental.
  2. **Aplicación SPA (`pages/coleccion.html`):** Entorno principal de Alta Costura con resolución de rutas relativas (`../`) para estilos, scripts, JSON y multimedia. Transición fluida (`fade-out` / `fade-in`) y sincronización de estado de audio mediante parámetro URL `?audio=on`.

## 2. Sistema de Audio Ambiental Dinámico
* **Música de Pasarela:** Pista de alta costura en la portada inicial (`MUSICA para PASARELAS de MODA 2022.mp3`).
* **Música Ambiental en SPA:** Pista envolvente (`Luxury Fashion Show Music...`) en `pages/coleccion.html`.
* **Pausa Inteligente en el Atelier:** Al ingresar a la vista **Atelier**, el sistema pausa automáticamente la música ambiental y activa música de elevador (`Elevator Music`), reanudando la pista anterior en el punto exacto al salir.

## 3. Animaciones y Micro-interacciones CSS Nativas (Sin Librerías Externas)
* **Efecto Vitrina VIP (`:hover`):** Dinámica visual en el carrusel diagonal de la portada.
* **Curva de Transición de Lujo (`--transition-lujo`):** Variable CSS para transiciones fluidas.
* **Subrayado Dorado Expansivo:** En elementos de navegación.
* **Transiciones de Entrada SPA (`@keyframes entradaEditorial`):** Entre vistas de la SPA.
* **Destello Dorado en Botones:** En acciones clave (*VER LA SILUETA*).
* **Apertura Animada (`desplegarSilueta` y `zoomSuavePrenda`):** En fichas y modales.

## 4. Guía de ejecución local y despliegue
### Ejecución Local con Servidor HTTP
Para evitar restricciones de seguridad CORS al cargar archivos locales (`fetch` de semillas JSON):
1. Abra la carpeta del proyecto en **Visual Studio Code**.
2. Inicie un servidor local con la extensión **Live Server** (clic derecho en `index.html` -> *"Open with Live Server"*), o mediante Node.js con `npx serve .`.
3. Acceda en su navegador a `http://localhost:5500`.

### Despliegue en Alojamiento Estático (HTTPS)
* **URL pública:** [https://j-albert0118.github.io/maison/](https://j-albert0118.github.io/maison/)
* **Plataforma de despliegue:** GitHub Pages (Desplegado y verificado).

## 5. Arquitectura y estructura del proyecto
Estructura de carpetas y capas del sistema:
```text
proyecto_modas/
├── index.html                  # Portada editorial inicial (carrusel diagonal)
├── css/
│   └── inicioStyle.css         # Estilos exclusivos de la portada
├── pages/
│   └── coleccion.html          # Aplicación principal SPA (Maison Élégance)
├── css/                        # Hojas de estilo generales y de vistas SPA
├── js/                         # Código fuente Vanilla JS (ES6+)
│   ├── app.js                  # Orquestador principal (App)
│   ├── core/                   # Núcleo SPA (Estado, GestorVistas, ValidadorReglas)
│   ├── modelo/                 # Clases POO (CasaDeModas, Cliente, Prenda, Cita, Encargo)
│   ├── servicios/              # Conectores y persistencia (Storage, Moneda, Paises, Audio)
│   ├── componentes/            # Componentes visuales reutilizables
│   ├── vistas/                 # Vistas SPA (Maison, Colecciones, Catálogo, Atelier, etc.)
│   └── innovacion/             # Módulo de valor V4.0 (AsesorEstilismo)
├── data/                       # Semillas JSON y tarifas
├── docs/                       # Documentación técnica y fichas de innovación
└── recursos/                   # Multimedia de alta resolución (prendas, editorial, audio)
```

## 6. Modelo de dominio y reglas de negocio
* **Encapsulamiento:** Clases con campos privados (`#`) y propiedades de solo lectura mediante *getters*.
* **Persistencia versionada:** `StorageService` gestiona `localStorage`, exportación/importación JSON y restablecimiento de semillas mediante `FabricaDominio`.
* **Cotizaciones y Citas:** Cálculos en MXN con desglose de materiales y horas de confección. Validación de integridad referencial para citas y encargos en el Backstage.

## 7. Integración de APIs REST
* **Open Exchange Rates API** (`https://open.er-api.com/v6/latest/MXN`): Conversión de moneda (MXN/USD/EUR) con manejo de timeout (`AbortController`) y respaldo local automático.
* **RestCountries API** (`https://restcountries.com/v3.1/all?fields=name,cca2,idd`): Obtención de prefijos telefónicos y listado de países con respaldo local.

## 8. Fuentes, atribuciones y licencias
* Recursos visuales propios generados por IA bajo licencia de libre uso comercial y modificación (dominio público derivado). Datos semilla estructurados para fines académicos.



