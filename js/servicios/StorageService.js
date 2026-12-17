/**
 * @file StorageService.js
 * @description Servicio robusto de persistencia local con control de versiones, respaldo, recuperación y semillas.
 */
export class StorageService {
    #claveVersion;
    #claveDatos;
    #versionActual;

    constructor(clave = 'maison_elegance_db', version = '1.0.0') {
        this.#claveDatos = clave;
        this.#claveVersion = `${clave}_version`;
        this.#versionActual = version;
    }

    #corregirRutasObjeto(datos) {
        if (!datos || typeof datos !== 'object') return datos;
        
        // Corregir imágenes en prendas
        if (Array.isArray(datos.prendas)) {
            datos.prendas = datos.prendas.map(prenda => {
                if (prenda && Array.isArray(prenda.imagenes)) {
                    prenda.imagenes = prenda.imagenes.map(img => {
                        if (typeof img === 'string') {
                            const limpio = img.trim();
                            if (limpio.startsWith('recursos/') && !limpio.startsWith('../recursos/')) {
                                return `../${limpio}`;
                            }
                            if (limpio.startsWith('./recursos/') && !limpio.startsWith('../recursos/')) {
                                return `../${limpio.slice(2)}`;
                            }
                        }
                        return img;
                    });
                }
                return prenda;
            });
        }

        // Corregir imagen en colecciones
        if (Array.isArray(datos.colecciones)) {
            datos.colecciones = datos.colecciones.map(col => {
                if (col && typeof col.imagen === 'string') {
                    const limpio = col.imagen.trim();
                    if (limpio.startsWith('recursos/') && !limpio.startsWith('../recursos/')) {
                        col.imagen = `../${limpio}`;
                    } else if (limpio.startsWith('./recursos/') && !limpio.startsWith('../recursos/')) {
                        col.imagen = `../${limpio.slice(2)}`;
                    }
                }
                return col;
            });
        }

        // Corregir imágenes en contenido editorial
        const editorialKeys = ['contenidoEditorial', 'tecnicas', 'eventos', 'articulos'];
        for (const key of editorialKeys) {
            if (Array.isArray(datos[key])) {
                datos[key] = datos[key].map(item => {
                    if (item) {
                        if (Array.isArray(item.imagenes)) {
                            item.imagenes = item.imagenes.map(img => {
                                if (typeof img === 'string') {
                                    const limpio = img.trim();
                                    if (limpio.startsWith('recursos/') && !limpio.startsWith('../recursos/')) {
                                        return `../${limpio}`;
                                    }
                                    if (limpio.startsWith('./recursos/') && !limpio.startsWith('../recursos/')) {
                                        return `../${limpio.slice(2)}`;
                                    }
                                }
                                return img;
                            });
                        }
                        if (typeof item.imagen === 'string') {
                            const limpio = item.imagen.trim();
                            if (limpio.startsWith('recursos/') && !limpio.startsWith('../recursos/')) {
                                item.imagen = `../${limpio}`;
                            } else if (limpio.startsWith('./recursos/') && !limpio.startsWith('../recursos/')) {
                                item.imagen = `../${limpio.slice(2)}`;
                            }
                        }
                    }
                    return item;
                });
            }
        }

        return datos;
    }

    leer() {
        try {
            const data = localStorage.getItem(this.#claveDatos);
            if (!data) return null;
            const parsed = JSON.parse(data);
            const corregido = this.#corregirRutasObjeto(parsed);
            // Si hubo correcciones, actualizar localStorage automáticamente
            if (JSON.stringify(parsed) !== JSON.stringify(corregido)) {
                localStorage.setItem(this.#claveDatos, JSON.stringify(corregido));
            }
            return corregido;
        } catch (error) {
            console.error('Error de lectura o JSON corrupto en StorageService:', error);
            return null;
        }
    }

    guardar(datos) {
        try {
            localStorage.setItem(this.#claveDatos, JSON.stringify(datos));
            localStorage.setItem(this.#claveVersion, this.#versionActual);
            return true;
        } catch (error) {
            if (error.name === 'QuotaExceededError' || error.code === 22) {
                console.error('Error: Almacenamiento local lleno.');
                alert('El almacenamiento local está lleno. Exporte un respaldo.');
            } else {
                console.error('Error al guardar en almacenamiento local:', error);
            }
            return false;
        }
    }

    exportarJSON() {
        try {
            const datos = this.leer() || {};
            const blob = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `maison_elegance_respaldo_${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
            return true;
        } catch (error) {
            console.error('Error al exportar JSON:', error);
            return false;
        }
    }

    importarJSON(archivoJSON) {
        return new Promise((resolve, reject) => {
            if (!archivoJSON) {
                reject({ valido: false, mensaje: 'No se proporcionó archivo.' });
                return;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const datos = JSON.parse(e.target.result);
                    if (typeof datos !== 'object' || datos === null) {
                        throw new Error('Estructura JSON inválida.');
                    }
                    if (!this.guardar(datos)) {
                        throw new Error('No se pudo guardar el respaldo importado.');
                    }
                    resolve({ valido: true, datos, mensaje: 'Respaldo importado correctamente.' });
                } catch (err) {
                    reject({ valido: false, mensaje: `Archivo JSON corrupto: ${err.message}` });
                }
            };
            reader.onerror = () => reject({ valido: false, mensaje: 'Error al leer el archivo.' });
            reader.readAsText(archivoJSON);
        });
    }

    limpiar() {
        try {
            localStorage.removeItem(this.#claveDatos);
            localStorage.removeItem(this.#claveVersion);
        } catch (error) {
            console.error('Error al limpiar storage:', error);
        }
    }

    async restablecerSemillas() {
        try {
            const response = await fetch('../data/semillas.json');
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const semillas = await response.json();
            if (!this.guardar(semillas)) throw new Error('No se pudieron guardar las semillas.');
            return { valido: true, datos: semillas };
        } catch (error) {
            console.error('No se pudieron restaurar las semillas:', error);
            return { valido: false, mensaje: error.message };
        }
    }
}

