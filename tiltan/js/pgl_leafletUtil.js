//leafletUtil.js

/* FLAGS */
//var flag_alert = 0;
//var flag_statusWindow = 0;
//var flag_control = 0;


/* PROPERTIES: */
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

const MapaTilesWsg84 = L.tileLayer('https://gismapsrv.map.co.il/arcgs/rest/services/basemaps/gisrael_grey_heb/MapServer/tile/{z}/{y}/{x}?token=KJSC91UFY8eNKiKj2M6DeLO3FAJc3slKvZXnSoNYvSQpF8z2hndO1L5RvKjXQhgo');
const MapaTilesWsg84_normal_Token = L.tileLayer('https://gismapsrv.map.co.il/arcgs/rest/services/basemaps/gisrael_base_heb/MapServer/tile/{z}/{y}/{x}?token=KJSC91UFY8eNKiKj2M6DeLO3FAJc3slKvZXnSoNYvSQpF8z2hndO1L5RvKjXQhgo');
const MapaTilesITM_normal_noToken = L.tileLayer('https://qadevsrv.map.co.il/arcgs/rest/services/basemaps/GIsrael_gry_hebWhite/MapServer/tile/{z}/{y}/{x}');

/*
const MapaTilesITM_normal = L.tileLayer('https://gismapsrv.map.co.il/arcgs/rest/services/basemaps/Gisrael_GreyHeb_MapiScales/MapServer/tile/{z}/{y}/{x}?token=KJSC91UFY8eNKiKj2M6DeLO3FAJc3slKvZXnSoNYvSQpF8z2hndO1L5RvKjXQhgo');
//https://gismapsrv.map.co.il/arcgs/rest/services/basemaps/Gisrael_GreyHeb_MapiScales/MapServer?token=KJSC91UFY8eNKiKj2M6DeLO3FAJc3slKvZXnSoNYvSQpF8z2hndO1L5RvKjXQhgo
const MapaTilesITM_grey = L.tileLayer('https://gismapsrv.map.co.il/arcgs/rest/services/basemaps/Gisrael_Grey_Heb_White_MapiScale/MapServer/tile/{z}/{y}/{x}?token=KJSC91UFY8eNKiKj2M6DeLO3FAJc3slKvZXnSoNYvSQpF8z2hndO1L5RvKjXQhgo');
//https://gismapsrv.map.co.il/arcgs/rest/services/basemaps/Gisrael_Grey_Heb_White_MapiScale/MapServer?token=KJSC91UFY8eNKiKj2M6DeLO3FAJc3slKvZXnSoNYvSQpF8z2hndO1L5RvKjXQhgo
const MapaTilesITM_ortho = L.tileLayer('https://gismapsrv.map.co.il/arcgs/rest/services/basemaps/OrthoPhoto_MapiScales/MapServer/tile/{z}/{y}/{x}?token=KJSC91UFY8eNKiKj2M6DeLO3FAJc3slKvZXnSoNYvSQpF8z2hndO1L5RvKjXQhgo');
//https://gismapsrv.map.co.il/arcgs/rest/services/basemaps/OrthoPhoto_MapiScales/MapServer?token=KJSC91UFY8eNKiKj2M6DeLO3FAJc3slKvZXnSoNYvSQpF8z2hndO1L5RvKjXQhgo
const MapaTilesITM_roads = L.tileLayer('https://gismapsrv.map.co.il/arcgs/rest/services/basemaps/Roads_MapiScales/MapServer/tile/{z}/{y}/{x}?token=KJSC91UFY8eNKiKj2M6DeLO3FAJc3slKvZXnSoNYvSQpF8z2hndO1L5RvKjXQhgo');
//https://gismapsrv.map.co.il/arcgs/rest/services/basemaps/Roads_MapiScales/MapServer?token=KJSC91UFY8eNKiKj2M6DeLO3FAJc3slKvZXnSoNYvSQpF8z2hndO1L5RvKjXQhgo
*/


const MapaTilesITMOptions = {

    minZoom: 0,
    maxNativeZoom: 10, // ← עד כאן יש tiles אמיתיים
    maxZoom: 12        // ← מאפשר עוד 2 סטפים (11–12)


}; 

const MapaTilesITM_normal = L.esri.tiledMapLayer({ url: "https://mp.map.co.il/arcgs/rest/services/basemaps/Gisrael_GreyHeb_MapiScales/MapServer?token=CWKmq28DGWWpx2BIS4oLX4D4DWvzJCXwxqyy0H6GWJyxL7zI4l6XJK3usq6TInZs3eqYNuZZuwJlBQulJ0qGhg..", ...MapaTilesITMOptions});
const MapaTilesITM_grey = L.esri.tiledMapLayer({ url: "https://mp.map.co.il/arcgs/rest/services/basemaps/Gisrael_Grey_Heb_White_MapiScale/MapServer?token=CWKmq28DGWWpx2BIS4oLX4D4DWvzJCXwxqyy0H6GWJyxL7zI4l6XJK3usq6TInZs3eqYNuZZuwJlBQulJ0qGhg..", ...MapaTilesITMOptions});
const MapaTilesITM_ortho = L.esri.tiledMapLayer({ url: "https://mp.map.co.il/arcgs/rest/services/basemaps/OrthoPhoto_MapiScales/MapServer?token=CWKmq28DGWWpx2BIS4oLX4D4DWvzJCXwxqyy0H6GWJyxL7zI4l6XJK3usq6TInZs3eqYNuZZuwJlBQulJ0qGhg..", ...MapaTilesITMOptions});
const MapaTilesITM_roads = L.esri.tiledMapLayer({ url: "https://mp.map.co.il/arcgs/rest/services/basemaps/Roads_MapiScales/MapServer?token=CWKmq28DGWWpx2BIS4oLX4D4DWvzJCXwxqyy0H6GWJyxL7zI4l6XJK3usq6TInZs3eqYNuZZuwJlBQulJ0qGhg..", ...MapaTilesITMOptions });


const OSMTileMap = L.tileLayer('http://{s}.tile.osm.org/{z}/{x}/{y}.png');

const ArcTileMap = L.tileLayer('https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}');


