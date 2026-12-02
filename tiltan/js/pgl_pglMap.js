var toolkit = toolkit || {};
toolkit.pgl_map = {};
toolkit.pgl_map.previous_app_layers_target = null;

toolkit.pgl_map.layer_status = null;

toolkit.pgl_map.layers_on = null;
toolkit.pgl_map.start_macro = null; 


// exceutes first time and add parameters to request
/*toolkit.pgl_map.on_initial_map = function (request) {


    // Set some default initial values for the input request to the GISDK before drawing the very first map in this session
    var map_name = request["MapName"];
    var map_file = request["MapFile"];

    switch (map_name) {
        case "Initial|Start":
        
            $.ajax({
                url: 'LayerStatusConfig.json',
                dataType: 'json',

                success: function (data) {
                    // request.LayerStatus stores a collection of "Layer Name": { "Show": "On" or "Off" } , { "Max" , 1000000 } , { "Min" , 1 } , {"Type": layer_type } 
                    request["LayerStatus"] = data;
                },
                error: function (data) {
                    console.log("ERROR:", data);
                }
            })

            request["LayerStatus"] = {
                "פרויקטים": { "Show": "Off", "Min": 1, "Max": 1000000, "Type": "Point" },
                "תחנות ספירה": { "Show": "Off", "Min": 1, "Max": 1000000, "Type": "Point" },
                "מדידות": { "Show": "Off", "Min": 1, "Max": 1000000, "Type": "Area" }
            }; 

           
           
            break;
    }

    console.log("toolkit.pgl_map.on_initial_map", request);
    return request;
};*/ 

//var invisible_layers_display = []; 

toolkit.pgl_map.add_drawing_parameters_initial_map = function (request) {

    var map_name = request["MapName"];
    var map_file = request["MapFile"];

    switch (map_name) {
        case "Initial|Start":

            /*
            $.ajax({
                url: 'application/LayerStatusConfig.json',
                dataType: 'json',
                //cache: false,

                success: function (data) {

                    $.each(data, function (key, value)  //$.map(data, function (value, key)
                    {
                        data[key].dirThmapscfg = toolkit.regions.World.dirThmapscfg + data[key].Thmapscfg;

                    });

                    
                    if (lay_url != null) {
                   
                        $.each(lay_url, function (i, value) {

                            
                            layer_name = _.findKey(dict.dictionary, { "lyrid": parseInt(value) });

                            if (layer_name != null) {

                                data[layer_name].Show = "on";

                            }
                            
                        });


                    }

                    request["LayerStatus"] = data; 

                    caliper.map.handler.DrawInitialMap(request);
                },
                error: function (data) {

                    console.log("ERROR:", data);
                }
            });
            */
           
            request["LayerStatus"] = toolkit.pgl_map.layer_status;
            
            caliper.map.handler.DrawInitialMap(request);
            
            break;
    }

};

var invisible_layers_arr = [""]; //first elememt is only to separate between [] to null. GISDK always return [] like a null 

toolkit.pgl_map.set_layer_status = function (layers_arr, on_or_off, layer_status) {

    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

    for (k = 0; k < layers_arr.length; k++) {

        //alert(layers_arr[k]);

        if (!layer_status.hasOwnProperty(layers_arr[k])) {
            return alert_event("This map does not contain a layer named: " + layers_arr[k] + ". Sorry!");
        }

        var current_status = layer_status[layers_arr[k]];
        var current_scale = gisdk_response["MapScale"];
        var min_scale = (typeof current_status["Min"] == "number") && (current_status["Min"] < current_scale) ? current_status["Min"] : 1;
        var max_scale = (typeof current_status["Max"] == "number") && (current_status["Max"] > current_scale) ? current_status["Max"] : current_scale * 4;
        current_status.Show = on_or_off;
        current_status.Min = min_scale;
        current_status.Max = max_scale;
        layer_status[layers_arr[k]] = current_status;

    }

    return layer_status; 



}
var toggle_height = 1; 

// Example "Show or Hide Layer on the Map"

// Example usage:
// 
//      toolkit.examples.show_layer("State","Off");
//      toolkit.examples.show_layer("State","On");
//
toolkit.pgl_map.show_layer = function (layers_arr, on_or_off) { // layer_name must be a layer in the current map, on_or_off can be the string "On" or "Off"

    var request = caliper.map.getRequest();

    if (layers_arr.length > 0) {

        var size = caliper.map.get_size();
        var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

        //alert(layers_arr[0]); 
        //console.log("gisdk_responsegisdk_responsegisdk_responsegisdk_responsegisdk_responsegisdk_response", gisdk_response);

   
        request.ImageWidth = Math.round(size.width);

        //request.ImageHeight = Math.round(size.height);
        if (layers_arr.indexOf("ortho") != -1) {

            request.ImageHeight = Math.round(size.height) + toggle_height; //if the size didn't change the image layer doesn't load
            toggle_height = toggle_height == 1 ? -1 : 1;
        }
        else {
            request.ImageHeight = Math.round(size.height);
        }
       

        request.MapScope = (typeof gisdk_response["MapScope"] == "string") ? gisdk_response["MapScope"] : caliper.map.map_scope;


        request.Command = "redraw";
        // gisdk_response.LayerStatus stores a collection of "Layer Name": { "Show": "On" or "Off" } , { "Max" , 1000000 } , { "Min" , 1 } , {"Type": layer_type } 
        var layer_status = gisdk_response.LayerStatus;

        //console.log("layer_statuslayer_statuslayer_statuslayer_status&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&", layer_status);

        currentTargetArr = [];
        request.initialThmapsFlag = true; 

        for (i = 0; i < layers_arr.length; i++) {

            if (!layer_status.hasOwnProperty(layers_arr[i])) {
                return alert_event("This map does not contain a layer named: " + layers_arr[i] + ". Sorry!");
            }

            var current_status = layer_status[layers_arr[i]];

            var current_scale = gisdk_response["MapScale"];
            var min_scale = (typeof current_status["Min"] == "number") && (current_status["Min"] < current_scale) ? current_status["Min"] : 1;
            var max_scale = (typeof current_status["Max"] == "number") && (current_status["Max"] > current_scale) ? current_status["Max"] : current_scale * 4;

            current_status.Show = on_or_off;

            current_status.Min = min_scale;
            current_status.Max = max_scale;

            ////////
            // if first time and the layer has activetheme, then turn on theme  16.8.22
            if ((request.ThmapsStatus[layers_arr[i]].firsttime == null) && (current_status.Show == "On")) {

                    request.ThmapsStatus[layers_arr[i]].firsttime = 1;
                    if (request.ThmapsStatus[layers_arr[i]].Thmaps != null) {
                        currentTargetArr.push(layers_arr[i]);
                    }

                }


            // ThmapsStatus = { Layer,  { Thmaps: ActiveThmaps, dirThmapscfg: dirThmapscfg, ThmapsNames: null } }
            ////////

            layer_status[layers_arr[i]] = current_status;
          
        }

        request.currentTarget = currentTargetArr;
        request.LayerStatus = layer_status;

        //request.UI = null;

        //request.UI = toolkit.regions.World.app_name;
        //caliper.map.RunMacro("BasicClass.PglRedrawMap", request, "", "", toolkit.pgl_map.on_show_layer);

        //console.log("22222222222222222222222222222222222222222", request);

        
        //caliper.map.redrawMap(request1);

        request.UI = toolkit.regions.World.app_name;

        request.MapScope = leafletUtil.calculateTranscadScope();

        is_tc_redraw = true;

        request.crs = leafletUtil.crs;

        //request.GeoSelectName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.active[CurrentLayer] != null ? toolkit.pgl_map.generateSelectionName("RS", RSSelection.routesLayerName, RSSelection.appRandom, RSSelection.layerRandom) : null;
        //request.FilterSelectName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].filterSet.preRecordSFound[CurrentLayer] != null ? toolkit.pgl_map.generateSelectionName("GFS", ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].targetLayer[CurrentLayer], CurrentApp, CurrentLayer) : null;
        //request.CombinedSelectName = (request.GeoSelectName != null) || (request.FilterSelectName != null) ? toolkit.pgl_map.generateSelectionName("COM", ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].targetLayer[CurrentLayer], CurrentApp, CurrentLayer) : null;
        request.GeoSelectName = request.FilterSelectName = request.CombinedSelectName = null;

        //caliper.map.RunMacro("BasicClass.RedrawSessionLL", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);


        caliper.map.RunMacro('BasicClass.SetTargetThMap', request, "MapService.config", "MapControl", toolkit.pgl_map.SetTargetThMap_response);


        /*  // old code:
        if (leafletUtil.crs == null) {

            caliper.map.RunMacro("BasicClass.RedrawSessionWSG", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);

        }
        else //leafletUtil.crs = crsITM
        {

            caliper.map.RunMacro("BasicClass.RedrawSessionITM", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);
        }
         //caliper.map.RunMacro("BasicClass.RedrawSession", request, "MapService.config", "MapControl", toolkit.pgl_map.on_show_layer);
        //caliper.map.RunMacro("MapService.RedrawMap", request, "MapService.config", "MapControl", toolkit.pgl_map.on_show_layer);
        */

    }

    else {

        request.UI = toolkit.regions.World.app_name;

        caliper.map.RunMacro("BasicClass.callbackResponse", request, "MapService.config", "MapControl", toolkit.pgl_map.on_show_layer, 'transpernt');
        
        /*if (onlyMarkArr.length > 0) {

            for (i = 0; i < onlyMarkArr.length; i++) {

                onlyMark = true;
                $('#tree_container').jstree(onlyMarkArr[i][0], onlyMarkArr[i][1]);
            }
        }

        onlyMarkArr = []; */
    }
   
};

toolkit.pgl_map.SetTargetThMap_response = function (response) {

    //PGL - Hebrew Support
    ///////////////////////////////////////////////////////////////////////
    pgl_json_response = caliper.get_json_string(response);

    //pgl_json_response_windows1255 = windows1255.decode(pgl_json_response);
    pgl_json_response_utf8 = decodeUtf8(pgl_json_response);

    //temp_response = fromJsonString(pgl_json_response_windows1255);
    temp_response = fromJsonString(pgl_json_response_utf8);
    ///////////////////////////////////////////////////////////////////////


    caliper.map.show_legend();

    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK


    //console.log("temp_response.currentTargettemp_response.currentTarget", temp_response.currentTarget);
    //console.log("temp_response.currentTargettemp_response.currentTarget ----- Thmaps", temp_response.Thmaps);
    //console.log("temp_response.currentTargettemp_response.currentTarget ----- ThmapsNames", temp_response.ThmapsNames);

    //console.log("temp_response.Thmapstemp_response.Thmapstemp_response.Thmaps", gisdk_response.ThmapsStatus); 

    if (temp_response.currentTarget != null) {
        for (i = 0; i < temp_response.currentTarget.length; i++) {

            //console.log("temp_response.currentTargettemp_response.currentTarget ----- LabelStatus", temp_response.LabelStatus[temp_response.currentTarget[i]]);
            gisdk_response.ThmapsStatus[temp_response.currentTarget[i]].Thmaps = temp_response.Thmaps[i];
            gisdk_response.ThmapsStatus[temp_response.currentTarget[i]].ThmapsNames = temp_response.ThmapsNames[i];
            gisdk_response.ThmapsStatus[temp_response.currentTarget[i]].ThmapsColors = temp_response.ThmapsColors[i];

        }
    }

    caliper.map.handler.onCompleteUpdateMap(response); // redraw the map image 

    //alert("message: " + "\n" + response.Msg);
    //alert(result);
};

toolkit.pgl_map.SearchStreet_data = null;
toolkit.pgl_map.PrepareSession_response = function (response) {


    if (response === null) return;

    if (response.Message != "OK") {
        alert_event(response.Message);
        return;
    }
    else {

        //PGL - Hebrew Support
        ///////////////////////////////////////////////////////////////////////
        pgl_json_response = caliper.get_json_string(response);

        //pgl_json_response_windows1255 = windows1255.decode(pgl_json_response);
        pgl_json_response_utf8 = decodeUtf8(pgl_json_response);

        //temp_response = fromJsonString(pgl_json_response_windows1255);
        temp_response = fromJsonString(pgl_json_response_utf8);
        ///////////////////////////////////////////////////////////////////////

        caliper.map.show_legend(temp_response);

        if (temp_response.currentTarget != null) {
            for (i = 0; i < temp_response.currentTarget.length; i++) {
                temp_response.ThmapsStatus[temp_response.currentTarget[i]].Thmaps = temp_response.Thmaps[i];
                temp_response.ThmapsStatus[temp_response.currentTarget[i]].ThmapsNames = temp_response.ThmapsNames[i];
                temp_response.ThmapsStatus[temp_response.currentTarget[i]].ThmapsColors = temp_response.ThmapsColors[i];
            }
        }

        temp_response.ThmapsStatus["default"] = { "ThmapsColors": { "cel": [] } }; // fill color for layers without Status


        caliper.map.handler.onCompleteUpdateMap(response); // redraw the map image 


        $.ajax({
            url: relative_url + 'application/SearchStreet.json',
            dataType: 'json',
            //cache: false, 

            success: function (data) {

                toolkit.pgl_map.SearchStreet_data = data.SearchStreet;

                $("#searching_street_button").prop("disabled", false).css({ "cursor": "pointer" });

            },
            error: function (data) {
                console.log("ERROR:", data);
            }
        });


        //alert("message: " + "\n" + response.Msg);
        //alert(result);


        if ((temp_response.is_startShowRoutes) || (temp_response.is_startShowPhstop)) {

            if (temp_response.is_startShowRoutes) {
                var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
                var layer_status = gisdk_response.LayerStatus;
                layer_status = toolkit.pgl_map.set_layer_status([temp_response.RoutesLayerName, temp_response.StopsLayerName], "On", layer_status);

                leafletUtil.setTranscadScope(temp_response.RSScope, " ", false);
            }
            else //temp_response.is_startShowPhstop
            {
                var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
                var layer_status = gisdk_response.LayerStatus;
                layer_status = toolkit.pgl_map.set_layer_status([temp_response.PhysicalStopsLayerName], "On", layer_status);

                var marker_obj = leafletUtil.marker(temp_response.xy);
                leafletUtil.markers.push([marker_obj, "physicalStopInfo", temp_response.PhysicalStopsLayerName]);

                leafletUtil.setTranscadScope(temp_response.PHScope, " ", false);


            }

        }
      

    }
};



var onlyMarkArr = [];
// Handles the GISDK response from "MapService.RedrawMap" after a show_layer() request
toolkit.pgl_map.on_show_layer = function (response) {


    $.unblockUI();

    /*index = response.AutoscaleLayers.indexOf("תצא");
    if (index != -1) {
        response.AutoscaleLayers.splice(index, 1);
    }*/ 

    if (onlyMarkArr.length > 0) {

        for (i = 0; i < onlyMarkArr.length; i++) {

            onlyMark = true;
            $('#tree_container').jstree(onlyMarkArr[i][0], onlyMarkArr[i][1]);
        }
    }

    onlyMarkArr = [];

    caliper.map.handler.onCompleteUpdateMap(response); // redraw the map image 

};



toolkit.pgl_map.show_layerApp = function (layers_arr1, on_or_off1, layers_arr2, on_or_off2, OptionMacro) { // layer_name must be a layer in the current map, on_or_off can be the string "On" or "Off"

    //alert(OptionMacro); 

    var request = caliper.map.getRequest();

    var size = caliper.map.get_size();
    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

    request.ImageWidth = Math.round(size.width);

    index_ortho_arr2 = (layers_arr2 == null) ? -1 : layers_arr2.indexOf("ortho");
    //request.ImageHeight = Math.round(size.height);
    if ((layers_arr1.indexOf("ortho") != -1) || (index_ortho_arr2 != -1))
    {
        request.ImageHeight = Math.round(size.height) + toggle_height; //if the size didn't change the image layer doesn't load
        toggle_height = toggle_height == 1 ? -1 : 1;
    }
    else
    {
        request.ImageHeight = Math.round(size.height);
    }

    //request.MapScope = (typeof gisdk_response["MapScope"] == "string") ? gisdk_response["MapScope"] : caliper.map.map_scope;
    request.Command = "redraw";
    // gisdk_response.LayerStatus stores a collection of "Layer Name": { "Show": "On" or "Off" } , { "Max" , 1000000 } , { "Min" , 1 } , {"Type": layer_type } 


    var layer_status = gisdk_response.LayerStatus;

    /*for (i = 0; i < layers_arr1.length; i++) {
        var current_status = layer_status[layers_arr1[i]];
        var current_scale = gisdk_response["MapScale"];
        var min_scale = (typeof current_status["Min"] == "number") && (current_status["Min"] < current_scale) ? current_status["Min"] : 1;
        var max_scale = (typeof current_status["Max"] == "number") && (current_status["Max"] > current_scale) ? current_status["Max"] : current_scale * 4;
        current_status.Show = on_or_off1;
        current_status.Min = min_scale;
        current_status.Max = max_scale;
        layer_status[layers_arr1[i]] = current_status;

    }*/

    layer_status = toolkit.pgl_map.set_layer_status(layers_arr1, on_or_off1, layer_status);

    
    var currentTargetArr = [];
    request.initialThmapsFlag = true; 

    if (on_or_off1 == "On") {
        for (var i = 0; i < layers_arr1.length; i++) {
            if (request.ThmapsStatus[layers_arr1[i]].firsttime == null) {
                request.ThmapsStatus[layers_arr1[i]].firsttime = 1;
                if (request.ThmapsStatus[layers_arr1[i]].Thmaps != null) {
                    currentTargetArr.push(layers_arr1[i]);
                }
            }
        }
    }

    if (layers_arr2 != null)
    {
        /*for (i = 0; i < layers_arr2.length; i++) {
            var current_status = layer_status[layers_arr2[i]];
            var current_scale = gisdk_response["MapScale"];
            var min_scale = (typeof current_status["Min"] == "number") && (current_status["Min"] < current_scale) ? current_status["Min"] : 1;
            var max_scale = (typeof current_status["Max"] == "number") && (current_status["Max"] > current_scale) ? current_status["Max"] : current_scale * 4;
            current_status.Show = on_or_off2;
            current_status.Min = min_scale;
            current_status.Max = max_scale;
            layer_status[layers_arr2[i]] = current_status;

        }*/
        layer_status = toolkit.pgl_map.set_layer_status(layers_arr2, on_or_off2, layer_status);

        if (on_or_off2 == "On") {
            for (var i = 0; i < layers_arr2.length; i++) {
                if (request.ThmapsStatus[layers_arr2[i]].firsttime == null) {
                    request.ThmapsStatus[layers_arr2[i]].firsttime = 1;
                    if (request.ThmapsStatus[layers_arr2[i]].Thmaps != null) {
                        currentTargetArr.push(layers_arr2[i]);
                    }
                }
            }
        }

    }

    /*if (PH != null)
    {
        if (PH.StopsLayerName != null)
        {
            layer_status = toolkit.pgl_map.set_layer_status([PH.StopsLayerName], "Off", layer_status);
        }
    }*/ 
    

    request.LayerStatus = layer_status; 
    //caliper.map.RunMacro("MapService.RedrawMap", request, "MapService.config", "MapControl", toolkit.pgl_map.on_show_layer);

    request.UI = toolkit.regions.World.app_name;
    //request.target = toolkit.pgl_info.target_layer;

    /////////////////////////////////////request.thematicMapOn = is_thematicMap_on;

    //alert(toolkit.pgl_map.previous_app_layers_target); 
    //request.previous_app_layers = toolkit.pgl_map.previous_app_layers_target;

    //request.SelectionName = toolkit.pgl_info.SelectionName;

    //alert(toolkit.pgl_info.target_layer);
    //alert(toolkit.pgl_map.previous_app_layers_target);

    
    /*request.RoutesLayerName = null;
    request.StopsLayerName = null;
    request.RoutesSelectionName = null;
    request.StopSelectionName = null;*/ 

    /*if (RS != null) {
        if (RS.RoutesSelectionName != null) {

            request.RoutesLayerName = RS.RoutesLayerName;
            request.StopsLayerName = RS.StopsLayerName;
            request.RoutesSelectionName = RS.RoutesSelectionName;
            request.StopSelectionName = RS.StopSelectionName;

        }
    }*/
   
    if (OptionMacro != null) {

        //alert("has OptionMacro");

        request.StartMacro = OptionMacro;

        $.blockUI({
            message: null,
            overlayCSS: { backgroundColor: "white", opacity: 0.4 }
        });

    }
    //alert(request.StartMacro);

    //caliper.map.RunMacro("BasicClass.PglRedrawMap", request, "", "", toolkit.pgl_map.on_show_layerApp);

    //caliper.map.RunMacro("BasicClass.RedrawSession", request, "MapService.config", "MapControl", toolkit.pgl_map.on_show_layerApp);

    request.MapScope = leafletUtil.calculateTranscadScope();

    is_tc_redraw = true;

    request.crs = leafletUtil.crs;

   
    //caliper.map.RunMacro("BasicClass.RedrawSessionLL", request, "MapService.config", "MapControl", toolkit.pgl_map.RedrawSessionLLResponse);

   
    request.currentTarget = currentTargetArr;

    //request.GeoSelectName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.active[CurrentLayer] != null ? toolkit.pgl_map.generateSelectionName("RS", RSSelection.routesLayerName, RSSelection.appRandom, RSSelection.layerRandom) : null;
    //request.FilterSelectName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].filterSet.preRecordSFound[CurrentLayer] != null ? toolkit.pgl_map.generateSelectionName("GFS", ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].targetLayer[CurrentLayer], CurrentApp, CurrentLayer) : null;
    //request.CombinedSelectName = (request.GeoSelectName != null) || (request.FilterSelectName != null) ? toolkit.pgl_map.generateSelectionName("COM", ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].targetLayer[CurrentLayer], CurrentApp, CurrentLayer) : null;
    request.GeoSelectName = request.FilterSelectName = request.CombinedSelectName = null;

    caliper.map.RunMacro('BasicClass.SetTargetThMap', request, "MapService.config", "MapControl", toolkit.pgl_map.SetTargetThMap_response);

    //////////////caliper.map.RunMacro("BasicClass.RedrawSessionLL", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);


    //caliper.map.RunMacro("BasicClass.RedrawSession", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);
    

};

