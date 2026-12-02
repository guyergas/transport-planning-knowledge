/**
 * Store the latest GISDK response
 * @type {Object}
 */
var caliper_map_response = {};
/**
 * Store the latest GISDK request
 * @type {Object}
 */
var caliper_map_request  = {};

caliper.transcad = {};
caliper.transcad.started = false;  
caliper.transcad.default_settings = {};
caliper.transcad.location  = {Address:null,City:null,PostalCode:null,State:null,Longitude:null,Latitude:null,AnnotationCoord:null,Label:null,Layers:null};

caliper.transcad.path = {};                // annotated path
caliper.transcad.path.links = null;        // path annotation sequence (shape points)
caliper.transcad.path.nodes = null;        // path stop annotations (origin, intermediate stops, destination)
caliper.transcad.path.scope = null;        // path scope (string: "center_lon, center_lat width_miles height_miles Miles")
caliper.transcad.live_sets = ["none"];         // array of [[ selection_layer, selection_query, selection_set ]] for the current map

caliper.transcad.map = function(options) {
    this.set_options(options);   
};

// set or reset my default options
caliper.transcad.map.prototype.set_options = function(options) {
    caliper.transcad.default_settings = jQuery.extend({},caliper.map_settings);
    if (typeof options === "object") {
        for (var option in options) {
            if (caliper.transcad.default_settings.hasOwnProperty(option)) {
                // if this option exist in caliper.transcad.default_settings, then it MUST be of the same type, or it must be null
                if ((typeof options[option] === typeof caliper.transcad.default_settings[option]) ||
                    (options[option] == null) || (caliper.transcad.default_settings[options] == null)) {
                    caliper.map_settings[option] = options[option];
                } else {
                    alert_event("caliper.transcad.map called with option of the wrong type: " + option + " is " + typeof options[option] + " but should be " + typeof caliper.transcad.default_settings[option]);
                }
            } else {
                // else, we extend the caliper.transcad.default_settings with a new option
                caliper.map_settings[option] = options[option];
            }
        }
    }
    this.__map_element  = "map_window";
    this.__class_name   = "caliper.transcad.map";
    this.set_title(caliper.map_settings.window_title);
    // verify my event handlers
    if (! jQuery.isFunction(caliper.map_settings.on_success)) {
        alert_event("caliper.transcad.map called with invalid option on_success: it should be a function, instead it is " + typeof caliper.map_settings.on_success);
    }
    if (! jQuery.isFunction(caliper.map_settings.on_error)) {
        alert_event("caliper.transcad.map called with invalid option on_error: it should be a function, instead it is " + typeof caliper.map_settings.on_error);
    }
    if (! jQuery.isFunction(caliper.map_settings.on_click)) {
        alert_event("caliper.transcad.map called with invalid option on_click: it should be a function, instead it is " + typeof caliper.map_settings.on_click);
    }
    if (! jQuery.isFunction(caliper.map_settings.on_apply)) {
        alert_event("caliper.transcad.map called with invalid option on_apply: it should be a function, instead it is " + typeof caliper.map_settings.on_apply);
    }
    if (! jQuery.isFunction(caliper.map_settings.on_close)) {
        alert_event("caliper.transcad.map called with invalid option on_close: it should be a function, instead it is " + typeof caliper.map_settings.on_close);
    }
    return this;
};


caliper.transcad.map.prototype.set_title = function(window_title) {
    caliper.map_settings.window_title = window_title;
    jQuery("#map_title").text(window_title);
};


caliper.transcad.map.prototype.move = function(top,left) {
    this.start_drawing();
    if ( ((typeof top === "string") || (typeof top === "number")) && ((typeof left === "string") || (typeof left === "number"))) {
        jQuery("#map_window").css("top",top).css("left",left);
    }
    display_page("DisplayMap");
};

// Reset key map parameters before drawing the initial map for a new region
caliper.transcad.map.prototype.reset = function() {
    console.log("resetting drawing parameters...");
    caliper.transcad.count_show_calls = 0;
    caliper.transcad.started = false;
    var expire_date = new Date();
    expire_date.setTime(expire_date.getTime() - 1 );
    var cookie_names = ["map_scope","map_url"];
    for (var c=0;c<cookie_names.length;c++) {
        jQuery.cookie(cookie_names[c],'',{"expires": expire_date});
    }
    caliper_map_request = {};
    caliper_map_response = {};
    caliper.cache && caliper.cache.reset();
};


caliper.transcad.map.prototype.start_drawing = function(input_request) {
    //alert(3);
    pgl_alert(flag_alert, 3);
    if (!caliper.transcad.started) {
        display_page("DisplayMap");  // for Internet Explorer, you need to show the map_control before you manipulate it!
        caliper.transcad.started = true;
        if (typeof caliper.map === 'undefined') caliper.map = {};    
        caliper.map.map_url = jQuery("#theme_map").attr("src"); // /icons/map.png";
        if ((typeof input_request === "object") && (input_request != null) && (! input_request.hasOwnProperty("Error"))) {
            var draw_static_map = true;
            if (! input_request.hasOwnProperty("Address")) draw_static_map = false;
            // if draw_static_map is false then
            //      caliper.DrawInitialMap will launch an async ajax request that will be catched by caliper.map.handler.onCompleteUpdateMap
            caliper.DrawInitialMap(draw_static_map); 
            if ((! draw_static_map) && input_request.hasOwnProperty("Address")) {
                caliper.transcad.geocode(input_request);
                jQuery("#street_address").val(input_request.Address);
                jQuery("#street_city").val(input_request.City);
                jQuery("#street_zip_code").val(input_request.PostalCode);
            }
        } else {
            caliper.DrawInitialMap(false);
            if ((typeof input_request === "object") && (input_request.hasOwnProperty("Error"))) {
                caliper.map_settings.on_error(input_request);
            }
        }
    }
};