//const MapaITMTileMap = MapaTilesITM_normal;   // MapaTilesITM_normal / MapaTilesITM_grey / MapaTilesITM_ortho / MapaTilesITM_roads;
const MapaITMTileMap_arr = [MapaTilesITM_normal, MapaTilesITM_grey, MapaTilesITM_ortho, MapaTilesITM_roads];


//$("#mapViewMenu table tbody").children(":eq(1)").children(":eq(1)").children(":eq(0)").css("border-style", "solid");   

//var leafletMapScales = [3000000, 1000000, 500000, 250000, 100000, 50000, 25000, 10000, 5000, 2500, 1250];

var crsITM = new L.Proj.CRS('EPSG:2039',
    '+proj=tmerc + lat_0=31.7343936111111 + lon_0=35.2045169444444 + k=1.0000067 + x_0=219529.584 + y_0=626907.39 + ellps=GRS80 + towgs84=23.772, 17.49, 17.859, -0.3132, -1.85274, 1.67299, -5.4262 + units=m + no_defs + type=crs',
    {
        resolutions: [793.7515875031751, 264.5838625010584, 132.2919312505292, 66.1459656252646, 26.458386250105836, 13.229193125052918, 6.614596562526459, 2.6458386250105836, 1.3229193125052918,
            0.6614596562526459, 0.33072982812632296, 0.1322919312505292, 0.0661459656252646 
        ],
        origin: [-5403700.0, 7116700.0]
        //origin: [107156.0, 829470.0]//,
        //bounds: L.bounds([123979.2782, 378130.9791], [265568.0471, 797585.3732])
    });

leafletITM_Obj = {
    //layers: [MapaITMTileMap],
    crs: crsITM,
    //center: [31.45327901757484, 34.98337639423061],
    //trackResize: false,
    //zoom:0,
    minZoom: 0,
    maxZoom: 12,
    //doubleClickZoom: false,  
    //preferCanvas: true,
    maxBounds: [[29.265905846050206, 28.72320926351171], [33.3144685739202, 41.52000811673247]] //leafletUtil.map.getBounds()

};

leaflet_view = {

    center: [31.45327901757484, 34.98337639423061],
    zoom: 0

};


var crsWSG = new L.Proj.CRS('EPSG:3857',
    '+proj=merc +a=6378137 +b=6378137 +lat_ts=0.0 +lon_0=0.0 +x_0=0.0 +y_0=0 +k=1.0 +units=m +nadgrids=@null +wktext  +no_defs',
    {
        resolutions: [156543.033928, 78271.5169639999, 39135.7584820001, 19567.8792409999, 9783.93962049996, 4891.96981024998, 2445.98490512499, 1222.99245256249, 611.49622628138, 305.748113140558,
            152.874056570411, 76.4370282850732, 38.2185141425366, 19.1092570712683, 9.55462853563415, 4.77731426794937, 2.38865713397468, 1.19432856685505, 0.597164283559817, 0.298582141647617,
            0.14929107082380833, 0.07464553541190416, 0.03732276770595208, 0.01866138385297604],

        origin: [-2.0037508342787E7, 2.0037508342787E7]

    });

/*
leafletWSG_Obj = {
    layers: [MapaTileMap],
    crs: crsWSG,
    center: [32.82366879932835, 34.956874995401336],
    zoom: 8,
    minZoom: 8,
    maxZoom: 18

};
*/
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////


leafletUtil = {};

leafletUtil.map = null;
leafletUtil.crs = crsITM; //crsITM or null 
leafletUtil.imageOverlay = null;
//leafletUtil.isFitBounds = false;
//leafletUtil.isClientScope = false;
//leafletUtil.clientScopeResponse = null;

leafletUtil.background_index = 0;

leafletUtil.updateBackgroundMap = function () {

    MapaITMTileMap_arr.forEach(layer => {
        //if (leafletUtil.map.hasLayer(layer)) {
            leafletUtil.map.removeLayer(layer);
        //}
    });


    let layersToAdd = [];


    switch (leafletUtil.background_index) {
        case 0: 
            layersToAdd = [MapaITMTileMap_arr[0]];
            break;
        case 1: 
            layersToAdd = [MapaITMTileMap_arr[1]];
            break;
        case 2: 
            layersToAdd = [MapaITMTileMap_arr[2]];
            break;
        case 3: 
            layersToAdd = [MapaITMTileMap_arr[2], MapaITMTileMap_arr[3]];
            break;
    }



    layersToAdd.forEach(layer => {
        leafletUtil.map.addLayer(layer);
    });
};


/*
leafletUtil.getCurrentBackgroundMap = function () {
    const activeLayers = MapaITMTileMap_arr.filter(layer => leafletUtil.map.hasLayer(layer));

    let caseNumber = 0; 

    if (activeLayers.length === 1 && activeLayers[0] === MapaITMTileMap_arr[0]) {
        caseNumber = 0;
    }
    else if (activeLayers.length === 1 && activeLayers[0] === MapaITMTileMap_arr[1]) {
        caseNumber = 1;
    }
    else if (activeLayers.length === 1 && activeLayers[0] === MapaITMTileMap_arr[2]) {
        caseNumber = 3;
    }
    else if (activeLayers.length === 2 && activeLayers.includes(MapaITMTileMap_arr[2]) && activeLayers.includes(MapaITMTileMap_arr[3])){
        caseNumber = 4;
    }

    return caseNumber;
};
*/ 



leafletUtil.removeAllTiles = function () {

    leafletUtil.map.removeLayer(MapaTilesITM_normal); leafletUtil.map.removeLayer(MapaTilesITM_grey); leafletUtil.map.removeLayer(MapaTilesITM_ortho); leafletUtil.map.removeLayer(MapaTilesITM_roads);
};


leafletUtil.setImageOverlay = function () {

    //alert("123");

    //console.log("3 caliper_map_response.corners :::::::::::: ", caliper_map_response.mapcornerstc);
    //console.log("3 caliper_map_response.size :::::::::::: ", caliper_map_response.mapsizetc);


    B = leafletUtil.map.getBounds();
    //console.log("3 leafletUtil.map.getBounds():::::::::::: ", B);

    var themeMapUrl = $("#theme_map").attr("src");


    if (leafletUtil.crs == null) {

        themeMapBounds = [[B._southWest.lat, B._southWest.lng], [B._northEast.lat, B._northEast.lng]];

        leafletUtil.imageOverlay = L.imageOverlay(themeMapUrl, themeMapBounds);

    }
    
    else //leafletUtil.crs = crsITM
    {
       
        var southWestITM = leafletUtil.crs.project(B._southWest);
        var northEastITM = leafletUtil.crs.project(B._northEast);

        themeMapBounds = L.bounds([southWestITM.x, southWestITM.y], [northEastITM.x, northEastITM.y]);
        leafletUtil.imageOverlay = L.Proj.imageOverlay(themeMapUrl, themeMapBounds);

    }


    leafletUtil.imageOverlay.addTo(leafletUtil.map);

};


