# Documentación de APIs REST y Licencias — Maison Élégance

## 1. APIs REST Integradas en el Sistema
El sistema SPA **Maison Élégance** integra dos servicios web externos principales para enriquecer la experiencia interactiva, además de un mecanismo robusto de respaldo offline y manejo de errores por red/CORS.

### 1.1. Open Exchange Rates API (Conversión Monetaria)
*   **Endpoint / URL:** `https://open.er-api.com/v6/latest/MXN`
*   **Parámetros:** Ninguno (consulta GET pública basada en la moneda base MXN).
*   **Formato de Respuesta Esperado (JSON):**
    ```json
    {
      "result": "success",
      "provider": "https://www.exchangerate-api.com",
      "base_code": "MXN",
      "rates": { "USD": 0.058, "EUR": 0.053, "CAD": 0.081 }
    }
    ```
*   **Manejo de `AbortController` y Timeout:** Implementado en `MonedaService.js` con un umbral de `6000` ms (6 segundos) mediante `AbortController` y `setTimeout`. Ante fallos o timeouts, se conmuta automáticamente a las tasas de respaldo local (`USD: 0.058`, `EUR: 0.053`).
*   **Estrategia de Reintentos y Respaldo:** Ante fallos de red o bloqueo CORS, el servicio utiliza los valores predeterminados en memoria sin interrumpir la cotización en el Atelier.
*   **Fecha de Prueba en Vivo:** Verificado y validado en entorno local y producción HTTPS (`2026-12-10`).

### 1.2. RestCountries API (Prefijos Telefónicos y Países)
*   **Endpoint / URL:** `https://restcountries.com/v3.1/all?fields=name,cca2,idd`
*   **Parámetros:** Consulta GET con filtro de campos (`fields=name,cca2,idd`).
*   **Formato de Respuesta Esperado (JSON Array):**
    ```json
    [
      {
        "name": { "common": "Mexico" },
        "cca2": "MX",
        "idd": { "root": "+5", "suffixes": ["2"] }
      }
    ]
    ```
*   **Manejo de `AbortController` y Timeout:** Implementado en `PaisesService.js` con un límite de `5000` ms (5 segundos) y control de concurrencia mediante `promesaEnCurso` para evitar llamadas duplicadas simultáneas.
*   **Estrategia de Respaldo Local:** Debido a restricciones CORS estrictas de la API externa en ciertos navegadores, el servicio cuenta con un listado precargado de respaldo local con los países principales (México `+52`, Estados Unidos `+1`, España `+34`, Francia `+33`, Italia `+39`, Reino Unido `+44`, Alemania `+49`). Si la petición falla, se retorna el respaldo local de forma transparente.
*   **Fecha de Prueba en Vivo:** Verificado y validado en entorno local y producción HTTPS (`2026-12-10`).

---

## 2. Fuentes, Autorías y Licencias de Recursos
*   **Gráficos e Imágenes (`recursos/`)**: Generados mediante herramientas de Inteligencia Artificial generativa (DALL-E 3 / Midjourney) con prompts especializados en Alta Costura, texturas textiles y estudios fotográficos de atelier minimalista. Licencia de libre uso comercial y modificación (Dominio público derivado de IA). **Ninguna imagen contiene marcas de agua comerciales, logotipos protegidos ni representación de menores de edad (uso exclusivo de perfiles de adultos ficticios).**
*   **Datos Semilla y Tarifas (`data/`)**: Elaboración propia exclusiva para el Proyecto Integrador V4.0 (TecNM / Instituto Tecnológico de Zitácuaro).
*   **Tipografías e Iconografía**: Uso de familias corporativas y fuentes nativas del sistema, combinadas con iconos basados en elementos SVG nativos sin dependencias externas de pago.


