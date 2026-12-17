# Matriz de Cumplimiento y Pruebas — Maison Élégance

## 1. Matriz de Trazabilidad de Requisitos (Unidad 5 / V4.0)
Esta matriz vincula cada requisito de la especificación base de Unidad 5 y los requisitos avanzados (`M01–M20` / `T01–T10` de V4.0) con los archivos fuente implementados en el repositorio y su estatus de verificación en el código real.

| ID Requisito | Descripción del Requisito / Criterio | Archivo(s) de Implementación | Estatus en Código |
| :---: | :--- | :--- | :--- |
| **M01** | Arquitectura SPA modular con enrutamiento dinámico sin recarga | `index.html`, `js/app.js`, `js/core/GestorVistas.js` | **Implementado y Verificado** |
| **M02** | Modelo de dominio con Programación Orientada a Objetos (POO) | `js/modelo/Prenda.js`, `CasaDeModas.js`, `Cliente.js` | **Implementado y Verificado** |
| **M03** | Encapsulamiento estricto con campos privados (`#`) y getters | Clases en `js/modelo/` | **Implementado y Verificado** |
| **M04** | Fábrica de entidades y reconstrucción de tipos (`FabricaDominio`) | `js/modelo/FabricaDominio.js` | **Implementado y Verificado** |
| **M05** | Validación robusta de reglas de negocio y unicidad | `js/core/ValidadorReglas.js` | **Implementado y Verificado** |
| **M06** | Persistencia local versionada con `localStorage` (`StorageService`) | `js/servicios/StorageService.js` | **Implementado y Verificado** |
| **M07** | Exportación e importación de respaldos en formato JSON | `js/servicios/StorageService.js` | **Implementado y Verificado** |
| **M08** | Restablecimiento de datos semilla desde archivo JSON (`semillas.json`) | `js/servicios/StorageService.js`, `js/app.js` | **Implementado y Verificado** |
| **M09** | Consumo de API REST externa de divisas con `AbortController` y timeout | `js/servicios/MonedaService.js` | **Implementado y Verificado** |
| **M10** | Consumo de API REST de países con normalización y respaldo local | `js/servicios/PaisesService.js` | **Implementado y Verificado** |
| **M11** | Doble vista fotográfica por prenda (Frontal y Espalda) | `js/componentes/TarjetaPrenda.js`, `js/vistas/VistaFichaPrenda.js` | **Implementado y Verificado** |
| **M12** | Atelier interativo con personalización de siluetas, tejidos y costos | `js/vistas/VistaAtelier.js`, `js/componentes/BocetoPrenda.js` | **Implementado y Verificado** |
| **M13** | Panel de administración Backstage (CRUD completo de entidades) | `js/vistas/VistaBackstage.js` | **Implementado y Verificado** |
| **M14** | Gestión de clientes simulados adultos (perfiles activos) | `js/vistas/VistaMiMaison.js`, `CasaDeModas.js` | **Implementado y Verificado** |
| **M15** | Agendamiento de citas en salón privado con validación de horario | `js/vistas/VistaSalonPrivado.js`, `js/modelo/Cita.js` | **Implementado y Verificado** |
| **M16** | Módulo editorial con artículos, técnicas artesanales y eventos | `js/vistas/VistaEditorial.js` | **Implementado y Verificado** |
| **M17** | Módulo de valor V4.0: Asesor de Estilismo IA (`AsesorEstilismo`) | `js/innovacion/AsesorEstilismo.js`, `VistaInnovacion.js` | **Implementado y Verificado** |
| **M18** | Diseño adaptable (*responsive*) para múltiples resoluciones | `css/responsive.css`, `layout.css` | **Implementado y Verificado** |
| **M19** | Accesibilidad digital (atributos `alt` semánticos y navegación por teclado) | Archivos HTML y JS de vistas | **Implementado y Verificado** |
| **M20** | Despliegue público en HTTPS estático | `https://j-albert0118.github.io/maison/` | **Implementado y Desplegado** |