leafletUtil.createImageOverlay = function () {

    B = leafletUtil.map.getBounds();
    var themeMapUrl = $("#theme_map").attr("src");


    if (leafletUtil.crs == null) {

        themeMapBounds = [[B._southWest.lat, B._southWest.lng], [B._northEast.lat, B._northEast.lng]];
    
        leafletUtil.imageOverlay = L.imageOverlay(themeMapUrl, themeMapBounds);

        /*
        var center = leafletUtil.map.getCenter();

        var width = leafletUtil.map.distance(B.getNorthWest(), B.getNorthEast()); // במטרים
        var height = leafletUtil.map.distance(B.getNorthWest(), B.getSouthWest()); // במטרים

        var halfWidth = width / 2;
        var halfHeight = height / 2;

        // הזזה מדויקת לפי מטרים
        var southWest = leafletUtil.map.layerPointToLatLng(
            leafletUtil.map.latLngToLayerPoint(center)
                .subtract([halfWidth, -halfHeight])
        );

        var northEast = leafletUtil.map.layerPointToLatLng(
            leafletUtil.map.latLngToLayerPoint(center)
                .add([halfWidth, -halfHeight])
        );

        leafletUtil.imageOverlay = L.imageOverlay(themeMapUrl, [
            [southWest.lat, southWest.lng],
            [northEast.lat, northEast.lng]
        ]);
        */

       
    }
    else //leafletUtil.crs = crsITM
    {

        var southWestITM = leafletUtil.crs.project(B._southWest);
        var northEastITM = leafletUtil.crs.project(B._northEast);

        themeMapBounds = L.bounds([southWestITM.x, southWestITM.y], [northEastITM.x, northEastITM.y]);
        leafletUtil.imageOverlay = L.Proj.imageOverlay(themeMapUrl, themeMapBounds);

    }


    //leafletUtil.imageOverlay.addTo(leafletUtil.map);

};

leafletUtil.addImageOverlay = function () {

    leafletUtil.imageOverlay.addTo(leafletUtil.map);

};

leafletUtil.resize_map = false;

leafletUtil.calculateTranscadScope = function () {

 
    var center = leafletUtil.map.getCenter();


    //marcos calculate
    /*
    var lat1 =  leafletUtil.map.getBounds().getSouth();
    var long1 =  leafletUtil.map.getBounds().getWest();

    var long2 = leafletUtil.map.getBounds().getEast();
    var lat2 = leafletUtil.map.getBounds().getNorth();

    var SW = L.latLng(lat1, long1); // SW = [lat1, long1]
    var SE = L.latLng(lat1, long2);    // SE = [lat1, long2]

    var width = SW.distanceTo(SE) / 1000;

    var NW = L.latLng(lat2, long1)           //  NW = [lat2, long1]   
    var height = SW.distanceTo(NW) / 1000;
    */


    /*
    var east_lng = leafletUtil.map.getBounds().getEast();
    var centerEast = L.latLng(center.lat, east_lng);
    var centerEastITM = leafletUtil.crs.project(centerEast);

    var west_lng = leafletUtil.map.getBounds().getWest();
    var centerWest = L.latLng(center.lat, west_lng);
    var centerWestITM = leafletUtil.crs.project(centerWest);

    var width1 = leafletUtil.map.distance(centerWest, centerEast) / 1000;

    var north_lat = leafletUtil.map.getBounds().getNorth();
    var centerNorth = L.latLng(north_lat, center.lng);
    var centerNorthITM = leafletUtil.crs.project(centerNorth);

    var south_lat = leafletUtil.map.getBounds().getSouth();
    var centerSouth = L.latLng(south_lat, center.lng);
    var centerSouthITM = leafletUtil.crs.project(centerSouth);

    var height1 = leafletUtil.map.distance(centerNorth, centerSouth) / 1000;

    console.log("width1width1", width1);
    console.log("height1height1", height1);
    */


    /*
    var eastBound = leafletUtil.map.getBounds().getEast();
    var centerEast = L.latLng(center.lat, eastBound);
    var width = center.distanceTo(centerEast) * 2 / 1000;

    var northBound = leafletUtil.map.getBounds().getNorth();
    var centerNorth = L.latLng(northBound, center.lng);
    var height = center.distanceTo(centerNorth) * 2 / 1000;
    */

    var bounds = leafletUtil.map.getBounds();
    //console.log("boundsbounds", bounds);
    //var bounds1 = leafletUtil.map.wrapLatLngBounds(bounds); 
    //console.log("boundsbounds111111111", bounds1);

    var northWest = bounds.getNorthWest();
    var northEast = bounds.getNorthEast();
    var southWest = bounds.getSouthWest();
    //var southEast = bounds.getSouthEast();

    var width = leafletUtil.map.distance(northWest, northEast) / 1000; // northWest.distanceTo(northEast) / 1000;
    //var height_origin = leafletUtil.map.distance(northWest, southWest) / 1000;  //northWest.distanceTo(southWest) / 1000;
    //console.log("height_origin", height_origin);
    //var height = (leafletUtil.map.distance(northWest, southWest) / 1000).toFixed(6) * 1.00015; 
    var height = leafletUtil.map.distance(northWest, southWest) / 1000; 

    if (leafletUtil.crs == null) {

       

        scope = center.lng + " " + center.lat + " " + width.toFixed(6) + " " + height.toFixed(6) + " Kilometers";

    }
    else //leafletUtil.crs = crsITM

    {
        //var height = leafletUtil.map.distance(northWest, northWest) / 1000;

        var centerITM = leafletUtil.crs.project(center);

        /*
        var northWestITM = leafletUtil.crs.project(northWest);
        var northEastITM = leafletUtil.crs.project(northEast);
        var southWestITM = leafletUtil.crs.project(southWest);
        var southEastITM = leafletUtil.crs.project(southEast);

        var width2 = Math.sqrt((northWestITM.x - northEastITM.x) * (northWestITM.x - northEastITM.x) + (northWestITM.y - northEastITM.y) * (northWestITM.y - northEastITM.y)) / 1000;
        var height2 = Math.sqrt((northWestITM.x - southWestITM.x) * (northWestITM.x - southWestITM.x) + (northWestITM.y - southWestITM.y) * (northWestITM.y - southWestITM.y)) / 1000;

        var width3 = Math.sqrt((southWestITM.x - southEastITM.x) * (southWestITM.x - southEastITM.x) + (southWestITM.y - southEastITM.y) * (southWestITM.y - southEastITM.y)) / 1000;
        var height3 = Math.sqrt((northEastITM.x - southEastITM.x) * (northEastITM.x - southEastITM.x) + (northEastITM.y - southEastITM.y) * (northEastITM.y - southEastITM.y)) / 1000;

        var width4 = Math.sqrt((centerEastITM.x - centerWestITM.x) * (centerEastITM.x - centerWestITM.x) + (centerEastITM.y - centerWestITM.y) * (centerEastITM.y - centerWestITM.y)) / 1000;
        var height4 = Math.sqrt((centerNorthITM.x - centerSouthITM.x) * (centerNorthITM.x - centerSouthITM.x) + (centerNorthITM.y - centerSouthITM.y) * (centerNorthITM.y - centerSouthITM.y)) / 1000;

        console.log("width2width2", width2);
        console.log("height2height2", height2);

        console.log("width3width3", width3);
        console.log("height3height3", height3);

        console.log("width4width4", width4);
        console.log("height4height4", height4);
        */

        if (leafletUtil.resize_map == true) {

            scope = centerITM.x + " " + centerITM.y + " " + width.toFixed(6) + " " + height.toFixed(6) + " Kilometers";
            leafletUtil.resize_map = false;
        }
        else {
            scope = centerITM.x + " " + centerITM.y + " " + width.toFixed(6) + " 0 Kilometers";
        }
        //scope = centerITM.x + " " + centerITM.y + " " + width.toFixed(6) + " 0 Kilometers";
        //scope = centerITM.x + " " + centerITM.y + " " + width + " " + height + " Kilometers";
        
        //console.log("0 scope::::::::::::::::::::::::::", scope);
    }

    return scope;

};


