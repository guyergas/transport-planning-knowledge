
// namespace: caliper
var caliper = {};

// utilities: console
var mconsole = {};

caliper.PopupWindow = function(url, options) {
  // Detault options
  this.class_name = "caliper.PopupWindow";
  this.defaults = {};
  this.defaults.width = 900;
  this.defaults.height = 550;
  this.defaults.resizable = "yes";
  this.defaults.scrollbars = "yes";
  this.defaults.top = "auto";
  this.defaults.left = "auto";
  this.defaults.menubar = "yes";
  this.defaults.toolbar = "no";
  this.defaults.status = "no";
  this.defaults.name = "popup_window";
  this.defaults.title = "Printable Map";
  this._init(url, options);
 };
	
 caliper.PopupWindow.prototype._init = function(url, options) {
  this.options = jQuery.extend(this.defaults, options);
  var _options = "";
  for (var key in this.options) {
   if (this.options.hasOwnProperty(key)) {
    if (_options != "") {
     _options = _options + ","
    };
    _options = _options + key + "=" + this.options[key];
   }
  }
  this._window = window.open(url, this.options.name, _options);
  this._window.focus();
 };
	
// use blackbirdjs to output a log to the console http://www.gscottolson.com/blackbirdjs/
// html console appends messages to <div id="map_console"></div>	
// to clear the console: mconsole.clear();
mconsole.log = function(m, o){
    var c = jQuery("#map_console");
    if (!c || c.length === 0) 
        return;
    var h = c.html();
    if (o) {
        var s = str_replace(/,/g, "\,<br/>", toJsonString(o));
        m = m + "<br/><pre>" + s + "</pre>";
    }
    if (m === 'reset') {
        c.html("ready.<br/>");
    }
    else {
        c.html(h + m + "<br/>");
    }
	try  {
    console.log('%s %o', m, o);
	} catch (err) 
	{ /** handle missing console here ***/ };
}

mconsole.clear = function(){
    mconsole.log("reset");
}

// utilities: string functions
str_replace = function(search_regex, replacement, input_string){
    var obj = new String(input_string);
    return obj.replace(search_regex, replacement);
}


// utilities: dQuery
dQuery = function(pattern){
    var j = jQuery(pattern);
    if (j) {
        mconsole.log("jQuery('" + pattern + "') " + j.length + " matches");
    }
    else {
        mconsole.log("jQuery('" + pattern + "') not found");
    }
    return j;
}

    
//do the same thing as the Perl "keys" subroutine
caliper.array_keys = function (o) {
      if ( typeof o != "object") return null;
      var accumulator = [];
      for (var propertyName in o) {
        accumulator.push(propertyName);
      }
      return accumulator;
};
       
// get the values instead of the keys
caliper.array_values = function (o) {
    if (typeof o != "object") return null;
      var accumulator = [];
      for (var propertyName in o) {
        accumulator.push(o[propertyName]);
      }
      return accumulator;
};


// return a json-encoded string or the value "x.config"
caliper.get_json_string = function(request_data){
    if (typeof request_data === "string") {
        if (request_data.indexOf(".config") === request_data.length - 7) {
            return request_data;
        }
        if (request_data.indexOf("json:") != 0) {
            return "json:" + request_data;
        }
        return request_data;
    }
    return toJsonString(request_data);
}

caliper.mapService = {};
caliper.mapService.gisdk_request = {};
caliper.mapService.gisdk_response = {};

caliper.mapService.submit = function (callback_function) {
    if (!callback_function) {
        callback_function = caliper.mapService.ajax_success;
    }
    mconsole.clear();
    mconsole.log("caliper.mapService.submit()");
    var target_service = jQuery("#__target").attr("value");
    var target_method = jQuery("#__event").attr("value");
    var request_data = jQuery("#__request").attr("value");
    var application_data = jQuery("#__application").attr("value");
    var control_name = "MapControl";
    caliper.mapService.DoMethod(target_service + "." + target_method, request_data, application_data, control_name, callback_function);
};

//var client_RS = client_RS || {};

                       
//PGL ADD IN Futures
///////////////////////////////////////////
//var last_command = null;
//////////////////////////////////////////

var is_tc_redraw = false;
var tileLayerCounter = 0;
var is_existed_macro = false;