caliper.transcad.map.prototype.move_to = function(top,left) {
    if ( ((typeof top === "string") || (typeof top === "number")) && ((typeof left === "string") || (typeof left === "number"))) {
            var ntop = parseInt(top,10);
            var nleft = parseInt(left,10);
            if ( isNaN(ntop) || (ntop<0) || (isNaN(nleft)) || (nleft<0) || (ntop>1000) || (nleft>1000)) {
                return(alert_event("caliper.transcad.map.move_to(top,left) error: invalid top,left arguments, must be integer (pixel values)"));
            }
            jQuery("#map_window").css("top",top).css("left",left).show();
    }
    return true;
};


// hack, to show the initial map in the map_control container when the page loads
caliper.transcad.map.prototype.show_initial_map = function() {
    this.show(null,null);
};


caliper.transcad.map.prototype.redraw = function() {
    return caliper.map.redrawMap();    
};



// show the window and optionally locate an address
// TODO call transcad.map.show() to reset the map to another region
caliper.transcad.count_show_calls = 0;
caliper.transcad.map.prototype.show = function (top, left, address, city, zip_code, longitude, latitude) {
    //alert(2);
    pgl_alert(flag_alert, 2);
        this.move_to(top, left);
        var input_request = {Message:"OK"};
        var draw_location = false;
        caliper.transcad.count_show_calls = caliper.transcad.count_show_calls + 1;
        console.log("caliper.transcad.map.show() called " + String(caliper.transcad.count_show_calls) + " times!");
        if ((typeof address === "string") || ((typeof longitude === "number") && (typeof latitude === "number")))  {
            input_request = caliper.transcad.validate_request(address,city,zip_code,longitude,latitude);
            draw_location = true;
        }
        display_page("DisplayMap");
        if (! caliper.transcad.started ) {
            this.start_drawing(input_request);
        } else {
            if (! input_request.hasOwnProperty("Error")) {
                if (draw_location) {
                   caliper.transcad.geocode(input_request);
                } 
                jQuery("#street_address").val(input_request.Address);
                jQuery("#street_city").val(input_request.City);
                jQuery("#street_zip_code").val(input_request.PostalCode);
            } else if ((typeof address === "string") || (typeof longitude === "number")) {
                caliper.map_settings.on_error(input_request);
            }
        }
};


// redraw the map with a specific scope or bounding box:
// map.show_path("-66.194569 18.383347 5.8679 5.8679 Miles")
// map.show_path([ { lon: -66.194 , lat: 18.383 } , { lon: -67.123 , lat: 15.333 } ])
caliper.transcad.map.prototype.show_path = function(top,left,coords) {
    if ( ! jQuery.isArray(coords)) {
        return(alert_event("caliper.transcad.map.show_path: missing input coords array"));
    }
    var path_scope = caliper.transcad.get_scope(coords);
    if (typeof path_scope != "string" ) return null;
    this.move_to(top,left);
    if ( ! caliper.transcad.started) this.start_drawing({Message:"OK"});
    var request          = caliper.map.getRequest();
    request.ImageWidth   = caliper.map.map_width;
    request.ImageHeight  = caliper.map.map_height;
    request.MapScope     = path_scope;
    request.Command      = "redraw";
    request.DrawPath     = true;
    request.NodeCoords   = coords; // it's an array of objects! caliper.transcad.coords_to_array(coords);
    // Update layer display status using toolkit.layers
    var layer_status = toolkit.layers.get_status();
    if (layer_status && layer_status != null && (typeof layer_status == "object")) {
        request.LayerStatus = layer_status;
    }
    caliper.map.RunMacro("MapService.RedrawMap", request, "MapService.config", "MapControl", caliper.transcad.redraw_path);
    return true;
};


// hide the map window
caliper.transcad.map.prototype.hide = function() {
    jQuery("#map_control").hide();
};


// redraw the map window, at the optional input scope center lon, center lat, width, height in Miles
caliper.transcad.map.prototype.redraw = function() {    
    caliper.map.handler.redrawMap();
    this.show();
};

// return rows of data stored in caliper.transcad.location.layers
caliper.transcad.map.prototype.get_layer_values = function(layer_name,layer_array)
{
    if (typeof layer_name != "string") layer_name = caliper.map_settings.street_layer;
    if (! jQuery.isArray(layer_array)) layer_array = caliper.transcad.location.Layers;
    return caliper.transcad.get_layer_values(layer_array,layer_name);
};


