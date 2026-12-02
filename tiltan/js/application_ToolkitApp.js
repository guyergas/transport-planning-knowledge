/** @namespace holds this web application global functions and properties. */
// toolkit name space
var toolkit = toolkit || {};
toolkit.data = {};
toolkit.data.page_title = "Artzi :: GIS";
/**
 * @type {Object} caliper.transcad.map object storing the map on this page or this frame.
 */
toolkit.map = null;
/** @description holds my local web application environment parameters */
var my = {};
my.map_settings = {};
/**
 * @description Toolkit data one-page web application object
 * @type {Object}
 */
toolkit.app = {};
/**
 * @description runtime page title
 * @type {String}
 */
toolkit.app.page_title = "Artzi :: GIS";
/**
 * @description Toolkit data input HTML form object
 * @type {HTMLElement}
 */
toolkit.app.form = null;
/**
 * @description Latest landmark or clicked location on the map
 * @type {Object} e.g., caliper.transcad.location
 * @type {Object} e.g., caliper.transcad.location
 */
toolkit.app.location = null;
/**
 * @description Tracks changing the clicked location on the map
 * @type {Boolean}
 */
toolkit.app.location_changed = false;
/**
 * @description Input parameters to use when caching a travel bands map on the server side.
 * @type {Array} array of strings
 */
toolkit.app.cache_parameters = null;
/**
 * @description Map key in caliper.history for the last travel time map that has been displayed
 * @type {String}
 */
toolkit.app.this_map_key = null;
/**
 * Store the last GISDK response 
 * @type {Object} GISDK response
 */
toolkit.app.this_map_response = null;
/**
 * @description IDs of the iframes that store the two maps when you compare two maps on the same page.
 * @type {Array} array of strings.
 */
toolkit.app.frames = ["frame_one", "frame_two"];
toolkit.app.started = false;
toolkit.app.get_region_name = function(region_name) {
    if (typeof toolkit.regions == "object") {
        if (typeof region_name == "string") {
            var found_name = toolkit.regions[region_name];
            if (typeof found_name == "object") {
                return region_name;
            }
        }
        var region_names = Object.getOwnPropertyNames(toolkit.regions);
        if (jQuery.isArray(region_names) && (region_names.length>0)) {
            return String(region_names[0]);
        }
    }
    return alert_event("There are no regions specified in data/AppConfig.js");
};
/*
 * @description Start my one-page web application when you load or reload this page.
 * Example valid URLs:
 * http://localhost/AppName/App.aspx?map=hash_key_for_a_stored_map&hide=hide_the_html_form&time=unique_id&region=scenario_name
 * http://localhost/AppName/App.aspx?map=F4C48A4FC6D3830CFCF8E731&hide=app&time=53|30|238&region=Boston
 * http://localhost/AppName/App.aspx?map=F4C48A4F3FF18EB2FCF8E731&hide=app&time=53|23|482&region=Boston
 */

toolkit.app.start = function () {

    //alert("hi");

    //var url = jQuery.url(location.href);

    //toolkit.app.check_query_string(url);
    
    //var my_name = window.name;
    //console.log(my_name + " toolkit.app.start " + location.href);
    //jQuery("#url_for_this_map").val(String(location.href));

    //PGL
    /*return toolkit.app.display_theme({"theme": url.param("theme"), 
                                     "scope": url.param("scope"), 
                                     "time": url.param("time") , 
                                     "region": toolkit.app.get_region_name(url.param("region")) , 
                                     "map": url.param("map"), 
                                     "hide": url.param("hide")});*/ 
    return toolkit.app.display_theme({
        "theme": null,
        "scope": null,
        "time": null,
        "region": null,
        "map": null,
        "hide": null
    });
};

toolkit.app.check_query_string = function (url) {

    flag_alert = parseInt(url.param("alert"));

    flag_statusWindow = parseInt(url.param("statusWindow"));
    if (flag_statusWindow) {

        ShowStatusWindow();
    }

    flag_control = parseInt(url.param("control"));

   

    if ((url.param("c") != null) && (url.param("z") != null)) {

        let center = url.param("c").split(",");
        let zoom = parseInt(url.param("z"))

        leafletUtil.map.setView(L.latLng(Number(center[1]) / 1000000, Number(center[0]) / 1000000), zoom);

    }
    else if (url.param("z") != null) {

        let zoom = parseInt(url.param("z"));

        leafletUtil.map.setZoom(zoom);

    }
    else if (url.param("c") != null) {

        let center = url.param("c").split(",");

        leafletUtil.map.panTo(L.latLng(Number(center[1]) / 1000000, Number(center[0]) / 1000000)); 
    }

    toolkit.regions.World["map_scope"] = leafletUtil.calculateTranscadScope();
    //toolkit.regions.World["map_scope"] = "34.98337639423061 31.45327901757484 409.0252265830933 196.52820179804078 Kilometers";

    //toolkit.regions.World["map_scope"] = "198598.70413372107 595369.2486938642 1480.883958 0 Kilometers";

    //toolkit.regions.World["map_scope"] = "198598.70436424713 594840.0811239372 1477.761593 0 Kilometers";

    //var coord = L.latLng(31.45327901757484, 34.98337639423061);
    //leafletUtil.map.setView(coord, 0);

    /*
    var center = leafletUtil.map.getCenter();

    var bounds = leafletUtil.map.getBounds();
  
    var northWest = bounds.getNorthWest();
    var northEast = bounds.getNorthEast();
    var southWest = bounds.getSouthWest();
  

    var width = leafletUtil.map.distance(northWest, northEast) / 1000; 

    var height = leafletUtil.map.distance(northWest, southWest) / 1000;

    toolkit.regions.World["map_scope"] = leafletUtil.calculateTranscadScope();
    */

    //toolkit.regions.World["map_scope"] = leafletUtil.calculateTranscadScope();

    //toolkit.regions.World["map_scope"] = coord.lng + " " + coord.lat + " " + width.toFixed(6) + " " + height.toFixed(6) + " Kilometers";

    //toolkit.regions.World["map_scope"] = coord.lng + " " + coord.lat + " 409.0252265830933 196.52820179804078 Kilometers";

}
/**
 * @description Reload this web app, forcing to reload this web page in the browser
 * @param {Object} args input arguments, e.g.: {"region": "region name","map": "key","hide":"app"}
 * */