// post an ajax request to the map server
// service_dot_method:		"target_service.target_method"
// target_service: 		"MapService" , "Geocoder" , ...
// target_method: 		"RedrawMap"  , "GetDataView" , "FindAddress" , ...
// service_dot_method:  	"MapService.RedrawMap" , etc...
// request_data: 	        javascript object: { "MapFile": ... , "Scope": ... }'
// application_config:		server-side application config file name
// control_name:                optional name of a server-side control, defaults to MapControl (ignored)
// callback_function:		javascript function to execute when the method returns a response option array
caliper.mapService.DoMethod = function (service_dot_method, request_data, application_config, control_name, callback_function, background_color, to_save) {
    mconsole.log("caliper.mapService.DoMethod()");
    if (!jQuery.isFunction(callback_function)) {
        return (alert_event("caliper.mapService.DoMethod: last argument callback_function must be a function."));
    }
    var __data = {};
    if (typeof service_dot_method != "string") {
        return (alert_event("caliper.mapService.DoMethod error: first argument service_dot_method must be a string"));
    }
    var words = service_dot_method.split(".");
    if (words.length < 2) {
        return (alert_event("caliper.mapService.DoMethod error: invalid input service_dot_method - " + service_dot_method));
    }
    if (typeof application_config != "string") {
        return (alert_event("caliper.mapService.DoMethod error: input argument application_config must be a string"));
    }
    __data.__service = words[0];
    __data.__method = words[1];
    __data.__library = "caliper/applications/mapserver";
    __data.__application = caliper.get_json_string(application_config);
    __data.__user = {};

    t1 = savestatustime("post to server -----------t1----------- ");
    request_data["t1"] = t1[1];

    //PGL - Hebrew Support
    ///////////////////////////////////////////////////////////////////////
    //__data.__request = caliper.get_json_string(request_data);


    pgl_json_response = caliper.get_json_string(request_data);
    //console.log(" __data.__request before------------------------------------------------", pgl_json_response);

    //__data.__request = windows1255.encode(pgl_json_response);
    __data.__request = encodeUtf8(pgl_json_response);
    //console.log(" __data.__request------------------------------------------------", __data.__request);
    

    ///////////////////////////////////////////////////////////////////////

    pgl_savetime = new Date();

    //PGL - disable in wait
    ///////////////////////////////////////////////////////////////////////

    //var container = this_browser.IsFrame ? document : caliper.map.mapContainer;
    //document.getElementById('page_container').style.pointerEvents = 'none';


    if (background_color == null) {
        background_color = 'white';
    }

    if ($('.blockUI.blockOverlay').css('position') != "fixed") {

        //if (client_RS.windowContent == null) {

            /*$.blockUI({
                message: null,
                overlayCSS: { backgroundColor: background_color, opacity: 0.4 }
            });*/
        //}

    }

    ///////////////////////////////////////////////////////////////////////

    //PGL ADD IN Futures
    ///////////////////////////////////////////////////////////////////////
    /*if (caliper.gisdk.ButtonController.currentTool == undefined) {
        last_command = caliper.gisdk.ButtonController.getButton("gisdk_info_button");
    }
    else {
        last_command = caliper.gisdk.ButtonController.currentTool;

    }

    temp = caliper.gisdk.ButtonController.getButton("gisdk_info_button");
    temp.mouseDown();*/
    ///////////////////////////////////////////////////////////////////////


    if (is_tc_redraw == true) {

        tileLayerCounter++;

        if (tileLayerCounter == 1) {
         
            is_existed_macro = false;
        }
        else if (tileLayerCounter > 1) {

            NProgress.done();
            is_existed_macro = true;
        }
        NProgress.start();
        is_tc_redraw = false;
    }
    __data.__format = "json"; // desired output format for map server

    // console.log("__data__data", __data);
    // save __data to test file in json 
    if (to_save != null) {
         __data.__request = pgl_json_response;
        //alert(request_data.MapServerUrl);
        var blob = new Blob([JSON.stringify(__data)], { type: "text/plain;charset=utf-8" });
        saveAs(blob, "data.json");
    }

    closeMapURLMenu();

    var map_server_url = caliper.map_settings.map_server_url;


    console.log("caliper.map_settings.map_server_url--------------", caliper.map_settings.map_server_url);


    //jQuery.ajaxSetup({ timeout: 600 * 1000 }); 
    var request = jQuery.ajax({
        url: caliper.map_settings.map_server_url, // the ajax map server 
        type: 'POST',
        dataType: 'json', // return type
        timeout: 600 * 1000, // 10 seconds in milliseconds 
        data: __data,
        error: caliper.mapService.ajax_error,
        success: callback_function
    });
    caliper.mapService.gisdk_request = __data;

    //t1 = new Date();
    //write_log(caliper.map_settings.map_server_url + " " + service_dot_method + " -----------t1----------- " + createTimestamp(t1)); 
    //$('#responseTimeTextArea').append(caliper.map_settings.map_server_url + " " + service_dot_method + " -----------t1----------- " + createTimestamp() + "\r\n");

    //$('#responseTimeTextArea').append("ImageWidth:  " + request_data.ImageWidth + "ImageHeight: " + request_data.ImageHeight + "\r\n");
    addStatusMessage("ImageWidth:  " + request_data.ImageWidth + " ImageHeight: " + request_data.ImageHeight);
};



// example callback function
// do something with the response from mapserver.php
caliper.mapService.ajax_success = function(response){
    caliper.mapService.gisdk_response = response;
    mconsole.clear();
    mconsole.log("<b>caliper.mapService.ajax_success</b><br/><pre>" + str_replace(/,/g, "\,<br/>", toJsonString(response)) + "</pre>");
    if (response.ImageFile) {
        jQuery("#map_image").attr("src", response.ImageFile);
    }
    if (response.MapScope) {
        jQuery("#map_scope").html(response.MapScope);
    }
}

// report a server-side error, silently.
caliper.mapService.ajax_error = function(request_obj, error_type, exception_obj){
	caliper.map.hide_progress_bar();
    var error_message = "" + error_type;
    if (request_obj) {
        if (typeof request_obj.responseText === "string") {
		    var response_text = request_obj.responseText;
			response_text = response_text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            // console.warn(response_text);
            error_message = error_message + " " + response_text;
        }
    }
    try {
        if (typeof exception_obj === "object") {
            if (typeof exception_obj.description === "string") {
                error_message = error_message + " " + exception_obj.description;
            }
        }
        if (request_obj) {
            if (typeof request_obj.readyState === "string") {
                error_message = error_message + " " + request_obj.readyState;
            }
            if (typeof request_obj.responseText === "string") {
                error_message = error_message + " " + request_obj.responseText;
            }
            if (typeof request_obj.statusText === "string") {
                error_message = error_message + " " + request_obj.statusText;
            }
        }
    } 
    catch (err) {
        if (typeof(err) === 'string') {
            error_message = error_message + " " + err;
        }
        else 
            if (typeof err.description === "string") {
                error_message = error_message + " " + err.description;
            }
    }
    console.warn("caliper.mapService.ajax_error " + error_message);
    caliper.mapService.gisdk_response = {
        "Error":  true,
        "Message": error_message,
		"Source": "caliper.mapService"
    };
}