leafletUtil.changeCenterTranscadScope = function (curr_scope, sep) {

    var center = leafletUtil.map.getCenter();

    curr_scope = curr_scope.split(sep);

    if (leafletUtil.crs == null) {

        scope = center.lng + " " + center.lat + " " + curr_scope[2] + " " + curr_scope[3] + " Kilometers";

    }
    else //leafletUtil.crs = crsITM

    {
        var centerITM = leafletUtil.crs.project(center);
        scope = centerITM.x + " " + centerITM.y + " " + curr_scope[2] + " " + curr_scope[3] + " Kilometers";
    }

    return scope;

};



/*
leafletUtil.fitBoundsByTranscadScope = function (tc_scope, sep) {

    tc_scope = tc_scope.split(sep);

    tc_center_scope = L.latLng(Number(tc_scope[1]) / 1000000, Number(tc_scope[0]) / 1000000);

    eastBounds = tc_center_scope.toBounds(Number(tc_scope[2]) * 1000);
    northBounds = tc_center_scope.toBounds(Number(tc_scope[3]) * 1000);

    tileLayerCounter++;
    leafletUtil.isFitBounds = true;
    leafletUtil.map.fitBounds(eastBounds.extend(northBounds)); 
    
};
*/

//leafletUtil.setClientScope = function (client_scope, response, sep) {
leafletUtil.setTranscadScope = function (tc_scope, sep, without_division) {
    tc_scope = tc_scope.split(sep);

    if (without_division) {

        tc_center_scope = L.latLng(Number(tc_scope[1]) / 1000000, Number(tc_scope[0]) / 1000000);
    }
    else if (leafletUtil.crs == null) {

        tc_center_scope = L.latLng(Number(tc_scope[1]), Number(tc_scope[0]));
    }
    else //leafletUtil.crs = crsITM
    {
        tc_center_scope = crsITM.unproject(L.point(Number(tc_scope[0]), Number(tc_scope[1])));
    }
  
    eastBounds = tc_center_scope.toBounds(Number(tc_scope[2]) * 1000);
    northBounds = tc_center_scope.toBounds(Number(tc_scope[3]) * 1000);

    //tileLayerCounter++;
    //leafletUtil.isFitBounds = true;
    //leafletUtil.isClientScope = true;
    //leafletUtil.clientScopeResponse = response;

    leafletUtil.map.fitBounds(eastBounds.extend(northBounds), { maxZoom: MapaTilesITMOptions.maxNativeZoom });
    //leafletUtil.map.getBoundsZoom(eastBounds.extend(northBounds), true);

};

var red_placeholder = L.icon({
    iconUrl: '/icons/placeholder.png',
    iconSize: [24, 24]
});

leafletUtil.marker = function (coord, icon) {

    if (icon == null) { icon = red_placeholder; }


    if (leafletUtil.crs == null) {

        coord = L.latLng(L.point(coord[1], coord[0]));
    }
    else {
        coord = leafletUtil.crs.unproject(L.point(coord[0], coord[1]));
    }
    
    return L.marker(coord, { icon: icon }).addTo(leafletUtil.map);
};

leafletUtil.circleMarker = function (pixel, color, weight, fillColor, fillOpacity, radius) {

    var coord = leafletUtil.map.layerPointToLatLng(leafletUtil.map.containerPointToLayerPoint(L.point(pixel[0], pixel[1])));
    return L.circleMarker(coord, {
        color: color,
        weight: weight,
        fillColor: fillColor,
        fillOpacity: fillOpacity,
        radius: radius
    }).addTo(leafletUtil.map);
};


leafletUtil.polyline = function (pixelArr, color, weight, opacity) {

    var cood_arr = $.map(pixelArr, function (pixel, i) {

        return [leafletUtil.map.layerPointToLatLng(leafletUtil.map.containerPointToLayerPoint(L.point(pixel[0], pixel[1])))];
    }); 

    return L.polyline(cood_arr, {
        lineCap: "square",
        color: color,
        weight: weight,
        opacity: opacity
    }).addTo(leafletUtil.map); 

};