/*toolkit.app.reload = function (args) {
    var url = jQuery.url(location.href);
    var query = "?";
    for (var key in args) {
        query = query + String(key) + "=" + String(args[key]) + "&";
    }
    document.location.href = url.attr("file") + query; // e.g., "App.aspx?region=bos"
};*/ 

/**
 * Track a page event using the google analytics object _gaq
 * See: https://developers.google.com/analytics/devguides/collection/gajs/eventTrackerGuide#Anatomy
 * @param {Object} data input e.g.: { category: "Maps" , action: "Get Info" , "label":"Location Name" }
 */
toolkit.app.track_event_time = null;
toolkit.app.track_event = _.debounce( function(data) {
        if (_.isObject(data) && (typeof data["_gaq"] != "undefined") && (_.isObject(data["_gaq"])) && (_.isFunction(data["_gaq"].push))) {
            if (toolkit.app.track_event_time == null) {
                toolkit.app.track_event_time = new Date().getTime();    // milliseconds
                data["value"] = 1;
            } else {
                var end_time = new Date().getTime();    // milliseconds
                data["value"] = Math.round((end_time - toolkit.app.track_event_time) / 1000);   // seconds
                toolkit.app.track_event_time = end_time;    // milliseconds
            }
            write_log("toolkit.app.track_event category:" + data["category"] + " action:" + data["action"] + " label:" + data["label"] + " value:" + data["value"]);
            // example: _gaq.push(['_trackEvent', 'Videos', 'Video Load Time', 'Gone With the Wind', downloadTime]);
            data["_gaq"].push(['_trackEvent', data["category"] , data["action"] , data["label"] , data["value"] ]);
        }
    },1000);
/**
 * @description switch region indicator
 * @type {Boolean}
 */
toolkit.app.region_changed = false;
/**
 * @description Display a thematic map
 * @param args region data: {"region":"region name","map":"hash key for a map name","theme":map_file_name,"scope":desired_map_scope}
 */
toolkit.app.display_theme = function (args) {
    var region_name = (typeof args == "object") ? args["region"] : null;
    var find_region_by_name = function (desired_name) {
        if (typeof toolkit.regions != "object") return null;
        if (typeof desired_name != "string") {
            for (var name in toolkit.regions) {
                if (toolkit.regions.hasOwnProperty(name)) {
                    return name;
                }
            }
        }
        if (toolkit.regions.hasOwnProperty(desired_name)) {
            return desired_name;
        }
        for (var name in toolkit.regions) {
            if (name.toLowerCase().indexOf(desired_name.toLowerCase()) >= 0) {
                return name;
            }
        }
        return null;
    };
    args["region"] = find_region_by_name(region_name);
    if (typeof args["region"] != "string") {
        return alert_event("Cannot display map for " + String(region_name) + ". Missing toolkit.regions collection or input region name not found.");
    }
    // if the current region is this region, don't do anything
    if (toolkit.app.region_changed && (toolkit.data.region_name === args["region"])) return;
    jQuery("#dataview,#email_window,#legend_window,#gallery_window,#help_window").hide();
    jQuery("#dataview_table").empty();
    toolkit.app.set_table_button('disabled');
    var map = toolkit.app.start_map(args);
    if ((typeof map != "object") || (map === null)) return false;
    var size = caliper.map.get_size();

    if (typeof args["map"] != "string") {
        //alert(1);
        pgl_alert(flag_alert, 1);

        /*
        //PGL -check browser zoom
        if (browser_startZoom_and_startSize)
        {
            map.show();
        }*/
        map.show();
       
    }
    else {
        alert("הגעתי לבלוק של לולאה שלא ידעתי שמגיעים אליו");
        var request = caliper.history.get_request(args["map"]); // request can be null if the history stored in local storage is empty.
        var my_request = {"Cache Key": args["map"],
            "Cache Parameters": toolkit.app.cache_parameters,
            "Origin Signature": "Initial Map",
            "Travel Mode": "Initial Map",
            "Band Signature": "Initial Map",
            "GISDK Macro": "MapService.RedrawMap",
            "Callback Function": "caliper.map.handler.onCompleteUpdateMap",
            "MapFile": toolkit.data.initial_map_name,
            "MapScope": toolkit.data.map_scope,
            "ImageHeight": size.height,
            "ImageWidth": size.width,
            "Redraw Map": true,
            "Long Map Title": "Maps :: Caliper"};
        if ((typeof request == "object") && (request !== null)) {
            my_request = jQuery.extend(my_request, request, {"Redraw Map": true});
        } 
        caliper.history.playback(args["map"], my_request);       // for now, we always redraw the map, to fit the current screen size
    }

    // Reset key UI elements
    if (toolkit.app.region_changed) {
        toolkit.app.clear_map();
    }
    toolkit.app.region_changed = true;
    toolkit.app.page_title = toolkit.data.page_title;
    jQuery("span.region_title").html(toolkit.data.page_title);
    /*
    var desired_offset = jQuery("div.ui-input-search", "#add_landmark").offset();
    if (typeof desired_offset == "object") {
        var my_offset = jQuery("#gisdk_info_button").offset();
        my_offset.top = Math.round(desired_offset.top);
        jQuery("#gisdk_info_button").offset(my_offset);
    }
    */ 
    return map;
};
/**
 * @description show a popup window with some printable content extracted from this page
 * @param {string} content html content
 * @param {boolean} start_printer if true, then show a print window with the printable content
 * @return {window} popup window handle
 */