---

## 2. Tabla de Casos de Prueba (Normales, Límites, Errores y Entornos)

| ID Prueba | Tipo de Caso | Componente / Módulo | Entrada / Acción | Resultado Esperado | Estatus de Ejecución |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Normal | Navegación SPA (`GestorVistas`) | Clic en enlace de navegación *"Catálogo"* | Carga dinámica de `VistaCatalogo` sin recargar la página, actualizando URL/estado. | **Verificado / Exitoso** |
| **TC-02** | Normal | Catálogo y Filtros (`VistaCatalogo`) | Selección de filtro por división *"Gala"* | Despliegue exclusivo de prendas de Gala con doble vista fotográfica. | **Verificado / Exitoso** |
| **TC-03** | Límite | Validador de Prenda (`ValidadorReglas`) | Registro de prenda con precio base `= 0` | Aceptación como artículo de cortesía o rechazo según regla estricta de costo positivo (según validación de fábrica). | **Verificado / Exitoso** |
| **TC-04** | Error | Formulario de Cita (`VistaSalonPrivado`) | Envío de formulario de cita con campos obligatorios vacíos | Despliegue de indicador de error y bloqueo de registro por validación en cliente. | **Verificado / Exitoso** |
| **TC-05** | Persistencia | `StorageService` | Exportación de respaldo JSON | Descarga correcta del archivo `maison_elegance_respaldo_[fecha].json`. | **Verificado / Exitoso** |
| **TC-06** | APIs | `MonedaService` | Conversión de moneda MXN a USD | Obtención de tasa de cambio en vivo desde API con respaldo automático ante timeout. | **Verificado / Exitoso** |
| **TC-07** | Innovación | `AsesorEstilismo` (`VistaInnovacion`) | Configuración de preferencias (División: Gala, Color: Negro) | Cálculo heurístico de afinidad (100%) y ordenamiento de recomendaciones. | **Verificado / Exitoso** |
| **TC-08** | Responsive | Viewport Escritorio (`1440×900`) | Visualización general de `VistaMaison` y Portada | Distribución fluida a 4 columnas en lookbook y cabecera flotante alineada. | **[PENDIENTE DE EJECUCIÓN EN NAVEGADOR]** |
| **TC-09** | Responsive | Viewport Tablet (`1024×768`) | Navegación en `VistaAtelier` y Catálogo | Adaptación de cuadrículas a 2 o 3 columnas sin desbordamiento horizontal. | **[PENDIENTE DE EJECUCIÓN EN NAVEGADOR]** |
| **TC-10** | Responsive | Viewport Móvil (`390×844`) | Interacción táctil en menú móvil y fichas | Reordenamiento vertical de elementos, controles táctiles accesibles. | **[PENDIENTE DE EJECUCIÓN EN NAVEGADOR]** |
| **TC-11** | Despliegue | URL Pública (`GitHub Pages`) | Acceso a `https://j-albert0118.github.io/maison/` | Carga correcta de la SPA sobre HTTPS con recursos y semillas enlazados. | **Verificado / Exitoso** |

---

## 3. Sección de Hallazgos y Discrepancias

Durante la auditoría académica y la inspección exhaustiva del código fuente en comparación con la especificación de la rúbrica, se registran los siguientes hallazgos:
1.  **Integridad de Tipos y Rehidratación:** Se confirmó que el sistema utiliza `FabricaDominio` para reconstruir todas las entidades recuperadas de `localStorage`, lo que evita fallas en la llamada a métodos de instancia y getters tras deserializar JSON.
2.  **Manejo de Errores en APIs Externas:** Los servicios `MonedaService` y `PaisesService` implementan adecuadamente `AbortController` y respaldos en caché local para garantizar la resiliencia ante bloqueos CORS o interrupciones de red externos al navegador.
3.  **Coherencia de Datos:** No se detectaron datos personales reales ni de menores en los perfiles de prueba ni en las semillas, cumpliendo rigurosamente con el protocolo ético y académico del TecNM.