/*
toolkit.pgl_map.RedrawSessionLLResponse = function (response) {

    $.unblockUI();
    caliper.map.handler.onCompleteUpdateMap(response);
};
*/

toolkit.pgl_map.show_layerMenu = function (layers_arr1, on_or_off1, layers_arr2, on_or_off2) {

    var request = caliper.map.getRequest();
    var size = caliper.map.get_size();
    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

    request.ImageWidth = Math.round(size.width);
    request.ImageHeight = Math.round(size.height);
    request.MapScope = (typeof gisdk_response["MapScope"] == "string") ? gisdk_response["MapScope"] : caliper.map.map_scope;
    request.Command = "redraw";
    // gisdk_response.LayerStatus stores a collection of "Layer Name": { "Show": "On" or "Off" } , { "Max" , 1000000 } , { "Min" , 1 } , {"Type": layer_type } 


    var layer_status = gisdk_response.LayerStatus;

    layer_status = toolkit.pgl_map.set_layer_status(layers_arr1, on_or_off1, layer_status);

    if (layers_arr2 != null) {
        
        layer_status = toolkit.pgl_map.set_layer_status(layers_arr2, on_or_off2, layer_status);
    }

    request.LayerStatus = layer_status;

    //request.UI = null;
    request.UI = toolkit.regions.World.app_name;

    caliper.map.RunMacro("BasicClass.RedrawSession", request, "MapService.config", "MapControl", toolkit.pgl_map.on_show_layer);
    //caliper.map.RunMacro("MapService.RedrawMap", request, "MapService.config", "MapControl", toolkit.pgl_map.on_show_layer);


}
toolkit.pgl_map.update_layers_tree = function (layers_arr1, check_or_uncheck1, layers_arr2, check_or_uncheck2) {

    var is_checked1 = check_or_uncheck1 == 'check_node' ? false : true;
    is_checked_arr1 = new Array();
    for (i = 0; i < layers_arr1.length; i++) {
        onlyMark = true;
        var targetLayer = layers_arr1[i].replace(/ /g, "_");
        is_checked_arr1[i] = $('#tree_container').jstree('is_checked', targetLayer);
        $('#tree_container').jstree(check_or_uncheck1, targetLayer);
    }
    console.log("is_checked1", is_checked1);
    console.log("is_checked_arr1", is_checked_arr1);
    var index_arr1 = is_checked_arr1.indexOf(is_checked1);
    check_or_uncheck1 = check_or_uncheck1 == 'check_node' ? 'on' : 'off';

    if (layers_arr2 != null) {
        var is_checked2 = check_or_uncheck2 == 'check_node' ? false : true;
        is_checked_arr2 = new Array();
        for (i = 0; i < layers_arr2.length; i++) {
            onlyMark = true;
            var targetLayer = layers_arr2[i].replace(/ /g, "_");
            is_checked_arr2[i] = $('#tree_container').jstree('is_checked', targetLayer);
            $('#tree_container').jstree(check_or_uncheck2, targetLayer);
        }
        var index_arr2 = is_checked_arr2.indexOf(is_checked2);
        check_or_uncheck2 = check_or_uncheck2 == 'check_node' ? 'on' : 'off';
    }


    if (index_arr1 != -1) {

        toolkit.pgl_map.show_layerMenu(layers_arr1, check_or_uncheck1, layers_arr2, check_or_uncheck2);
    }
    else if (layers_arr2 != null) {

        if (index_arr2 != -1) {
            toolkit.pgl_map.show_layerMenu(layers_arr1, check_or_uncheck1, layers_arr2, check_or_uncheck2);
        }
    }



};

//var client_RS = client_RS || {};
toolkit.pgl_map.on_show_layerApp = function (response, result) {

    alert("This function is not in used at all");
    //alert(result);
    //toolkit.pgl_map.previous_app_layers_target = null;
    //toolkit.pgl_info.SelectionName = null;
    //toolkit.pgl_info.active_selections.splice(0, toolkit.pgl_info.active_selections.length);

    /*if (RS != null) {
        if (RS.RoutesSelectionName != null) {

            //var f;
            //f = document.listsform;
            list2 = document.getElementById('list2');

            for (var i = 0; i < list2.options.length; i++) {
                list2.options[i].selected = 0;
            };

            document.getElementById('excelSelect').selectedIndex = -1;
            RS.RoutesSelectionName = null;
            RS.StopSelectionName = null;
        }
    }*/ 


    if (response.rtvalue != null)
    {
        //PGL - Hebrew Support
        ///////////////////////////////////////////////////////////////////////
        pgl_json_response = caliper.get_json_string(response);

        //pgl_json_response_windows1255 = windows1255.decode(pgl_json_response);
        pgl_json_response_utf8 = decodeUtf8(pgl_json_response);

        //response_temp = fromJsonString(pgl_json_response_windows1255);
        response_temp = fromJsonString(pgl_json_response_utf8);
        ///////////////////////////////////////////////////////////////////////

        client_RS.fields = response_temp.rtvalue.RouteFields;
        client_RS.data = response_temp.rtvalue.RouteData;
        client_RS.routesCoords = {};

/*        
        routeID_index = RS.fields[0].indexOf("ROUTE_ID");
        routeName_index = RS.fields[0].indexOf("ROUTE_NAME"); 
        operator_index = RS.fields[0].indexOf("OPCODE"); 
        eshkol_index = RS.fields[0].indexOf("ESHKOLM");

        eshkol_arr = _.uniq(RS.data[0][eshkol_index]);        
        eshkolObj = [];
        if ((dict.dictionary["קווים"]["ESHKOLM"].hasvalues == 1) || (dict.dictionary["קווים"]["ESHKOLM"].hasvalues == 2)) {
            $.each(eshkol_arr, function (index, value) {

                for (i = 0; i < dict.dictionary["קווים"]["ESHKOLM"].values.length; i++) {
                    if (dict.dictionary["קווים"]["ESHKOLM"].values[i].value == value) {
                        //eshkol_arr[index] = dict.dictionary["קווים"]["ESHKOLM"].values[i].label;
                        eshkolObj.push({ "value": dict.dictionary["קווים"]["ESHKOLM"].values[i].value, "text": dict.dictionary["קווים"]["ESHKOLM"].values[i].label });
                        break;
                    }
                }

            });
        }
        eshkolObj.sort(function (a, b) { return (a.text.localeCompare(b.text) != -1) ? 1 : -1; });
        console.log("eshkolObjeshkolObjeshkolObjeshkolObjeshkolObjeshkolObjeshkolObjeshkolObj", eshkolObj);

        operator_arr = _.uniq(RS.data[0][operator_index]);
        operatorObj = [];
        if ((dict.dictionary["קווים"]["OPCODE"].hasvalues == 1) || (dict.dictionary["קווים"]["OPCODE"].hasvalues == 2)) {
            $.each(operator_arr, function (index, value) {

                for (i = 0; i < dict.dictionary["קווים"]["OPCODE"].values.length; i++) {
                    if (dict.dictionary["קווים"]["OPCODE"].values[i].value == value) {
                        //operator_arr[index] = dict.dictionary["קווים"]["OPCODE"].values[i].label;
                        operatorObj.push({ "value": dict.dictionary["קווים"]["OPCODE"].values[i].value , "text": dict.dictionary["קווים"]["OPCODE"].values[i].label});
                        break;
                    }
                }

            });
        }
        operatorObj.sort(function (a, b) { return (a.text.localeCompare(b.text) != -1) ? 1 : -1; });
        console.log("operatorObjoperatorObjoperatorObjoperatorObjoperatorObjoperatorObj", operatorObj);

        routeObj = $.map(RS.data[0][routeID_index], function (value , i) {
            return {
                "ROUTE_ID": value,
                "ROUTE_NAME": RS.data[0][routeName_index][i],
                "OPCODE": RS.data[0][operator_index][i],
                "ESHKOLM": RS.data[0][eshkol_index][i]
            };
        });
        console.log("routeObjrouteObjrouteObjrouteObjrouteObjrouteObjrouteObjrouteObjrouteObjrouteObj", routeObj);

        test_obj_arr = [];
        test_obj_arr.push({ "OPCODE": operatorObj[0].value }); //"OPCODE": operatorObj[0].value //"ESHKOLM": eshkolObj[0].value
        test_obj_arr.push({ "OPCODE": operatorObj[6].value });

        console.log("111111111111111111111111111111111111111111111", test_obj_arr);

        //all_res = {};
        all_res = [];
        $.each(test_obj_arr, function (i, item) {

            res = _.where(routeObj, item);
            //alert("hi");
            //console.log("resresresresresresresresresresresresresresresresresresresres", res);
            //all_res = $.extend({}, all_res, res);
            all_res = all_res.concat(res);
        });

        //res = _.where(routeObj, test_obj_arr[0]); //eshkolObj // operatorObj

        console.log("22222222222222222222222222222222222222222222", all_res);

        res1 = $.map(all_res, function (value, i) {

            return { "value": value["ESHKOLM"] }; //"ESHKOLM"//"OPCODE"

        });

        var res2 = [];
        $.each(res1, function (i, item1) {
            var exists = false;
            $.each(res2, function (j, item2) {
                if (item1["value"] == item2["value"]) { exists = true; }
            });
            if (exists == false && item1["value"] != "") {

                res3 = _.where(eshkolObj, item1); //eshkolObj // operatorObj
                res2.push(res3[0]);
            }
        });

        console.log("333333333333333333333333333333333333333333333", res2);

*/
        delete response.rtvalue;

        //console.log("RS.fieldsRS.fieldsRS.fieldsRS.fieldsRS.fieldsRS.fieldsRS.fieldsRS.fieldsRS.fieldsRS.fieldsRS.fields", RS.fields);
        //console.log("RS.dataRS.dataRS.dataRS.dataRS.dataRS.dataRS.dataRS.dataRS.dataRS.dataRS.dataRS.dataRS.dataRS.data", RS.data);

    }

    caliper.map.handler.onCompleteUpdateMap(response); // redraw the map image 
    
    
};

toolkit.pgl_map.setMap = function (map_id_arr, targetLayer) {

    var request = caliper.map.getRequest();
    var size = caliper.map.get_size();
    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

    request.ImageWidth = Math.round(size.width);
    request.ImageHeight = Math.round(size.height);
    //request.MapScope = (typeof gisdk_response["MapScope"] == "string") ? gisdk_response["MapScope"] : caliper.map.map_scope;
    request.Command = "redraw";

    var layer_status = gisdk_response.LayerStatus;

    /*var index_target_arr = 0; 
    if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].ThmapsGroups != null) {
      
        for (i = 0; i < ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].Thmaps.length; i++) {
            
            $.each(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].Thmaps[i], function (j, item) {

                var is_key;

                $.each(item, function (key, name) {
                    
                    is_key = false;

                    for (j = 0; j < map_id_arr.length; j++)
                    {
                        index = key.indexOf(map_id_arr[j]);
                        if (index != -1)
                        {
                            is_key = true; 
                        }
                        else
                        {
                            is_key = false;
                            break;
                        }

                    }

                    if (is_key)
                    {
                        index_target_arr = i;
                        return false; // is like break 
                    }                     
                    
                });

                if (is_key) return false; // is like break 

            });
        }

    }*/

    layer_status = toolkit.pgl_map.set_layer_status([targetLayer], "On", layer_status);

    request.LayerStatus = layer_status;
    //var request = caliper.map.getRequest();
    //request.Command = "redraw";
    request.UI = toolkit.regions.World.app_name;



    request.currentTarget = targetLayer;
    //////////////////request.targetArr = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].target;

    /*request.previousMapId = gisdk_response.ThmapsStatus[ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]].Thmaps != null ?
        gisdk_response.ThmapsStatus[ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]].Thmaps.slice() : null;*/

    //request.mapId = gisdk_response.ThmapsStatus[ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]].Thmaps = map_id_arr;
    request.mapId = map_id_arr;

    //console.log("gisdk_response.ThmapsStatusgisdk_response.ThmapsStatus00000000000000000000000000000000000", caliper_map_response.ThmapsStatus);

    //request.dirThmapscfg = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].dirThmapscfg;
    //request.dirThmapscfg = gisdk_response.ThmapsStatus[targetLayer].dirThmapscfg;

    request.GeoSelectName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.active[CurrentLayer];

    request.FilterSelectName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.preRecordSFound[CurrentLayer] != null ? toolkit.pgl_map.generateSelectionName("GFS", targetLayer, CurrentApp, CurrentLayer) : null;



    if ((request.GeoSelectName != null) || (request.FilterSelectName != null)) {
        request.CombinedSelectName = toolkit.pgl_map.generateSelectionName("COM", targetLayer, CurrentApp, CurrentLayer);
    }
    else {
        request.CombinedSelectName = null;
    }

    //request.AppID = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].ID;

    //////////////////request.multipleThematicMaps = is_multiple_thematicMaps; 


    var index = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer.indexOf(targetLayer);
    if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].initialShow[index] == 2) {
        request.autoScale = 1;
    }
    else {
        request.autoScale = 0;
    }

    request.MapScope = leafletUtil.calculateTranscadScope();
    request.crs = leafletUtil.crs;

    is_tc_redraw = true;

    request.ThmapsStatus[targetLayer].firsttime = 1;

    //caliper.map.RunMacro('BasicClass.SetTargetThMap', request, "MapService.config", "MapControl", toolkit.pgl_map.setMap_response);
    caliper.map.RunMacro('BasicClass.SetTargetThMap', request, "MapService.config", "MapControl", toolkit.pgl_map.SetTargetThMap_response);
    
};

/*
//toolkit.pgl_map.setMap_response = function (response, result) {
toolkit.pgl_map.setMap_response = function (response) {

  
    //PGL - Hebrew Support
    ///////////////////////////////////////////////////////////////////////
    //pgl_json_response = caliper.get_json_string(response);

    ////pgl_json_response_windows1255 = windows1255.decode(pgl_json_response);
    pgl_json_response_utf8 = decodeUtf8(pgl_json_response);

    //temp_response = fromJsonString(pgl_json_response_windows1255);
    temp_response = fromJsonString(pgl_json_response_utf8);
    ///////////////////////////////////////////////////////////////////////
   
    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
    gisdk_response.ThmapsStatus[ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]].Thmaps = response.Thmaps;
    gisdk_response.ThmapsStatus[ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]].ThmapsNames = response.ThmapsNames;
    
    caliper.map.handler.onCompleteUpdateMap(response); // redraw the map image 

    //alert("message: " + "\n" + response.Msg);
    //alert(result);
};
*/ 

toolkit.pgl_map.setOnAndClearMaps = function (targetLayerArr) {

    var request = caliper.map.getRequest();
    var size = caliper.map.get_size();
    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

    request.ImageWidth = Math.round(size.width);
    request.ImageHeight = Math.round(size.height);
    //request.MapScope = (typeof gisdk_response["MapScope"] == "string") ? gisdk_response["MapScope"] : caliper.map.map_scope;
    request.Command = "redraw";

    var layer_status = gisdk_response.LayerStatus;

    layer_status = toolkit.pgl_map.set_layer_status(targetLayerArr, "On", layer_status);

    request.LayerStatus = layer_status;
    request.UI = toolkit.regions.World.app_name;
    request.targetArr = targetLayerArr;

    request.autoScale = new Array();
    for (i = 0; i < targetLayerArr.length; i++) {
        //var index = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer.indexOf(targetLayerArr[0]);
        if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].initialShow[i] == 2) {
            request.autoScale.push(1);
        }
        else {
            request.autoScale.push(0);
        }

    }


    //ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]

    request.GeoSelectName = [];
    request.FilterSelectName = [];
    request.CombinedSelectName = [];

    for (i = 0; i < targetLayerArr.length; i++)
    {
        var app_index;
        var layer_index;
        var group_index = null;

        for (j = 0; j < ClassesObjArr[CurrentClass].AppsObjArr.length; j++)
        {
     
            for (k = 0; k < ClassesObjArr[CurrentClass].AppsObjArr[j].GroupsObjArr.length; k++)
            {

                layer_index = ClassesObjArr[CurrentClass].AppsObjArr[j].GroupsObjArr[k].targetLayer.indexOf(targetLayerArr[i]);
                if (layer_index != -1) {
                 
                    app_index = j;
                    group_index = k;

                    break;
                }

                if (group_index != null) {

                    break;
                }
            }

            
        }

        request.GeoSelectName[i] = ClassesObjArr[CurrentClass].AppsObjArr[app_index].GroupsObjArr[group_index].geoSet.active[layer_index];

        request.FilterSelectName[i] = ClassesObjArr[CurrentClass].AppsObjArr[app_index].GroupsObjArr[group_index].filterSet.preRecordSFound[layer_index] != null ? toolkit.pgl_map.generateSelectionName("GFS", targetLayerArr[i], app_index, layer_index) : null;

        if ((request.GeoSelectName[i] != null) || (request.FilterSelectName[i] != null)) {
            request.CombinedSelectName[i] = toolkit.pgl_map.generateSelectionName("COM", targetLayerArr[i], app_index, layer_index);
        }
        else {
            request.CombinedSelectName[i] = null;
        }    
    }

    request.MapScope = leafletUtil.calculateTranscadScope();
    request.crs = leafletUtil.crs;

    is_tc_redraw = true;

    caliper.map.RunMacro('BasicClass.ClearTargetThMaps', request, "MapService.config", "MapControl", toolkit.pgl_map.clearMap_response);
};