toolkit.app.print_content = function (content, start_printer) {
    jQuery("#printable_content").css("width", String(window_size.width) + "px").css("max-width", String(window_size.width) + "px").html(content);
    if (!start_printer) {
        return null;
    }
    var window_specs = 'width=500,height=500,menubar=yes,resizable=yes,scrollbars=yes,status=yes,titlebar=yes,toolbar=yes';
    var new_window = window.open('', 'print_window', window_specs); // http://www.w3schools.com/jsref/met_win_open.asp
    var new_window_title = window.document.title;
    with (new_window.document) {
        write('<html><head><title>' + new_window_title + '</title>');
        write("<link rel='stylesheet' type='text/css' href='css/Styles.css' />");
        write('</head><body style="background-color: white">');
        write(content);
        write("<" + "script " + "type='text/javascript'>");
        write("window.name='print_window';window.focus();window.print();");
        write("</" + "script></" + "body></" + "html>");
        close();
    }
    ;
    new_window.focus();
    return(new_window);
};

/**
 * clear the current history
 * @param {HTMLElement} ul_list history list
 */
toolkit.app.clear_history = function (ul_list) {
    write_log("toolkit.app.clear_history");
    var keys = caliper.history.list_keys();
    for (var k = 0; k < keys.length; k++) {
        caliper.history.remove(String(keys[k]));
        write_log(String(keys[k]));
    }
};
/**
 * @description send the map image, legend, and table to the printer
 * @param {boolean} start_printer to launch the print window
 * @return {window}
 */
toolkit.app.print = function (start_printer) {
    var html_content = "<img src='{map_url}' border='0' width='{map_width}' height='{map_height}'><br/>" +
        "<img src='{legend_url}' border='0'><br/><h5>{page_title}</h5>";
    var data = {};
    data["{page_title}"] = String(toolkit.app.page_title);
    data["{map_url}"] = caliper.map.map_url;
    data["{map_width}"] = String(caliper.map.map_width) + "px";
    data["{map_height}"] = String(caliper.map.map_height) + "px";
    data["{legend_url}"] = caliper.map.legend_url;
    data["{table_content}"] = jQuery("#map_table_1").html() || "hide";
    if (data["{table_content}"] != "hide") {
        html_content = html_content + "<div style='page-break-before:always;'><table border='1'>{table_content}</table></div>";
    }
    var html_output = get_html_string(html_content, data);
    return toolkit.app.print_content(html_output, start_printer);
};
/**
 * @description initialize the thematic map for this web page
 * @param {Object} args {"region":"region name","theme":"map_file_name,"scope":"map_scope"}
 * @return {Object} an instance of the caliper.transcad.map object
 */