leafletUtil.polygon = function (pixelArr, color, weight, fillColor, fillOpacity) {

    var cood_arr = $.map(pixelArr, function (pixel, i) {

        return [leafletUtil.map.layerPointToLatLng(leafletUtil.map.containerPointToLayerPoint(L.point(pixel[0], pixel[1])))];
    }); 

    return L.polygon(cood_arr, {
        color: color,
        weight: weight,
        fillColor: fillColor,
        fillOpacity: fillOpacity
    }).addTo(leafletUtil.map);

};

leafletUtil.polygon_lonlat = function (coordArr, color, weight, fillColor, fillOpacity) {


    var cood_arr = coordArr; 

    if (leafletUtil.crs != null) {

         cood_arr = $.map(coordArr, function (coord, i) {

            //return [{ lat: coord[0] / 1000000, lng: coord[1] / 1000000 }];
            //return [[coord[1] / 1000000, coord[0] / 1000000]];

            //return leafletUtil.crs.unproject([Math.floor(coord[0]), Math.floor(coord[1])]);
            //return crsWSG.unproject(coord);

            return leafletUtil.crs.unproject(L.point(coord[0], coord[1]));

        }); 

        //console.log("coordArrcoordArrcoordArr####################", coordArr);

        //console.log("cood_arrcood_arrcood_arr####################", cood_arr);

    }

    return L.polygon(cood_arr, {
        color: color,
        weight: weight,
        fillColor: fillColor,
        fillOpacity: fillOpacity
    }).addTo(leafletUtil.map);
   
};

// -----------------------------------------------------------
// -- Markers Manager -------------------------------------
// -----------------------------------------------------------


leafletUtil.markers = []; 
leafletUtil.hiddenMarkers = []; 






/*
function hideMarkers(layer) {
    hidden_markers.push(layer);

    for (var i = 0; i < leafletUtil.markers.length; i++) {

        index = leafletUtil.markers[i].indexOf(layer);

        if (index != -1) {
            leafletUtil.map.removeLayer(leafletUtil.markers[i][0]);
            
        }
    }

}

function releafletUtil.drawMarkers() {

    $.each(leafletUtil.markers, function (i, elem) {

        leafletUtil.map.removeLayer(elem[0]);
    });

    $.each(leafletUtil.markers, function (i, elem) {

        if (hidden_markers.indexOf(elem[3]) == -1) {

            elem[0].addTo(leafletUtil.map);
        }
    });


}


function showMarkers(layer) {
   
    var to_redraw = false;

    index = hidden_markers.indexOf(layer);
    if (index != -1) {
        hidden_markers.splice(index, 1);
        to_redraw = true;
    }

    if (to_redraw) {
        releafletUtil.drawMarkers();
    }

}
*/

leafletUtil.hideMarkersByID = function (id) {
    var hide_index = [];

    for (var i = 0; i < leafletUtil.markers.length; i++) {
        index = leafletUtil.markers[i][1].indexOf(id);

        if (index != -1) {
            leafletUtil.map.removeLayer(leafletUtil.markers[i][0]);
            hide_index.push(i);
        }
    }

    var j = 0;
    for (var i = 0; i < hide_index.length; i++) {

        leafletUtil.hiddenMarkers.push(leafletUtil.markers[hide_index[i] - j]);

        leafletUtil.markers.splice(hide_index[i] - j, 1);
        j++;

        
    }

};

leafletUtil.showMarkersByID = function (id) {

    //console.log("leafletUtil.hiddenMarkersleafletUtil.hiddenMarkersleafletUtil.hiddenMarkers", leafletUtil.hiddenMarkers); 
    var show_index = [];

    for (var i = 0; i < leafletUtil.hiddenMarkers.length; i++) {
        index = leafletUtil.hiddenMarkers[i][1].indexOf(id);

        if (index != -1) {
            show_index.push(i);
        }
    }

    var j = 0;
    for (var i = 0; i < show_index.length; i++) {

        
        leafletUtil.markers.push(leafletUtil.hiddenMarkers[show_index[i] - j]);
        leafletUtil.map.addLayer(leafletUtil.hiddenMarkers[show_index[i] - j][0]);

        //leafletUtil.drawMarker(leafletUtil.hiddenMarkers[show_index[i] - j]);

        leafletUtil.hiddenMarkers.splice(show_index[i] - j, 1);
        j++;

    }

};


leafletUtil.clearMarkersByID = function (id) {

    var clean_index = [];

    for (var i = 0; i < leafletUtil.markers.length; i++) {
        index = leafletUtil.markers[i][1].indexOf(id);

        if (index != -1) {
            leafletUtil.map.removeLayer(leafletUtil.markers[i][0]);
            clean_index.push(i);
        }
    }

    var j = 0;
    for (var i = 0; i < clean_index.length; i++) {
        leafletUtil.markers.splice(clean_index[i] - j, 1);
        j++;
    }


};

leafletUtil.isExistingMarker = function(id) {
    var is_exsit = false;
    for (var i = 0; i < leafletUtil.markers.length; i++) {
        if (leafletUtil.markers[i][1].indexOf(id) != -1) {
            is_exsit = true;
            break;
        }
    }
    return is_exsit;

}; 