// return an object compatible with caliper.transcad.location
caliper.transcad.map.prototype.get_street_address = function(layer_name,layer_array)
{
    if (typeof layer_name != "string") layer_name = caliper.map_settings.street_layer;
    var values = this.get_layer_values(layer_name,layer_array);
    if (! jQuery.isArray(values)) return null;
    var obj = values[0];
    if (typeof obj != "object") return null;
    if (obj === null) return null;
    if ((typeof obj["ID"] != "number") || (isNaN(obj["ID"]))) return null;
    // Get the address from NAME,ALTERNATE NAME,Label,START LEFT,END LEFT,START RIGHT,END RIGHT,Number,LEFT ZIP,RIGHT ZIP,CITY,STATE
    var location = {"ID":obj["ID"],"Layer":layer_name};
    if (typeof obj["[ALTERNATE NAME]"] === "string") location.Address = obj["[ALTERNATE NAME]"];
    if (typeof obj.NAME === "string") location.Address = obj.NAME;
    if (typeof obj.Label === "string") location.Address = obj.Label;
    // street number
    location.Number = this.get_street_number(obj);
    if ((typeof location.Address === "string") && (typeof location.Number === "number")) {
        location.Address = "" + location.Number + " " + location.Address;
    }
    // postal code
    if (typeof obj["[LEFT ZIP]"] === "number") location.PostalCode = ""+obj["[LEFT ZIP]"];
    if (typeof obj["[RIGHT ZIP"] === "number") location.PostalCode = ""+obj["[RIGHT ZIP]"];
    // city
    if (typeof obj.CITY === "string") location.City = obj.CITY;
    if (typeof obj.STATE === "string") {
        location.State = obj.STATE;
        if (typeof location.City === "string") {
            location.City = location.City + ", " + obj.STATE
        }
    }
    return location;
};


// Estimate an average street number from obj.START LEFT,END LEFT,START RIGHT,END RIGHT,Number
caliper.transcad.map.prototype.get_street_number = function(obj,number)
{
    if (typeof obj != "object") return 0;
    if (typeof number != "number") number = 10;
    if (typeof obj["Number"] === "number") number = obj["Number"];
    var sleft = (typeof obj["[START LEFT]"] === "number") ? obj["[START LEFT]"] : 0;
    var eleft = (typeof obj["[END LEFT]"] === "number") ? obj["[END LEFT]"] : 0;
    var sright = (typeof obj["[START RIGHT]"] === "number") ? obj["[START RIGHT]"] : 0;
    var eright = (typeof obj["[END RIGHT]"] === "number") ? obj["[END RIGHT]"] : 0;
    var values = [ number , sleft , eleft , sright , eright ];
    var min = 999999;
    var max = -1;
    for (var i=0;i<values.length;i++) {
        if ((values[i] != 0) && (values[i]>max)) max = values[i];
        if ((values[i] != 0) && (values[i]<min)) min = values[i];
    }
    if ((min != 999999) && (max != -1)) {
        return Math.round((min+max)/2);
    }
    return number;
};


// clear the annotation, returns an array object with the previous annotation
caliper.transcad.map.prototype.clear_annotation = function() {
    var old_annotation = caliper.transcad.location.AnnotationCoord;
    caliper.transcad.location.AnnotationCoord = null;    
    return old_annotation;
};

// add an annotation at a specific geographic location
caliper.transcad.map.prototype.add_annotation = function(longitude,latitude,label) {
    if ((typeof longitude != "number") || (typeof latitude != "number")) {
        return(alert_event("caliper.transcad.map.add_annotation error: input longitude,latitude are not valid coordinates"));
    }
    if ((Math.abs(longitude)>=180) || (Math.abs(latitude)>=180)) {
        return(alert_event("caliper.transcad.map.add_annotation error: input longitude,latitude are not valid coordinates"));
    }
    // TO DO
};


// clear the address, city and zip code input text fields
caliper.transcad.map.prototype.clear_address = function() {
    jQuery("#street_address").val("");
    jQuery("#street_city").val("");
    jQuery("#street_zip_code").val("");
};


// clear the map location object, including the annotation
caliper.transcad.map.prototype.clear_location = function() {
    var old_location = this.get_location();
    caliper.transcad.location = {Address:null,City:null,PostalCode:null,State:null,Longitude:null,Latitude:null,AnnotationCoord:null};
    return old_location;
};



caliper.transcad.map.prototype.find = function(address,city,zip_code,longitude,latitude) {
    var request = caliper.transcad.validate_request(address,city,zip_code,longitude,latitude);
    if (request.hasOwnProperty("Error")) {
        caliper.map_settings.on_error(request);
        jQuery(request.Focus).focus();
        return false;
    }
    jQuery("#street_address").val(address);
    jQuery("#street_city").val(city);
    jQuery("#street_zip_code").val(zip_code);
    caliper.transcad.geocode(request);
};


caliper.transcad.map.prototype.get_location = function() {
    if ((typeof caliper.transcad.location === "undefined") || (caliper.transcad.location === null)) {
       caliper.transcad.location = {Address:null,City:null,PostalCode:null,State:null,Longitude:null,Latitude:null}; 
    }
    return(jQuery.extend({},caliper.transcad.location));  
};

caliper.transcad.map.prototype.set_path = function(node_coords) {
    if (!jQuery.isArray(node_coords)) return(alert_event("caliper.transcad.map.set_path: input coords is not an array."));
    var input_is_valid = false;
    for (var i=0;i<node_coords.length;i++) {
        if (typeof node_coords[i] != "object") return(alert_event("caliper.transcad.map.set_path: input coords[" + i + "] is not an object"));
        var obj = node_coords[i];
        if (! obj.hasOwnProperty("lon")) return(alert_event("caliper.transcad.map.set_path: input coords[" + i + "] is missing the property: lon"));
        if (! obj.hasOwnProperty("lat")) return(alert_event("caliper.transcad.map.set_path: input coords[" + i + "] is missing the property: lat"));
        input_is_valid = false;
        if ((typeof obj.lon === "number") && (typeof obj.lat === "number")) {
            if (Math.abs(obj.lon)<180 && Math.abs(obj.lat)<180 && Math.abs(obj.lon)>1 && Math.abs(obj.lat)>1) {
              input_is_valid = true;   
            }
        }
        if ( ! input_is_valid) return(alert_event("caliper.transcad.map.set_path: input coords[" + i + "] does not contain valid numeric values for lon (" + obj.lon + ") and/or lat (" + obj.lat + ")"));
    }
    caliper.transcad.path.nodes = node_coords;
    caliper.transcad.path.links = null;
    if (typeof caliper_map_response === "object") {
        caliper_map_response.LinkCoords = null;
    }
    caliper.transcad.path.scope = caliper.transcad.get_scope(node_coords);
};