toolkit.pgl_map.clearMap_response = function (response) {

    /*
    //PGL - Hebrew Support
    ///////////////////////////////////////////////////////////////////////
    pgl_json_response = caliper.get_json_string(response);

    //pgl_json_response_windows1255 = windows1255.decode(pgl_json_response);
    pgl_json_response_utf8 = decodeUtf8(pgl_json_response);

    //temp_response = fromJsonString(pgl_json_response_windows1255);
    temp_response = fromJsonString(pgl_json_response_utf8);
    ///////////////////////////////////////////////////////////////////////

    //meanwhile it's ran only on one layer
    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
    gisdk_response.ThmapsStatus[ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]].Thmaps = null;
    gisdk_response.ThmapsStatus[ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]].ThmapsNames = null;
    */

    caliper.map.handler.onCompleteUpdateMap(response); // redraw the map image 

};

//THIS FUNCION NOT USE ANYMORE
toolkit.pgl_map.do_nothing = function () {
    
    /*jQuery(caliper.map.theme_map).unbind("click"); // avoid binding the event too many times
    jQuery(caliper.map.theme_map).unbind("mousedown"); // avoid binding the event too many times
    jQuery(caliper.map.theme_map).unbind("mousemove"); // avoid binding the event too many times
    jQuery(caliper.map.theme_map).unbind("mouseup"); // avoid binding the event too many times

    jQuery(caliper.map.theme_map).on("click", caliper.map.onMouseUp);
    jQuery(caliper.map.theme_map).on("mousedown", caliper.map.onMouseDown);
    jQuery(caliper.map.theme_map).on("mousemove", caliper.map.onMouseMove);
    jQuery(caliper.map.theme_map).on("mouseup", caliper.map.onMouseUp);*/

    //PGL - add this block code and erase it because it doesn't work in IE 10 problem of not clearing the selection.
    /*
    flag_imgAreaSelect = 0;

    // click an drag to draw a rectangle
    jQuery(caliper.map.theme_map).imgAreaSelect({
        "handles": true,
        "parent": "body",
        "onSelectEnd": caliper.map.onSelectEnd
    }); 
    */


    /*caliper.map.selectButton("default");*/

};

/*toolkit.pgl_map.stop_info = function () {

    
    jQuery(caliper.map.theme_map).unbind("click"); // avoid binding the event too many times
    jQuery(caliper.map.theme_map).unbind("mousedown"); // avoid binding the event too many times
    jQuery(caliper.map.theme_map).unbind("mousemove"); // avoid binding the event too many times
    jQuery(caliper.map.theme_map).unbind("mouseup"); // avoid binding the event too many times

    jQuery(caliper.map.theme_map).on("click", caliper.map.onMouseUp);
    jQuery(caliper.map.theme_map).on("mousedown", caliper.map.onMouseDown);
    jQuery(caliper.map.theme_map).on("mousemove", caliper.map.onMouseMove);
    jQuery(caliper.map.theme_map).on("mouseup", caliper.map.onMouseUp);
    
    */
    //PGL - add this block code and erase it because it doesn't work in IE 10 problem of not clearing the selection.
    /*
    flag_imgAreaSelect = 0;

    // click an drag to draw a rectangle
    jQuery(caliper.map.theme_map).imgAreaSelect({
        "handles": true,
        "parent": "body",
        "onSelectEnd": caliper.map.onSelectEnd
    });
    */
    /*
    /caliper.map.selectButton("stop_info");

    getStopInfoByPixels();

}*/

var eventInstance = 0; /// negative or positive
var stopEvent = 0;
//var is_measureonMousewheel = 0; 

toolkit.pgl_map.onMousewheel = function (event) {

    var pos = caliper.map.getEventPosition(event);
    caliper.map.event_x = pos.left;
    caliper.map.event_y = pos.top;

    if (!stopEvent) {
        stopEvent = 1;

        setTimeout(function () { toolkit.pgl_map.upMousewheel(); }, 500);
    }


    eventInstance += event.deltaY;


}

toolkit.pgl_map.upMousewheel = function () {
    var currTool = caliper.gisdk.ButtonController.currentTool;
    var id_button = currTool.button.attr("id");
    var command_button = currTool.button.attr("gisdk_command");

    var visibleElements = null;
    if ((command_button == "RSSelection_by_point") || (command_button == "RSSelection") || (command_button == "RS_selectAreaByClick")) {

        visibleElements = $('.RSSelectionOptions:visible');      
    }
    

    /*
    if (eventInstance > 0)//zoomout
    {
        temp = caliper.gisdk.ButtonController.getButton("gisdk_zmout_button");
        temp.mouseDown();

        if (eventInstance > 6) {
            eventInstance = 6;
        }

    }
    else//zoomin
    {
        temp = caliper.gisdk.ButtonController.getButton("gisdk_zmin_button");
        temp.mouseDown();

        //var image_pos = jQuery("#theme_map").offset();
        //left_image = image_pos.left; 
        //top_image = image_pos.top; 
        if (eventInstance < -5)
        {
            eventInstance = -5; 
        }

        width_rect = jQuery("#theme_map").width() - (eventInstance * (-1) * Math.round(jQuery("#theme_map").width() / 6));
        height_rect = jQuery("#theme_map").height() - (eventInstance * (-1) * Math.round(jQuery("#theme_map").height() / 6));

        //fix rectangle center x 
        if ((caliper.map.event_x - width_rect / 2) < 0)
        {
            caliper.map.event_x = width_rect / 2; 
        }
        else if ((caliper.map.event_x + width_rect / 2) > jQuery("#theme_map").width()) {
            caliper.map.event_x = jQuery("#theme_map").width() - (width_rect / 2);
        }

        //fix rectangle center y
        if ((caliper.map.event_y - height_rect / 2) < 0)
        {
            caliper.map.event_y = height_rect / 2; 
        }
        else if ((caliper.map.event_y + height_rect / 2) > jQuery("#theme_map").height()) {
            caliper.map.event_y = jQuery("#theme_map").height() - (height_rect / 2);
        }

        // rectangle scope defined as "top_left_x|top_left_y|width|height"
        caliper.map.shapeRect = "" + (caliper.map.event_x - width_rect / 2).toFixed() + "|" + (caliper.map.event_y - height_rect / 2).toFixed() + "|" +
                                     width_rect + "|" + height_rect;
        

        // pan-shifting values, in the format of "shift_x|shift_y"
        caliper.map.shapePan = null;

        caliper.map.event_x = caliper.map.event_x.toFixed();//rectangle center x
        caliper.map.event_y = caliper.map.event_y.toFixed(); //rectangle center y 
    }

    */

    if (eventInstance < 0)//zoomout
    {
        temp = caliper.gisdk.ButtonController.getButton("gisdk_zmout_button");
        temp.mouseDown();

        if (eventInstance < -6) {
            eventInstance = 6;
        }
        else {
            eventInstance *= -1;
        }

    }
    else//zoomin
    {
        temp = caliper.gisdk.ButtonController.getButton("gisdk_zmin_button");
        temp.mouseDown();

        //var image_pos = jQuery("#theme_map").offset();
        //left_image = image_pos.left; 
        //top_image = image_pos.top; 
        if (eventInstance > 5) {
            eventInstance = 5;
        }

        width_rect = jQuery("#theme_map").width() - (eventInstance * Math.round(jQuery("#theme_map").width() / 6));
        height_rect = jQuery("#theme_map").height() - (eventInstance * Math.round(jQuery("#theme_map").height() / 6));

        //fix rectangle center x 
        if ((caliper.map.event_x - width_rect / 2) < 0) {
            caliper.map.event_x = width_rect / 2;
        }
        else if ((caliper.map.event_x + width_rect / 2) > jQuery("#theme_map").width()) {
            caliper.map.event_x = jQuery("#theme_map").width() - (width_rect / 2);
        }

        //fix rectangle center y
        if ((caliper.map.event_y - height_rect / 2) < 0) {
            caliper.map.event_y = height_rect / 2;
        }
        else if ((caliper.map.event_y + height_rect / 2) > jQuery("#theme_map").height()) {
            caliper.map.event_y = jQuery("#theme_map").height() - (height_rect / 2);
        }

        // rectangle scope defined as "top_left_x|top_left_y|width|height"
        caliper.map.shapeRect = "" + (caliper.map.event_x - width_rect / 2).toFixed() + "|" + (caliper.map.event_y - height_rect / 2).toFixed() + "|" +
                                     width_rect + "|" + height_rect;

        // pan-shifting values, in the format of "shift_x|shift_y"
        caliper.map.shapePan = null;

        caliper.map.event_x = caliper.map.event_x.toFixed();//rectangle center x
        caliper.map.event_y = caliper.map.event_y.toFixed(); //rectangle center y 

    }

    caliper.map.clickImageHandler({ Command: caliper.map.command });


    /*if ((id_button == "gisdk_pan_button") && (is_measureonMousewheel))
    {
        temp = caliper.gisdk.ButtonController.getButton("gisdk_measure_button");
        temp.mouseDown();
    }
    else*/


    temp = caliper.gisdk.ButtonController.getButton(id_button);
    temp.mouseDown();

    if (visibleElements != null) {

        $(visibleElements[0]).show();
    }
   
    stopEvent = 0;
}


toolkit.pgl_map.measuring = function () {


    /*
    jQuery(caliper.map.theme_map).unbind("click"); // avoid binding the event too many times
    jQuery(caliper.map.theme_map).unbind("mousedown"); // avoid binding the event too many times
    jQuery(caliper.map.theme_map).unbind("mousemove"); // avoid binding the event too many times
    jQuery(caliper.map.theme_map).unbind("mouseup"); // avoid binding the event too many times
   
    jQuery(caliper.map.theme_map).on("click", caliper.map.onMouseUp);
    jQuery(caliper.map.theme_map).on("mousedown", caliper.map.onMouseDown);
    jQuery(caliper.map.theme_map).on("mousemove", caliper.map.onMouseMove);
    jQuery(caliper.map.theme_map).on("mouseup", caliper.map.onMouseUp);

     caliper.map.selectButton("measuring");
    */

    caliper.map.command = 'measuring';
    caliper.map.clickImageHandler({ Command: caliper.map.command });
    return false;


};

toolkit.pgl_map.selection = function () {

    caliper.map.command = 'selection';
    caliper.map.clickImageHandler({ Command: caliper.map.command });
    return false;

};

toolkit.pgl_map.RSSelection = function () {

    caliper.map.command = 'RSSelection';
    //caliper.map.clickImageHandler({ Command: caliper.map.command }); //not necessary at all
    return false;

};

toolkit.pgl_map.flowSelection = function () {


    caliper.map.command = 'flowSelection';
    //caliper.map.clickImageHandler({ Command: caliper.map.command }); //not necessary at all
    return false;


};

toolkit.pgl_map.popupMap = function () {

    caliper.map.command = 'popup';
    caliper.map.clickImageHandler({ Command: caliper.map.command });
    return false;

};

toolkit.pgl_map.clickOnMapPos = null;
toolkit.pgl_map.clickOnMap = function () {

    caliper.map.command = 'clickOnMap';
    caliper.map.clickImageHandler({ Command: caliper.map.command });
    return false;

};


toolkit.pgl_map.unbindingCanvasEvents = function () {

    selectionCanvas.removeEventListener('click', shapeMouseClicking_flow, false);
    selectionCanvas.removeEventListener("mousemove", shapeMouseMoving_flow, false);
    selectionCanvas.removeEventListener("dblclick", shapeMouseDblclicking_flow, false);

    selectionCanvas.removeEventListener('click', shapeMouseClicking_RS, false);
    selectionCanvas.removeEventListener("mousemove", shapeMouseMoving_RS, false);
    selectionCanvas.removeEventListener("dblclick", shapeMouseDblclicking_RS, false);

    selectionCanvas.removeEventListener('mousedown', deleteShapeMousedown, false);
    selectionCanvas.removeEventListener('click', shapeMouseClicking, false);
    selectionCanvas.removeEventListener("mousemove", shapeMouseMoving, false);
    selectionCanvas.removeEventListener("dblclick", shapeMouseDblclicking, false);

    selectionCanvas.removeEventListener('mousedown', startCircle, false);
    selectionCanvas.removeEventListener('mousemove', circleMouseMoving, false);
    selectionCanvas.removeEventListener('mouseup', endCircle, false);

    /*
    measuringCanvas.removeEventListener('mousedown', deleteByMeasureMousedown, false);
    measuringCanvas.removeEventListener('click', measureMouseClicking, false);
    measuringCanvas.removeEventListener("mousemove", measureMouseMoving, false);
    measuringCanvas.removeEventListener("dblclick", measureMouseDblclicking, false);
    */ 

    selectionCanvas.removeEventListener('mousedown', startCircle_RS, false);
    selectionCanvas.removeEventListener('mousemove', circleMouseMoving_RS, false);
    selectionCanvas.removeEventListener('mouseup', endCircle_RS, false);


    selectionCanvas.removeEventListener('click', station_countsControl_info, false);
    selectionCanvas.removeEventListener('click', station_countsControl_create_chart, false);
    selectionCanvas.removeEventListener('click', toolkit.pgl_info.my_click_on_map, false);

    selectionCanvas.removeEventListener('click', GetMultiInfo, false);

    selectionCanvas.removeEventListener('click', selectByPoint, false);
    selectionCanvas.removeEventListener('click', selectAreaByClick, false);

    selectionCanvas.removeEventListener('click', celSelectToAreaByClick, false);
    selectionCanvas.removeEventListener('click', celSelectFromAreaByClick, false);

    selectionCanvas.removeEventListener('click', getStopInfoByPixels, false);

    selectionCanvas.removeEventListener('click', setRSLinkSelection, false);
    selectionCanvas.removeEventListener('click', setRSInstitutionSelection, false);
    selectionCanvas.removeEventListener('click', RS_selectAreaByClick, false);

    selectionCanvas.removeEventListener('click', Madad_selectAreaByClick, false);

    selectionCanvas.removeEventListener('click', toolkit.pgl_map.SelectBootstrapTableRows, false);
    
};

toolkit.pgl_map.generateSelectionName = function (prefix, layer_name, app_index, layer_index) {

    var char_sum = 0;

    for (var i = 0; i < layer_name.length; i++) {
        char_sum += layer_name.charCodeAt(i);
    }

    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

    return prefix + char_sum + gisdk_response.UserID + app_index + layer_index;
};


toolkit.pgl_map.generateRecordsBootstrapTable = function (fields, data) {

    layerName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];

    dataRecords = [];

    for (w = 0; w < data.length; w++) {

        dataObj = [];

        for (var j = 0; j < data[w][0].length; j++) {
            dataObj[j] = {};

            for (var k = 0; k < fields[w].length; k++) {

                //dataObj[j][dict.dictionary[layerName][fields[w][k]].name] = data[w][k][j];

                if ((dict.dictionary[layerName][fields[w][k]].hasvalues == 1) || (dict.dictionary[layerName][fields[w][k]].hasvalues == 2)) {

                    for (var h = 0; h < dict.dictionary[layerName][fields[w][k]].values.length; h++) {

                        if (dict.dictionary[layerName][fields[w][k]].values[h].value == data[w][k][j]) {
                            dataObj[j][dict.dictionary[layerName][fields[w][k]].name.replace(/,/g, " ")] = dict.dictionary[layerName][fields[w][k]].values[h].label; //.replace(/"/g, "\"").replace(/[\\]/g, "\\\\")
                            break;
                        }

                    }

                }
                else {
                    dataObj[j][dict.dictionary[layerName][fields[w][k]].name.replace(/,/g, " ")] = data[w][k][j]; //.replace(/"/g, "\"").replace(/[\\]/g, "\\\\")
                }

            }
        }



        dataRecords[w] = dataObj.slice();

    }

    return dataRecords;
};


toolkit.pgl_map.setBootstrapTableStructure = function () {

    layerName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];

    visibleDetailFormatter = {};

    tableFields = $.map(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoTable[CurrentLayer].tableFields, function (value, key) {

        if ((key != "radio") && (key != "checkbox") && (key != "ID") && (key != "ROUTE_ID")) {
            value.title = value.field = dict.dictionary[layerName][key].name;

            value.visible = value.visible == null ? true : value.visible;
            //value.turnedOff = value.turnedOff == null ? false : value.turnedOff;
            //if (!value.turnedOff) {
            if (!value.visible) {

                value.forceExport = true;
                visibleDetailFormatter[dict.dictionary[layerName][key].name] = [true, key];
            }
            else {

                visibleDetailFormatter[dict.dictionary[layerName][key].name] = [false, key];
            }
            //}
            /*else {

                visibleDetailFormatter[dict.dictionary[layerName][key].name] = false;
            }*/
        }

        else if ((key != "ID") && (key != "ROUTE_ID")) {
            value = {};
            value[key] = true;
            value.field = key; //value.field = "state";



        }
        else {

            visibleDetailFormatter[dict.dictionary[layerName][key].name] = [false, key];
        }
         
        return value;
    });


    return [tableFields, visibleDetailFormatter]; 

};

toolkit.pgl_map.setRouteBootstrapTableStructure = function () {

    layerName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];
    tableFieldsArr = [];
    visibleDetailFormatterArr = [];
    tableDataArr = [];

    for (w = 0; w < ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoRouteTable[CurrentLayer].tableFields.length; w++) {

        visibleDetailFormatter = {};

        tableFields = $.map(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoRouteTable[CurrentLayer].tableFields[w], function (value, key) {

            if ((key != "radio") && (key != "checkbox")) {
                value.title = value.field = dict.dictionary[layerName][key].name;

                value.visible = value.visible == null ? true : value.visible;
                //value.turnedOff = value.turnedOff == null ? false : value.turnedOff;
                //if (!value.turnedOff) {
                    if (!value.visible) {

                        value.forceExport = true;
                        visibleDetailFormatter[dict.dictionary[layerName][key].name] = [true, key];
                    }
                    else {

                        visibleDetailFormatter[dict.dictionary[layerName][key].name] = [false, key];
                    }
                //}
                /*else {

                    visibleDetailFormatter[dict.dictionary[layerName][key].name] = false;
                }*/ 
            }
            else {
                value = {};
                value[key] = true; 
                value.field = key; //value.field = "state";


            }
            return value;
        });

        tableFieldsArr[w] = tableFields.slice();

        visibleDetailFormatterArr[w] = $.extend(true, {}, visibleDetailFormatter);

        tableDataArr[w] = [];

    }

    //console.log("tableFieldsArrtableFieldsArr", tableFieldsArr);
    //console.log("visibleDetailFormatterArrvisibleDetailFormatterArr", visibleDetailFormatterArr);
    //console.log("tableDataArrtableDataArr", tableDataArr);

    return [tableFieldsArr, visibleDetailFormatterArr, tableDataArr];
  


};