toolkit.app.start_map = function (args) {
 
    //alert(toolkit.app.location);

    toolkit.app.location = document.location;
    //jQuery.url(location.href);
    var region_name = (typeof args == "object") ? args["region"] : null;
    if (typeof region_name != "string") return (alert_event("toolkit.app.start_map() missing input argument args['region']"));
    if ((typeof toolkit.regions != "object") || (!toolkit.regions.hasOwnProperty(region_name))) return (alert_event("toolkit.app.start_map: missing data toolkit.regions[" + region_name + "]"));
    toolkit.data = toolkit.regions[region_name];
    toolkit.data.origins = new Array();
    toolkit.data.destinations = new Array();
    toolkit.data.selected_fields = new Array();
    toolkit.data.landmarks = new Array();
    if (typeof toolkit.data.base_url == "string") {
        caliper.map.base_url = toolkit.data.base_url;
    }
    my.map_settings.street_layer = toolkit.data.street_layer;
    my.map_settings.street_name_field = toolkit.data.street_name_field;
    my.map_settings.node_layer = toolkit.data.node_layer;
    my.map_settings.snap_to_node_field = toolkit.data.snap_to_node_field;
    my.map_settings.image_size = null; // {"width": 1680, "height": 1050}; // must be fixed size to enable caliper.history.playback
    my.map_settings.app_version = app_version;
    //my.map_settings.map_server_url = isproduction ? "MapServer.aspx" : "tiltan/MapServer.aspx";
    my.map_settings.map_server_url = "MapServer.aspx";
    my.map_settings.map_server_timeout = 480; // in seconds
    my.map_settings.base_url = toolkit.data.app_url; // "/AppName
    my.map_settings.state_abbreviation = toolkit.data.state_abbreviation;
    my.map_settings.data_folder = "Data";
    my.map_settings.window_title = toolkit.data.region_name;
    my.map_settings.legend_window_width = 310;
    var input_scope = caliper.transcad.get_standard_scope(args["scope"]) || toolkit.data.map_scope;
    my.map_settings.initial_map_scope = (input_scope.length>10) ? input_scope : toolkit.data.map_scope;
    my.map_settings.max_map_scope = toolkit.data.max_map_scope;

    //PGL
    my.map_settings.min_map_scope = toolkit.data.min_map_scope;
    my.map_settings.max_Ortho_scope = toolkit.data.max_Ortho_scope;

    var input_file_name = toolkit.app.get_standard_map(args["theme"]) || toolkit.data.initial_map_name;
    my.map_settings.initial_map_name = (input_file_name.length>10) ? input_file_name : toolkit.data.initial_map_name;
    if (input_file_name.length>10) {
        jQuery("#list_of_maps").val(input_file_name);
    } else {
        jQuery("#list_of_maps").val(toolkit.data.initial_map_name);
    }
    var words = my.map_settings.initial_map_name.split("|");
    jQuery("#list_of_topics").val(words[0]);
    my.map_settings.geocoding_map_name = toolkit.data.geocoding_map_name;
    my.map_settings.state_layer = toolkit.data.state_layer;
    my.map_settings.city_layer = toolkit.data.city_layer;
    my.map_settings.postal_code_layer = toolkit.data.postal_code_layer;
    my.map_settings.geocoding_width = 4; // Miles
    my.map_settings.regions = {};
    my.map_settings.regions.list = {
        region_name: toolkit.data.map_scope
    };
    my.map_settings.regions.map_files = {
        region_name: toolkit.data.map_scope
    };
    // draw path annotation
    my.map_settings.print_function = toolkit.app.print;
    my.map_settings.draw_path = false; // set it to true if you want to enable the set_path() function
    my.map_settings.draw_shortest_path = false; // if true then tries to annotate shortest path, else annotate straight lines
    // The geocoding map must include these layers: "Streets" , "5-Digit ZIP Centroid", "5-Digit ZIP Code" , "Populated Place" , and "State (low)" or "State"
    my.map_settings.info_layers = { "Default": toolkit.data.info_layers };
    // list of selection layers used at run-time when a map is loaded
    my.map_settings.selection_layers = my.map_settings.info_layers["Default"];
    // ignore some internal data columns when you draw a dataview table
    my.map_settings.hide_columns = toolkit.data.hide_data_columns;
    my.map_settings.on_click = toolkit.app.update_location;
    caliper.map.command = toolkit.data.default_gisdk_command;
    if (toolkit.map == null) {
        toolkit.map = new caliper.transcad.map();
    }
   
    toolkit.map.set_options(my.map_settings); // set the map parameters corresponding to this region
    toolkit.map.reset();                      // reset cookies and previous region, if any
    toolkit.app.form = document.getElementById("my_app_form");

    //PGL
    //toolkit.info.start();

    //PGL
    //toolkit.places.start();
    //toolkit.places.readjson();


    //PGL
    //zoomLevel = 1;
    //$('body').css({ zoom: zoomLevel, '-moz-transform': 'scale(' + zoomLevel + ')' });

    return toolkit.map;
};
/**
 * Click on one of the gisdk_commands buttons in TouchMapControl.ascx: "gisdk_info_button" , "gisdk_restore_button" , "gisdk_zmin_button" , ...
 */
toolkit.app.select_button = function (gisdk_name_button) {
    console.log("toolkit.app.select_button " + gisdk_name_button);
    var info_button = caliper.gisdk.ButtonController.getButton(gisdk_name_button);
    if ((typeof info_button === "object") && (typeof info_button.button === "object")) {
        info_button.button.mousedown();
    } else {
        write_log("Cannot find button named " + gisdk_name_button);
    }
};
var page_changing = this_browser.isIE && true;
/**
 * JQuery Mobile event handler when a page changes
 * @param {Object} data {target: element_id, type: event.type, from_page: element_id, to_page: element_id}
 */
toolkit.app.change_page = function (data) {
    write_log("toolkit.app.change_page " + data.to_page);
    toolkit.app.display_page = data.to_page;
};
/**
 * Validate a geographic coordinate
 * @param slon longitude string or number
 * @param slat latitute string or number
 * @return {Boolean} true if input lon,lat is a valid coordinate
 */
toolkit.app.validate_lonlat = function (slon, slat) {
    var lon, lat;
    if ((typeof slon == "number") && (typeof slat == "number")) {
        lon = slon;
        lat = slat;
        if (isNaN(lon) || isNaN(lat)) return false;
    } else {
        if (isNaN(parseFloat(slon)) || isNaN(parseFloat(slat))) return false;
        lon = parseFloat(slon);
        lat = parseFloat(slat);
    }
    if ((Math.abs(lon) < 10) || (Math.abs(lat) < 10)) return false;
    if ((Math.abs(lon) > 170) || (Math.abs(lat) > 170)) return false;
    return true;
};
/**
 * Return a valid map file name, if it exists
 * @param name
 */
toolkit.app.get_standard_map = function(name) {
    if (typeof name != "string") return null;
    var found_map = null;
    jQuery("#list_of_maps option").each(function(index,option) {
        if (jQuery(option).attr("value").toUpperCase() == name.toUpperCase()) {
            found_map = jQuery(option).attr("value");
        }
    });
    return found_map;
};

//PGL
///////////////////////////////////////////////////////////////////////////////
/**
 * Reload this document and display the map at the init scale
 */
toolkit.app.draw_init_scale_map = function() {
    //return toolkit.places.display_place({ val: toolkit.data.map_scope });

    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
    var layer_status = gisdk_response.LayerStatus; 
    var current_status = layer_status["ortho"];

    if (current_status.Show == "On")
    {
        $("#mapViewMenu").css("display", "block");
    }
    else
    {
        toolkit.places.display_place(true, toolkit.data.map_scope);
    }

};
///////////////////////////////////////////////////////////////////////////////