caliper.transcad.map.prototype.get_path = function() {
    if (jQuery.isArray(caliper.transcad.path.nodes) && (typeof caliper.transcad.path.scope != "string")) {
        caliper.transcad.path.scope = caliper.transcad.get_scope(caliper.transcad.path.nodes);
    }
    return({nodes: caliper.transcad.path.nodes , links:caliper.transcad.path.links , scope: caliper.transcad.path.scope });
};


caliper.transcad.map.prototype.clear_path = function() {
    caliper.transcad.path.nodes = null;
    caliper.transcad.path.links = null;
    caliper.transcad.path.scope = null;
    if (typeof caliper_map_response === "object") {
        caliper_map_response.LinkCoords = null;
    }
};


// set or reset the current geographic location by clicking on the map
caliper.transcad.set_location = function(event) {
    var grequest = caliper.transcad.validate_request(jQuery("#street_address").val(),jQuery("#street_city").val(),jQuery("#street_zip_code").val());
    if (grequest.hasOwnProperty("Error")) {
        alert_event(grequest.Message);
        jQuery(grequest.Focus).focus();
        return false;
    } else {
        caliper.transcad.location = jQuery.extend(caliper.transcad.location,grequest);
        var request = caliper.map.getRequest();
        caliper.map.command = 'info';
        write_log("Updating geographic location for " + caliper.transcad.location.Address + "...");
        request.ConfigFile = "InfoControl.config"
        request.Command    = "info";
        request.MaxRows    = 1;
        request.MaxColumns = caliper.map_settings.request_data_columns;
        var target_layers  = caliper.map_settings.selection_layers;
        if (target_layers.length < 1) {
          return(alert_event("Cannot find info_layers for this map. Verify caliper.map_settings.info_layers and try again."));
        }
        request.TargetLayers = target_layers;
        request.Longitude = null;
        request.Latitude = null;
        request.Address = null;
        request.City = null;
        request.PostalCode = null;
        request.LocateValue = null;
        request.LocateLayer = null;
        request.PostalCodes = null;
        request.RedrawMap   = true;
        request.Rect = caliper.map.shapeRect;
        request.PanShift = caliper.map.shapePan;
        caliper.map.RunMacro("MapService.SelectNearestRows", request, "InfoControl.config", "InfoControl", caliper.transcad.update_location);
    }
};


caliper.transcad.confirm_location = function(event) {
    caliper.map_settings.on_apply(caliper.transcad.map.prototype.get_location());
};


caliper.transcad.close_window = function(event) {
    jQuery('#map_control').hide();
    caliper.map_settings.on_close(caliper.transcad.map.prototype.get_location());
};


// return a valid request object
caliper.transcad.validate_request = function(input_address,input_city,input_zipcode,input_lon,input_lat) {
    var request = {};
    if ((typeof input_lon === "number") && (typeof input_lat === "number")) {
        if (Math.abs(input_lon)<180 && Math.abs(input_lat)<180 && Math.abs(input_lon)>1 && Math.abs(input_lat)>1) {
            request.Longitude = input_lon;
            request.Latitude = input_lat;
        } else {
            return({Error:true,Message:"Input longitude and latitude must be real numbers less than 180: " + input_lon + " " + input_lat});
        }
    }
    if ((typeof input_lon === "string") || (typeof input_lat === "string")) {
        return({Errpr:true,Message:"Input longitude and latitude are strings while they must be real numbers less than 180."})
    }
    if ((typeof input_address != "string") || (input_address.length<5)) {
        return({Error:true,Message:"Please choose a street address",Focus:"#street_address"});
    } else {
        request.Address = input_address;
    }
    if ((typeof input_city != "string") && (typeof input_zipcode != "string")) {
        return({Error:true,Message:"Please type a city name or a ZIP Code",Focus:"#street_city"});
    } 
    if ((typeof input_city === "string") && (input_city.length<3)) {
        return({Error:true,Message:"Please type a city name",Focus:"#street_city"});
    }
    var street_number = parseInt(input_address,10);
    if (isNaN(street_number) || (street_number<1)) {
        return({Error:true,Message:"Please type a street number followed by a street name, e.g.: 100 Main St",Focus:"#street_address"});
    }
    if ((typeof input_zipcode === "string") && (input_zipcode.length>0)) {
        var zip_code = parseInt(input_zipcode,10);
        if (isNaN(zip_code) || (zip_code<100) || (zip_code>99999)) {
            return({Error:true,Message:"Please enter a 5-Digit ZIP Code",Focus:"#street_zip_code"});
        }
    } else {
        input_zipcode = "";
    }
    request.City = input_city;
    request.PostalCode = input_zipcode;
    request.State = caliper.map_settings.state_abbreviation;
    return(request);
};