leafletUtil.drawMarker = function (elem) {

    //console.log("elem", elem);

    var is_exsit = leafletUtil.isExistingMarker(elem[0]);

    if (!is_exsit) {
        switch (elem[1]) {
            case 'Point':

                /*
                if (elem[3][0][1] > 0) {
                    var end_circle = 2;
                    var top_circle = elem[3][0][1] - 10;
    
                    if (elem[3][0][1] < 10) {
                        end_circle = 1;
                        top_circle = elem[3][0][1] - 15;
                    }
    
                    var canvas_toAdd =
                        $('<canvas/>').
                            attr({
                                'id': elem[0],
                                'width': 20,
                                'height': 20,
                                'class': 'unselectable'
    
                            }).
                            css({
                                'position': 'absolute',
                                'opacity': 0.5,
                                'z-index': 401,
                                'left': elem[3][0][0] - 10,
                                'top': top_circle
                            }).appendTo('#map_image');
    
                    var canvas = document.getElementById(elem[0]);
    
                    var context = canvas.getContext("2d");
    
                    context.arc(10, 10, 10, 0, end_circle * Math.PI); //arc(x, y, radius, startAngle, endAngle, counterClockwise);
    
                    context.lineWidth = 1;
                    context.strokeStyle = 'rgba(0,0,0,0)';
                    context.fillStyle = elem[2];
    
                    context.fill();
                    context.stroke();
    
                }
                */

                /*
                var marker_obj = L.circleMarker([elem[4][0][1] / 1000000, elem[4][0][0] / 1000000], {
                    color: elem[2],
                    weight: 1,
                    fillColor: elem[2],
                    fillOpacity: 0.5,
                    radius: 10
                }).addTo(leafletUtil.map);
                */
                var marker_obj = leafletUtil.circleMarker(elem[3], elem[2], 1, elem[2], 0.5, 10);

                leafletUtil.markers.push([marker_obj, elem[0], elem[5]]); // [obj,id,layer]  

                break;

            case 'Line':

                /*
                // create adjust_arr
                /////////////////////////////////////////////////////////////////////////////////////////////////////////
                height_browser = $(window).height();
                width_browser = $(window).width();


                first_index = -1;
                last_index = -1;
                adjust_arr = $.map(elem[3], function (xy, i) {



                    if ((xy[0] >= 0) && (xy[0] <= width_browser) && (xy[1] >= 0) && (xy[1] <= height_browser)) {

                        if (first_index == -1) { first_index = i; }
                        last_index = i;

                        return [xy];
                        //return [[elem[4][i][1] / 1000000, elem[4][i][0] / 1000000]];

                    }


                });



                if (adjust_arr.length > 0) {

                    //add start point 
                    if (first_index != 0) { adjust_arr.unshift(elem[3][first_index - 1]); }
                    //if (first_index != 0) { adjust_arr.unshift([[elem[4][first_index - 1][1] / 1000000, elem[4][first_index - 1][0] / 1000000]]); }

                    //add end point 
                    if (last_index != elem[3].length - 1) { adjust_arr.push(elem[3][last_index + 1]); }
                    //if (last_index != elem[3].length - 1) { adjust_arr.push([[elem[4][last_index + 1][1] / 1000000, elem[4][last_index + 1][0] / 1000000]]); }

                
                /////////////////////////////////////////////////////////////////////////////////////////////////////////
                */


                    /*
                    min_x = adjust_arr[0][0];
                    min_y = adjust_arr[0][1];
    
                    max_x = adjust_arr[0][0];
                    max_y = adjust_arr[0][1];
    
                    for (i = 1; i < adjust_arr.length; i++) {
                        min_x = (min_x > adjust_arr[i][0]) ? adjust_arr[i][0] : min_x;
                        min_y = (min_y > adjust_arr[i][1]) ? adjust_arr[i][1] : min_y;
    
                        max_x = (max_x < adjust_arr[i][0]) ? adjust_arr[i][0] : max_x;
                        max_y = (max_y < adjust_arr[i][1]) ? adjust_arr[i][1] : max_y;
    
                    }
    
                    if (min_y < 10) {
                        min_y = 10;
                    }
    
    
                    var canvas_toAdd =
                        $('<canvas/>').
                            attr({
                                'id': elem[0],
                                'width': max_x - min_x + 20,
                                'height': max_y - min_y + 20,
                                'class': 'unselectable ' + elem[5]
    
                            }).
                            css({
                                'position': 'absolute',
                                'opacity': 0.5,
                                'z-index': 401,
                                'left': min_x - 10,
                                'top': min_y - 10
                            }).
                            appendTo('#map_image');
    
                    var canvas = document.getElementById(elem[0]);
    
                    var context = canvas.getContext("2d");
    
                    context.moveTo(adjust_arr[0][0] - min_x + 10, adjust_arr[0][1] - min_y + 10);
                    for (i = 1; i < adjust_arr.length; i++) {
                        context.lineTo(adjust_arr[i][0] - min_x + 10, adjust_arr[i][1] - min_y + 10);
                    }
    
                    context.lineWidth = 10;
                    context.strokeStyle = elem[2];
                    context.fillStyle = 'rgba(0,0,0,0)';
    
                    context.fill();
                    context.stroke();
    
                    */

                    /*
                    var shapeID = L.polyline(adjust_arr, {
                        color: elem[2],
                        weight: 10
                    }).addTo(leafletUtil.map);
                    */

                    //var shapeID = leafletUtil.polyline(adjust_arr, elem[2], 10, 0.5);
                    var shapeID = leafletUtil.polyline(elem[3], elem[2], 10, 0.5);

                    leafletUtil.markers.push([shapeID, elem[0], elem[5]]); // [obj,id,layer] 
                //}

                break;

            case 'Area':

                /*
                min_x = elem[3][0][0];
                min_y = elem[3][0][1];
    
                max_x = elem[3][0][0];
                max_y = elem[3][0][1];
    
                for (i = 1; i < elem[3].length; i++) {
                    min_x = (min_x > elem[3][i][0]) ? elem[3][i][0] : min_x;
                    min_y = (min_y > elem[3][i][1]) ? elem[3][i][1] : min_y;
    
                    max_x = (max_x < elem[3][i][0]) ? elem[3][i][0] : max_x;
                    max_y = (max_y < elem[3][i][1]) ? elem[3][i][1] : max_y;
    
                }
    
                if (min_y < 0) {
                    min_y = 0;
                }
                var canvas_toAdd =
                    $('<canvas/>').
                        attr({
                            'id': elem[0],
                            'width': max_x - min_x,
                            'height': max_y - min_y,
                            'class': 'unselectable'
    
                        }).
                        css({
                            'position': 'absolute',
                            'opacity': 0.5,
                            'z-index': 401,
                            'left': min_x,
                            'top': min_y
                        }).
                        appendTo('#map_image');
    
                var canvas = document.getElementById(elem[0]);
    
                var context = canvas.getContext("2d");
    
                context.moveTo(elem[3][0][0] - min_x, elem[3][0][1] - min_y);
                for (i = 1; i < elem[3].length; i++) {
                    context.lineTo(elem[3][i][0] - min_x, elem[3][i][1] - min_y);
                }
    
                context.lineWidth = 1;
                context.strokeStyle = 'rgba(0,0,0,0)';
                context.fillStyle = elem[2];
    
                context.fill();
                context.stroke();
                */


                /*
                latLng_arr = $.map(elem[4], function (lng_lat, i) {
    
                    return [[lng_lat[1] / 1000000, lng_lat[0] / 1000000]];
    
                });
                var shapeID = L.polygon(latLng_arr, {
                    color: elem[2],
                    weight: 1,
                    fillColor: 'rgba(255,255,255)',
                    fillOpacity: 0.4
                }).addTo(leafletUtil.map);
                */


                // convert coord to Lealflet coord

                var shapeID = leafletUtil.polygon(elem[3], elem[2], 1, elem[2], 0.5);

                leafletUtil.markers.push([shapeID, elem[0], elem[5]]); // [obj,id,layer] 

                break;


            case 'geoSelArea':

                /*
                min_x = elem[3][0][0];
                min_y = elem[3][0][1];

                max_x = elem[3][0][0];
                max_y = elem[3][0][1];

                for (i = 1; i < elem[3].length; i++) {
                    min_x = (min_x > elem[3][i][0]) ? elem[3][i][0] : min_x;
                    min_y = (min_y > elem[3][i][1]) ? elem[3][i][1] : min_y;

                    max_x = (max_x < elem[3][i][0]) ? elem[3][i][0] : max_x;
                    max_y = (max_y < elem[3][i][1]) ? elem[3][i][1] : max_y;

                }

                if (min_y < 0) {
                    min_y = 0;
                }
                var canvas_toAdd =
                    $('<canvas/>').
                        attr({
                            'id': elem[0],
                            'width': max_x - min_x,
                            'height': max_y - min_y,
                            'class': 'unselectable ' + elem[5]

                        }).
                        css({
                            'position': 'absolute',
                            'opacity': 1,
                            'z-index': 401,
                            'left': min_x,
                            'top': min_y
                        }).
                        appendTo('#map_image');

                var canvas = document.getElementById(elem[0]);

                var context = canvas.getContext("2d");

                context.moveTo(elem[3][0][0] - min_x, elem[3][0][1] - min_y);
                for (i = 1; i < elem[3].length; i++) {
                    context.lineTo(elem[3][i][0] - min_x, elem[3][i][1] - min_y);
                }

                context.lineWidth = 2;
                context.strokeStyle = elem[2];
                context.fillStyle = 'rgba(255,255,255,0.4)';

                context.fill();
                context.stroke();

                */

                var shapeID = leafletUtil.polygon_lonlat(elem[4], elem[2], 1, "white", 0.5);
                //var shapeID = leafletUtil.polygon(elem[3], elem[2], 1, "white", 0.5);

                leafletUtil.markers.push([shapeID, elem[0], elem[5]]); // [obj,id,layer] 

                break;


            case 'Link':
            case 'ArrowLink':

                /*
                min_x = elem[3][0][0];
                min_y = elem[3][0][1];

                max_x = elem[3][0][0];
                max_y = elem[3][0][1];

                for (i = 1; i < elem[3].length; i++) {
                    min_x = (min_x > elem[3][i][0]) ? elem[3][i][0] : min_x;
                    min_y = (min_y > elem[3][i][1]) ? elem[3][i][1] : min_y;

                    max_x = (max_x < elem[3][i][0]) ? elem[3][i][0] : max_x;
                    max_y = (max_y < elem[3][i][1]) ? elem[3][i][1] : max_y;

                }


                var canvas_toAdd =
                    $('<canvas/>').
                        attr({
                            'id': elem[0],
                            'width': max_x - min_x + 20,
                            'height': max_y - min_y + 20,
                            'class': 'unselectable'

                        }).
                        css({
                            'position': 'absolute',
                            'opacity': 1,
                            'z-index': 401,
                            'left': min_x - 10,
                            'top': min_y - 10
                        }).
                        appendTo('#map_image');

                var canvas = document.getElementById(elem[0]);

                var context = canvas.getContext("2d");


                for (i = 0; i < elem[3].length - 2; i++) {

                    var link = new Link(elem[3][i][0] - min_x + 10, elem[3][i][1] - min_y + 10, elem[3][i + 1][0] - min_x + 10, elem[3][i + 1][1] - min_y + 10);

                    link.drawWithoutArrowheads(context, elem[2]);

                }

                var link = new Link(elem[3][elem[3].length - 2][0] - min_x + 10, elem[3][elem[3].length - 2][1] - min_y + 10, elem[3][elem[3].length - 1][0] - min_x + 10, elem[3][elem[3].length - 1][1] - min_y + 10);

                if (elem[1] == "ArrowLink") {
                    // draw the arrow link
                    link.drawWithEndingArrowhead(context, elem[2]);
                }
                else //"Link"
                {
                    link.drawWithoutArrowheads(context, elem[2]);
                }
                */

                var shapeID = leafletUtil.polyline(elem[3], elem[2], 10, 0.5);
                leafletUtil.markers.push([shapeID, elem[0], elem[5]]); // [obj,id,layer] 

                if (elem[1] == "ArrowLink") {

                    var arrowHead = L.polylineDecorator(shapeID, {
                        patterns: [
                            { offset: '50%', repeat: 0, symbol: L.Symbol.arrowHead({ pixelSize: 25, pathOptions: { fillOpacity: 0.5, color: elem[2], weight: 0 } }) }
                        ]

                    }).addTo(leafletUtil.map);

                    leafletUtil.markers.push([arrowHead, elem[0].replace("Link", "ArrowLink"), elem[5]]); // [obj,id,layer] 

                }
              
                break;

        }
    }

   

}; 