toolkit.pgl_map.createBootstrapTable = function (tableData, tableColumns, tableType) {

    //layerName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];

    //previous_height = 116;

    if ($("#bootstrap-table-warp").is(':visible')) {
    //if ($(".bootstrap-table").length) {



        //onlyMark_BT_uncheckbox = true;
        $("#bootstrap-table-tamplate").bootstrapTable('uncheckAll');

        //previous_height = $(".fixed-table-container.fixed-height").height() + 36; //fixed-table-toolbar = 36
        $("#bootstrap-table-tamplate").bootstrapTable('destroy');
        $("#bootstrap-table-tamplate").html("");

        $("#RS_emphasize_route").prop('disabled', false);
        $("#RS_emphasize_route").css({ 'opacity': 1, 'cursor': 'pointer' });

        $("#bootstrap-table-warp").hide(); //$("#bootstrap-route-table-warp").css({ 'display':'none'});
        $("#bootstrap-table-warp").css({ "height": "auto"});

        $("#view_toolbox, #mapViewMenu").css({ "bottom": "25px" });

        jQuery("#legend_window").css("top", window.innerHeight - $("#legend_window").height() - 28 - 12); //footer height = 28 // padding-bottom = 12

    }

    if (tableData.length > 0) {

        //var side_menu_width = $('.menu-body', '.menu-item.active').offset() == null ? 0 : $(window).width() - $('.menu-body', '.menu-item.active').offset().left;
        var side_menu_width = $("#slide_menus_panel").is(":visible") ? $("#slide_menus_panel").outerWidth(true) : 0;

        $("#bootstrap-table-warp").css({ 'width': ($(window).width() - side_menu_width) + 'px' }).show();

        //var checkboxHeader_flag = true;

    
        $("#bootstrap-table-tamplate").bootstrapTable({

            data: tableData,

            pagination: true, // Enables pagination
            pageSize: 1000, // Number of rows per page
            pageList: [], // Disables the dropdown for selecting page size
            locale: 'he-IL', // Sets the table language to Hebrew
            paginationPagesBySide: 1, // Number of page buttons to show on each side of the active page
            showFirstLastButtons: true, // Shows "First" and "Last" navigation buttons

            columns: tableColumns,

            toolbar: "#toolbar",
            height: 155, // Sets the total height of the table (including header, body, and pagination)
            sortable: true,
            toggle: "#bootstrap-table-tamplate",

            checkboxHeader: false,

            detailView: true,
            detailViewIcon: true,
            detailViewByClick: false,
            detailFormatter: toolkit.pgl_map.createDetailFormatter,

            showExport: true,
            exportTypes: ['csv', 'excel'],
            exportOptions: {
                fileName: ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoTable[CurrentLayer].tableTitle,
                ignoreColumn: [0],
                rtl: true

            },

            onExpandRow: function (index, row, $detail) {

                //$("#bootstrap-table-tamplate").bootstrapTable('collapseAllRows');
                //$("#bootstrap-table-tamplate").bootstrapTable('expandRow', index);
                //$("#bootstrap-table-tamplate").bootstrapTable('toggleDetailView', index);
            }

        });

        $('.fixed-table-toolbar')
            /*
            .append("<div style='position: relative; top: 2px; display: inline-block; width: 36px; height: 19px; text-align: center; background-color: #6c757d; border-radius: 5px; border: 1px #6c757d; cursor: pointer; margin: 0 5px 0 0;' onclick='toolkit.pgl_map.switchBootstrapTable(tableDataArr, tableFieldsArr, &quot;" + selectionTitle.toString() + "&quot;);'" +
                " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#575a5f&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#6c757d&apos;})'><img src='/icons/swap-table.png' style='width:16px; height:15px; position:relative; top:2px;' /> </div>")
    
            .append("<div id='RS_schedule_report' title = 'יציאות' style = 'position: relative; top: 2px; display: inline-block; width: 36px; height: 19px; text-align: center; background-color: #6c757d; border-radius: 5px; border: 1px #6c757d; cursor: pointer; margin: 0 5px 0 0;' onclick='toolkit.pgl_map.StatisticsBootstrapTableRows(this.id);'" +
                " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#575a5f&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#6c757d&apos;})'><img src='/icons/graph-route.png' style='width:16px; height:15px; position:relative; top:2px;' /> </div>")
    
            .append("<div id='RS_emphasize_route' title='הדגש' style='position: relative; top: 2px; display: inline-block; width: 36px; height: 19px; text-align: center; background-color: #6c757d; border-radius: 5px; border: 1px #6c757d; cursor: pointer; margin: 0 5px 0 0;' onclick='toolkit.pgl_map.EmphasizeBootstrapTableRows();'" +
                " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#575a5f&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#6c757d&apos;})'><img src='/icons/mark-route.png' style='width:16px; height:15px; position:relative; top:2px;' /> </div>")
    
            .append("<div style='position: relative; top: 2px; display: inline-block; width: 36px; height: 19px; margin: 0 5px 0 0;'><div style='width:16px; height:15px; position:relative; top:2px; display:inline-block;'></div></div>")
    
            .append("<div title = 'התמקד' style = 'position: relative; top: 2px; display: inline-block; width: 36px; height: 19px; text-align: center; background-color: #6c757d; border-radius: 5px; border: 1px #6c757d; cursor: pointer; margin: 0 5px 0 0;' onclick='toolkit.pgl_map.ZoomBootstrapTableRows()'" +
                " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#575a5f&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#6c757d&apos;})'><img src='/icons/zoom-route.png' style='width:16px; height:15px; position:relative; top:2px;' /> </div>")
    
            .append("<div title = 'מחק' style = 'position: relative; top: 2px; display: inline-block; width: 36px; height: 19px; text-align: center; background-color: #6c757d; border-radius: 5px; border: 1px #6c757d; cursor: pointer; margin: 0 5px 0 0;' onclick='toolkit.pgl_map.RemoveEmphasizeBootstrapTableRows();'" +
                " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#575a5f&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#6c757d&apos;})'><img src='/icons/eraser-route.png' style='width:16px; height:15px; position:relative; top:2px;' /> </div>")
                */

            .append("<div style='display: inline-block; width:" + ($(window).width() - side_menu_width - 38 -24 -10 - 10) + "px; text-align: right; position: relative; top:6px;'><span style='display: inline-block; padding: 0 10px 0 0; font-size: 15px; font-weight: bold; color: #565d64;'><span>תוצאות חיפוש</span> : <span>שכבה</span> (<span>0</span>)</span></div>")

            .append("<div style='position: relative; top: 4px; display: inline-block; width: 24px; height: 24px; text-align: center; background-color: #565656; border-radius: 5px; border: 1px #6c757d; cursor: pointer; ' onclick='toolkit.pgl_map.toggleBootstrapTable(this);'" +
                " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#3e3e3e&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#565656&apos;})'><img src='/icons/table-down-new.png' style='position:relative; top:5px;'/> </div>");


        switch (tableType) {

            case 0:
                selectionTitle = "כל השאילתות";
                break;
            case 1:
                selectionTitle = "שאילתת מיקום";
                break;
            case 2:
                selectionTitle = "שאילתת סינון";
                break;
            case 3:
                //selectionTitle = "שאילתה משולבת";
                selectionTitle = "שאילתה";
                break;
        }
        ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoTable[CurrentLayer].tableType = tableType;


        $(".fixed-table-toolbar").children("div").eq(2).children("span").eq(0).children("span").eq(0).text(selectionTitle);
        $(".fixed-table-toolbar").children("div").eq(2).children("span").eq(0).children("span").eq(1).text(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoTable[CurrentLayer].tableTitle);
        $(".fixed-table-toolbar").children("div").eq(2).children("span").eq(0).children("span").eq(2).text(tableData.length);

        $("#bootstrap-table-warp").css({ top: window.innerHeight - ($(".fixed-table-container.fixed-height").height() + (36 + 31 + 39 + 28)) });

      
        //reset selected rows 
        /*
        onlyMark_BT_uncheckbox = true;
        $("#bootstrap-table-tamplate").bootstrapTable('uncheckAll');
        $("#bootstrap-table-tamplate tr").removeClass("selected");
        */

        myleft = ($('#slide_menus_panel').is(':visible')) ? $(window).width() - $('#slide_menus_panel').outerWidth(true) : null;

        mytop = window.innerHeight - $("#bootstrap-table-warp").height() - 12; // padding-bottom = 12

        caliper.map.draw_legend({ 'url': caliper_map_response.LegendFile, 'scope': caliper_map_response.MapScope, 'menuOffset': { left: myleft }, "tableOffset": { top: mytop } });
       

        $("#view_toolbox, #mapViewMenu").css({ "bottom": $("#bootstrap-table-warp").height() + 28 }); //footer height = 28 

        //$("#view_toolbox, #mapViewMenu").css({ "bottom": 116 + 12 + 23 + 28 }); //margin bottom view_toolbox = 12  paddifooter height = 28  fix header table height = 23
    }

   


};


toolkit.pgl_map.getBootstrapTableData = function (recordsID, geoDataRecords, filterDataRecords) {

    var dataRecordsArr = []; 

    var active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]; 

    var id_name = dict.dictionary[active_layer][ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoTable[CurrentLayer].fields[0]].name; 

    for (i = 0; i < recordsID.length; i++) {

        obj = {};
        obj[id_name] = recordsID[i];

        var item = _.findWhere(geoDataRecords, obj);

        if (item == null) {

            item = _.findWhere(filterDataRecords, obj);
        }

        if (item != null) {

            dataRecordsArr.push(item);
        } 
    }

    return dataRecordsArr; 

};