// handle autocomplete here
caliper.transcad.on_key_down = function(event)
{
    var evt = event || window.event;
    var target = evt.target;
    console.log(jQuery(target).attr("id") + " = " + jQuery(target).val());
    if (evt.keyCode === 13) {
        caliper.transcad.on_submit_form(event);
    }
};

// validate input address and submit the form
caliper.transcad.on_submit_form = function(event)
{
    var request = caliper.transcad.validate_request(jQuery("#street_address").val(),jQuery("#street_city").val(),jQuery("#street_zip_code").val());
    if (request.hasOwnProperty("Error")) {
        alert_event(request.Message);
        jQuery(request.Focus).focus();
        return false;
    }
    caliper.transcad.geocode(request);
};


caliper.transcad.map.prototype.get_url = function()
{
    return(caliper.map.map_url);
}


caliper.transcad.map.prototype.get_width = function()
{
    return(caliper.map.map_width);    
};


caliper.transcad.map.prototype.get_height = function()
{
    return(caliper.map.map_height);
};


caliper.transcad.map.prototype.get_scope = function()
{
    return(caliper.map.map_scope);
};


caliper.transcad.map.prototype.set_scope = function(desired_scope)
{
    var map_scope = null;
    if ( jQuery.isArray(desired_scope)) {
        map_scope = caliper.transcad.get_scope(desired_scope);
    } else if (typeof desired_scope === "string") {
        map_scope = desired_scope;
    }
    if (typeof map_scope === "string") {
        caliper.map.map_scope = map_scope;
        return map_scope;
    } 
};




caliper.transcad.$container = null;     // toolbox
caliper.transcad.$list      = null;     // geocoding layer
caliper.transcad.$text      = null;     // input text
caliper.transcad.$button    = null;     // find district button
caliper.transcad.$address_button = null; // find address button

caliper.transcad.options = {};

caliper.transcad.options.hints = { address:  "street address, city, ZIP code",
                                  zip_code: "ZIP Code",
                                  city:     "City",
                                  district: "District Name"};
                                  

// bind the locator toolbox
caliper.transcad.init = function(dom_element_id,custom_options) {
    jQuery.extend(caliper.transcad.options,custom_options);
    caliper.transcad.$container = jQuery(dom_element_id);
    caliper.transcad.$list = jQuery(dom_element_id + " #locator_list");
    caliper.transcad.$text = jQuery(dom_element_id + " #locator_value");
    caliper.transcad.$button = jQuery(dom_element_id + " #locator_button");
    caliper.transcad.$address_button = jQuery(dom_element_id + " #address_button");
    caliper.transcad.$list.change(caliper.transcad.change_layer);
    caliper.transcad.$text.change(caliper.transcad.change_value);
    caliper.transcad.$button.click(caliper.transcad.geocode);
    caliper.transcad.$address_button.click(caliper.transcad.geocode);
};

caliper.transcad.change_layer = function() {
    write_log("change_layer " + caliper.transcad.$list.val());
    var layer_name = caliper.transcad.$list.val();
    var old_value = caliper.transcad.$text.val();
    var hint      = caliper.transcad.options.hints[layer_name];
    if (layer_name === "address")
    {
        jQuery("#district_input").hide();
        jQuery("#address_input").show();
        jQuery("#locator_street").focus();
    }
    else
    {
        jQuery("#address_input").hide();
        jQuery("#district_input").show();
        jQuery("#locator_value").focus();
    }
};



caliper.transcad.change_value = function() {
    write_log("change_value " + caliper.transcad.$list.val() + " = " + caliper.transcad.$text.val());
};


// trim the state abbr out of the input city
caliper.transcad.trim_state_abbr = function(input_city,state_abbr) {
    var city = jQuery.trim(input_city.toUpperCase());
    var state = " " + jQuery.trim(state_abbr.toUpperCase());
    write_log("comparing: " + city + " to: " + state);
    if (city.substring(city.length-3,city.length) === state)
    {
        city = city.substring(0,city.length-3);
    }
    write_log("returning: " + city);
    return(city);
};


// if input is: "city_name","state_abbr" returns: "city_name state_abbr"
caliper.transcad.get_city_state = function(input_city,state_abbr) {
    if ((typeof input_city != "string") || (typeof state_abbr != "string"))
    {
        return "";
    }
    var city = jQuery.trim(input_city.toUpperCase());
    var state = " " + jQuery.trim(state_abbr.toUpperCase());
    if (city.substring(city.length-3,city.length) != state)
    {
        city = city + state;
    }
    return(city);
};


// the trim function may not be implemented in all browsers!
function trim_string(str) {
    if (typeof str == "string") return str.replace(/^\s+|\s+$/g, "");
    return "";
};
  
// Returns an array of city and state
function parse_city_state(city_state) {
        var x = trim_string(city_state);
        var default_state = caliper.map_settings.state_abbreviation;
        if ((x.length>3) && (typeof(default_state) === "string") && (default_state.length === 2))
        {
            x = x + " " + default_state;
        }
        var values = null;
        var city = null;
        var state = null;
        if (x.length < 5) return false;
        // parse "city, state" e.g.: "new york, new york"
        if (x.match(/[a-zA-Z]+\,/g) != null)       
        {
            values = x.split(",",2);
        }
        // parse "city state" e.g.: "new york NY"
        else if (x.match(/[a-zA-Z]+\s+/g) != null)
        {
            values = x.split(" ",10);
        }
        if ((values != null) && (values.length>=2))
        {
            for (var i=0;i<values.length;i++)
            {
                values[i] = trim_string(values[i]);
            }
            city = values[0];
            for (var i=1;i<values.length-1;i++)
            {
                city = city + " " + values[i];
            }
            state = values[values.length-1];
            var arr = new Array(2);
            arr[0] = city;
            arr[1] = state;
            return arr;
        }
        return null;
    };
    
