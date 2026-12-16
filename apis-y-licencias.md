# Registro de APIs, Licencias y Recursos Propios

Este documento detalla el origen, estatus legal y licencias asociadas a todos los recursos multimedia utilizados en las distintas interfaces del sistema de alta costura de la Maison. Se garantiza el cumplimiento de la rúbrica mediante el uso de recursos propios generados por Inteligencia Artificial y la correcta implementación de atributos de accesibilidad.

---

## 🎨 Especificación Estilística de Marca (Unidad 5)

Para asegurar la coherencia estética global de la plataforma, todas las imágenes generadas se alinean estrictamente con la paleta de colores corporativa y las pautas visuales del proyecto:
*   **Marfil de Fondo:** `#F8F5ED` (Presente en fondos de atelier y catálogos de estudio).
*   **Negro de Contraste:** `#141414` (Utilizado en sastrería fina, indumentaria masculina y sombras estructurales).
*   **Dorado de Acento:** `#B69A60` (Implementado en bordados de hilos metálicos, herrajes y luminarias de ambiente).

---

## 📁 Registro de Lotes Multimedia por Carpeta

### 1. Recursos de Identidad de Marca (`recursos/imagenes/maison/`)
*   **Origen/Proveedor:** Recursos propios generados a través de modelos generativos de IA (DALL-E 3 / Midjourney) mediante prompts especializados de arquitectura textil.
*   **Licencia:** Libre uso comercial y modificación (Recurso propio / Dominio público derivado de IA).
*   **Uso en el Sistema:** Banners principales horizontales con aire y espacio negativo suficiente para la superposición limpia de textos en las vistas: `VistaMaison`, `VistaMiMaison`, `VistaBackstage` y Cabecera de Portada.
*   **Estado:** Completado (4 banners de proporción uniforme en formato horizontal).

### 2. Portadas de Temporada (`recursos/imagenes/colecciones/`)
*   **Origen/Proveedor:** Recursos propios generados mediante IA, enfocados en capturar atmósferas y caídas libres de textiles premium.
*   **Licencia:** Libre uso comercial y modificación.
*   **Uso en el Sistema:** Tarjetas estandarizadas (`3:4` o `1:1`) para la navegación por divisiones dentro de `VistaColecciones` (Gala, Novia y Quinceañera).
*   **Estado:** Completado (6 imágenes que cubren de forma equitativa las 6 colecciones base).

### 3. Fichas de Producto Comercial (`recursos/imagenes/prendas/`)
*   **Origen/Proveedor:** Sesiones de lookbook digital automatizado por IA con maniquíes minimalistas simétricos.
*   **Licencia:** Libre uso comercial y modificación.
*   **Uso en el Sistema:** Mapeo de cuadrículas reactivas en `VistaCatalogo` (`TarjetaPrenda`) y `VistaAtelier`. Cumple estrictamente con el criterio de **mínimo 2 vistas por prenda** (Vista Frontal Completa y Vista Trasera de Espalda/Ajuste) para alternar dinámicamente en `VistaFichaPrenda`.
*   **Estado:** Completado. Cobertura total de 28 prendas independientes con doble ruta (56 archivos de imagen en total):
    *   **Gala:** 8 prendas (Frente/Espalda).
    *   **Novia:** 6 prendas (Frente/Espalda).
    *   **Quinceañera:** 12 prendas (Frente/Espalda).

### 4. Contenido Editorial e Innovación (`recursos/imagenes/editorial/`)
*   **Origen/Proveedor:** Reportaje documental fotográfico de taller generado por IA.
*   **Licencia:** Libre uso comercial y modificación.
*   **Uso en el Sistema:** Ilustración de bloques de texto interactivos en `VistaEditorial` y el módulo interactivo `AsesorEstilismo` de la `VistaInnovacion`.
*   **Estado:** Completado. Total de 18 imágenes con proporciones rectangulares consistentes divididas en:
    *   **Técnicas Artesanales (6):** Bordado a mano, pedrería, encaje, drapeado, patronaje y costura a máquina.
    *   **Eventos de Marca (4):** Pasarelas de moda, exposiciones en palacios, pruebas privadas y cócteles de lanzamiento.
    *   **Artículos Informativos (8):** Cubre infografías de textiles, macrotendencias, guías de ajuste anatómico, moodboards de estilismo, crónicas de maestros artesanos e iniciativas de sostenibilidad de residuo cero.

---

## ♿ Estándar de Accesibilidad Digital (WCAG)

Todas las rutas indexadas en el archivo de inicialización de datos (`semillas.json`) se encuentran asociadas de forma mandatoria a la clave `alt_text`. 
*   **Criterio:** Ningún elemento multimedia utiliza nombres genéricos (ej. *'imagen1.jpg'*).
*   **Estructura del Alt:** Descripciones semánticas completas en idioma español que detallan la prenda, silueta, color, material y el contexto espacial de la toma (maniquí o taller), asegurando una correcta lectura por parte de lectores de pantalla para usuarios con discapacidad visual.
