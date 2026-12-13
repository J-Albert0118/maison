export const TONOS_ATELIER = {
    'Negro Obsidiana': '#111116',
    'Rojo Carmesí': '#8B1E24',
    'Borgoña Imperial': '#5A1020',
    'Dorado Champagne': '#C9A66B',
    'Marfil Antiguo': '#E8DFC8',
    'Verde Esmeralda': '#056D56',
    'Azul Medianoche': '#111B3D',
    'Plata Lunar': '#C5C6D0',
    'Rosa Empolvado': '#C58F96',
    'Ciruela Profundo': '#45184D',
    'Azul Zafiro': '#163A70',
    'Verde Salvia': '#8A9B82',
    'Oro Rosado': '#B76E79',
    'Perla Iridiscente': '#E8E1D9',
    'Cobalto Real': '#1749A1',
    'Granate': '#733044',
    'Amatista': '#7B5AA6',
    'Marfil Perlado': '#EFE7D8',
    'Champagne': '#D7C09A',
    'Cobre Antiguo': '#9B5D3F',
    'Bronce': '#8C6239',
    'Plata Platino': '#BFC2C7',
    'Blanco Ópalo': '#F2F1EB',
    'Azul Noche': '#151B2F',
    'Verde Bosque': '#1E4934',
    'Verde Jade': '#00A86B',
    'Rojo Rubí': '#9B111E',
    'Coral': '#F08080',
    'Malva': '#B784A7',
    'Lavanda': '#B57EDC',
    'Lila Nebulosa': '#AD8BC0',
    'Gris Grafito': '#4B4B50',
    'Gris Perla': '#D1D1D6',
    'Negro Azabache': '#1D1D1F',
    'Oro Imperial': '#D4AF37',
    'Rosa Cuarzo': '#F7CAC9',
    'Rosa Té': '#D99A9A',
    'Azul Hielo': '#D6F1F5',
    'Turquesa': '#40E0D0',
    'Celadón': '#ACE1AF',
    'Amarillo Azafrán': '#F4C430',
    'Naranja Quemado': '#CC5500',
    'Terracota': '#E2725B',
    'Chocolate': '#7B3F00',
    'Café Mocha': '#6F4E37',
    'Azul Pavo Real': '#005F69',
    'Verde Oliva': '#708238',
    'Vino Tinto': '#722F37',
    'Cristal Transparente': '#CBD6E2',
    'Dorado Solar': '#F5B700'
};

const FORMAS_SILUETA = {
    'Corte Imperio': 'C 222 224 238 286 260 400 Q 200 418 140 400 C 162 286 178 224 182 177',
    'Línea A Estructurada': 'C 228 235 252 318 282 420 Q 200 438 118 420 C 148 318 172 235 182 177',
    'Columna Drapeada': 'C 222 248 228 320 236 420 L 164 420 C 172 320 178 248 182 177',
    'Corte Princesa': 'C 232 224 274 286 300 425 Q 200 456 100 425 C 126 286 168 224 182 177',
    'Asimétrico Escultural': 'C 230 236 274 305 305 390 L 120 430 C 152 320 178 238 182 177',
    'Vestido de Gala Voluminoso': 'C 238 218 290 282 316 435 Q 200 474 84 435 C 110 282 162 218 182 177',
    'Capa Etérea': 'C 250 210 298 296 320 430 Q 200 416 80 430 C 102 296 150 210 182 177'
};

const TRAJE_SASTRE = 'M 178 84 L 198 108 L 200 124 L 202 108 L 222 84 L 250 118 L 231 154 L 220 205 L 211 222 L 210 410 L 199 410 L 195 257 L 190 410 L 179 410 L 183 222 L 174 205 L 169 154 L 150 118 Z';

/**
 * Dibuja una vista previa vectorial que responde a las opciones del atelier.
 */
export class BocetoPrenda {
    #contenedor;
    #configuracion;

    constructor(configuracion = {}) {
        this.#configuracion = { ...configuracion };
        this.#contenedor = document.createElement('div');
        this.#contenedor.className = 'boceto-prenda-canvas';
    }