caliper.transcad.get_input_request = function(state) {
    var request = {};
    var layer   = caliper.transcad.$list.val(); 
    if (layer === "address")
    {
        request.LocateLayer = "Streets";
        request.LocateField = "NAME";
        var map_data = caliper.map.getData();
        request.MapFile = map_data.MapFile;
        var street = jQuery("#locator_street").val();
        var zip    = jQuery("#locator_zipcode").val();
        var city   = jQuery("#locator_city").val();
        if ((parseInt(zip,10) > 0) && (parseInt(zip,10) < 99999))
        {
            request.PostalCode = jQuery.trim(zip);
            request.MapWidth   = 2.5;
        }
        if (city.length>2)
        {
            request.City = city;
            request.MapWidth = 2.5;
            request.State = state;
        }
        if (((typeof request.City === "string") || (typeof request.PostalCode === "string")) && (street.length>5))
        {
            request.Address = street;
            request.MapWidth = 1.5;
        }
    }
    else if (layer === "district")
    {
        // value = "district name"
        var value   = caliper.transcad.$text.val();
        if (value.length>0)
        {
            request.LocateLayer = caliper.map_settings.district_layer;
            request.LocateValue = value.toUpperCase();
            request.LocateField = caliper.map_settings.district_search_field;
            caliper.transcad.options.hints.district = value;
            request.MapWidth = 5.5;
            var map_data = caliper.map.getData();
            request.MapFile = map_data.MapFile;
        }
        else
        {
            request.Error = "Please enter a district number";
        }
    }
    else
    {
        request.Error = "Invalid input: " + layer + " = " + value + ". Please try again";
    }
    if (request.hasOwnProperty("City") || request.hasOwnProperty("PostalCode") || request.hasOwnProperty("LocateValue"))
    {
        return(request);
    }
    else
    {
        request.Error = "Please enter a street address, a city name or a ZIP Code, or a district name";
        return(request);
    }
};


// return distance in miles between two geographic coordinates
caliper.transcad.get_distance = function(lat1, lon1, lat2, lon2) {
        if ((typeof lat1 != "number") || (typeof lon1 != "number") || (typeof lat2 != "number") || (typeof lon2 != "number")) {
            return(alert_event("caliper.transcad.get_distance(lat1,lon1,lat2,lon2) input lat1,lon1,lat2,lon2 must be numbers less than 180" +
                         lat1 + " " + lon1 + " " + lat2 + " " + lon2));
        }
	var radlat1  = Math.PI * lat1/180;
	var radlat2  = Math.PI * lat2/180;
	var radlon1  = Math.PI * lon1/180;
	var radlon2  = Math.PI * lon2/180;
	var theta    = lon1-lon2;
	var radtheta = Math.PI * theta/180;
	var dist = Math.sin(radlat1) * Math.sin(radlat2) + Math.cos(radlat1) * Math.cos(radlat2) * Math.cos(radtheta);
	dist = Math.acos(dist);
	dist = dist * 180/Math.PI;
	dist = dist * 60 * 1.1515;
	return dist;
};

// Returns "lon|lat|width|height"
caliper.transcad.get_standard_scope = function(str) {
    return caliper.transcad.scope_to_string(caliper.transcad.string_to_scope(str));
};



// Returns "lon|lat|width|height"
caliper.transcad.scope_to_string = function(scope) {
    if ((typeof scope != "object") || (scope == null)) return "";
    return String(scope["lon"]) + "|" + String(scope["lat"]) + "|" + String(scope["width"]) + "|" + String(scope["height"]);
};

/**
 * Returns information about the distance between two geographic scopes
 * @param scope1 initial scope
 * @param scope2 another scope
 * @returns diff object {scope1:{lon:33,lat:44,width:55,height:66},scope2:{lon:33,lat:44,width:55,height:55},radius1:10,radius2:14,distance:20}
 */
caliper.transcad.get_scope_difference = function(scope1,scope2) {
    var s1 = (typeof scope1 == "string") ? caliper.transcad.string_to_scope(scope1) : scope1;
    var s2 = (typeof scope2 == "string") ? caliper.transcad.string_to_scope(scope2) : scope2;
    var diff = {}
    diff.scope1  = s1;
    diff.scope2  = s2;
    diff.radius1 = ( s1.width + s1.height ) * 0.25;  // approximate
    diff.radius2 = ( s2.width + s2.height ) * 0.25;
    diff.distance = caliper.transcad.get_distance(s1.lat,s1.lon,s2.lat,s2.lon);
    return diff;
};


// If input is "lon|lat|width|height" string_to_scope returns a scope object {lon: x,lat: y,width: w,height: h}
caliper.transcad.string_to_scope = function(str) {

    

    if (typeof str != "string") return null;
    var words = str.split("|");
    if (words.length<4) {
        words = str.split(" ");
    };
    if (words.length<4) return null;
    var lon = parseFloat(words[0]);
    if (Math.abs(lon)>179) {
        lon = lon / 1000000;
    }
    var lat = parseFloat(words[1]);
    if (Math.abs(lat)>89) {
        lat = lat / 1000000;
    }
    var width  = parseFloat(words[2]);
    var height = parseFloat(words[3]);
    if (isNaN(lon) || isNaN(lat) || isNaN(width) || isNaN(height)) return null;
    if ((Math.abs(lon)>179) || (Math.abs(lat)>89) || (width<=0) || (height<=0)) return null;
    return({"lon":lon,"lat":lat,"width":width,"height":height});    
};