/**
 * Reload this document and display the map at the max scale
 */
toolkit.app.draw_max_scale_map = function () {
    return toolkit.places.display_place(toolkit.data.max_map_scope);
};

/**
 * Display the dropdown list of maps for a specific topic
 */
toolkit.app.display_topic = function () {
    var topic = jQuery("#list_of_topics").val();
    write_log("toolkit.app.display_topic " + topic + "...");
    if (typeof topic == "string") {
        jQuery("#list_of_maps").select2("search",topic);
    }
};
/**
 * Reload this document and display a different map
 */
toolkit.app.display_map = function (map_file_name) {
    if (typeof map_file_name != "string") {
        map_file_name = jQuery("#list_of_maps").select2("val");
    }
    //alert(map_file_name);
    if ((typeof map_file_name != "string") || (map_file_name.length < 3)) {
        return alert_event("toolkit.app.display_map error: missing input parameter map_file_name");
    }
    var url_template = "App.aspx?theme={map_name}& scope={map_scope}&time={map_time}";
    var now = new Date();
    var url = get_html_string(url_template,{
        "{map_time}": String("" + now.getMinutes() + "|" + now.getSeconds() + "|" + now.getMilliseconds()),
        "{map_name}": map_file_name,
        "{map_scope}": caliper.map.map_scope
    });
    write_log("toolkit.app.display_map " + url);
    window.location.href = url; 
};
/**
 * Redraw the current map at a specific map scope "lon|lat|width|height",
 * optionally adding annotation_coords = toolkit.data.origins
 * @param {string} map_scope "lon|lat|width|height" (optional)
 * @param {Array} annotation_coords array of annotation labels (e.g., toolkit.data.origins, optional)
 * @param {string} desired_map_file input map file (e.g., map_settings.initial_map_name, optional)
 */
toolkit.app.redraw_map = function (map_scope, annotation_coords, desired_map_file) {
    if (typeof map_scope != "string") {
        map_scope = (typeof caliper_map_response["MapScope"] == "string") ? caliper_map_response["MapScope"] : caliper.map.map_scope;
    }
    var map_file = (typeof desired_map_file == "string") ? desired_map_file : null;
    map_file = ((map_file == null) && (typeof caliper_map_response == "object")) ? caliper_map_response["MapFile"] : map_file;
    if ((typeof map_scope != "string") || (typeof map_file != "string")) {
        if (typeof map_file != "string" ) map_file = toolkit.data.initial_map_name;
        if (typeof map_scope != "string") map_scope = toolkit.data.map_scope;
        write_log("toolkit.app.redraw_map: drawing default initial map and scope",{"map_scope":map_scope,"desired_map_file":map_file});
    }
    var standard_scope = caliper.transcad.get_standard_scope(map_scope);
    if ((typeof standard_scope == "string") && (standard_scope.length > 10)) {
        var size = caliper.map.get_size();
        var options = {"Command": "redraw",
            "MapFile": map_file,
            "MapScope": standard_scope,
            "ImageWidth": size.width,
            "ImageHeight": size.height};
        if (jQuery.isArray(annotation_coords) && annotation_coords.length >= 1) {
            if (toolkit.app.validate_lonlat(annotation_coords[0].lon, annotation_coords[0].lat)) {
                var map_scope = caliper.transcad.string_to_scope(standard_scope);
                var distance = caliper.transcad.get_distance(map_scope.lat, map_scope.lon, annotation_coords[0].lat, annotation_coords[0].lon);
                if (distance > ((map_scope.width + map_scope.height) * 0.25)) {
                    options["MapScope"] = caliper.transcad.get_scope(map_scope.lat, map_scope.lon, annotation_coords[0].lat, annotation_coords[0].lon);
                }
                options["NodeCoords"] = annotation_coords;
            }
        }
        return caliper.map.redrawMap(options);
    } else {
        write_log("toolkit.app.redraw_map: no input initial scope " + String(map_scope));
    }
};
/**
 * Resize the HTML map containers, e.g.: when you resize the container window
 */
toolkit.app.resize_map_containers = function () {
    app_size.height = jQuery(window).height();
    jQuery("#DisplayMap,#map_control,#map_window").height(Math.round(window_size.height));
    var two_maps_width = Math.round(window_size.width) - app_size.width + 10;
    jQuery("#DisplayTwoMaps").width(two_maps_width).css("width", String(two_maps_width) + "px").css("max-width", String(two_maps_width) + "px");
    jQuery("#frame_one,#frame_two").width(Math.round(two_maps_width * 0.5)).css("width", String(Math.round(two_maps_width * 0.5)) + "px").css("max-width", String(Math.round(window_size.width * 0.5)) + "px");
};
/**
 * Resize the map image and the map image container, e.g.: when you resize the container window
 */
