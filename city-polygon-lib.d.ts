/**
 * CityPolygonLib - Biblioteca para buscar e exibir polígonos de cidades no Leaflet
 * @version 1.0.0
 * @author Wallace
 */

/// <reference types="leaflet" />

/**
 * Opções de estilo para o polígono
 */
export interface PolygonStyle {
    color?: string;
    weight?: number;
    opacity?: number;
    fillColor?: string;
    fillOpacity?: number;
}

/**
 * Opções de configuração da biblioteca
 */
export interface CityPolygonLibOptions {
    userAgent?: string;
    language?: string;
    style?: PolygonStyle;
    autoZoom?: boolean;
    zoomPadding?: [number, number];
    showPopup?: boolean;
    usePrimaryPolygonOnly?: boolean;
}

/**
 * Opções de busca para a API Nominatim
 */
export interface SearchOptions {
    limit?: string | number;
    [key: string]: any;
}

/**
 * Dados de endereço retornados pela API
 */
export interface AddressData {
    country?: string;
    state?: string;
    city?: string;
    [key: string]: any;
}

/**
 * Dados da cidade retornados pela API Nominatim
 */
export interface CityData {
    place_id: number;
    licence: string;
    osm_type: string;
    osm_id: number;
    boundingbox: string[];
    lat: string;
    lon: string;
    display_name: string;
    class: string;
    type: string;
    importance: number;
    icon?: string;
    geojson: GeoJSON.Geometry;
    address?: AddressData;
    [key: string]: any;
}

/**
 * Informações processadas sobre a cidade
 */
export interface CityInfo {
    name: string;
    displayName: string;
    type: string;
    country?: string;
    state?: string;
    bounds: L.LatLngBounds | null;
    area: number | null;
    lat: number;
    lon: number;
}

/**
 * Opções para o método loadCity
 */
export interface LoadCityOptions {
    searchOptions?: SearchOptions;
    styleOptions?: PolygonStyle;
    useAllCoordinates?: boolean;
}

/**
 * Resultado do método loadCity
 */
export interface LoadCityResult {
    cityData: CityData;
    polygon: L.GeoJSON;
}

/**
 * Coordenadas do polígono
 */
export type PolygonCoordinates = number[][][] | number[][][][];

/**
 * Classe principal da biblioteca CityPolygonLib
 */
export declare class CityPolygonLib {
    /**
     * Construtor da biblioteca
     * @param map - Instância do mapa Leaflet
     * @param options - Opções de configuração
     */
    constructor(map: L.Map, options?: CityPolygonLibOptions);

    /**
     * Mapa Leaflet associado
     */
    map: L.Map;

    /**
     * Polígono atual no mapa
     */
    currentPolygon: L.GeoJSON | null;

    /**
     * Dados da cidade atual
     */
    currentCityData: CityData | null;

    /**
     * Opções de configuração
     */
    options: CityPolygonLibOptions & {
        userAgent: string;
        language: string;
        style: PolygonStyle;
        autoZoom: boolean;
        zoomPadding: [number, number];
        showPopup: boolean;
        usePrimaryPolygonOnly: boolean;
    };

    /**
     * Busca uma cidade e retorna os dados
     * @param cityName - Nome da cidade
     * @param searchOptions - Opções adicionais de busca
     * @returns Promise com os dados da cidade
     */
    searchCity(cityName: string, searchOptions?: SearchOptions): Promise<CityData>;

    /**
     * Processa o GeoJSON para usar apenas o polígono principal ou todos
     * @param geojson - Objeto GeoJSON
     * @param useAllCoordinates - Se true, usa todas as coordenadas; se false, usa apenas a primeira (padrão: false)
     * @returns GeoJSON processado
     */
    processPrimaryPolygon(geojson: GeoJSON.Geometry, useAllCoordinates?: boolean): GeoJSON.Geometry;

    /**
     * Adiciona o polígono da cidade ao mapa
     * @param cityData - Dados da cidade retornados pela busca
     * @param styleOptions - Opções de estilo personalizadas
     * @param useAllCoordinates - Se true, usa todas as coordenadas; se false, usa apenas a primeira (padrão: false)
     * @returns Camada do polígono
     */
    addPolygonToMap(cityData: CityData, styleOptions?: PolygonStyle, useAllCoordinates?: boolean): L.GeoJSON;

    /**
     * Busca e adiciona a cidade ao mapa (método conveniente)
     * @param cityName - Nome da cidade
     * @param options - Opções combinadas de busca e estilo
     * @returns Promise com objeto contendo cityData e polygon
     */
    loadCity(cityName: string, options?: LoadCityOptions): Promise<LoadCityResult>;

    /**
     * Ajusta o zoom para o polígono atual
     */
    zoomToPolygon(): void;

    /**
     * Adiciona popup ao polígono
     * @param cityData - Dados da cidade
     */
    addPopup(cityData: CityData): void;

    /**
     * Remove o polígono atual do mapa
     */
    removePolygon(): void;

    /**
     * Retorna os bounds do polígono atual
     * @returns Bounds do polígono ou null
     */
    getBounds(): L.LatLngBounds | null;

    /**
     * Calcula a área aproximada do polígono
     * @returns Área em km² ou null
     */
    getApproximateArea(): number | null;

    /**
     * Retorna informações sobre a cidade atual
     * @returns Informações da cidade ou null
     */
    getCityInfo(): CityInfo | null;

    /**
     * Altera o estilo do polígono atual
     * @param newStyle - Novo estilo
     */
    updateStyle(newStyle: PolygonStyle): void;

    /**
     * Retorna o polígono atual
     * @returns Polígono atual ou null
     */
    getPolygon(): L.GeoJSON | null;

    /**
     * Retorna os dados brutos da cidade
     * @returns Dados da cidade ou null
     */
    getCityData(): CityData | null;

    /**
     * Retorna apenas as coordenadas do polígono, sem adicionar ao mapa
     * @param cityNameOrData - Nome da cidade ou dados da cidade já buscados
     * @param searchOptionsOrUseAll - Se cityNameOrData for string: objeto com opções de busca. Se cityNameOrData for objeto: boolean indicando se deve usar todas as coordenadas
     * @param useAllCoordinates - Se true, usa todas as coordenadas; se false, usa apenas a primeira (padrão: false). Apenas usado quando cityNameOrData for string
     * @returns Promise com array de coordenadas
     */
    getCoordinates(
        cityNameOrData: string | CityData,
        searchOptionsOrUseAll?: SearchOptions | boolean,
        useAllCoordinates?: boolean
    ): Promise<PolygonCoordinates>;

    /**
     * Define se deve usar apenas o polígono principal
     * @param value - Valor booleano
     */
    setUsePrimaryPolygonOnly(value: boolean): void;

    /**
     * Define se deve fazer auto zoom
     * @param value - Valor booleano
     */
    setAutoZoom(value: boolean): void;

    /**
     * Limpa tudo e reseta a biblioteca
     */
    clear(): void;
}

export default CityPolygonLib;