// Returns a string scope (bounding box) that contains two geographic coordinates 
caliper.transcad.get_scope = function(lat1, lon1, lat2, lon2) {
    var signature = "caliper.transcad.get_scope(lat1,lon1,lat2,lon2)"
    if (jQuery.isArray(lat1)) {
        signature = "caliper.transcad.get_scope(coords)";
        var coords = lat1;
        if (coords.length>=1) {
            var first  = coords[0];
            var last   = coords[coords.length-1];
            if ((typeof first === "object") && (typeof last === "object")) {
                lat1 = ( first.hasOwnProperty("lat") ) ? first.lat : null;
                lon1 = ( first.hasOwnProperty("lon") ) ? first.lon : null;
                lat2 = ( last.hasOwnProperty("lat") )  ? last.lat  : null;
                lon2 = ( last.hasOwnProperty("lon") )  ? last.lon  : null;
            } else {
                return(alert_event(signature + " input must be an array of coordinate objects, each one with properties lon and lat"));
            }
        } else {
            return(alert_event(signature + " input coords must be an array of coordinate objects, each one with properties lon and lat"));
        }
    }
    if (typeof lat2 != "number") lat2 = lat1;
    if (typeof lon2 != "number") lon2 = lon1;
    if ((typeof lat1 != "number") || (typeof lon1 != "number") || (typeof lat2 != "number") || (typeof lon2 != "number")) {
            return(alert_event(signature + " input lat1,lon1,lat2,lon2 must be numbers less than 180"));
    }
    // Approximate mid point, does not take into account curvature of the earth. It's ok if the coordinates are not too far.
    var center_lat = ( lat1 + lat2 ) / 2;
    var center_lon = ( lon1 + lon2 ) / 2;
    var distance   = caliper.transcad.get_distance(lat1, lon1, lat2, lon2);
    if (distance < 1) distance = 1;
    distance  = distance * 1.25;
    var scope = center_lon.format("*.######") + " " + center_lat.format("*.######") + " " + distance.format("*.##") + " " + distance.format("*.##") + " Miles";
    return scope;
};


// "Find" event handler
caliper.transcad.geocode = function(input_request) {
    if (typeof input_request != "object") return(alert_event("caliper.transcad.geocode: missing input object input_request"));
    caliper.transcad.location = jQuery.extend({},input_request);
    var request  = caliper.map.getRequest();
    var map_data = caliper.map.getData();
    request.MapFile      = map_data.MapFile;
    request.ImageWidth   = caliper.map.map_width;
    request.ImageHeight  = caliper.map.map_height;
    if (typeof input_request.Error === 'string')
    {
        caliper.map_settings.on_error(input_request);
        return false;
    }
    else
    {
        // remove previous request parameters that will be overwritten by input_request or by response
        request.Address = null;
        request.PostalCode = null;
        request.City = null;
        request.PostalCodes = null;
        request.LocateLayer = null;
        request.LocateValue = null;
        request.Longitude = null;
        request.Latitude = null;
        request.MapWidth = caliper.map_settings.geocoding_width;
        jQuery.extend(request,input_request);
        request.StreetLayer = caliper.map_settings.street_layer;
        request.State = caliper.map_settings.state_abbreviation;
        request.CityLayer = caliper.map_settings.city_layer;
        request.PostalCodeLayer = caliper.map_settings.postal_code_layer;
        request.StateLayer = caliper.map_settings.state_layer;
        request.GeocodingMap = caliper.map_settings.geocoding_map_name + ".map";
        write_log("Using geocoding map" + request.GeocodingMap);
        caliper.map.show_progress_bar();
        write_log("Searching for " + request.Address + " " + request.City + " " + request.State + " " + request.PostalCode + "...");
        caliper.map.RunMacro("MapService.DrawMapAtLocation",request,"GeocodeService.config","GeocodeService",caliper.transcad.update_location);
    }
};
// Update caliper.transcad.location based on the server GISDK response and redraw the map image
// this is the default callback function after a GISDK macro is executed on the server,
// e.g.,"MapService.SelectNearestRows", "MapService.DrawMapAtLocation" and "NetworkBands.DrawNetworkBands"
caliper.transcad.update_location = function(response)
{
    caliper.map.hide_progress_bar();
    if ( typeof response != 'object' ) {
        var my_message = "The server did not return a response object. Please try again.";
        return(caliper.map_settings.on_error({Message: my_message,Error: true}));
    }
    else if ((typeof response.Message == "string") && (response.Message != "OK")) {
        return(caliper.map_settings.on_error({Message: response.Message,Error: true}));
    }
    if (response.hasOwnProperty("ImageFile") && response.hasOwnProperty("MapScope")) {
        caliper.map.handler.onCompleteUpdateMap(response);
        caliper.transcad.location.MapUrl = caliper.map.map_url;
        caliper.transcad.location.MapWidth = caliper.map.map_width;
        caliper.transcad.location.MapHeight = caliper.map.map_height;
        caliper.transcad.location.MapScope = response.MapScope;
        if (response.hasOwnProperty("NodeCoords")) {
            var coords = response.NodeCoords;
            if (jQuery.isArray(coords)) {
                caliper.transcad.path.nodes = coords;
            }
        }
        if (response.hasOwnProperty("LinkCoords")) {
            var links = response.LinkCoords;
            if (jQuery.isArray(links)) {
                caliper.transcad.path.links = links;
            }
            
        }
        if (response.hasOwnProperty("PathScope")) {
            var scope = response.PathScope;
            if (typeof scope === "string") {
                caliper.transcad.path.scope = scope;
            }
        }
        if (response.hasOwnProperty("LiveSets") && _.isArray(response["LiveSets"])) {
            caliper.transcad.live_sets = response["LiveSets"];
        }
    }
    if (response.hasOwnProperty("Longitude") && response.hasOwnProperty("Latitude")) {
        caliper.transcad.location.Longitude = response.Longitude;
        caliper.transcad.location.Latitude = response.Latitude;
        caliper.transcad.location.AnnotationCoord = [ Math.floor(response.Longitude * 1000000) ,  Math.floor(response.Latitude * 1000000) ];
        caliper.transcad.location.Layers = null;
        caliper.transcad.location.Address = response["Address"]; // TODO
        if (response.hasOwnProperty("Layers")) {
            if (jQuery.isArray(response.Layers)) {
                caliper.transcad.location.Layers = response.Layers;
            }
        }
        caliper.map_settings.on_click(caliper.transcad.location);
    } else {
        if (jQuery.isArray(response.AnnotationCoord) && (typeof caliper.transcad.location == "object")) {
            caliper.transcad.location.AnnotationCoord = response.AnnotationCoord;
        }
        if ((typeof response.Message == "string") && (response.Message != "OK")) {
            caliper.map_settings.on_error(response);
        }
    }    
};
// Returns a location object with updated Street, PostalCode, City values based on the layers array
caliper.transcad.get_layer_values = function(layers,desired_layer)
{
    if (! jQuery.isArray(layers)) return null;
    if (typeof desired_layer != "string") return null;
    for (var i=0;i<layers.length;i++) {
        var layer = layers[i];
        if ((typeof layer === "object") && (layer != null)) {
            if (layer.hasOwnProperty("LayerName") && layer.hasOwnProperty("Rows") && layer.hasOwnProperty("Columns")) {
                if ((jQuery.trim(layer.LayerName) === jQuery.trim(desired_layer)) && jQuery.isArray(layer.Rows) && jQuery.isArray(layer.Columns)) {
                    values = [];
                    var cols = layer.Columns;
                    for (r=0;r<layer.Rows.length;r++) {
                        var row = layer.Rows[r];
                        if (row.length === cols.length) {
                            var obj = {};
                            for (c=0;c<cols.length;c++) {
                                obj[cols[c]] = row[c];
                            }
                            values.push(obj);
                        }
                    }
                    return values;
                }
            }
        }
    }
    return null;
};