leafletUtil.getMarkerById = function (markerId) {
    for (var i = 0; i < leafletUtil.markers.length; i++) {
        if (leafletUtil.markers[i][1] === markerId) {
            return leafletUtil.markers[i][0];
        }
    }

    return null;
};


leafletUtil.getMarkerCenter = function (markerObj) {
    if (!markerObj) {
        return null;
    }

    // Point / CircleMarker / Marker
    if (typeof markerObj.getLatLng === "function") {
        return markerObj.getLatLng();
    }

    // Polygon / Polyline
    if (typeof markerObj.getBounds === "function") {
        return markerObj.getBounds().getCenter();
    }

    return null;
};


leafletUtil.getMarkerCenterInside = function (markerObj) {

    if (!markerObj) {
        return null;
    }

    /*
     * קודם מחשבים את המרכז הרגיל
     * באמצעות הפונקציה הקיימת שלך.
     */
    var center =
        leafletUtil.getMarkerCenter(markerObj);

    if (!center) {
        return null;
    }

    /*
     * אם אין GeoJSON או Turf,
     * אין אפשרות לבצע בדיקה גאומטרית.
     */
    if (
        typeof markerObj.toGeoJSON !== "function" ||
        typeof turf === "undefined"
    ) {
        return center;
    }

    try {
        var geoJson =
            markerObj.toGeoJSON();

        if (
            !geoJson ||
            !geoJson.geometry
        ) {
            return center;
        }

        var geometryType =
            geoJson.geometry.type;

        /*
         * בדיקה עבור Polygon ו-MultiPolygon.
         */
        if (
            geometryType === "Polygon" ||
            geometryType === "MultiPolygon"
        ) {
            /*
             * ממירים את המרכז של Leaflet
             * לנקודת Turf.
             */
            var centerPoint =
                turf.point([
                    center.lng,
                    center.lat
                ]);

            /*
             * בודקים האם המרכז נמצא בתוך הפוליגון.
             */
            var centerIsInside =
                turf.booleanPointInPolygon(
                    centerPoint,
                    geoJson
                );

            /*
             * המרכז תקין — מחזירים אותו.
             */
            if (centerIsInside) {
                return center;
            }

            /*
             * המרכז נמצא מחוץ לפוליגון.
             * מחפשים נקודה שנמצאת בתוך הפוליגון.
             */
            var insidePoint =
                turf.pointOnFeature(
                    geoJson
                );

            if (
                insidePoint &&
                insidePoint.geometry &&
                insidePoint.geometry.coordinates
            ) {
                var coordinates =
                    insidePoint.geometry.coordinates;

                return L.latLng(
                    coordinates[1],
                    coordinates[0]
                );
            }
        }

        /*
         * בקו, המרכז הרגיל עלול לא להיות על הקו.
         * לכן מחזירים נקודה באמצע אורך הקו.
         */
        if (
            geometryType === "LineString" ||
            geometryType === "MultiLineString"
        ) {
            var lineLength =
                turf.length(
                    geoJson,
                    {
                        units: "kilometers"
                    }
                );

            if (lineLength > 0) {
                var middlePoint =
                    turf.along(
                        geoJson,
                        lineLength / 2,
                        {
                            units: "kilometers"
                        }
                    );

                var middleCoordinates =
                    middlePoint.geometry.coordinates;

                return L.latLng(
                    middleCoordinates[1],
                    middleCoordinates[0]
                );
            }
        }

        /*
         * עבור Marker, Point וסוגים אחרים,
         * מחזירים את המרכז המקורי.
         */
        return center;
    }
    catch (error) {
        console.error(
            "שגיאה בבדיקת מרכז המרקר:",
            error
        );

        return center;
    }
};