toolkit.app.resize_map = function (desired_width, desired_height) {
    if (!_.isFinite(desired_width)) desired_width = null;
    if (!_.isFinite(desired_height)) desired_height = null;
    var old_map_size = jQuery.extend({}, caliper.map.get_size());
    window_size = {
        "width": Math.round(Math.min(2 * screen.width, jQuery(window).width())),   // account for very large monitors
        "height": Math.round(Math.min(screen.height, jQuery(window).height()))
    };
    caliper.map.map_height = desired_height;  // Reset the map image width and height
    caliper.map.map_width = desired_width;
    toolkit.app.resize_map_containers();
    var new_map_size = caliper.map.get_size();
    /*
    if (Math.abs(new_map_size.width - old_map_size.width) + Math.abs(new_map_size.height - old_map_size.height) < 10) {
        return write_log("redraw_on_resize does nothing!");
    }
    */

    caliper.map.map_width = new_map_size.width;
    caliper.map.map_height = new_map_size.height;
    caliper_map_request["ImageWidth"] = caliper.map.map_width;  // Reset the GISDK request and response image size
    caliper_map_request["ImageHeight"] = caliper.map.map_height;
    caliper_map_response["ImageWidth"] = caliper.map.map_width;
    caliper_map_response["ImageHeight"] = caliper.map.map_height;
    caliper.map.number_redraws = 0;

    write_log("redraw_on_resize a map image " + String(new_map_size.width) + " by " + String(new_map_size.height) + " pixels...");

    //PGL
    jQuery("#map_control,#map_container,#map_image").offset({ left: 0, top: 0 }).css("height", "" + String(new_map_size.height) + "px"); //- $("#header_table").height()
    
    //toolkit.app.redraw_map();
};
/**
 * Add a location to toolkit.data.origins and toolkit.data.landmarks by clicking a point on the map
 * @param {Object} response GISDK response {"Longitude":..,"Latitude",...}
 */
toolkit.app.update_location = function (response) {
    if (!toolkit.app.region_changed) return;
    if (toolkit.app.location != null) toolkit.app.location_changed = true;
    toolkit.app.location = toolkit.map.get_location();
    if (!jQuery.isArray(toolkit.app.location.Layers)) {
        write_log("toolkit.app.update_location warning: toolkit.app.location.Layers is null! Are you sure the map contains the layers in request['SelectionLayers']?",caliper_map_request["SelectionLayers"]);
    }
    if (jQuery.isArray(toolkit.app.location.Layers) &&
        (toolkit.app.validate_lonlat(toolkit.app.location["Longitude"], toolkit.app.location["Latitude"]))) { // if the new location has some Layers information
        var new_location = toolkit.map.get_street_address(); // And it has a street address in the study area
        if ((new_location == null) || (typeof new_location != "object")) {
            alert_event("The location is outside the study area. Please try again.");
            toolkit.app.clear_map();
            return;
        }
        if ((typeof new_location == "object") && (typeof new_location["ID"] == "number")) {
            new_location["Longitude"] = toolkit.app.location["Longitude"];
            new_location["Latitude"] = toolkit.app.location["Latitude"];
            if (typeof response["Address"] == "string") {
                new_location["Address"] = response["Address"]; // If the response has assigned a street name, use it
            }
            // Only consider locations inside the study area
            var location_area = toolkit.map.get_layer_values(toolkit.data.study_area_layer);
            if (jQuery.isArray(location_area) && (location_area.length >= 1)) location_area = location_area[0];
            if ((typeof location_area == "object") && (location_area != null) && (location_area["ID"])) {
                write_log("toolkit.app.update_location: " + String(new_location["Longitude"]) + " " + String(new_location["Latitude"]) + " " + new_location.Address);
                jQuery.extend(toolkit.app.location, new_location); // copy the new location street address to toolkit.app.location
                jQuery("#street_address").val(new_location.Address); // Update the map window UI
                jQuery("#street_city").val(toolkit.app.location.City);
                jQuery("#street_zip_code").val("" + toolkit.app.location.PostalCode);
                jQuery("#search_center").val(new_location.Address);
                caliper.transcad.location = jQuery.extend(caliper.transcad.location, new_location);
                toolkit.app.add_location(toolkit.data.landmarks, caliper.transcad.location);
            } else {
                alert_event("The location is outside the study area. Please try again.");
                toolkit.app.clear_map();
                return;
            }
        }
    }
    if (toolkit.app.form != null) {
        toolkit.app.save_location(); // Update my form input values
    } else {
        write_log("toolkit.app.update_location warning: toolkit.app.form is empty.");
    }
};
/**
 * Search for a street address by pressing the Enter key in the search_element
 */
toolkit.app.find_address = function (search_element) {
    var address = trim_string(jQuery(search_element).val());
    write_log("toolkit.app.find_address " + address + "...");
    if ((typeof address != "string") || (address.length < 5)) return false;
    var city_name = toolkit.data.city_list[0];
    for (var i = 0; i < toolkit.data.city_list.length; i++) {
        var city = toolkit.data.city_list[i];
        var r = new RegExp(city + "$", "i");
        var found = address.match(r);
        if (_.isArray(found) && found.length >= 1) {
            address = address.replace(r, "");
            city_name = city;
            i = toolkit.data.city_list.length + 1;
        }
    }
    write_log("toolkit.app.find_address input: " + address + ", " + city_name + ", " + toolkit.data.state_abbreviation + "...");
    var request = {};
    request.Address = address.replace(/\,/ig, "");
    request.City = city_name;
    request.State = toolkit.data.state_abbreviation;
    request.MapWidth = 4;
    request.StreetLayer = toolkit.data.street_layer;
    request.PostalCodeLayer = toolkit.data.postal_code_layer;
    request.CityLayer = toolkit.data.city_layer;
    request.StateLayer = toolkit.data.state_layer;
    request.LocateLayer = toolkit.data.street_layer;
    request.GeocodingMap = toolkit.data.geocoding_map_name + ".map";
    request.TargetLayers = toolkit.data.info_layers;
    request.NodeCoords = toolkit.data.origins;
    caliper.map.RunMacro("MapService.Geocode", request, "MapService.config", "MapService", toolkit.app.add_address_landmark);
};
/**
 * Add a geocoded lon/lat street address to the list of origins, and redraw the map
 * @param response GISDK response from MapService.Geocode
 */