toolkit.pgl_map.createRouteBootstrapTable = function (recordsID, tableDataArr, keyArr, dataRecords, tableFieldsArr, selectionTitle) {


    //console.log("------------------------------------------", recordsID);
    //console.log("------------------------------------------", tableDataArr);
    //console.log("------------------------------------------", dataRecords);
    //console.log("------------------------------------------", tableFieldsArr);


    layerName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];

    tableTitles = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoRouteTable[CurrentLayer].tableTitles;

  
    previous_height = 116;
    //if ($(".bootstrap-table").length) {
    if ($("#bootstrap-route-table-warp").is(':visible')) {


        onlyMark_BT_uncheckbox = true;
        $("#bootstrap-route-table-tamplate").bootstrapTable('uncheckAll');

        previous_height = $(".fixed-table-container.fixed-height").height() + 36; //fixed-table-toolbar = 36
        $("#bootstrap-route-table-tamplate").bootstrapTable('destroy');
        $("#bootstrap-route-table-tamplate").html("");


        //removeClassFromCanvasSelections('RSTableSelectedRows');        
        //client_RS.canvasSelectedRows = [];
        $("#RS_emphasize_route").prop('disabled', false);
        $("#RS_emphasize_route").css({ 'opacity': 1, 'cursor': 'pointer' });


        $("#bootstrap-route-table-warp").hide();
        $("#bootstrap-route-table-warp").css({ "height": "auto" });

        $("#view_toolbox, #mapViewMenu").css({ "bottom": "25px" });
        jQuery("#legend_window").css("top", window.innerHeight - $("#legend_window").height() - 28 - 12); //footer height = 28 // padding-bottom = 12
    }



    for (i = 0; i < tableDataArr.length; i++) {

        tableDataArr[i].splice(0, tableDataArr[i].length); //clean array
    }

    if (recordsID != null) {
        if (recordsID.length > 0) {
            unionArr = [];

            for (i = 0; i < recordsID.length; i++) {
                obj = {};
                obj[dict.dictionary[layerName][keyArr[0]].name] = recordsID[i];

                var item = _.findWhere(dataRecords[0], obj);
                tableDataArr[0].push(item);
                unionArr.push(item[dict.dictionary[layerName][keyArr[1]].name]);
            }


            unionArr = _.uniq(unionArr);



            for (i = 0; i < unionArr.length; i++) {

                obj = {};
                obj[dict.dictionary[layerName][keyArr[1]].name] = unionArr[i];


                tableDataArr[1].push(_.findWhere(dataRecords[1], obj));

            }

            //var side_menu_width = $('.menu-body', '.menu-item.active').offset() == null ? 0 : $(window).width() - $('.menu-body', '.menu-item.active').offset().left;
            var side_menu_width = $("#slide_menus_panel").is(":visible") ? $("#slide_menus_panel").outerWidth(true) : 0;

            $("#bootstrap-route-table-warp").css({ 'width': ($(window).width() - side_menu_width) + 'px' }).show();

            var checkboxHeader_flag = true;
            //if (tableDataArr[0].length > 30) { checkboxHeader_flag = false; }

            //console.log("tableDataArrtableDataArrtableDataArrtableDataArr", tableDataArr);
            //console.log("tableFieldsArrtableFieldsArrtableFieldsArrtableFieldsArr", tableFieldsArr);

            $("#bootstrap-route-table-tamplate").bootstrapTable({

                data: tableDataArr[client_RS.currentTable],
                columns: tableFieldsArr[client_RS.currentTable],

                toolbar: "#toolbar",                                       
                height: previous_height,
                sortable: true,
                toggle: "#bootstrap-route-table-tamplate",

                checkboxHeader: checkboxHeader_flag,

                detailView: true,
                detailViewIcon: true,
                detailViewByClick: true,
                detailFormatter: toolkit.pgl_map.createRouteDetailFormatter,

                showExport: true,
                exportTypes: ['csv', 'excel'],
                exportOptions: {
                    fileName: tableTitles[client_RS.currentTable],
                    ignoreColumn: [0],
                    rtl: true

                },

                onExpandRow: function (index, row, $detail) {
                    
                    $("#bootstrap-route-table-tamplate").find('.detail-view').each(function () {
                        if (!$(this).is($detail.parent())) {
                            $(this).prev().find('.detail-icon').click();
                        }
                    });
                    $("#bootstrap-route-table-tamplate").bootstrapTable('scrollTo', { unit: 'rows', value: index });
                    
                }

            });

            $('.fixed-table-toolbar').before("<div class='title-fixed-table-toolbar'><div style='display: inline-block; width:" + ($(window).width() - side_menu_width - 24 - 10 - 10) + "px; text-align: right; position: relative; top:1px;'><span style='display: inline-block; color: #1d1d1b;'><span style='font-size: 18px;'>תוצאות חיפוש</span> : <span>שכבה</span> (<span>0</span>)</span></div></div>"); 

            /*
            $('.title-fixed-table-toolbar').append("<div id='toggleBTbutton' style='position: relative; top: -2px; display: inline-block; width: 24px; height: 24px; text-align: center; background-color: #6c757d; border-radius: 5px; border: 1px #6c757d; cursor: pointer; ' onclick='toolkit.pgl_map.toggleBootstrapTable(this);'" +
                " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#575a5f&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#6c757d&apos;})'><img src='/icons/table-down.png' style='width:11px; height:11px; position:relative; padding: 4px 0 0 0;' /> </div>");
            */
            $('.title-fixed-table-toolbar').append("<div id='toggleBTbutton' style='position: relative; top: -2px; display: inline-block; width: 24px; height: 24px; text-align: center; background-color: #565656; border-radius: 5px; cursor: pointer; ' onclick='toolkit.pgl_map.toggleBootstrapTable(this);'" +
                " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#3e3e3e&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#565656&apos;})'>" +
                "<img src='/icons/table-down-new.png' style='position:relative; top:4px;'/> </div>");


            $('.fixed-table-toolbar .columns.columns-right.btn-group.float-right')

                .before("<div class='BTbuttonRightSide' style='display: inline-block; float: inline-start; position:relative; top:4px;'></div>")
                //.after("<div class='BTbuttonLeftSide'style='display: inline-block; float: inline-end; position:relative; top:4px;'></div>");
                .after("<div class='BTbuttonLeftSide'style='display: inline-block; height: 24px; float:none; position:relative; top:4px; padding: 0 74px 0 0; border-right: 1px solid #CACACA;'></div>");

            $('.fixed-table-toolbar .BTbuttonRightSide')

                .append("<div style='display: inline-block; width: 69px; height: 24px; background-color: #e1f6ff; border-radius: 5px; cursor: pointer;' onclick='toolkit.pgl_map.switchBootstrapTable(tableDataArr, tableFieldsArr, &quot;" + selectionTitle.toString() + "&quot;);'" +
                    " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#c2e4f4&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#e1f6ff&apos;})'>" +
                    "<svg style='position:relative; top:4px; right:4px;' width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M10.7434 13.476L14.2852 9.47598H2.28516M14.2852 6.76161H2.28516L5.61849 3.42828' stroke='#216490' stroke-width='1.2' stroke-miterlimit='10' stroke-linecap='round' stroke-linejoin='round' /></svg>" +
                    "<span style='font-family: Assistant-SemiBold; font-size: 14px; letter-spacing: 0.57px; color: #216490; position: relative; right: 7px; top: 1px;'>חלופות</span>" +
                    "</div>")

                .append("<div id='RS_schedule_wrapper' style='display: inline-block;' title = 'לו&quot;ז שבועי'> <div id='RS_schedule_download' style = 'display: inline-block; width: 88px; height: 24px; background-color: #e1f6ff; border-radius: 5px; cursor: pointer; margin: 0 4px 0 0;' onclick='if (client_RS.canvasSelectedRows.length == 1) { window[&quot;CreateFullWeeklyScheduleReport&quot;](); }'" +
                    " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#c2e4f4&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#e1f6ff&apos;})'>" +
                    "<svg style='position:relative; top:4px; right:4px;' width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M1.33398 5.86665V11.4666C1.33398 12.5868 1.33398 13.1468 1.56408 13.5746C1.76648 13.951 2.08944 14.2569 2.48667 14.4487C2.93826 14.6666 3.52943 14.6666 4.71176 14.6666L9.66732 14.6665M1.33398 5.86665C1.33398 4.74654 1.33398 4.18649 1.56408 3.75867C1.76648 3.38234 2.08944 3.07638 2.48667 2.88464C2.93826 2.66665 3.52943 2.66665 4.71176 2.66665H10.6229C11.8052 2.66665 12.3964 2.66665 12.848 2.88464C13.2452 3.07638 13.5682 3.38234 13.7706 3.75867C14.0007 4.18649 14.0007 4.74654 14.0007 5.86665M1.33398 5.86665H7.66732M14.0007 5.86665V7.33317M14.0007 5.86665L12.2443 5.86665M10.4821 1.7417V3.57311M4.8525 1.7417V3.57311' stroke='#216490' stroke-width='1.2' stroke-linecap='round' stroke-linejoin='round' /><path d='M10.0007 7.19992V9.99992L11.8673 10.9333M14.6673 9.99992C14.6673 12.5772 12.578 14.6666 10.0007 14.6666C7.42332 14.6666 5.33398 12.5772 5.33398 9.99992C5.33398 7.42259 7.42332 5.33325 10.0007 5.33325C12.578 5.33325 14.6673 7.42259 14.6673 9.99992Z' stroke='#216490' stroke-width='1.2' stroke-linecap='round' stroke-linejoin='round' /></svg>" +
                    "<span style='font-family: Assistant-SemiBold; font-size: 14px; letter-spacing: 0.57px; color: #216490; position: relative; right: 7px; top: 1px;'>לו&quot;ז שבועי</span>" +
                    "</div> </div>")

                .append("<div id='RS_schedule_report' title = 'יציאות' style = 'display: inline-block; width: 65px; height: 24px; background-color: #e1f6ff; border-radius: 5px; cursor: pointer; margin: 0 4px 0 0;' onclick='toolkit.pgl_map.StatisticsBootstrapTableRows(this.id);'" +
                    " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#c2e4f4&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#e1f6ff&apos;})'>" +
                    "<svg style='position:relative; top:4px; right:4px;' width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M6.5491 9.82804H3.81707C3.46933 9.82804 3.29546 9.82804 3.16264 9.88664C3.0458 9.93818 2.95082 10.0204 2.89129 10.1216C2.82361 10.2366 2.82361 10.3871 2.82361 10.6883V13.1399C2.82361 13.441 2.82361 13.5915 2.89129 13.7065C2.95082 13.8077 3.0458 13.8899 3.16264 13.9415C3.29546 14.0001 3.46933 14.0001 3.81707 14.0001H6.5491M6.5491 14.0001H10.2746M6.5491 14.0001L6.5491 8.00008C6.5491 7.69898 6.5491 7.54843 6.61678 7.43342C6.67631 7.33226 6.77129 7.25001 6.88813 7.19846C7.02095 7.13987 7.19482 7.13987 7.54257 7.13987H9.28113C9.62887 7.13987 9.80274 7.13987 9.93557 7.19846C10.0524 7.25001 10.1474 7.33226 10.2069 7.43342C10.2746 7.54843 10.2746 7.69898 10.2746 8.00008V14.0001M10.2746 14.0001H13.0066C13.3544 14.0001 13.5282 14.0001 13.6611 13.9415C13.7779 13.8899 13.8729 13.8077 13.9324 13.7065C14.0001 13.5915 14.0001 13.441 14.0001 13.1399V4.51621C14.0001 4.21511 14.0001 4.06456 13.9324 3.94955C13.8729 3.84839 13.7779 3.76614 13.6611 3.71459C13.5282 3.656 13.3544 3.656 13.0066 3.656H11.2681C10.9203 3.656 10.7464 3.656 10.6136 3.71459C10.4968 3.76614 10.4018 3.84839 10.3423 3.94955C10.2746 4.06456 10.2746 4.21511 10.2746 4.51621V7.6775M2 6.76675C4.66667 6.4732 6.00008 5.66675 7.66675 2.66675M7.66675 2.66675L5.66675 3.33341M7.66675 2.66675L8.00008 4.66675' stroke='#216490' stroke-width='1.2' stroke-linecap='round' stroke-linejoin='round' /></svg>" +
                    "<span style='font-family: Assistant-SemiBold; font-size: 14px; letter-spacing: 0.57px; color: #216490; position: relative; right: 7px; top: 1px;'>יציאות</span>" +
                    "</div>")

                .append("<div id='RS_remove_wrapper' style='display: inline-block;' title = 'הסר משאילתה'> <div id='RS_remove_route' style = 'display: inline-block; width: 115px; height: 24px; background-color: #e1f6ff; border-radius: 5px; cursor: pointer; margin: 0 4px 0 0;' onclick='modifyRSTableRows();'" +
                    " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#c2e4f4&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#e1f6ff&apos;})'>" +
                    "<svg style='position:relative; top:4px; right:4px;' width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M10.2861 4.5714V4.11425C10.2861 3.47418 10.2861 3.15414 10.1615 2.90967C10.052 2.69462 9.87714 2.51978 9.66209 2.41021C9.41762 2.28564 9.09758 2.28564 8.45751 2.28564H7.54321C6.90314 2.28564 6.58311 2.28564 6.33863 2.41021C6.12359 2.51978 5.94875 2.69462 5.83918 2.90967C5.71461 3.15414 5.71461 3.47418 5.71461 4.11425V4.5714M6.85749 7.7143V10.5715M9.14324 7.7143V10.5715M2.85742 4.5714H13.1433M12.0004 4.5714V10.9715C12.0004 11.9316 12.0004 12.4117 11.8136 12.7784C11.6492 13.1009 11.387 13.3632 11.0644 13.5276C10.6977 13.7144 10.2176 13.7144 9.25753 13.7144H6.7432C5.78309 13.7144 5.30304 13.7144 4.93633 13.5276C4.61376 13.3632 4.3515 13.1009 4.18715 12.7784C4.0003 12.4117 4.0003 11.9316 4.0003 10.9715V4.5714' stroke='#216490' stroke-width='1.2' stroke-linecap='round' stroke-linejoin='round' /></svg>" +
                    "<span style='font-family: Assistant-SemiBold; font-size: 14px; letter-spacing: 0.57px; color: #216490; position: relative; right: 7px; top: 1px;'>הסר משאילתה</span>" +
                    "</div> </div>");




            $('.fixed-table-toolbar .BTbuttonLeftSide')

                .append("<div id='RS_emphasize_route' title='הדגשה' style='position:relative; top:-2px; display: inline-block; width: 62px; height: 24px; background-color: #e1f6ff; border-radius: 5px; cursor: pointer; margin: 0 4px 0 0;' onclick='toolkit.pgl_map.EmphasizeBootstrapTableRows();'" +
                    " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#c2e4f4&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#e1f6ff&apos;})'>" +
                    "<svg style='position:relative; top:4px; right:4px;' width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'><g clip-path='url(#clip0_2213_1425)'><path d='M8.8219 5.36318L10.9638 7.53827M1.39062 12.8955C1.78671 12.4994 2.81229 12.1752 4.00056 12.5713C5.06338 12.9256 5.35152 14.0838 6.53978 14.4799C7.72805 14.876 9.71484 14.2856 9.71484 14.2856M8.83613 10.9783C7.78671 12.72 5.16509 12.1442 4.03116 12.1442C4.89584 10.1291 3.61075 8.56065 4.89584 7.55273C6.01555 6.67453 7.49421 7.34152 8.26916 8.12849C9.04412 8.91546 9.36769 10.0962 8.83613 10.9783ZM10.4784 8.07062L14.5249 3.54052C14.9812 3.04009 14.9665 2.26294 14.4916 1.78069C14.0167 1.29844 13.2514 1.2835 12.7586 1.74686L8.29766 5.8561C8.00854 6.12795 7.86398 6.26388 7.77967 6.40884C7.5775 6.75647 7.56936 7.18622 7.75823 7.54147C7.83699 7.68962 7.9763 7.83109 8.25492 8.11402C8.53353 8.39696 8.67284 8.53842 8.81873 8.61841C9.16856 8.8102 9.59175 8.80194 9.93407 8.59664C10.0768 8.51102 10.2107 8.36422 10.4784 8.07062Z' stroke='#216490' stroke-width='1.2' stroke-linecap='round' stroke-linejoin='round' /></g><defs><clipPath id='clip0_2213_1425'><rect width='16' height='16' fill='white' /></clipPath></defs></svg>" +
                    "<span style='font-family: Assistant-SemiBold; font-size: 14px; letter-spacing: 0.57px; color: #216490; position: relative; right: 7px; top: 1px;'>הדגש</span>" +
                    "</div>")

                .append("<div title = 'בטל הדגשה' style ='position:relative; top:-2px; display: inline-block; width: 96px; height: 24px; background-color: #e1f6ff; border-radius: 5px; cursor: pointer; margin: 0 4px 0 0;' onclick='toolkit.pgl_map.RemoveEmphasizeBootstrapTableRows();'" +
                    " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#c2e4f4&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#e1f6ff&apos;})'>" +
                    "<svg style='position:relative; top:4px; right:4px;' width = '16' height = '16' viewBox = '0 0 16 16' fill = 'none' xmlns = 'http://www.w3.org/2000/svg' ><path d='M11.4439 8.82336L7.42646 4.64366M13.1657 13.6001H5.70469M7.39046 13.0405L12.3656 7.86448C13.0475 7.1551 13.3884 6.80041 13.5161 6.3914C13.6285 6.03163 13.6285 5.64409 13.5161 5.28432C13.3884 4.87531 13.0475 4.52062 12.3656 3.81124L12.2441 3.68479C11.5622 2.9754 11.2213 2.62071 10.8282 2.48782C10.4823 2.37092 10.1098 2.37092 9.76403 2.48782C9.3709 2.62071 9.02998 2.9754 8.34812 3.68479L3.63518 8.58803C2.95332 9.29741 2.6124 9.65211 2.48466 10.0611C2.3723 10.4209 2.3723 10.8084 2.48466 11.1682C2.6124 11.5772 2.95332 11.9319 3.63517 12.6413L4.01892 13.0405C4.21744 13.247 4.3167 13.3503 4.43254 13.4242C4.53524 13.4896 4.64721 13.5379 4.76433 13.5672C4.89643 13.6001 5.03681 13.6001 5.31756 13.6001H6.09181C6.37256 13.6001 6.51294 13.6001 6.64504 13.5672C6.76217 13.5379 6.87413 13.4896 6.97683 13.4242C7.09267 13.3503 7.19193 13.247 7.39046 13.0405Z' stroke='#216490' stroke-width='1.2' stroke-linecap='round' stroke-linejoin='round' /></svg >" +
                    "<span style='font-family: Assistant-SemiBold; font-size: 14px; letter-spacing: 0.57px; color: #216490; position: relative; right: 7px; top: 1px;'>בטל הדגשה</span>" +
                    "</div>")

                .append("<div title = 'התמקד' style = 'display: inline-block; width: 24px; height: 24px; background-color: #e1f6ff; border-radius: 5px; cursor: pointer; margin: 0 4px 0 0;' onclick='toolkit.pgl_map.ZoomBootstrapTableRows()'" +
                    " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#c2e4f4&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#e1f6ff&apos;})'>" +
                    "<svg style='position:relative; top:3px; right:3px;' width='18' height='18' viewBox='0 0 18 18' fill='none' xmlns='http://www.w3.org/2000/svg'><path fill-rule='evenodd' clip-rule='evenodd' d='M11.4828 13.2274C10.5816 13.8068 9.50902 14.143 8.35798 14.143C5.16262 14.143 2.57227 11.5526 2.57227 8.35725C2.57227 5.16189 5.16262 2.57153 8.35798 2.57153C11.5533 2.57153 14.1437 5.16189 14.1437 8.35725C14.1437 9.78852 13.624 11.0984 12.763 12.1085L15.252 14.8663C15.5665 15.2148 15.539 15.7523 15.1905 16.0668C14.842 16.3813 14.3045 16.3538 13.99 16.0053L11.4828 13.2274ZM8.39885 5.78596C8.75389 5.78596 9.04171 6.07378 9.04171 6.42882V7.71453H10.2864C10.6415 7.71453 10.9293 8.00235 10.9293 8.35739C10.9293 8.71243 10.6415 9.00024 10.2864 9.00024H9.04171V10.286C9.04171 10.641 8.75389 10.9288 8.39885 10.9288C8.04381 10.9288 7.756 10.641 7.756 10.286V9.00024H6.4293C6.07426 9.00024 5.78645 8.71243 5.78645 8.35739C5.78645 8.00235 6.07426 7.71453 6.4293 7.71453H7.756V6.42882C7.756 6.07378 8.04381 5.78596 8.39885 5.78596Z' fill='#216490' /></svg>" +
                    "</div>");


                /*.before("<div style='display: inline-block; width:" + ($(window).width() - side_menu_width - 50 - (36 + 5) - (36 + 5) - (36 + 5) - (36 + 5) - (36 + 5) - (36 + 5) - (36 + 5) - (36 + 5) - 36) + "px; text-align: right; position: relative; top:1px;'><span style='display: inline-block; padding: 0 10px 0 0; font-size: 15px; font-weight: bold; color: #565d64;'><span>תוצאות חיפוש</span> : <span>שכבה</span> (<span>0</span>)</span></div>");*/

                /*    
                .before("<div id='toggleBTbutton' style='position: relative; top: 2px; display: inline-block; width: 36px; height: 19px; text-align: center; background-color: #6c757d; border-radius: 5px; border: 1px #6c757d; cursor: pointer; ' onclick='toolkit.pgl_map.toggleBootstrapTable(this);'" +
                        " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#575a5f&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#6c757d&apos;})'><img src='/icons/table-down.png' style='width:11px; height:11px; position:relative; padding: 4px 0 0 0;' /> </div>");
                */

            //.before("<div style='position: relative; top: 2px; display: inline-block; width: 36px; height: 18px; text-align: center; background-color: rgba(108,117,125,0.9); border-radius: 5px; border: 1px solid rgba(108, 117, 125, 1); cursor: pointer;' onclick='toolkit.pgl_map.toggleBootstrapTable(this);'" +
            //        " onmouseover='$(this).css({&apos;background-color&apos;: &apos;rgba(108,117,125,1)&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;rgba(108,117,125,0.9)&apos;})'><img src='/icons/table-down.png' style='width:11px; height:11px; margin: 3px 0 0 0;' /> </div>");


            if (client_RS.currentTable == 0) {
                $("#RS_pin_route").prop('disabled', false);
                $("#RS_pin_route").children().prop('disabled', false);
                $("#RS_pin_route").css({ 'opacity': 1, 'cursor': 'pointer' });
                temp = caliper.gisdk.ButtonController.getButton("gisdk_RS_area_pinRoute_button");
                temp.Enable();

                $("#RS_schedule_wrapper").css({ 'cursor': 'pointer' });
                $("#RS_schedule_download").css({ 'opacity': 1, 'pointer-events': 'auto' });
            }
            else {
                $("#RS_pin_route").prop('disabled', true);
                $("#RS_pin_route").children().prop('disabled', true);
                $("#RS_pin_route").css({ 'opacity': 0.5, 'cursor': 'not-allowed' });
                temp = caliper.gisdk.ButtonController.getButton("gisdk_RS_area_pinRoute_button");
                temp.Disable();
                var currTool = caliper.gisdk.ButtonController.currentTool;
                //var commandButton = currTool.button.attr("gisdk_command");
                var buttonID = caliper.gisdk.ButtonController.currentTool.button.attr("id"); 
                //if (commandButton == "GetRoute_by_point") {
                if (buttonID == "gisdk_RS_area_pinRoute_button") {
                    temp = caliper.gisdk.ButtonController.getButton("gisdk_pan_button");
                    temp.mouseDown();
                }

                $("#RS_schedule_wrapper").css({ 'cursor': 'not-allowed' });
                $("#RS_schedule_download").css({ 'opacity': 0.5, 'pointer-events': 'none' });

            }

            if (tableDataArr[client_RS.currentTable].length == 1) {

                $("#RS_remove_wrapper").css({ 'cursor': 'not-allowed' });
                $("#RS_remove_route").css({ 'opacity': 0.5, 'pointer-events': 'none' });


            }
            else {

                $("#RS_remove_wrapper").css({ 'cursor': 'pointer' });
                $("#RS_remove_route").css({ 'opacity': 1, 'pointer-events': 'auto' });
            }

            next_table = client_RS.currentTable == 0 ? 1 : 0;            
            //$(".fixed-table-toolbar").children("div").eq(2).prop('title', 'החלף ל' + tableTitles[next_table]);
            $(".fixed-table-toolbar .BTbuttonRightSide").children("div").eq(0).children("span").eq(0).text(tableTitles[next_table]); 

            /*
            $(".fixed-table-toolbar").children("div").eq(10).children("span").eq(0).children("span").eq(0).text(selectionTitle);
            $(".fixed-table-toolbar").children("div").eq(10).children("span").eq(0).children("span").eq(1).text(tableTitles[client_RS.currentTable]);
            //$(".fixed-table-toolbar").children("div").eq(10).children("span").eq(0).children("span").eq(2).text(recordsID.length);
            $(".fixed-table-toolbar").children("div").eq(10).children("span").eq(0).children("span").eq(2).text(tableDataArr[client_RS.currentTable].length);
            */
            $(".title-fixed-table-toolbar").children("div").eq(0).children("span").eq(0).children("span").eq(0).text(selectionTitle);
            $(".title-fixed-table-toolbar").children("div").eq(0).children("span").eq(0).children("span").eq(1).text(tableTitles[client_RS.currentTable]);
            //$(".title-fixed-table-toolbar").children("div").eq(0).children("span").eq(0).children("span").eq(2).text(recordsID.length);
            $(".title-fixed-table-toolbar").children("div").eq(0).children("span").eq(0).children("span").eq(2).text(tableDataArr[client_RS.currentTable].length);



            $("#bootstrap-route-table-warp").css({ top: window.innerHeight - ($(".fixed-table-container.fixed-height").height() + 36+36+33+28) });

            //reset selected rows 
            onlyMark_BT_uncheckbox = true;
            $("#bootstrap-route-table-tamplate").bootstrapTable('uncheckAll');
            $("#bootstrap-route-table-tamplate tr").removeClass("selected");         

            myleft = ($('#slide_menus_panel').is(':visible')) ? $(window).width() - $('#slide_menus_panel').outerWidth(true) : null;

            mytop = window.innerHeight - $("#bootstrap-route-table-warp").height() - 12; // padding-bottom = 12

            caliper.map.draw_legend({ 'url': caliper_map_response.LegendFile, 'scope': caliper_map_response.MapScope, 'menuOffset': { left: myleft }, "tableOffset": { top: mytop } });

            $("#view_toolbox, #mapViewMenu").css({ "bottom": $("#bootstrap-route-table-warp").height() + 28 }); //footer height = 28 
        }
    }

    return tableDataArr;

};


toolkit.pgl_map.toggleBootstrapTable = function (obj) {


    var $cur_table_warp;

    if ($("#bootstrap-route-table-warp").is(':visible')) {

        if ($(".fixed-table-container").is(':visible')) {

            $(".fixed-table-container").css({ visibility: 'hidden' });
            $(".fixed-table-container").hide();

            //$(obj).prop({ title: "פתח" }).children(":first").prop({ src: '/icons/table-up-new.png' });
            $(obj).children(":first").prop({ src: '/icons/table-up-new.png' });

            $("#bootstrap-route-table-warp").css({ top: window.innerHeight - 28 - 36 - 36 }); //footer height = 28  // fixed-table-toolbar = 36 //title-fixed-table-toolbar = 36 

            $("#bootstrap-route-table-warp").resizable("option", "disabled", true);

        }

        else {


            $(".fixed-table-container").show();
            $(".fixed-table-container").css({ visibility: 'visible' });


            //$(obj).prop({ title: "" }).children(":first").prop({ src: '/icons/table-down-new.png' });
            $(obj).children(":first").prop({ src: '/icons/table-down-new.png' });

            $("#bootstrap-route-table-warp").css({ top: window.innerHeight - ($(".fixed-table-container.fixed-height").height() + 36 + 36 + 33 + 28) }); //title-fixed-table-toolbar = 36 //fixed-table-toolbar = 36 //fixed-table-header = 33 //footer height = 28

            $("#bootstrap-route-table-warp").resizable("option", "disabled", false);

        }

        $cur_table_warp = $("#bootstrap-route-table-warp");


    }
    else if ($("#bootstrap-table-warp").is(':visible'))
    {

        if ($(".fixed-table-container").is(':visible')) {

            //$(".fixed-table-container").css({ visibility: 'hidden' });
            $(".fixed-table-container, .fixed-table-pagination").hide();

            //$(obj).prop({ title: "פתח" }).children(":first").prop({ src: '/icons/table-up-new.png' });
            $(obj).children(":first").prop({ src: '/icons/table-up-new.png' });

            $("#bootstrap-table-warp").css({ top: window.innerHeight - 28 - 36 });  //footer height = 28 //fixed-table-toolbar = 36 

            $("#bootstrap-table-warp").resizable("option", "disabled", true);

        }

        else {


            $(".fixed-table-container, .fixed-table-pagination").show();
            //$(".fixed-table-container").css({ visibility: 'visible' });


            //$(obj).prop({ title: "" }).children(":first").prop({ src: '/icons/table-down-new.png' });
            $(obj).children(":first").prop({ src: '/icons/table-down-new.png' });

            $("#bootstrap-table-warp").css({ top: window.innerHeight - ($(".fixed-table-container.fixed-height").height() + 28 + 31 + 39 + 36) });  //footer height = 28 // fixed-table-header = 31 //fixed-table-pagination = 39 // fixed-table-toolbar = 36
   
            $("#bootstrap-table-warp").resizable("option", "disabled", false);

           
        }

        $cur_table_warp = $("#bootstrap-table-warp");
         
    }


    myleft = ($('#slide_menus_panel').is(':visible')) ? $(window).width() - $('#slide_menus_panel').outerWidth(true) : null;

    mytop = null;
    if ($cur_table_warp.is(':visible')) {
        mytop = window.innerHeight - $cur_table_warp.height() - 12; // padding-bottom = 12
    }
   
    caliper.map.draw_legend({ 'url': caliper_map_response.LegendFile, 'scope': caliper_map_response.MapScope, 'menuOffset': { left: myleft }, "tableOffset": { top: mytop } });

    $("#view_toolbox, #mapViewMenu").css({ "bottom": $cur_table_warp.height() + 28 }); //footer height = 28 


    



};