leafletUtil.getMultiInfoCenterPinIcon = function () {
    return L.divIcon({
        className: "multiInfo-center-pin",
        html:
            '<svg width="44" height="44" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">' +
            '<path d="M27.6992 52.5C32.5117 43.1667 47.25 34.8093 47.25 22.1667C47.25 11.8574 38.6315 3.5 28 3.5C17.3685 3.5 8.75 11.8574 8.75 22.1667C8.75 34.8093 22.8867 43.1667 27.6992 52.5Z" fill="#35A7DC" stroke="#35A7DC" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<circle cx="28" cy="22.75" r="13.3" fill="#FAFAF8" stroke="#FAFAF8" stroke-width="2.1"/>' +
            '<path d="M26.9512 28.875V20.125C26.9512 19.5451 27.4206 19.0757 28.0005 19.0757C28.5804 19.0757 29.0498 19.5451 29.0498 20.125V28.875C29.0498 29.4549 28.5804 29.9243 28.0005 29.9243C27.4206 29.9243 26.9512 29.4549 26.9512 28.875Z" fill="#35A7DC"/>' +
            '<path d="M29.75 15.75C29.75 16.7165 28.9665 17.5 28 17.5C27.0335 17.5 26.25 16.7165 26.25 15.75C26.25 14.7835 27.0335 14 28 14C28.9665 14 29.75 14.7835 29.75 15.75Z" fill="#35A7DC"/>' +
            '</svg>',
        iconSize: [44, 44],
        iconAnchor: [22, 41]
    });
};

leafletUtil.drawCenterPinForMarker = function (markerId) {

    var markerObj = leafletUtil.getMarkerById(markerId);

    if (!markerObj) {
        console.warn("לא נמצא ציור עבור markerId:", markerObj);
        return;
    }


    //var center = leafletUtil.getMarkerCenter(markerObj);
    var center = leafletUtil.getMarkerCenterInside(markerObj); 

    if (!center) {
        console.warn("לא ניתן לחשב מרכז עבור:", markerId);
        return;
    }
    //console.log("markerId----------", markerId);
    //console.log("markerObj----------", markerObj);
    //console.log("center-------------", center);


    // אם ה-PIN כבר קיים — רק מזיזים אותו
    if (leafletUtil.multiInfoCenterPin) {
        leafletUtil.multiInfoCenterPin.setLatLng(center);

        if (!leafletUtil.map.hasLayer(leafletUtil.multiInfoCenterPin)) {
            leafletUtil.multiInfoCenterPin.addTo(leafletUtil.map);
        }

        return;
    }

    // יצירה ראשונה בלבד
    leafletUtil.multiInfoCenterPin = L.marker(center, {
        icon: leafletUtil.getMultiInfoCenterPinIcon(),
        interactive: false,
        zIndexOffset: 10000
    }).addTo(leafletUtil.map);
};

leafletUtil.removeMultiInfoCenterPin = function () {
    if (!leafletUtil.multiInfoCenterPin) {
        return;
    }

    if (leafletUtil.map.hasLayer(leafletUtil.multiInfoCenterPin)) {
        leafletUtil.map.removeLayer(leafletUtil.multiInfoCenterPin);
    }

    leafletUtil.multiInfoCenterPin = null;
};


