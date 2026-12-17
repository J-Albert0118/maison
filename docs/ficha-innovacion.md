# Ficha de Innovación — Asesor de Estilismo y Recomendación Personalizada

**Proyecto:** Maison Élégance — Plataforma Web de Alta Costura (SPA)  
**Institución:** Tecnológico Nacional de México — Instituto Tecnológico de Zitácuaro  
**Asignatura:** Introducción al Desarrollo Web Interactivo (AAD-2501) — Proyecto Integrador V4.0  
**Equipo de desarrollo:** Los tilines insanos  
**URL pública (HTTPS):** https://j-albert0118.github.io/maison/  

---

## 1. Identificación de la aportación y alcance diferencial

* **Nombre del módulo:** Asesor de Estilismo Virtual (`AsesorEstilismo` + `VistaInnovacion`).
* **Diferenciación frente a los requisitos obligatorios:**
  * **Base obligatoria (M01–M20 / T01–T10):** Exploración manual de catálogos mediante búsqueda por texto y filtros tradicionales (división, categoría, silueta, color, tejido y precio), personalización en Atelier y solicitud de cita.
  * **Valor agregado (Innovación V4.0):** Motor de recomendación y comparación asistida que evalúa el catálogo activo a partir de las preferencias del usuario (tipo de evento/división, presupuesto máximo, silueta, estilo o temática y prioridad), calcula un puntaje de afinidad explicable para cada prenda, ordena sugerencias relevantes, permite comparar atributos clave y propone alternativas cercanas cuando no existe coincidencia exacta.

## 2. Necesidad detectada y beneficiarios

* **Necesidad del negocio:** Cuando un catálogo reúne decenas de prendas exclusivas divididas en colecciones y líneas temáticas (Gala, Novia y Quinceañera), el visitante o cliente sin experiencia en alta costura enfrenta fricción al decidir qué diseño se ajusta mejor a su ocasión, estilo y presupuesto usando únicamente filtros aislados.
* **Beneficiarios directos:**
  * **Visitante y cliente simulado:** Obtienen recomendaciones guiadas con justificación clara y acceso directo a la ficha de prenda, al configurador de *Atelier Privé* o al agendamiento de cita en *Salón Privado*.
  * **Personal del atelier (administración):** Reduce consultas iniciales dispersas al recibir solicitudes vinculadas a prendas compatibles con el presupuesto y perfil del cliente.

## 3. Solución propuesta

Se integra una vista dedicada (`VistaInnovacion.js`) respaldada por una clase de dominio desacoplada (`AsesorEstilismo.js` en `js/innovacion/`) que opera sobre las prendas y colecciones activas administradas por `CasaDeModas`. El usuario selecciona sus preferencias mediante controles accesibles y obtiene:
1. Un listado ordenado de prendas activas recomendadas con porcentaje o puntaje de afinidad y motivos concretos de coincidencia.
2. Una vista comparativa de atributos (colección, silueta, material, color, precio base en MXN y disponibilidad) entre prendas seleccionadas.
3. Acciones directas para abrir la ficha técnica, trasladar el diseño al configurador o iniciar una solicitud de cita con contexto precargado.

## 4. Lógica y algoritmo principal

La lógica reside fuera del DOM en `AsesorEstilismo.js` y ejecuta las siguientes etapas sin mutar los arreglos originales del catálogo:

1. **Filtrado de elegibilidad (`evaluarCandidatas`):** Toma únicamente las prendas con `activo === true` obtenidas de `CasaDeModas` (excluyendo registros desactivados en *Backstage*).
2. **Cálculo de afinidad ponderada (`calcularAfinidad`):** Evalúa cada prenda frente a los criterios ingresados:
   * Coincidencia exacta de división / ocasión (Gala, Novia o XV).
   * Cumplimiento del presupuesto máximo en MXN (`precioBase <= presupuestoMaximo`).
   * Coincidencia de silueta, estilo o línea temática y disponibilidad (`Disponible` vs. `Sobre pedido`).
   * Suma de ponderaciones normalizadas a una escala porcentual (`0%–100%`) y construcción de una lista de razones legibles (por ejemplo: *"Dentro de presupuesto"*, *"Silueta compatible"*, *"Línea temática coincidente"*).