toolkit.app.add_address_landmark = function (response) {
    caliper.map.hide_progress_bar();
    var request = caliper_map_request;
    var address = "" + request["Address"] + ", " + request["City"] + ", " + request["State"];
    if (response["Error"]) {
        if (typeof response["Message"] != "string") response["Message"] = "Cannot locate address " + address;
        return alert_event(response["Message"]);
    }
    address = address.toUpperCase();
    write_log("toolkit.app.add_address_landmark " + address);
    if (toolkit.app.validate_lonlat(String(response["Longitude"]), String(response["Latitude"]))) {
        var location = {"Address": address, "Name": address, "Lon": response["Longitude"], "Lat": response["Latitude"]};
        var position = toolkit.app.add_location(toolkit.data.origins, location);
        if (position >= 0) {
            var scope = caliper.transcad.scope_to_string({"lon": response["Longitude"], "lat": response["Latitude"], "width": 10, "height": 10});
            toolkit.app.clear_shortest_path();
            toolkit.app.redraw_map(scope, toolkit.data.origins);
            toolkit.app.set_table_button('disabled');
            toolkit.app.clear_search_fields();
        }
    }
};
/**
 * Add a location object (e.g. caliper.transcad.location) to a list (e.g. toolkit.data.origins)
 * @param {Array} list toolkit.data.origins
 * @param {Object} location {Longitude:..,Latitude:..,Address:..,Label:..}
 */
toolkit.app.add_location = function (list, location) {
    if (toolkit.app.validate_lonlat(location["Longitude"] || location["Lon"], location["Latitude"] || location["Lat"])) {
        if ((typeof location["Address"] != "string") || (location["Address"].length < 2)) {
            location["Address"] = "Unnamed Street " + String(toolkit.app.location_number);
            toolkit.app.location_number += 1;
        }
        // Add this item to toolkit.data.landmarks
        var item_id = caliper.tables.get_next_value("ID");
        var item = {"ID": item_id,
            "Name": location.Address,
            "label": location.Address,
            "Type": "Street Address",
            "Lon": location["Longitude"] || location["Lon"] || location["lon"] || location["longitude"] ,
            "Lat": location["Latitude"] || location["Lat"] || location["lat"] || location["latitude"] ,
            "value": String(item_id) };
        var position = list_manager("push", toolkit.data.landmarks, item);
        position = list_manager("push", toolkit.data.origins, item);
        // Add this item to toolkit.data.origins
        if (position >= 0) {
            toolkit.app.update_origins();
        }
        return position;
    } else {
        alert_event("The input location does not have valid geographic Lon/Lat coordinates. Please try again.");
        return -1;
    }
};
/**
 * Remove a location object from toolkit.data.origins
 * @param {Object} item location object
 */
toolkit.app.remove_location = function (item) {
    if ((typeof item == "object") && (typeof item.item == "number")) {
        console.log("toolkit.app.remove_location removing toolkit.data.origins[" + String(item.item) + "]");
        var position = item.item;
        if ((position >= 0) && (position < toolkit.data.origins.length)) {
            toolkit.data.origins.splice(position, 1);
            toolkit.app.set_table_button('disabled');
            toolkit.app.update_origins();
            toolkit.app.clear_search_fields();
            toolkit.app.clear_shortest_path();
            if (toolkit.data.origins.length < 1) {
                return toolkit.app.clear_map();
            }
            toolkit.app.redraw_map(caliper.map.map_scope, toolkit.data.origins);
        }
    }
};
/**
 * Remove all the stored location annotations from my current map before redrawing it
 */
toolkit.app.remove_annotations = function () {
    if ((typeof caliper_map_request == "object") && (caliper_map_request != null)) {
        delete caliper_map_request["AnnotationCoord"];
        delete caliper_map_request["NodeCoords"];
        delete caliper_map_request["LinkCoords"];
        caliper_map_request["LiveSets"] = ["none"];
    }
    if ((typeof caliper_map_response == "object") && (caliper_map_response != null)) {
        delete caliper_map_response["AnnotationCoord"];
        delete caliper_map_response["NodeCoords"];
        delete caliper_map_response["LinkCoords"];
        caliper_map_response["LiveSets"] = ["none"];
    }
    caliper.transcad.location = {Address: null, City: null, PostalCode: null, State: null,
        Longitude: null, Latitude: null, AnnotationCoord: null,
        Label: null, Layers: null};
    caliper.transcad.path.nodes = null;
    caliper.transcad.path.links = null;
    caliper.transcad.live_sets = ["none"];
};

/**
 * Get the appropriate background map for the current travel mode
 * @param {string} travel_mode
 * @return {string} initial map file name
 */
toolkit.app.get_backround_map = function (travel_mode) {
    var map_name = toolkit.data.initial_map_name;
    if (typeof travel_mode == "string") {
        if (typeof toolkit.data.travel_mode_settings[travel_mode] == "object") {
            if (typeof toolkit.data.travel_mode_settings[travel_mode].MapFile == "string") {
                map_name = toolkit.data.travel_mode_settings[travel_mode].MapFile;
            }
        }
    }
    return map_name;
};
/**
 * Returns true if guess that map_file is a temporary map
 * @param {string} map_file
 * @return {Boolean}
 */
toolkit.app.is_temporary_map = function (map_file) {
    var is_temp = ((typeof map_file == "string") && (map_file.toLowerCase().indexOf("tempmap") >= 0)) ? true : false;
    return is_temp;
};
/**
 * Clear toolkit.data.origins and redraw the map using the appropriate background map
 */