toolkit.pgl_map.switchBootstrapTable = function (tableDataArr, tableFieldsArr, selectionTitle) {


    tableTitles = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoRouteTable[CurrentLayer].tableTitles;

    client_RS.currentTable = client_RS.currentTable == 0 ? 1 : 0;

    //var side_menu_width = $('.menu-body', '.menu-item.active').offset() == null ? 0 : $(window).width() - $('.menu-body', '.menu-item.active').offset().left;
    var side_menu_width = $("#slide_menus_panel").is(":visible") ? $("#slide_menus_panel").outerWidth(true) : 0;

    previous_height = $(".fixed-table-container.fixed-height").height() + 36; //fixed-table-toolbar = 36

    onlyMark_BT_uncheckbox = true;
    $("#bootstrap-route-table-tamplate").bootstrapTable('uncheckAll');

    $("#bootstrap-route-table-tamplate").bootstrapTable('destroy');
    $("#bootstrap-route-table-tamplate").html("");

    $("#view_toolbox, #mapViewMenu").css({ "bottom": "25px" });
    jQuery("#legend_window").css("top", window.innerHeight - $("#legend_window").height() - 28 - 12); //footer height = 28 // padding-bottom = 12

    var checkboxHeader_flag = true;
    //if (tableDataArr[0].length > 30) { checkboxHeader_flag = false; }

    $("#bootstrap-route-table-tamplate").bootstrapTable({

        data: tableDataArr[client_RS.currentTable],
        columns: tableFieldsArr[client_RS.currentTable],

        toolbar: "#toolbar",
        height: previous_height,
        sortable: true,
        toggle: "#bootstrap-route-table-tamplate",

        checkboxHeader: checkboxHeader_flag,

        detailView: true,
        detailViewIcon: true,
        detailViewByClick: true,
        detailFormatter: toolkit.pgl_map.createRouteDetailFormatter,

        showExport: true,
        exportTypes: ['csv', 'excel'],
        exportOptions: {
            fileName: tableTitles[client_RS.currentTable],
            ignoreColumn: [0],
            rtl: true

        },

        onExpandRow: function (index, row, $detail) {
            $("#bootstrap-route-table-tamplate").find('.detail-view').each(function () {
                if (!$(this).is($detail.parent())) {
                    $(this).prev().find('.detail-icon').click();
                }
            });
            $("#bootstrap-route-table-tamplate").bootstrapTable('scrollTo', { unit: 'rows', value: index });
        }

    });
    //"<div title='הצבעה' style='position: relative; top: 2px; display: inline-block; width: 36px; height: 19px; text-align: center; background-color: #6c757d; border-radius: 5px; border: 1px #6c757d; cursor: pointer; margin: 0 5px 0 0;' onclick=''" +
    //" onmouseover='$(this).css({&apos;background-color&apos;: &apos;#575a5f&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#6c757d&apos;})'>" +
    //"<img src='/icons/pin-route.png' style='width:16px; height:15px; position:relative; top:2px;' /></div>" +


    /*
    $('.fixed-table-toolbar').before("<div class='title-fixed-table-toolbar'><div style='display: inline-block; width:" + ($(window).width() - side_menu_width - 24 - 10 - 10) + "px; text-align: right; position: relative; top:1px;'><span style='display: inline-block; color: #1d1d1b;'><span style='font-size: 18px;'>תוצאות חיפוש</span> : <span>שכבה</span> (<span>0</span>)</span></div></div>"); 
    $('.title-fixed-table-toolbar').append("<div id='toggleBTbutton' style='position: relative; top: 2px; display: inline-block; width: 24px; height: 24px; text-align: center; background-color: #6c757d; border-radius: 5px; border: 1px #6c757d; cursor: pointer; ' onclick='toolkit.pgl_map.toggleBootstrapTable(this);'" +
        " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#575a5f&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#6c757d&apos;})'><img src='/icons/table-down.png' style='width:11px; height:11px; position:relative; padding: 4px 0 0 0;' /> </div>");

    $('.fixed-table-toolbar')
        .prepend("<div title='החלף' style='position: relative; top: 2px; display: inline-block; width: 36px; height: 19px; text-align: center; background-color: #6c757d; border-radius: 5px; border: 1px #6c757d; cursor: pointer; margin: 0 5px 0 0;' onclick='toolkit.pgl_map.switchBootstrapTable(tableDataArr, tableFieldsArr, &quot;" + selectionTitle.toString() + "&quot;);'" +
            " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#575a5f&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#6c757d&apos;})'><img src='/icons/swap-table.png' style='width:16px; height:15px; position:relative; top:2px;' /> </div>" +

            "<div id='RS_schedule_report' title='יציאות' style='position: relative; top: 2px; display: inline-block; width: 36px; height: 19px; text-align: center; background-color: #6c757d; border-radius: 5px; border: 1px #6c757d; cursor: pointer; margin: 0 5px 0 0;' onclick='toolkit.pgl_map.StatisticsBootstrapTableRows(this.id);'" +
            " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#575a5f&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#6c757d&apos;})'><img src='/icons/graph-route.png' style='width:16px; height:15px; position:relative; top:2px;' /> </div>" +
            "<div id='RS_schedule_wrapper' style='display: inline-block;' title='לוח זמנים'> <div id='RS_schedule_download' style='position: relative; top: 2px; display: inline-block; width: 36px; height: 19px; text-align: center; background-color: #6c757d; border-radius: 5px; border: 1px #6c757d; cursor: pointer; margin: 0 5px 0 0;' onclick='if (client_RS.canvasSelectedRows.length == 1) { window[&quot;CreateFullWeeklyScheduleReport&quot;](); }'" +
            " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#575a5f&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#6c757d&apos;})'><img src='/icons/route-schedule.png' style='width:16px; height:15px; position:relative; top:2px;' /> </div> </div>" +
            "<div id='RS_emphasize_route' title='הדגש' style='position: relative; top: 2px; display: inline-block; width: 36px; height: 19px; text-align: center; background-color: #6c757d; border-radius: 5px; border: 1px #6c757d; cursor: pointer; margin: 0 5px 0 0;' onclick='toolkit.pgl_map.EmphasizeBootstrapTableRows();'" +
            " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#575a5f&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#6c757d&apos;})'><img src='/icons/mark-route.png' style='width:16px; height:15px; position:relative; top:2px;' /> </div>" +
            "<div style='position: relative; top: 2px; display: inline-block; width: 36px; height: 19px; margin: 0 5px 0 0;'><div style='width:16px; height:15px; position:relative; top:2px; display:inline-block;'></div></div>" +
            "<div title='התמקד' style='position: relative; top: 2px; display: inline-block; width: 36px; height: 19px; text-align: center; background-color: #6c757d; border-radius: 5px; border: 1px #6c757d; cursor: pointer; margin: 0 5px 0 0;' onclick='toolkit.pgl_map.ZoomBootstrapTableRows()'" +
            " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#575a5f&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#6c757d&apos;})'><img src='/icons/zoom-route.png' style='width:16px; height:15px; position:relative; top:2px;' /> </div>" +
            "<div title='מחק' style='position: relative; top: 2px; display: inline-block; width: 36px; height: 19px; text-align: center; background-color: #6c757d; border-radius: 5px; border: 1px #6c757d; cursor: pointer; margin: 0 5px 0 0;' onclick='toolkit.pgl_map.RemoveEmphasizeBootstrapTableRows();'" +
            " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#575a5f&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#6c757d&apos;})'><img src='/icons/eraser-route.png' style='width:16px; height:15px; position:relative; top:2px;' /> </div>" +
            "<div id='RS_remove_wrapper' style='display: inline-block;' title='הסר'> <div id='RS_remove_route' style='position: relative; top: 2px; display: inline-block; width: 36px; height: 19px; text-align: center; background-color: #6c757d; border-radius: 5px; border: 1px #6c757d; cursor: pointer; margin: 0 5px 0 0;' onclick='modifyRSTableRows();'" +
            " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#575a5f&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#6c757d&apos;})'><img src='/icons/route-bin.png' style='width:16px; height:15px; position:relative; top:2px;' /> </div> </div>");


            //"<div style='display: inline-block; width:" + ($(window).width() - side_menu_width - 50 - (36 + 5) - (36 + 5) - (36 + 5) - (36 + 5) - (36 + 5) - (36 + 5) - (36 + 5) - (36 + 5) - 36) + "px; text-align: right; position: relative; top:1px;'><span style='display: inline-block; padding: 0 10px 0 0; font-size: 15px; font-weight: bold; color: #565d64;'><span>תוצאות חיפוש</span> : <span>שכבה</span> (<span>0</span>)</span></div>");

            
            //"<div id='toggleBTbutton' style='position: relative; top: 2px; display: inline-block; width: 36px; height: 19px; text-align: center; background-color: #6c757d; border-radius: 5px; border: 1px #6c757d; cursor: pointer; ' onclick='toolkit.pgl_map.toggleBootstrapTable(this);'" +
            //" onmouseover='$(this).css({&apos;background-color&apos;: &apos;#575a5f&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#6c757d&apos;})'><img src='/icons/table-down.png' style='width:11px; height:11px; position:relative; padding: 4px 0 0 0;' /> </div>");
            

    */

    $('.fixed-table-toolbar').before("<div class='title-fixed-table-toolbar'><div style='display: inline-block; width:" + ($(window).width() - side_menu_width - 24 - 10 - 10) + "px; text-align: right; position: relative; top:1px;'><span style='display: inline-block; color: #1d1d1b;'><span style='font-size: 18px;'>תוצאות חיפוש</span> : <span>שכבה</span> (<span>0</span>)</span></div></div>");

    $('.title-fixed-table-toolbar').append("<div id='toggleBTbutton' style='position: relative; top: -2px; display: inline-block; width: 24px; height: 24px; text-align: center; background-color: #565656; border-radius: 5px; cursor: pointer; ' onclick='toolkit.pgl_map.toggleBootstrapTable(this);'" +
        " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#3e3e3e&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#565656&apos;})'>" +
        "<img src='/icons/table-down-new.png' style='position:relative; top:4px;'/> </div>");

    $('.fixed-table-toolbar .columns.columns-right.btn-group.float-right')

        .before("<div class='BTbuttonRightSide' style='display: inline-block; float: inline-start; position:relative; top:4px;'></div>")
        //.after("<div class='BTbuttonLeftSide'style='display: inline-block; float: inline-end; position:relative; top:4px;'></div>");
        .after("<div class='BTbuttonLeftSide'style='display: inline-block; height: 24px; float:none; position:relative; top:4px; padding: 0 74px 0 0; border-right: 1px solid #CACACA;'></div>");

    $('.fixed-table-toolbar .BTbuttonRightSide')

        .append("<div style='display: inline-block; width: 69px; height: 24px; background-color: #e1f6ff; border-radius: 5px; cursor: pointer;' onclick='toolkit.pgl_map.switchBootstrapTable(tableDataArr, tableFieldsArr, &quot;" + selectionTitle.toString() + "&quot;);'" +
            " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#c2e4f4&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#e1f6ff&apos;})'>" +
            "<svg style='position:relative; top:4px; right:4px;' width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M10.7434 13.476L14.2852 9.47598H2.28516M14.2852 6.76161H2.28516L5.61849 3.42828' stroke='#216490' stroke-width='1.2' stroke-miterlimit='10' stroke-linecap='round' stroke-linejoin='round' /></svg>" +
            "<span style='font-family: Assistant-SemiBold; font-size: 14px; letter-spacing: 0.57px; color: #216490; position: relative; right: 7px; top: 1px;'>חלופות</span>" +
            "</div>")

        .append("<div id='RS_schedule_wrapper' style='display: inline-block;' title = 'לו&quot;ז שבועי'> <div id='RS_schedule_download' style = 'display: inline-block; width: 88px; height: 24px; background-color: #e1f6ff; border-radius: 5px; cursor: pointer; margin: 0 4px 0 0;' onclick='if (client_RS.canvasSelectedRows.length == 1) { window[&quot;CreateFullWeeklyScheduleReport&quot;](); }'" +
            " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#c2e4f4&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#e1f6ff&apos;})'>" +
            "<svg style='position:relative; top:4px; right:4px;' width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M1.33398 5.86665V11.4666C1.33398 12.5868 1.33398 13.1468 1.56408 13.5746C1.76648 13.951 2.08944 14.2569 2.48667 14.4487C2.93826 14.6666 3.52943 14.6666 4.71176 14.6666L9.66732 14.6665M1.33398 5.86665C1.33398 4.74654 1.33398 4.18649 1.56408 3.75867C1.76648 3.38234 2.08944 3.07638 2.48667 2.88464C2.93826 2.66665 3.52943 2.66665 4.71176 2.66665H10.6229C11.8052 2.66665 12.3964 2.66665 12.848 2.88464C13.2452 3.07638 13.5682 3.38234 13.7706 3.75867C14.0007 4.18649 14.0007 4.74654 14.0007 5.86665M1.33398 5.86665H7.66732M14.0007 5.86665V7.33317M14.0007 5.86665L12.2443 5.86665M10.4821 1.7417V3.57311M4.8525 1.7417V3.57311' stroke='#216490' stroke-width='1.2' stroke-linecap='round' stroke-linejoin='round' /><path d='M10.0007 7.19992V9.99992L11.8673 10.9333M14.6673 9.99992C14.6673 12.5772 12.578 14.6666 10.0007 14.6666C7.42332 14.6666 5.33398 12.5772 5.33398 9.99992C5.33398 7.42259 7.42332 5.33325 10.0007 5.33325C12.578 5.33325 14.6673 7.42259 14.6673 9.99992Z' stroke='#216490' stroke-width='1.2' stroke-linecap='round' stroke-linejoin='round' /></svg>" +
            "<span style='font-family: Assistant-SemiBold; font-size: 14px; letter-spacing: 0.57px; color: #216490; position: relative; right: 7px; top: 1px;'>לו&quot;ז שבועי</span>" +
            "</div> </div>")

        .append("<div id='RS_schedule_report' title = 'יציאות' style = 'display: inline-block; width: 65px; height: 24px; background-color: #e1f6ff; border-radius: 5px; cursor: pointer; margin: 0 4px 0 0;' onclick='toolkit.pgl_map.StatisticsBootstrapTableRows(this.id);'" +
            " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#c2e4f4&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#e1f6ff&apos;})'>" +
            "<svg style='position:relative; top:4px; right:4px;' width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M6.5491 9.82804H3.81707C3.46933 9.82804 3.29546 9.82804 3.16264 9.88664C3.0458 9.93818 2.95082 10.0204 2.89129 10.1216C2.82361 10.2366 2.82361 10.3871 2.82361 10.6883V13.1399C2.82361 13.441 2.82361 13.5915 2.89129 13.7065C2.95082 13.8077 3.0458 13.8899 3.16264 13.9415C3.29546 14.0001 3.46933 14.0001 3.81707 14.0001H6.5491M6.5491 14.0001H10.2746M6.5491 14.0001L6.5491 8.00008C6.5491 7.69898 6.5491 7.54843 6.61678 7.43342C6.67631 7.33226 6.77129 7.25001 6.88813 7.19846C7.02095 7.13987 7.19482 7.13987 7.54257 7.13987H9.28113C9.62887 7.13987 9.80274 7.13987 9.93557 7.19846C10.0524 7.25001 10.1474 7.33226 10.2069 7.43342C10.2746 7.54843 10.2746 7.69898 10.2746 8.00008V14.0001M10.2746 14.0001H13.0066C13.3544 14.0001 13.5282 14.0001 13.6611 13.9415C13.7779 13.8899 13.8729 13.8077 13.9324 13.7065C14.0001 13.5915 14.0001 13.441 14.0001 13.1399V4.51621C14.0001 4.21511 14.0001 4.06456 13.9324 3.94955C13.8729 3.84839 13.7779 3.76614 13.6611 3.71459C13.5282 3.656 13.3544 3.656 13.0066 3.656H11.2681C10.9203 3.656 10.7464 3.656 10.6136 3.71459C10.4968 3.76614 10.4018 3.84839 10.3423 3.94955C10.2746 4.06456 10.2746 4.21511 10.2746 4.51621V7.6775M2 6.76675C4.66667 6.4732 6.00008 5.66675 7.66675 2.66675M7.66675 2.66675L5.66675 3.33341M7.66675 2.66675L8.00008 4.66675' stroke='#216490' stroke-width='1.2' stroke-linecap='round' stroke-linejoin='round' /></svg>" +
            "<span style='font-family: Assistant-SemiBold; font-size: 14px; letter-spacing: 0.57px; color: #216490; position: relative; right: 7px; top: 1px;'>יציאות</span>" +
            "</div>")

        .append("<div id='RS_remove_wrapper' style='display: inline-block;' title = 'הסר משאילתה'> <div id='RS_remove_route' style = 'display: inline-block; width: 115px; height: 24px; background-color: #e1f6ff; border-radius: 5px; cursor: pointer; margin: 0 4px 0 0;' onclick='modifyRSTableRows();'" +
            " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#c2e4f4&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#e1f6ff&apos;})'>" +
            "<svg style='position:relative; top:4px; right:4px;' width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M10.2861 4.5714V4.11425C10.2861 3.47418 10.2861 3.15414 10.1615 2.90967C10.052 2.69462 9.87714 2.51978 9.66209 2.41021C9.41762 2.28564 9.09758 2.28564 8.45751 2.28564H7.54321C6.90314 2.28564 6.58311 2.28564 6.33863 2.41021C6.12359 2.51978 5.94875 2.69462 5.83918 2.90967C5.71461 3.15414 5.71461 3.47418 5.71461 4.11425V4.5714M6.85749 7.7143V10.5715M9.14324 7.7143V10.5715M2.85742 4.5714H13.1433M12.0004 4.5714V10.9715C12.0004 11.9316 12.0004 12.4117 11.8136 12.7784C11.6492 13.1009 11.387 13.3632 11.0644 13.5276C10.6977 13.7144 10.2176 13.7144 9.25753 13.7144H6.7432C5.78309 13.7144 5.30304 13.7144 4.93633 13.5276C4.61376 13.3632 4.3515 13.1009 4.18715 12.7784C4.0003 12.4117 4.0003 11.9316 4.0003 10.9715V4.5714' stroke='#216490' stroke-width='1.2' stroke-linecap='round' stroke-linejoin='round' /></svg>" + 
            "<span style='font-family: Assistant-SemiBold; font-size: 14px; letter-spacing: 0.57px; color: #216490; position: relative; right: 7px; top: 1px;'>הסר משאילתה</span>" +
            "</div> </div>");



    $('.fixed-table-toolbar .BTbuttonLeftSide')

        .append("<div id='RS_emphasize_route' title='הדגשה' style='position:relative; top:-2px; display: inline-block; width: 62px; height: 24px; background-color: #e1f6ff; border-radius: 5px; cursor: pointer; margin: 0 4px 0 0;' onclick='toolkit.pgl_map.EmphasizeBootstrapTableRows();'" +
            " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#c2e4f4&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#e1f6ff&apos;})'>" +
            "<svg style='position:relative; top:4px; right:4px;' width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'><g clip-path='url(#clip0_2213_1425)'><path d='M8.8219 5.36318L10.9638 7.53827M1.39062 12.8955C1.78671 12.4994 2.81229 12.1752 4.00056 12.5713C5.06338 12.9256 5.35152 14.0838 6.53978 14.4799C7.72805 14.876 9.71484 14.2856 9.71484 14.2856M8.83613 10.9783C7.78671 12.72 5.16509 12.1442 4.03116 12.1442C4.89584 10.1291 3.61075 8.56065 4.89584 7.55273C6.01555 6.67453 7.49421 7.34152 8.26916 8.12849C9.04412 8.91546 9.36769 10.0962 8.83613 10.9783ZM10.4784 8.07062L14.5249 3.54052C14.9812 3.04009 14.9665 2.26294 14.4916 1.78069C14.0167 1.29844 13.2514 1.2835 12.7586 1.74686L8.29766 5.8561C8.00854 6.12795 7.86398 6.26388 7.77967 6.40884C7.5775 6.75647 7.56936 7.18622 7.75823 7.54147C7.83699 7.68962 7.9763 7.83109 8.25492 8.11402C8.53353 8.39696 8.67284 8.53842 8.81873 8.61841C9.16856 8.8102 9.59175 8.80194 9.93407 8.59664C10.0768 8.51102 10.2107 8.36422 10.4784 8.07062Z' stroke='#216490' stroke-width='1.2' stroke-linecap='round' stroke-linejoin='round' /></g><defs><clipPath id='clip0_2213_1425'><rect width='16' height='16' fill='white' /></clipPath></defs></svg>" +
            "<span style='font-family: Assistant-SemiBold; font-size: 14px; letter-spacing: 0.57px; color: #216490; position: relative; right: 7px; top: 1px;'>הדגש</span>" +
            "</div>")

        .append("<div title = 'בטל הדגשה' style ='position:relative; top:-2px; display: inline-block; width: 96px; height: 24px; background-color: #e1f6ff; border-radius: 5px; cursor: pointer; margin: 0 4px 0 0;' onclick='toolkit.pgl_map.RemoveEmphasizeBootstrapTableRows();'" +
            " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#c2e4f4&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#e1f6ff&apos;})'>" +
            "<svg style='position:relative; top:4px; right:4px;' width = '16' height = '16' viewBox = '0 0 16 16' fill = 'none' xmlns = 'http://www.w3.org/2000/svg' ><path d='M11.4439 8.82336L7.42646 4.64366M13.1657 13.6001H5.70469M7.39046 13.0405L12.3656 7.86448C13.0475 7.1551 13.3884 6.80041 13.5161 6.3914C13.6285 6.03163 13.6285 5.64409 13.5161 5.28432C13.3884 4.87531 13.0475 4.52062 12.3656 3.81124L12.2441 3.68479C11.5622 2.9754 11.2213 2.62071 10.8282 2.48782C10.4823 2.37092 10.1098 2.37092 9.76403 2.48782C9.3709 2.62071 9.02998 2.9754 8.34812 3.68479L3.63518 8.58803C2.95332 9.29741 2.6124 9.65211 2.48466 10.0611C2.3723 10.4209 2.3723 10.8084 2.48466 11.1682C2.6124 11.5772 2.95332 11.9319 3.63517 12.6413L4.01892 13.0405C4.21744 13.247 4.3167 13.3503 4.43254 13.4242C4.53524 13.4896 4.64721 13.5379 4.76433 13.5672C4.89643 13.6001 5.03681 13.6001 5.31756 13.6001H6.09181C6.37256 13.6001 6.51294 13.6001 6.64504 13.5672C6.76217 13.5379 6.87413 13.4896 6.97683 13.4242C7.09267 13.3503 7.19193 13.247 7.39046 13.0405Z' stroke='#216490' stroke-width='1.2' stroke-linecap='round' stroke-linejoin='round' /></svg >" +
            "<span style='font-family: Assistant-SemiBold; font-size: 14px; letter-spacing: 0.57px; color: #216490; position: relative; right: 7px; top: 1px;'>בטל הדגשה</span>" +
            "</div>")

        .append("<div title = 'התמקד' style = 'display: inline-block; width: 24px; height: 24px; background-color: #e1f6ff; border-radius: 5px; cursor: pointer; margin: 0 4px 0 0;' onclick='toolkit.pgl_map.ZoomBootstrapTableRows()'" +
            " onmouseover='$(this).css({&apos;background-color&apos;: &apos;#c2e4f4&apos;})' onmouseout='$(this).css({&apos;background-color&apos;: &apos;#e1f6ff&apos;})'>" +
            "<svg style='position:relative; top:3px; right:3px;' width='18' height='18' viewBox='0 0 18 18' fill='none' xmlns='http://www.w3.org/2000/svg'><path fill-rule='evenodd' clip-rule='evenodd' d='M11.4828 13.2274C10.5816 13.8068 9.50902 14.143 8.35798 14.143C5.16262 14.143 2.57227 11.5526 2.57227 8.35725C2.57227 5.16189 5.16262 2.57153 8.35798 2.57153C11.5533 2.57153 14.1437 5.16189 14.1437 8.35725C14.1437 9.78852 13.624 11.0984 12.763 12.1085L15.252 14.8663C15.5665 15.2148 15.539 15.7523 15.1905 16.0668C14.842 16.3813 14.3045 16.3538 13.99 16.0053L11.4828 13.2274ZM8.39885 5.78596C8.75389 5.78596 9.04171 6.07378 9.04171 6.42882V7.71453H10.2864C10.6415 7.71453 10.9293 8.00235 10.9293 8.35739C10.9293 8.71243 10.6415 9.00024 10.2864 9.00024H9.04171V10.286C9.04171 10.641 8.75389 10.9288 8.39885 10.9288C8.04381 10.9288 7.756 10.641 7.756 10.286V9.00024H6.4293C6.07426 9.00024 5.78645 8.71243 5.78645 8.35739C5.78645 8.00235 6.07426 7.71453 6.4293 7.71453H7.756V6.42882C7.756 6.07378 8.04381 5.78596 8.39885 5.78596Z' fill='#216490' /></svg>" +
            "</div>");


    if (client_RS.currentTable == 0) {
        $("#RS_pin_route").prop('disabled', false);
        $("#RS_pin_route").children().prop('disabled', false);
        $("#RS_pin_route").css({ 'opacity': 1, 'cursor': 'pointer' });
        temp = caliper.gisdk.ButtonController.getButton("gisdk_RS_area_pinRoute_button");
        temp.Enable();

        $("#RS_schedule_wrapper").css({ 'cursor': 'pointer' });
        $("#RS_schedule_download").css({ 'opacity': 1, 'pointer-events': 'auto' });
        
    }
    else {
        $("#RS_pin_route").prop('disabled', true);
        $("#RS_pin_route").children().prop('disabled', true);
        $("#RS_pin_route").css({ 'opacity': 0.5, 'cursor': 'not-allowed' });
        temp = caliper.gisdk.ButtonController.getButton("gisdk_RS_area_pinRoute_button");
        temp.Disable();
        var currTool = caliper.gisdk.ButtonController.currentTool;
        //var commandButton = currTool.button.attr("gisdk_command");
        var buttonID = caliper.gisdk.ButtonController.currentTool.button.attr("id"); 
        //if (commandButton == "GetRoute_by_point") {
        if (buttonID == "gisdk_RS_area_pinRoute_button") {
            temp = caliper.gisdk.ButtonController.getButton("gisdk_pan_button");
            temp.mouseDown();
        }

        $("#RS_schedule_wrapper").css({ 'cursor': 'not-allowed' });
        $("#RS_schedule_download").css({ 'opacity': 0.5, 'pointer-events': 'none' });

    }


    if (tableDataArr[client_RS.currentTable].length == 1) {

        $("#RS_remove_wrapper").css({ 'cursor': 'not-allowed'});
        $("#RS_remove_route").css({ 'opacity': 0.5, 'pointer-events': 'none' });


    }
    else {

        $("#RS_remove_wrapper").css({ 'cursor': 'pointer' });
        $("#RS_remove_route").css({ 'opacity': 1, 'pointer-events': 'auto' });
    }

    next_table = client_RS.currentTable == 0 ? 1 : 0;
    //$(".fixed-table-toolbar").children("div").eq(2).prop('title', 'החלף ל' + tableTitles[next_table]);
    $(".fixed-table-toolbar .BTbuttonRightSide").children("div").eq(0).children("span").eq(0).text(tableTitles[next_table]); 

    /*
    $(".fixed-table-toolbar").children("div").eq(10).children("span").eq(0).children("span").eq(0).text(selectionTitle);
    $(".fixed-table-toolbar").children("div").eq(10).children("span").eq(0).children("span").eq(1).text(tableTitles[client_RS.currentTable]);
    $(".fixed-table-toolbar").children("div").eq(10).children("span").eq(0).children("span").eq(2).text(tableDataArr[client_RS.currentTable].length);
    */
    $(".title-fixed-table-toolbar").children("div").eq(0).children("span").eq(0).children("span").eq(0).text(selectionTitle);
    $(".title-fixed-table-toolbar").children("div").eq(0).children("span").eq(0).children("span").eq(1).text(tableTitles[client_RS.currentTable]);
    $(".title-fixed-table-toolbar").children("div").eq(0).children("span").eq(0).children("span").eq(2).text(tableDataArr[client_RS.currentTable].length);

    

    $("#bootstrap-route-table-warp").css({ top: window.innerHeight - ($(".fixed-table-container.fixed-height").height() + 36 + 36 + 33 + 28) });

    myleft = ($('#slide_menus_panel').is(':visible')) ? $(window).width() - $('#slide_menus_panel').outerWidth(true) : null;

    mytop = window.innerHeight - $("#bootstrap-route-table-warp").height() - 12; // padding-bottom = 12

    caliper.map.draw_legend({ 'url': caliper_map_response.LegendFile, 'scope': caliper_map_response.MapScope, 'menuOffset': { left: myleft }, "tableOffset": { top: mytop } });

    $("#view_toolbox, #mapViewMenu").css({ "bottom": $("#bootstrap-route-table-warp").height() + 28 }); //footer height = 28 

    //************************************ TODO: FIX THIS BLOCK **************************************//
    //removeClassFromCanvasSelections('RSTableSelectedRows');
    leafletUtil.clearMarkersByID("RSTableRow_");

    client_RS.canvasSelectedRows = [];
    $("#RS_emphasize_route").prop('disabled', false);
    $("#RS_emphasize_route").css({ 'opacity': 1, 'cursor': 'pointer' });

};

