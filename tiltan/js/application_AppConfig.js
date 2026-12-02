// Map data configuration settings
var toolkit = toolkit || {};
if (typeof toolkit.regions == "undefined") toolkit.regions = {};
// When region "Region Name" is loaded by toolkit.app, then toolkit.data = toolkit.regions["Region Name"];
toolkit.regions["World"] = {
    ////base_url: "http://dc6", //localhost
    ////app_url: "/JtmtNewSiteRoot/v1/JTMT", 
    region_name: "World",
    ////page_title: "JTMT :: GIS",
    ////author:    "PGL",

    ////app_name: "JTMT",
    ////map_scope: "35.22373 31.77827 17.475472 7.543535 Kilometers",  // 1:55000
    //map_scope: "35.220466 31.775139 17.642213 8.652822 Kilometers",  // 1:53000 -  old created scale problem 31.1.17

    ////max_map_scope: "35.22373 31.77827 10000000000 10000000000 Kilometers",
    //max_map_scope: "35.220466 31.775139 10000000000 10000000000 Kilometers",
	
    // map with all the layers stored in your Projects directory
    ////initial_map_name: "Initial|Start", 
    // default_gisdk_command can be one of the gisdk_command stored in TouchMapControl.ascx: "zmin" , "zmout" , "pan" and "info"

    //////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    default_gisdk_command: "pan", //it doesn't work if you wants to change default_gisdk_command go to ToolkitApp.js file to 866 line and replace the button id
    //////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    info_layers:  ["Country"],
    target_views: {"Country": "ccWorldL"},
    // max number of columns to request to the map server for each target dataview
    request_data_columns: 256,
    // set display_all_columns == true if you want to test output of all columns from the response into a table when the user clicks on the map
    display_all_columns:  false,
    // table specifying fields to display in dataview for each map
    info_data_source:  "data/Layers.csv",
    info_data_model:   ["Category","Map","Layer","InputField","OutputColumn"],
    // table specifying min and max value for each numeric field
    stats_data_source: "data/Statistics.csv",
    stats_data_model:  ["id","view_name","field_name","min_id","min_name","min_value|float","max_id","max_name","max_value|float"],
    // table specifying the list of places
    places_data_source: "data/Places.csv",
    places_data_model:  ["id","StdName","Scope"],
	// map with the layers used for geocoding and reverse geocoding, including streets
	geocoding_map_name: "world-population-density",
    // street_layer, city_layer and postal_code layer must be included in the geocoding_map_name map 
    // street_layer is used for geocoding and reverse geocoding
	street_layer: "Streets",
	street_name_field: "NAME",
	// node layer corresponding to the street layer
	node_layer: "Street Intersections",
	// field in node layer that specify valid origins for network bands
	// when user clicks on map, transcad will snap to the nearest node with snap_to_node_field not null
	snap_to_node_field: null,
	// Cities and towns on the map
	city_layer: "Populated Place",
    city_name_column: "Name",
	postal_code_layer: "5-Digit ZIP Centroid",
	state_layer: "State",
    state_abbreviation: "MA"
};

$.ajax({
    url: relative_url + 'application/AppConfig.json',
    dataType: 'json',

    success: function (data) {

        $.each(data, function (key, value) {
            toolkit.regions.World[key] = value;
        });
    },
    error: function (data) {
        console.log("ERROR:", data);
    }
});