toolkit.app.clear_map = function () {
    toolkit.app.page_title = "Map Application";
    jQuery("input[data-type='search']").each(function (i, element) {
        jQuery(element).val('');
    });
    toolkit.app.clear_search_fields();
    jQuery(".origins_label").each(function (i, span) {
        jQuery(span).text("0 Locations");
    });
    var redraw_map = ((jQuery.isArray(toolkit.data.origins) && toolkit.data.origins.length >= 1) ||
        (toolkit.app.is_temporary_map(caliper_map_response["MapFile"])) ||
        (jQuery.isArray(caliper_map_response["NodeCoords"]))) ? true : false;
    toolkit.data.origins = new Array();
    toolkit.app.set_table_button('disabled');
    jQuery("#origins_container,#origins_container_1").datalists({'refresh': true});
    if (redraw_map) { // must redraw the map if there was some origins before
        if (toolkit.data.origins.length < 1) toolkit.app.remove_annotations();
        toolkit.app.redraw_map(caliper.map.map_scope, toolkit.data.origins, toolkit.app.get_backround_map(mode));
        jQuery("#dataview_table").empty();
        jQuery("#dataview").hide();
    }
};
/**
 * Refresh the UI with information about the current location toolkit.app.location
 */
toolkit.app.save_location = function () {
    if ((toolkit.app.form != null) && (toolkit.app.location != null)) {
        jQuery("input[name='Address']", toolkit.app.form).val(toolkit.app.location.Address);
        jQuery("input[name='City']", toolkit.app.form).val(toolkit.app.location.City);
        jQuery("input[name='PostalCode']", toolkit.app.form).val(toolkit.app.location.PostalCode);
        jQuery("input[name='State']", toolkit.app.form).val(toolkit.app.location.State);
        if (toolkit.app.validate_lonlat(toolkit.app.location.Longitude, toolkit.app.location.Latitude)) {
            jQuery("input[name='Longitude']", toolkit.app.form).val('' + toolkit.app.location.Longitude);
            jQuery("input[name='Latitude']", toolkit.app.form).val('' + toolkit.app.location.Latitude);
        }
        write_log("Location saved: " + toolkit.app.location.Longitude + " " + toolkit.app.location.Latitude);
        toolkit.app.location_changed = false;
    }
};
/**
 * Run after a new map image had been drawn on the map surface
 */
toolkit.app.draw_image_completed = function() {
    if (! toolkit.app.started) {
       jQuery("#theme_map").offset({top:0,left:0});
       toolkit.app.started=true;
        //here you can change default_gisdk_command
        toolkit.app.select_button("gisdk_pan_button");

    } else {
        jQuery("#theme_map").offset({top:0,left:0});
        if ((typeof _gaq != "undefined") && (typeof _gaq.push == "function")) {
            toolkit.app.track_event({ category: "Map" , action: "Draw" , label: caliper.map.map_name , "_gaq": _gaq });
        }
        if ((caliper.map.command == "pan") && (false)) {
            toolkit.app.select_button("gisdk_zmin_button");
            toolkit.app.select_button("gisdk_pan_button"); // word around a jquery issue in FF and Chrome
        }
    }
};
/**
 * Enable or disable the 'Compute Measures' button
 * @param {string} enabled_or_disabled 'enabled' or 'disabled'
 */
toolkit.app.set_table_button = function(enabled_or_disabled) {
    write_log("toolkit.app.set_table_button "+enabled_or_disabled);
    var $target = jQuery("#toolkit_table_go_button");
    var $items = [ $target.parent() ];
    for (var i=0;i<$items.length;i++) {
        if (enabled_or_disabled === 'disabled') {
            $items[i].removeClass("ui-enabled").addClass('ui-disabled');
            toolkit.app.this_map_key = null;
        } else {
            $items[i].removeClass("ui-disabled").addClass("ui-enabled");
            $items[i].parent().removeClass("ui-disabled").addClass("ui-enabled");
            $items[i].children().removeClass('ui-disabled').addClass('ui-enabled');
        }
    }
};
/**
 * Don't show the "compute_window" ever again in this session
 */
toolkit.app.hide_compute_window = function() {
    toolkit.app.hide_compute_dialog = true;
    jQuery("#compute_window").fadeOut(2000);
};
/**
 * Show the "compute_window" dialog box for about 6 seconds, then hide it.
 */
toolkit.app.show_compute_window = function() {
  if (typeof toolkit.app.hide_compute_dialog == "undefined") toolkit.app.hide_compute_dialog = false;
  if (toolkit.app.hide_compute_dialog) return;
  jQuery("#compute_window").show().draggable({handle:'.title_bar',containment: '#map_container'});
  if (this_browser.isIE && jQuery.browser.version<9) {
      write_log("show_compute_window: browser is IE8");
  } else {
    jQuery("#compute_go_button").button(); // This is not working in IE8
    jQuery("#compute_no_button").button();
    jQuery("#compute_never_button").button();
  }
  jQuery("#compute_window").fadeOut(8000);
};
/**
 * Show or hide the dataview window
 */
toolkit.app.toggle_dataview_window = function(button) {
    if (typeof toolkit.app.hide_compute_dialog == "undefined") toolkit.app.hide_compute_dialog = false;
    if (toolkit.app.travel_bands_data != null) {
        return caliper.map.toggle_window(button,'#dataview');
    }
    if (typeof toolkit.app.this_map_key == "string") {
        if (! toolkit.app.hide_compute_dialog) return toolkit.app.show_compute_window();
    }
};