toolkit.pgl_map.StatisticsBootstrapTableRows = function (obj_id) {

    if (client_RS.canvasSelectedRows.length > 0) {

        ////$("#excelSelect").children('option').eq(0).prop("disabled", true).css({ color: '#999', cursor: 'not-allowed' });
        ////$("#excelSelect").children('option').eq(1).prop("disabled", true).css({ color: '#999', cursor: 'not-allowed' });


        /*if (client_RS.canvasSelectedRows.length == 1) {

            $("#excelSelect").children('option').eq(0).prop("disabled", false).css({ color: '#000', cursor: 'default' });
            $("#excelSelect").children('option').eq(1).prop("disabled", false).css({ color: '#000', cursor: 'default' });
        }
        else {

            $("#excelSelect").children('option').eq(0).prop("disabled", true).css({ color: '#999', cursor: 'not-allowed' });
            $("#excelSelect").children('option').eq(1).prop("disabled", true).css({ color: '#999', cursor: 'not-allowed' });

        }*/

        ////document.getElementById("excelSelect").removeAttribute("disabled");
        ////document.getElementById('excelSelect').selectedIndex = -1;

        ////$("#excelSelect").data("activated", obj_id);
        ////$("#dialog").css({ visibility: "visible" }).dialog("open");

        client_RS.windowContent = '<!DOCTYPE html><html><head><style>';
        client_RS.windowContent += '.header {position: relative; left: 0;top: 0;width: 100%;height: 87px;color: black; background-color: white;display: block;padding: 0;}';
        client_RS.windowContent += 'table.BTReportTable {border-collapse: collapse; margin: auto; direction: rtl; margin-top: 5px;} table.BTReportTable td {border: 1px solid #38504B; padding: 0px;} table.BTReportTable th {background:rgba(56,80,75,0.8); border: 1px solid #38504B; color: white; padding: 2px;}';
        client_RS.windowContent += '</style></head><body>';
        client_RS.windowContent += '<div id="BTReportRoot" style="line-height:1.4; width: 207mm; padding:0.25mm; margin: 0 6px; text-align: right; border: 0.25mm solid #A9A9A9; border-radius: 5px; font-family: arial; font-size: 14px; display:none;">';   // margin: 0mm auto;


        client_RS.windowContent += '<div style="text-align: center;"><span id="reportTitle_BT" style="font-weight: bold; background: rgba(223, 223, 223, 0.3); display: inline-block;"></span>';


        client_RS.windowContent += '<div style="overflow:auto;"><table id="reportTable_BT" class="BTReportTable"></table></div></div>';


        client_RS.windowContent += '<div id="reportGraph_BT" style="direction:ltr; width:750px; height: 300px; margin:5px auto 10px auto; display:none;"></div>';

        client_RS.windowContent += '</div></body></html>';
        //client_RS.windowContent += '</body></html>';


        bootstrap_table_height = $('#bootstrap-route-table-warp').prop('aria-disabled') ? 0 : $('#bootstrap-route-table-warp').height(); 
        
        
        $.blockUI({

            message: client_RS.windowContent,

            css: {
                //width: (jQuery(window).width() / 3).toFixed(0) + 'px',
                width: '815px',
                height: (jQuery(window).height() / 1.15 - bootstrap_table_height).toFixed(0) + 'px',
                border: 'none',
                backgroundColor: 'white',
                color: 'black',
                overflow: 'auto',
                //'-webkit-transform': 'translateZ(0)',
                cursor: 'pointer',
                opacity: 0.95,
                left: ((jQuery(window).width() - 815 - 10) / 2).toFixed(0) + 'px',
                top: ((jQuery(window).height() - jQuery(window).height() / 1.15 - 42) / 2).toFixed(0) + 'px',
                textAlign: 'right',
                padding: '37px 5px 5px 5px'
            },
            //onOverlayClick: $.unblockUI,
            overlayCSS: {
                backgroundColor: '#404040', opacity: 0.6, cursor: 'auto'
            },
            // z-index for the blocking overlay 
            baseZ: 7502,
            // fadeIn time in millis; set to 0 to disable fadeIn on block 
            fadeIn: 500,
            // fadeOut time in millis; set to 0 to disable fadeOut on unblock 
            fadeOut: 500
        });

        var $header_BT_report = $('<div style="position:fixed; top:inherit; height:30px; width:207mm; margin: 2px 8px 0 0; z-index:1; background: rgba(223, 223, 223, 0.6); border-radius: 5px;"><table style="width:100%"><tr>' +
            '<td style="text-align: center;">' +
            '<span style="font-family:Arial; font-size:13px; color:#001566; font-weight: bold; display: inline-block; padding: 0 0 0 5px; position: relative; top: 1px;">דוחות:</span>'+
            '<select style="visibility:hidden;" id="excelSelect_BT"> </select>'+
            '</td>' +
            '<td style="width:25px; text-align: center;">' +
            '<input type="button" id="excelTable_BT" onclick="exportTableToCSV.apply(this, [$(&apos;#reportTable_BT&apos;), &apos;RoutesSchedule.csv&apos;]);" style="border:none; width:100%; height:100%; padding:5px 0 0 0; background:url(/icons/excel1-disable.png) center no-repeat; cursor:not-allowed;" disabled="disabled"/>' +
            '</td>' +
            '<td style="text-align: left; width:18px"><img src="/icons/help_cencel.png" style="position: relative; top: 1px;" onclick="$.unblockUI(); client_RS.windowContent = null;"/></td></tr></table></div>'); 

        $header_BT_report.prependTo($('.blockMsg'));


        $("#excelSelect_BT").html(""); //clean select list from previous options
        $("#excelSelect_BT").select2(excelSelect_BT_options).on('select2:select', selectBTExcel);

        selectBTExcel('CreatedailyScheduleReport', 'יציאות יומיות');


        $('.blockOverlay').click(function () {
            $.unblockUI();
            client_RS.windowContent = null;
        });

    }

};


var excelSelect_BT_options = {
    width: "190px",
    placeholder: {
        id: "-1",
        text: "בחר..."

    },
    minimumResultsForSearch: Infinity,
    dir: "rtl",
    data: [
        { id: -1, text: '' },
        { id: 'CreatedailyScheduleReport', text: 'יציאות יומיות' },
        { id: 'CreateWeeklyScheduleReport', text: 'יציאות שבועיות' }
    ]
   

};

selectBTExcel = function (val, text) {


    $("#BTReportRoot").css({ display: "block" });

    //$("#reportTitle_BT").text($(this).find(":selected").text());  //$(this).select2('data')[0].text
    var report_title_BT = text == null ? $(this).find(":selected").text() : text;
    $("#reportTitle_BT").text(report_title_BT);

    if ($('#reportTitle_BT').next().hasClass('orsad-BT')) {

        $('#reportTitle_BT').next().remove();
    }
    jQuery("#reportTable_BT").html("");


    jQuery("#reportGraph_BT").html("").css({ display: 'none' });
    

    $('#excelTable_BT').css({ "background": "url(/icons/excel1.png) center no-repeat", "cursor": "pointer" });
    $('#excelTable_BT').prop('disabled', false);


    $("#excelSelect").data("activated", "");

    //alert($(this).find(":selected").val());
    //window[$(this).find(":selected").val()](arguments);
    var report_func = text == null ? $(this).find(":selected").val() : val;

    if (text == null) {
        $(this).select2("val", -1);
    }
    
    window[report_func](arguments);
};


toolkit.pgl_map.ZoomBootstrapTableRows = function () {

    if (client_RS.canvasSelectedRows.length > 0) {

        prefix_len = "RSTableRow_".length;

        var request = caliper.map.getRequest();

        request.UI = toolkit.regions.World.app_name;
        var size = caliper.map.get_size();
        request.ImageWidth = Math.round(size.width);
        request.ImageHeight = Math.round(size.height);
        var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
        request.MapScope = (typeof gisdk_response["MapScope"] == "string") ? gisdk_response["MapScope"] : caliper.map.map_scope;

        request.ActiveLayer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];

        //var is_routesPixels = true; 
        request.RouteIDs = $.map(client_RS.canvasSelectedRows, function (item, index) {

            /*if (item[3] == null) {
                is_routesPixels = false;
            } */
            return parseInt(item[0].slice(prefix_len));
        });

        //if (is_routesPixels == true) {

        request.crs = leafletUtil.crs; 

        //caliper.map.RunMacro('SelectRSClass.Zoom2Routes', request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);
        caliper.map.RunMacro('SelectRSClass.Zoom2Routes', request, "MapService.config", "MapControl", toolkit.pgl_map.Zoom2RoutesResponse, 'transparent');
        //}
        
    }


};

toolkit.pgl_map.Zoom2RoutesResponse = function (response) {

    leafletUtil.setTranscadScope(response.RSScope, " ", false);

};


toolkit.pgl_map.RemoveEmphasizeBootstrapTableRows = function () {


    onlyMark_BT_uncheckbox = true;
    $("#bootstrap-route-table-tamplate").bootstrapTable('uncheckAll');

    
    $("#bootstrap-route-table-tamplate tr").removeClass("selected");

    //************************************ TODO: FIX THIS BLOCK **************************************//            
    //removeClassFromCanvasSelections('RSTableSelectedRows');
    leafletUtil.clearMarkersByID("RSTableRow_");

    client_RS.canvasSelectedRows = [];

    $("#RS_emphasize_route").prop('disabled', false);
    $("#RS_emphasize_route").css({ 'opacity': 1, 'cursor': 'pointer' });

    $("#bootstrap-route-table-tamplate").bootstrapTable('filterBy', {});
};

