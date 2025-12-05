/**
 * CityPolygonLib - Biblioteca para buscar e exibir polígonos de cidades no Leaflet
 * @version 1.0.0
 * @author Wallace
 */

class CityPolygonLib {
    /**
     * Construtor da biblioteca
     * @param {L.Map} map - Instância do mapa Leaflet
     * @param {Object} options - Opções de configuração
     */
    constructor(map, options = {}) {
        if (!map) {
            throw new Error('CityPolygonLib: É necessário fornecer uma instância do mapa Leaflet');
        }

        this.map = map;
        this.currentPolygon = null;
        this.currentCityData = null;

        // Configurações padrão
        this.options = {
            userAgent: 'CityPolygonLib/1.0',
            language: 'pt-BR',
            style: {
                color: '#667eea',
                weight: 3,
                opacity: 0.8,
                fillColor: '#764ba2',
                fillOpacity: 0.3
            },
            autoZoom: true,
            zoomPadding: [50, 50],
            showPopup: true,
            usePrimaryPolygonOnly: true,
            ...options
        };
    }

    /**
     * Busca uma cidade e retorna os dados
     * @param {string} cityName - Nome da cidade
     * @param {Object} searchOptions - Opções adicionais de busca
     * @returns {Promise<Object>} Dados da cidade
     */
    async searchCity(cityName, searchOptions = {}) {
        if (!cityName || typeof cityName !== 'string') {
            throw new Error('CityPolygonLib: Nome da cidade inválido');
        }

        const params = new URLSearchParams({
            q: cityName.trim(),
            format: 'json',
            polygon_geojson: '1',
            addressdetails: '1',
            limit: searchOptions.limit || '1',
            'accept-language': this.options.language,
            ...searchOptions
        });

        const url = `https://nominatim.openstreetmap.org/search?${params.toString()}`;

        try {
            const response = await fetch(url, {
                headers: {
                    'User-Agent': this.options.userAgent
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }

            const data = await response.json();

            if (!data || data.length === 0) {
                throw new Error('Cidade não encontrada');
            }

            return data[0];
        } catch (error) {
            throw new Error(`Erro ao buscar cidade: ${error.message}`);
        }
    }

    /**
     * Processa o GeoJSON para usar apenas o polígono principal ou todos
     * @param {Object} geojson - Objeto GeoJSON
     * @param {boolean} useAllCoordinates - Se true, usa todas as coordenadas; se false, usa apenas a primeira (padrão: false)
     * @returns {Object} GeoJSON processado
     */
    processPrimaryPolygon(geojson, useAllCoordinates = false) {
        if (!this.options.usePrimaryPolygonOnly) {
            return geojson;
        }

        let processed = geojson;

        // Se for MultiPolygon
        if (processed.type === 'MultiPolygon' && processed.coordinates.length > 0) {
            if (useAllCoordinates) {
                // Mantém todas as coordenadas como MultiPolygon
                return processed;
            } else {
                // Pega apenas o primeiro polígono
                processed = {
                    type: 'Polygon',
                    coordinates: processed.coordinates[0]
                };
            }
        } 
        // Se for GeometryCollection, pega a primeira geometria
        else if (processed.type === 'GeometryCollection' && processed.geometries.length > 0) {
            processed = processed.geometries[0];
            
            // Se a primeira geometria for MultiPolygon
            if (processed.type === 'MultiPolygon' && processed.coordinates.length > 0) {
                if (useAllCoordinates) {
                    // Mantém todas as coordenadas como MultiPolygon
                    return processed;
                } else {
                    // Pega apenas o primeiro polígono
                    processed = {
                        type: 'Polygon',
                        coordinates: processed.coordinates[0]
                    };
                }
            }
        }

        return processed;
    }

    /**
     * Adiciona o polígono da cidade ao mapa
     * @param {Object} cityData - Dados da cidade retornados pela busca
     * @param {Object} styleOptions - Opções de estilo personalizadas
     * @param {boolean} useAllCoordinates - Se true, usa todas as coordenadas; se false, usa apenas a primeira (padrão: false)
     * @returns {L.GeoJSON} Camada do polígono
     */
    addPolygonToMap(cityData, styleOptions = {}, useAllCoordinates = false) {
        if (!cityData || !cityData.geojson) {
            throw new Error('CityPolygonLib: Dados de polígono não disponíveis');
        }

        // Remove polígono anterior se existir
        this.removePolygon();

        // Processa o GeoJSON
        const processedGeoJson = this.processPrimaryPolygon(cityData.geojson, useAllCoordinates);

        // Mescla estilos
        const style = { ...this.options.style, ...styleOptions };

        // Cria o polígono
        this.currentPolygon = L.geoJSON(processedGeoJson, {
            style: style
        }).addTo(this.map);

        // Salva os dados da cidade
        this.currentCityData = cityData;

        // Auto zoom
        if (this.options.autoZoom) {
            this.zoomToPolygon();
        }

        // Adiciona popup
        if (this.options.showPopup) {
            this.addPopup(cityData);
        }

        return this.currentPolygon;
    }

    /**
     * Busca e adiciona a cidade ao mapa (método conveniente)
     * @param {string} cityName - Nome da cidade
     * @param {Object} options - Opções combinadas de busca e estilo
     * @param {Object} options.searchOptions - Opções adicionais de busca
     * @param {Object} options.styleOptions - Opções de estilo personalizadas
     * @param {boolean} options.useAllCoordinates - Se true, usa todas as coordenadas; se false, usa apenas a primeira (padrão: false)
     * @returns {Promise<Object>} Objeto com cityData e polygon
     */
    async loadCity(cityName, options = {}) {
        const { searchOptions = {}, styleOptions = {}, useAllCoordinates = false } = options;

        try {
            const cityData = await this.searchCity(cityName, searchOptions);
            const polygon = this.addPolygonToMap(cityData, styleOptions, useAllCoordinates);

            return {
                cityData,
                polygon
            };
        } catch (error) {
            throw error;
        }
    }

    /**
     * Ajusta o zoom para o polígono atual
     */
    zoomToPolygon() {
        if (!this.currentPolygon) {
            console.warn('CityPolygonLib: Nenhum polígono para ajustar zoom');
            return;
        }

        this.map.fitBounds(this.currentPolygon.getBounds(), {
            padding: this.options.zoomPadding
        });
    }

    /**
     * Adiciona popup ao polígono
     * @param {Object} cityData - Dados da cidade
     */
    addPopup(cityData) {
        if (!this.currentPolygon) return;

        const popupContent = `
            <div style="font-family: sans-serif;">
                <b style="font-size: 14px;">${cityData.display_name}</b><br>
                <small style="color: #666;">Tipo: ${cityData.type || 'N/A'}</small><br>
                <small style="color: #666;">País: ${cityData.address?.country || 'N/A'}</small>
            </div>
        `;

        this.currentPolygon.bindPopup(popupContent).openPopup();
    }

    /**
     * Remove o polígono atual do mapa
     */
    removePolygon() {
        if (this.currentPolygon) {
            this.map.removeLayer(this.currentPolygon);
            this.currentPolygon = null;
            this.currentCityData = null;
        }
    }

    /**
     * Retorna os bounds do polígono atual
     * @returns {L.LatLngBounds|null}
     */
    getBounds() {
        return this.currentPolygon ? this.currentPolygon.getBounds() : null;
    }

    /**
     * Calcula a área aproximada do polígono
     * @returns {number|null} Área em km²
     */
    getApproximateArea() {
        if (!this.currentPolygon) return null;

        const bounds = this.currentPolygon.getBounds();
        const ne = bounds.getNorthEast();
        const sw = bounds.getSouthWest();

        const width = this.map.distance([ne.lat, ne.lng], [ne.lat, sw.lng]);
        const height = this.map.distance([ne.lat, ne.lng], [sw.lat, ne.lng]);

        return (width * height) / 1000000; // km²
    }

    /**
     * Retorna informações sobre a cidade atual
     * @returns {Object|null}
     */
    getCityInfo() {
        if (!this.currentCityData) return null;

        return {
            name: this.currentCityData.name || this.currentCityData.display_name.split(',')[0],
            displayName: this.currentCityData.display_name,
            type: this.currentCityData.type,
            country: this.currentCityData.address?.country,
            state: this.currentCityData.address?.state,
            bounds: this.getBounds(),
            area: this.getApproximateArea(),
            lat: parseFloat(this.currentCityData.lat),
            lon: parseFloat(this.currentCityData.lon)
        };
    }

    /**
     * Altera o estilo do polígono atual
     * @param {Object} newStyle - Novo estilo
     */
    updateStyle(newStyle) {
        if (!this.currentPolygon) {
            console.warn('CityPolygonLib: Nenhum polígono para atualizar estilo');
            return;
        }

        this.currentPolygon.setStyle(newStyle);
    }

    /**
     * Retorna o polígono atual
     * @returns {L.GeoJSON|null}
     */
    getPolygon() {
        return this.currentPolygon;
    }

    /**
     * Retorna os dados brutos da cidade
     * @returns {Object|null}
     */
    getCityData() {
        return this.currentCityData;
    }

    /**
     * Retorna apenas as coordenadas do polígono, sem adicionar ao mapa
     * @param {string|Object} cityNameOrData - Nome da cidade ou dados da cidade já buscados
     * @param {Object|boolean} searchOptionsOrUseAll - Se cityNameOrData for string: objeto com opções de busca. Se cityNameOrData for objeto: boolean indicando se deve usar todas as coordenadas
     * @param {boolean} useAllCoordinates - Se true, usa todas as coordenadas; se false, usa apenas a primeira (padrão: false). Apenas usado quando cityNameOrData for string
     * @returns {Promise<Array>} Array de coordenadas [lng, lat] ou array de arrays para MultiPolygon
     */
    async getCoordinates(cityNameOrData, searchOptionsOrUseAll = {}, useAllCoordinates = false) {
        let cityData;
        let searchOptions = {};
        let useAll = useAllCoordinates;

        // Se for string, busca a cidade
        if (typeof cityNameOrData === 'string') {
            // Se o segundo parâmetro for boolean, é useAllCoordinates
            if (typeof searchOptionsOrUseAll === 'boolean') {
                useAll = searchOptionsOrUseAll;
            } else {
                searchOptions = searchOptionsOrUseAll;
                // useAll já está definido pelo terceiro parâmetro (padrão: false)
            }
            cityData = await this.searchCity(cityNameOrData, searchOptions);
        } 
        // Se for objeto, usa diretamente
        else if (cityNameOrData && typeof cityNameOrData === 'object') {
            // Se o segundo parâmetro for boolean, é useAllCoordinates
            if (typeof searchOptionsOrUseAll === 'boolean') {
                useAll = searchOptionsOrUseAll;
            }
            cityData = cityNameOrData;
        } 
        else {
            throw new Error('CityPolygonLib: É necessário fornecer um nome de cidade (string) ou dados da cidade (objeto)');
        }

        if (!cityData || !cityData.geojson) {
            throw new Error('CityPolygonLib: Dados de polígono não disponíveis');
        }

        // Processa o GeoJSON
        const processedGeoJson = this.processPrimaryPolygon(cityData.geojson, useAll);

        // Retorna apenas as coordenadas
        return processedGeoJson.coordinates;
    }

    /**
     * Define se deve usar apenas o polígono principal
     * @param {boolean} value
     */
    setUsePrimaryPolygonOnly(value) {
        this.options.usePrimaryPolygonOnly = value;
    }

    /**
     * Define se deve fazer auto zoom
     * @param {boolean} value
     */
    setAutoZoom(value) {
        this.options.autoZoom = value;
    }

    /**
     * Limpa tudo e reseta a biblioteca
     */
    clear() {
        this.removePolygon();
        this.currentCityData = null;
    }
}

// Exporta para uso em diferentes ambientes
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CityPolygonLib;
}

if (typeof window !== 'undefined') {
    window.CityPolygonLib = CityPolygonLib;
}