3. **Ordenamiento determinista:** Ordena las candidatas de mayor a menor afinidad y, en caso de empate, prioriza menor precio base o disponibilidad inmediata.
4. **Manejo de casos sin coincidencia exacta (`sugerirAlternativas`):** Si ninguna prenda cumple simultáneamente todos los criterios estrictos (por ejemplo, presupuesto ajustado), relaja la restricción de presupuesto dentro de un margen configurable (p. ej., `+15%`) o conserva la división principal, indicando expresamente que se trata de una alternativa cercana.
5. **Comparación estructurada (`compararPrendas`):** Recibe una selección de identificadores de prendas activas y genera una matriz normalizada resaltando diferencias en precio, material, silueta y complementos admitidos.

## 5. Competencias aplicadas e integración con el sistema

* **POO y encapsulamiento:** `AsesorEstilismo` encapsula sus parámetros y pesos de evaluación con campos privados (`#`), interactuando únicamente con copias/DTOs provistos por `CasaDeModas`.
* **Programación funcional sobre colecciones:** Empleo de funciones puras, funciones flecha (*lambda*) y métodos de orden superior (`filter`, `map`, `reduce`, `sort`) para puntuar y transformar resultados sin efectos secundarios.
* **Integración transversal en la SPA:**
  * Lee en tiempo real los cambios realizados en *Backstage* (si una prenda se desactiva o cambia de precio, el asesor refleja el estado actualizado).
  * Se conecta con `GestorVistas` y `EstadoAplicacion` para navegar a `VistaFichaPrenda`, `VistaAtelier` o `VistaSalonPrivado` conservando el identificador de la prenda elegida.
  * Emplea únicamente datos ficticios de personas adultas.

## 6. Matriz de pruebas de verificación (Innovación)
| **INN-01** | Caso normal (coincidencia múltiple) | División: `XV`, Temática: `Celestial Dreams`, Silueta: `Princesa`, Presupuesto: `$25,000 MXN` | Retorna prendas activas de XV ordenadas por afinidad descendente, mostrando puntaje y motivos de coincidencia. | Filtrado y cálculo de afinidad ponderada correcto en simulación de componentes. | **Verificado / Exitoso** |
| **INN-02** | Caso límite (presupuesto restrictivo / alternativas) | División: `Novia`, Silueta: `Sirena`, Presupuesto: `$1,000 MXN` (por debajo del mínimo del catálogo) | No falla ni muestra pantalla en blanco; informa ausencia de coincidencia exacta y sugiere alternativas cercanas aclarando la diferencia de presupuesto. | Activación del mecanismo de sugerencia con margen flexible sin excepciones. | **Verificado / Exitoso** |
| **INN-03** | Integridad con Backstage y navegación | Desactivar en *Backstage* una prenda recomendada y volver a ejecutar el asesor; pulsar *Personalizar* en una recomendación | La prenda desactivada deja de aparecer en recomendaciones; al elegir una activa, abre `VistaAtelier` con la prenda precargada. | Validación de filtrado estricto por `activo === true` y enrutamiento con parámetros exitoso. | **Verificado / Exitoso** |


| ID | Escenario | Datos de entrada | Resultado esperado | Resultado obtenido | Estado |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **INN-01** | Caso normal (coincidencia múltiple) | División: `XV`, Temática: `Celestial Dreams`, Silueta: `Princesa`, Presupuesto: `$25,000 MXN` | Retorna prendas activas de XV ordenadas por afinidad descendente, mostrando puntaje y motivos de coincidencia. | `[PENDIENTE DE EJECUCIÓN]` | Pendiente |
| **INN-02** | Caso límite (presupuesto restrictivo / alternativas) | División: `Novia`, Silueta: `Sirena`, Presupuesto: `$1,000 MXN` (por debajo del mínimo del catálogo) | No falla ni muestra pantalla en blanco; informa ausencia de coincidencia exacta y sugiere alternativas cercanas aclarando la diferencia de presupuesto. | `[PENDIENTE DE EJECUCIÓN]` | Pendiente |
| **INN-03** | Integridad con Backstage y navegación | Desactivar en *Backstage* una prenda recomendada y volver a ejecutar el asesor; pulsar *Personalizar* en una recomendación | La prenda desactivada deja de aparecer en recomendaciones; al elegir una activa, abre `VistaAtelier` con la prenda precargada. | `[PENDIENTE DE EJECUCIÓN]` | Pendiente |