toolkit.pgl_map.EmphasizeBootstrapTableRows = function () {


    //canvasSelectionArray = canvasSelectionArray.concat(client_RS.canvasSelectedRows);
    //client_RS.canvasSelectedRows = [];

    if (client_RS.canvasSelectedRows.length > 0) {
        var request = caliper.map.getRequest();

        request.UI = toolkit.regions.World.app_name;
        var size = caliper.map.get_size();
        request.ImageWidth = Math.round(size.width);
        request.ImageHeight = Math.round(size.height);
        var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
        request.MapScope = (typeof gisdk_response["MapScope"] == "string") ? gisdk_response["MapScope"] : caliper.map.map_scope;

        request.ActiveLayer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];

        //console.log("client_RS.canvasSelectedRowsclient_RS.canvasSelectedRowsclient_RS.canvasSelectedRows44444444444444444bagggggg", client_RS.canvasSelectedRows);

        routeslonLatArr = [];
        routeslonLatIndexArr = [];

        name_key = dict.dictionary[ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]]["ROUTE_NAME"].name;
        ID_key = dict.dictionary[ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]]["ROUTE_ID"].name;
        prefix_len = "RSTableRow_".length; 

        emptyRouteslonLatArr = [];
        emptyRouteslonLatIndexArr = [];

        $.each(client_RS.canvasSelectedRows, function (index, item) {
            if (item[4] != null) {
                routeslonLatArr.push(item[4]);
                routeslonLatIndexArr.push(index);
            }
            else {

                route_id = item[0].slice(prefix_len);
                route_obj = _.find(client_RS.tableDataArr[0], function (obj) { return obj[ID_key] === route_id; });
                emptyRouteslonLatArr.push(route_obj[name_key]);
                emptyRouteslonLatIndexArr.push(index);
            }
        });

        request.routeslonLatArr = routeslonLatArr;
        //console.log("request.routeslonLatArrrequest.routeslonLatArr", request.routeslonLatArr);
        request.routeslonLatIndexArr = routeslonLatIndexArr;
        //console.log("request.routeslonLatIndexArrrequest.routeslonLatIndexArr", request.routeslonLatIndexArr);

        request.emptyRouteslonLatArr = emptyRouteslonLatArr;
        //console.log("request.emptyRouteslonLatArrrequest.emptyRouteslonLatArr", request.routesWithoutlonLatArr);
        request.emptyRouteslonLatIndexArr = emptyRouteslonLatIndexArr;
        //console.log("request.emptyRouteslonLatIndexArr", request.emptyRouteslonLatIndexArr);

        NProgress.start();

        caliper.map.RunMacro('SelectRSClass.GetRoutesPixels', request, "MapService.config", "MapControl", toolkit.pgl_map.GetRoutesPixelsResponse, 'transparent');

    }

};

toolkit.pgl_map.GetRoutesPixelsResponse = function (response) {

    NProgress.done();
    //caliper.map.hide_progress_bar(); // stop the progress bar from spinning
    //$.unblockUI();

    //PGL - Hebrew Support
    ///////////////////////////////////////////////////////////////////////
    pgl_json_response = caliper.get_json_string(response);

    //pgl_json_response_windows1255 = windows1255.decode(pgl_json_response);
    pgl_json_response_utf8 = decodeUtf8(pgl_json_response);

    //response = fromJsonString(pgl_json_response_windows1255);
    response = fromJsonString(pgl_json_response_utf8);
    ///////////////////////////////////////////////////////////////////////


    //console.log("response.routesPixelsresponse.routesPixelsresponse.routesPixels", response.routesPixels);   
    //console.log("client_RS.canvasSelectedRowsclient_RS.canvasSelectedRowsclient_RS.canvasSelectedRowsclient_RS.canvasSelectedRows55555555555555", client_RS.canvasSelectedRows);

    leafletUtil.clearMarkersByID("RSTableRow_");

    $.each(response.routeslonLatIndexArr, function (index, item) {

        client_RS.canvasSelectedRows[item][3] = response.routesPixels[index];

        leafletUtil.drawMarker(client_RS.canvasSelectedRows[item]);
        //addAndDrawCanvasSelection(client_RS.canvasSelectedRows[item]);


    });

 
    $.each(response.emptyRouteslonLatIndexArr, function (index, item) {

        client_RS.canvasSelectedRows[item][3] = response.emptyRoutesPixels[index];
        client_RS.canvasSelectedRows[item][4] = response.emptyRoutesCoords[index];

        leafletUtil.drawMarker(client_RS.canvasSelectedRows[item]);
        //addAndDrawCanvasSelection(client_RS.canvasSelectedRows[item]);


    });

    //client_RS.canvasSelectedRows = [];

};

toolkit.pgl_map.SelectBootstrapTableRows = function (evt) {

    toolkit.pgl_map.clickOnMapPos = getMousePos(evt, selectionCanvas);

    onlyMark_BT_uncheckbox = true;
    $("#bootstrap-route-table-tamplate").bootstrapTable('uncheckAll');

    //************************************ TODO: FIX THIS BLOCK **************************************//            
    //removeClassFromCanvasSelections('RSTableSelectedRows');
    leafletUtil.clearMarkersByID("RSTableRow_");

    client_RS.canvasSelectedRows = [];

    $("#RS_emphasize_route").prop('disabled', false);
    $("#RS_emphasize_route").css({ 'opacity': 1, 'cursor': 'pointer' });

    var request = caliper.map.getRequest();

    request.UI = toolkit.regions.World.app_name;

    request.GeoSelectName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.active[CurrentLayer] != null ? toolkit.pgl_map.generateSelectionName("RS", RSSelection.routesLayerName, RSSelection.appRandom, RSSelection.layerRandom) : null;
    request.FilterSelectName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.preRecordSFound[CurrentLayer] != null ? toolkit.pgl_map.generateSelectionName("GFS", request.ActiveLayer, CurrentApp, CurrentLayer) : null;
    request.CombinedSelectName = (request.GeoSelectName != null) || (request.FilterSelectName != null) ? toolkit.pgl_map.generateSelectionName("COM", ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer], CurrentApp, CurrentLayer) : null;

    request.ActiveLayer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]; //RSSelection.routesLayerName
    

    /*
    if ((request.GeoSelectName != null) && (request.FilterSelectName != null)) {
        request.showstatus = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].displayStatus[CurrentLayer] == null ? "selection" : ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].displayStatus[CurrentLayer]; //selection/geo/filter/Combined  
    }
    else if (request.GeoSelectName != null) {
        request.showstatus = "geo";

    }
    else {
        request.showstatus = "filter";
    }
    */
    request.showstatus = "Combined";

    request.PixelX = toolkit.pgl_map.clickOnMapPos.x; //caliper.map.event_x;
    request.PixelY = toolkit.pgl_map.clickOnMapPos.y; //caliper.map.event_y;
          
    caliper.map.RunMacro('SelectRSClass.GetNearestRoutes', request, "MapService.config", "MapControl", toolkit.pgl_map.GetNearestRoutesResponse, 'transparent');
   
};


toolkit.pgl_map.GetNearestRoutesResponse = function (response) {

    //caliper.map.hide_progress_bar(); // stop the progress bar from spinning
    //$.unblockUI();

    //PGL - Hebrew Support
    ///////////////////////////////////////////////////////////////////////
    pgl_json_response = caliper.get_json_string(response);

    //pgl_json_response_windows1255 = windows1255.decode(pgl_json_response);
    pgl_json_response_utf8 = decodeUtf8(pgl_json_response);

    //response = fromJsonString(pgl_json_response_windows1255);
    response = fromJsonString(pgl_json_response_utf8);
    ///////////////////////////////////////////////////////////////////////


    //console.log("response.routeNamesresponse.routeNamesresponse.routeNames", response.routeNames);

    //console.log("client_RS.tableDataArr client_RS.tableDataArr ",client_RS.tableDataArr ); 
    //console.log("cclient_RS.dataRecordsclient_RS.dataRecords ",client_RS.dataRecords );

    if (response.routeNames != null) {
        //if (client_RS.currentTable == 0) {

        name_key = dict.dictionary[ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]]["ROUTE_NAME"].name;

        ID_key = dict.dictionary[ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]]["ROUTE_ID"].name;

        onlyMark_BT_checkbox = true;

        BT_filter_obj = {};
        BT_filter_obj[name_key] = response.routeNames;
        $("#bootstrap-route-table-tamplate").bootstrapTable('filterBy', BT_filter_obj);

        $("#bootstrap-route-table-tamplate").bootstrapTable('checkBy', { field: name_key, values: response.routeNames });

        /*var first_pos = client_RS.tableDataArr[0].length;
        for (var j = 0; j < response.routeNames.length; j++) {
            var first_index = null;
            for (var i = 0; i < client_RS.tableDataArr[0].length; i++) {
                if (client_RS.tableDataArr[0][i][name_key] == response.routeNames[j]) {
                    first_index = i;
                    break;
                }
            }
            first_pos = first_pos > first_index ? first_index : first_pos;
        }

        $("#bootstrap-route-table-tamplate").bootstrapTable('scrollTo', { unit: 'rows', value: first_pos });
        */

        if (response.routeNames.length > 30) {

            $("#RS_emphasize_route").prop('disabled', true);
            $("#RS_emphasize_route").css({ 'opacity': 0.5, 'cursor': 'not-allowed' });

            $.each(response.routeNames, function (index, route_name) {

                route_obj = _.find(client_RS.tableDataArr[0], function (obj) { return obj[name_key] === route_name; });
                canvas_selec_id = "RSTableRow_" + route_obj[ID_key];

                if (client_RS.routesCoords[route_obj[ID_key]] == null) {

                    client_RS.canvasSelectedRows.push([canvas_selec_id, 'Line', 'red', null, null, "RSTableSelectedRows"]);

                }
                else {


                    client_RS.canvasSelectedRows.push([canvas_selec_id, 'Line', 'red', null, client_RS.routesCoords[route_obj[ID_key]], "RSTableSelectedRows"]);
                }




            });
            onlyMark_BT_checkbox = false;

        }
        else {

            selectedRows = [];

            $.each(response.routeNames, function (index, route_name) {
                route_obj = _.find(client_RS.tableDataArr[0], function (obj) { return obj[name_key] === route_name; });
                route_coords = client_RS.routesCoords[ID_key] != null ? client_RS.routesCoords[ID_key] : null;
                selectedRows.push([route_obj[name_key], route_obj[ID_key], route_coords]);

            });


            var request = caliper.map.getRequest();

            request.UI = toolkit.regions.World.app_name;
            /*
            var size = caliper.map.get_size();
            request.ImageWidth = Math.round(size.width);
            request.ImageHeight = Math.round(size.height);
            var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
            request.MapScope = (typeof gisdk_response["MapScope"] == "string") ? gisdk_response["MapScope"] : caliper.map.map_scope;
            */
            request.ActiveLayer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];
            request.selectedRows = selectedRows;

            NProgress.start();

            caliper.map.RunMacro('SelectRSClass.GetRoutesCoordsAndPixels', request, "MapService.config", "MapControl", toolkit.pgl_map.GetRoutesCoordsAndPixelsResponse, 'transparent');

        }

    }
    else {

        $("#bootstrap-route-table-tamplate").bootstrapTable('filterBy', {});

    }

};

toolkit.pgl_map.GetRoutesCoordsAndPixelsResponse = function (response) {

    NProgress.done();
    //caliper.map.hide_progress_bar(); // stop the progress bar from spinning
    //$.unblockUI();

    //PGL - Hebrew Support
    ///////////////////////////////////////////////////////////////////////
    pgl_json_response = caliper.get_json_string(response);

    //pgl_json_response_windows1255 = windows1255.decode(pgl_json_response);
    pgl_json_response_utf8 = decodeUtf8(pgl_json_response);

    //response = fromJsonString(pgl_json_response_windows1255);
    response = fromJsonString(pgl_json_response_utf8);
    ///////////////////////////////////////////////////////////////////////

    onlyMark_BT_checkbox = false;


    $.each(response.selectedRouteID, function (index, route_id) {

        canvas_selec_id = "RSTableRow_" + route_id;

        item = [canvas_selec_id, 'Line', 'red', response.routesPixels[index], response.routesCoords[index], "RSTableSelectedRows"];

        client_RS.canvasSelectedRows.push(item);

        leafletUtil.drawMarker(item);
        //addAndDrawCanvasSelection(item);


    }); 

};

toolkit.pgl_map.removeBootstrapTableRows = function (event) {

    event.preventDefault();

    jQuery('#choice_window').hide();

    var removeIDs = [];

    if (client_RS.canvasSelectedRows.length > 0) {

        prefix_len = "RSTableRow_".length;

        route_id =  

        removeIDs = $.map(client_RS.canvasSelectedRows, function (item, index) {


            return Number(item[0].slice(prefix_len)); 

        });


        leafletUtil.clearMarkersByID("RSTableRow_");

        client_RS.canvasSelectedRows = [];


        //console.log("removeIDs", removeIDs);

        var bootstrapGeoIDs = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.bootstrapTableIDs[CurrentLayer] != null ? ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.bootstrapTableIDs[CurrentLayer] : [];
        var bootstrapFilterIDs = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.bootstrapTableIDs[CurrentLayer] != null ? ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.bootstrapTableIDs[CurrentLayer] : [];

        ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.bootstrapTableIDs[CurrentLayer] = bootstrapGeoIDs = _.difference(bootstrapGeoIDs, removeIDs);
        ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.bootstrapTableIDs[CurrentLayer] = bootstrapFilterIDs = _.difference(bootstrapFilterIDs, removeIDs);

        //console.log("bootstrapGeoIDs", bootstrapGeoIDs);
        //console.log("bootstrapFilterIDs", bootstrapFilterIDs);



        //Combined
        var bootstrapUnionIDs = _.intersection(bootstrapGeoIDs, bootstrapFilterIDs);


        if (bootstrapUnionIDs.length > 0) {

            client_RS.tableDataArr = toolkit.pgl_map.createRouteBootstrapTable(bootstrapUnionIDs, client_RS.tableDataArr, ["ROUTE_ID", "MAKAT"], client_RS.dataRecords, client_RS.tableFieldsArr, "שאילתה");
       

        }
        else if ((bootstrapFilterIDs.length == 0) && (bootstrapGeoIDs.length > 0)) {


            client_RS.tableDataArr = toolkit.pgl_map.createRouteBootstrapTable(bootstrapGeoIDs, client_RS.tableDataArr, ["ROUTE_ID", "MAKAT"], client_RS.dataRecords, client_RS.tableFieldsArr, "שאילתה");


        }
        else if ((bootstrapGeoIDs.length == 0) && (bootstrapFilterIDs.length > 0)) {


            client_RS.tableDataArr = toolkit.pgl_map.createRouteBootstrapTable(bootstrapFilterIDs, client_RS.tableDataArr, ["ROUTE_ID", "MAKAT"], client_RS.dataRecords, client_RS.tableFieldsArr, "שאילתה");

        } 
        else {
            if ($("#bootstrap-route-table-warp").is(':visible')) {

                $("#bootstrap-route-table-tamplate").bootstrapTable('destroy');
                $("#bootstrap-route-table-tamplate").html("");
                $("#bootstrap-route-table-warp").hide();
                $("#bootstrap-route-table-warp").css({ "height": "auto" });

            }


            $("#view_toolbox, #mapViewMenu").css({ "bottom": "25px" });
            jQuery("#legend_window").css("top", window.innerHeight - $("#legend_window").height() - 28 - 12); //footer height = 28 // padding-bottom = 12

        }


        var request = caliper.map.getRequest();
        request.UI = toolkit.regions.World.app_name;

        //request.ActiveLayer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];
        request.routesLayerName = RSSelection.routesLayerName;

        request.RSGeoSelectName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.active[CurrentLayer] = toolkit.pgl_map.generateSelectionName("RS", RSSelection.routesLayerName, RSSelection.appRandom, RSSelection.layerRandom);       
        request.FilterSelectName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.preRecordSFound[CurrentLayer] != null ? toolkit.pgl_map.generateSelectionName("GFS", RSSelection.routesLayerName, CurrentApp, CurrentLayer) : null;
        request.CombinedSelectName = toolkit.pgl_map.generateSelectionName("COM", RSSelection.routesLayerName, CurrentApp, CurrentLayer);


        request.stopsLayerName = RSSelection.stopsLayerName;

        request.ShowRoutes = removeIDs; 


        request.MapScope = leafletUtil.calculateTranscadScope();

        request.crs = leafletUtil.crs;

        is_tc_redraw = true;


        $.blockUI({
            message: null,
            overlayCSS: { backgroundColor: "white", opacity: 0.4 }
        });


        caliper.map.RunMacro('SelectRSClass.ModifyCombinedSel', request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);

    /*
     
    myleft = ($('#slide_menus_panel').is(':visible')) ? $(window).width() - $('#slide_menus_panel').outerWidth(true) : null;
    mytop = window.innerHeight - $("#bootstrap-route-table-warp").height() -12; // padding-bottom = 12

    caliper.map.draw_legend({ 'url': caliper_map_response.LegendFile, 'scope': caliper_map_response.MapScope, 'menuOffset': { left: myleft }, "tableOffset": { top: mytop } });

    $("#view_toolbox, #mapViewMenu").css({ "bottom": $("#bootstrap-route-table-warp").height() + 28 }); //footer height = 28
         
    */




    }

 


};




toolkit.pgl_map.createDetailFormatter = function (index, row, $element) {

    layerName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];
  
    var html = [];
    html.push('<div style="word-wrap: break-word; color: #565d64;">');

    $.each(row, function (key, value) {

        if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoTable[CurrentLayer].detailFormatter[key][0]) {

            field = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoTable[CurrentLayer].detailFormatter[key][1]; 

            if ((dict.dictionary[layerName][field].type == "Real") && (value != null)) {

                html.push('<span style="display: inline-block; width: 180px; margin-right: 25px; overflow: hidden; white-space:nowrap; text-overflow:ellipsis;">&nbsp;&#x25cf;<b>' + key + ': </b> ' + Math.round(value * 100) / 100 + '&nbsp;</span>'); //value.toFixed(2)
            }
            else {
                html.push('<span style="display: inline-block; width: 180px; margin-right: 25px; overflow: hidden; white-space:nowrap; text-overflow:ellipsis;">&nbsp;&#x25cf;<b>' + key + ': </b> ' + value + '&nbsp;</span>');
            }
        }
    });
    html.push('</div>');

    //return s.split('&').join('&amp;').split('<').join('&lt;').split('"').join('&quot;').split("'").join('&#39;');

    return html.join('');
};


//response.routeNames
toolkit.pgl_map.createRouteDetailFormatter = function (index, row, $element) {

    //console.log("rowrowrowrowrowrowrowrowrow", row);

    layerName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];

    var html = [];
    html.push('<div style="word-wrap: break-word; color: #565d64;">');
    $.each(row, function (key, value) {

        if (client_RS.visibleDetailFormatterArr[client_RS.currentTable][key] != null)  //ROUTE_NAME or  ROUTE_ID == null
        {
            if (client_RS.visibleDetailFormatterArr[client_RS.currentTable][key][0]) {

                field = client_RS.visibleDetailFormatterArr[client_RS.currentTable][key][1];

                if ((dict.dictionary[layerName][field].type == "Real") && (value != null)) {

                    html.push('<span style="display: inline-block; width: 180px; margin-right: 25px; overflow: hidden; white-space:nowrap; text-overflow:ellipsis;">&nbsp;&#x25cf;<b>' + key + ': </b> ' + Math.round(value * 100) / 100 + '&nbsp;</span>');

                }
                else {
                    html.push('<span style="display: inline-block; width: 180px; margin-right: 25px; overflow: hidden; white-space:nowrap; text-overflow:ellipsis;">&nbsp;&#x25cf;<b>' + key + ': </b> ' + value + '&nbsp;</span>');

                }


            }
        }
    });
    html.push('</div>');

    //return s.split('&').join('&amp;').split('<').join('&lt;').split('"').join('&quot;').split("'").join('&#39;');

    return html.join('');
};