// update the map with the response from caliper.transcad.map.show_path
caliper.transcad.redraw_path = function(response) {
    caliper.map.hide_progress_bar();
    if ( typeof response != 'object') {
        var my_message = "The server did not return a response object. Please try again.";
        return(caliper.map_settings.on_error({Message: my_message,Error: true}));
    }
    var response_message = response.Message;
    var response_error   = null;
    if (response.hasOwnProperty("Error")) response_error = response.Error;
    if (response.hasOwnProperty("ImageFile") && response.hasOwnProperty("MapScope")) {
        response.Message = "OK";
        response.Error   = null;
        caliper.map.handler.onCompleteUpdateMap(response);
        caliper.transcad.location.MapUrl = caliper.map.map_url;
        caliper.transcad.location.MapWidth = caliper.map.map_width;
        caliper.transcad.location.MapHeight = caliper.map.map_height;
        caliper.transcad.location.MapScope = response.MapScope;
    }
    if (((typeof response_message === "string") && (response_message != "OK")) || (! response.hasOwnProperty("NodeCoords"))) {
        return(caliper.map_settings.on_path_error({Message: response_message,Error: true}));
    }
    if (response.hasOwnProperty("NodeCoords")) {
        var coords = response.NodeCoords;
        if (jQuery.isArray(coords)) {
            caliper.transcad.path.nodes = coords;
        }
    }
    if (response.hasOwnProperty("LinkCoords")) {
        var links = response.LinkCoords;
        if (jQuery.isArray(links)) {
            caliper.transcad.path.links = links;
        }    
    }
    if (response.hasOwnProperty("PathScope")) {
        var scope = response.PathScope;
        if (typeof scope === "string") {
            caliper.transcad.path.scope = scope;
        }
    }
};


caliper.transcad.coords_to_array = function(coords) {
    var acc = [];
    if (jQuery.isArray(coords)) {
        for (var i=0;i<coords.length;i++) {
            if (typeof coords[i] === "object" ) {
                acc.push([ [ "Lon" , coords[i].lon ], [ "Lat" , coords[i].lat ], [ "label" , coords[i].label ]  ]);
            }
        }
    return acc;
    }
};


var test = null;
var pp = [ { lon: -66.194569 , lat: 18.349376 , label: "origin" } ,
           { lon: -66.194569 , lat: 18.417318 , label: "destination" } ];

jQuery(document).ready(function(){
    // make toolbox draggable
    // jQuery("#locator_toolbox").draggable({handle:'.title_bar', helper: "original", opacity: .75});
    // caliper.transcad.init("#locator_toolbox");
    // jQuery("#locator_toolbox").hide();
    // caliper.transcad.default_settings = jQuery.extend({},caliper.map_settings);
    // test = new caliper.transcad.map();    
});