    render() {
        const configuracion = this.#configuracion;
        const tono = TONOS_ATELIER[configuracion.color] || TONOS_ATELIER['Negro Obsidiana'];
        const cuerpo = configuracion.silueta === 'Traje Sastre Arquitectónico'
            ? TRAJE_SASTRE
            : `M 178 84 Q 200 105 222 84 L 248 118 L 231 154 L 218 177 ${FORMAS_SILUETA[configuracion.silueta] || FORMAS_SILUETA['Corte Princesa']} L 182 177 L 169 154 L 152 118 Z`;
        const nombre = this.#escaparHTML(configuracion.nombrePrendaBase || 'Creación a Medida');
        const silueta = this.#escaparHTML(configuracion.silueta || 'Corte Princesa');
        const color = this.#escaparHTML(configuracion.color || 'Negro Obsidiana');
        const tejido = this.#escaparHTML(configuracion.tejido || 'Seda Pura');
        const horas = Number(configuracion.horasEstimadas || 180);
        const precio = Number(configuracion.precioTotalMXN || configuracion.precioBase || 0);

        this.#contenedor.innerHTML = `
            <section class="boceto-visualizador">
                <header class="boceto-encabezado">
                    <span>ESTUDIO DE SILUETA · ATELIER</span>
                    <h3>${nombre}</h3>
                </header>
                <div class="boceto-ilustracion" role="img" aria-label="Boceto de ${silueta} en ${color}">
                    <svg viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                        <defs>
                            <radialGradient id="halo-atelier">
                                <stop offset="0" stop-color="#D4AF37" stop-opacity=".16" />
                                <stop offset="1" stop-color="#09090B" stop-opacity="0" />
                            </radialGradient>
                            <linearGradient id="tejido-atelier" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0" stop-color="${tono}" stop-opacity=".7" />
                                <stop offset=".48" stop-color="${tono}" />
                                <stop offset="1" stop-color="#09090B" />
                            </linearGradient>
                            <filter id="resplandor-atelier" x="-30%" y="-30%" width="160%" height="160%">
                                <feGaussianBlur stdDeviation="3" result="blur" />
                                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                            </filter>
                        </defs>
                        <rect width="400" height="500" fill="#F7F4EE" />
                        <ellipse cx="200" cy="248" rx="150" ry="208" fill="url(#halo-atelier)" />
                        <path d="M56 438H344M74 454H326" stroke="#A88A5A" stroke-opacity=".3" />
                        <path d="${cuerpo}" fill="url(#tejido-atelier)" stroke="#D4AF37" stroke-width="2"
                            stroke-linejoin="round" filter="url(#resplandor-atelier)" />
                        <path d="M178 91Q200 111 222 91M181 177Q200 188 219 177M200 110V178"
                            fill="none" stroke="#F4F0EA" stroke-opacity=".75" stroke-width="1.5" />
                        <path d="M169 154L184 177M231 154L216 177M200 188V405"
                            fill="none" stroke="#D4AF37" stroke-opacity=".58" stroke-width="1.2" />
                        <circle cx="200" cy="140" r="3" fill="#D4AF37" />
                        <text x="200" y="474" text-anchor="middle" fill="#A88A5A"
                            font-family="serif" font-size="10" letter-spacing="3">MAISON ÉLÉGANCE</text>
                    </svg>
                </div>
                <div class="boceto-ficha-resumen">
                    <h4>${silueta}</h4>
                    <p class="boceto-color-fila">
                        <span class="boceto-muestra-color" style="--tono-prenda: ${tono}" aria-hidden="true"></span>
                        <span>${color}</span>
                    </p>
                    <p>Tejido <strong>${tejido}</strong></p>
                    <p>Confección artesanal <strong>${horas} horas estimadas</strong></p>
                    <p class="boceto-precio">${precio.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })} MXN</p>
                </div>
            </section>
        `;
        return this.#contenedor;
    }

    actualizarConfiguracion(config) {
        this.#configuracion = { ...this.#configuracion, ...config };
        this.render();
    }

    actualizarSilueta(silueta) {
        this.actualizarConfiguracion({ silueta });
    }

    actualizarColor(color) {
        this.actualizarConfiguracion({ color });
    }

    actualizarComplementos(complementos) {
        this.actualizarConfiguracion({ complementos: [...complementos] });
    }

    #escaparHTML(valor) {
        const entidades = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
        return String(valor ?? '').replace(/[&<>"']/g, caracter => entidades[caracter]);
    }
}
