// pgl\dvlp.js

var toolkit = toolkit || {};
toolkit.test = {};

toolkit.test.SelectionName = null; 

toolkit.test.setmap = function () {
    var target = "פרויקטים";
    //var mymap = "Theme901_3";
    var mymap = "Theme901_8";
    
    var request = caliper.map.getRequest();
    // prepare the request parameters
    request.UI = toolkit.regions.World.app_name;
    request.target = target;
    request.mymap = mymap;
    //alert("i was in test alert macro. The ui is: " + request.UI);

    caliper.map.RunMacro('BasicClass.SetTargetThMap', request, "MapService.config", "MapControl", toolkit.test.setmap_response);
}

toolkit.test.setmap_response = function (response) {
    alert("message: " + "\n" + response.Msg);
    caliper.map.handler.onCompleteUpdateMap(response); // redraw the map image 
};


toolkit.test.alert = function () {
    var request = caliper.map.getRequest();
    // prepare the request parameters
    request.UI = toolkit.regions.World.app_name;
    alert("i was in test alert macro. The ui is: " + request.UI);

    caliper.map.RunMacro('BasicClass.Alert', request, "MapService.config", "MapControl", toolkit.test.alert_response);
    }


toolkit.test.alert_response = function (response) {
    $.unblockUI();
    caliper.map.hide_progress_bar(); // stop the progress bar from spinning
    var error_message = response["Message"]; // "OK" if there are no errors
    var msg = response.Msg;
    alert(msg);
    if (error_message != null) { alert("error: " + error_message); }
};


toolkit.test.set_select = function () {
    var target = "תכניות בינוי";
    var request = caliper.map.getRequest();

    // prepare the request parameters
    request.UI = toolkit.regions.World.app_name;
    request.target = target;
    request.SelectionName = toolkit.test.SelectionName; 
    alert(toolkit.test.SelectionName);
    caliper.map.RunMacro('SelectClass.MakeSelect', request, "MapService.config", "MapControl", toolkit.test.set_select_response);
}

toolkit.test.set_select_response = function (response) {
    $.unblockUI();
    toolkit.test.SelectionName = response.SelectionName; 
    caliper.map.handler.onCompleteUpdateMap(response); // redraw the map image 
}


toolkit.test.clear_select = function () {

    var target = "תכניות בינוי";
    var request = caliper.map.getRequest();

    // prepare the request parameters
    request.UI = toolkit.regions.World.app_name;
    request.target = target;
    request.SelectionName = toolkit.test.SelectionName;

    caliper.map.RunMacro('SelectClass.ClearSelection', request, "MapService.config", "MapControl", toolkit.test.clear_select_response);
}

toolkit.test.clear_select_response = function (response) {
    //$.unblockUI();
    toolkit.test.SelectionName = null;
    caliper.map.handler.onCompleteUpdateMap(response); // redraw the map image 
}

/*
toolkit.example1.On_OffTopology = function (layername, on_or_off) {

    var gisdk_response = caliper_map_response;

    var gisdk_request = caliper_map_request;

    console.log("gisdk_response", gisdk_response);
    console.log("gisdk_request", gisdk_request );


    var request = caliper.map.getRequest();

    console.log("request", request);

    request.Command = "redraw";

    // prepare the request parameters
    request.UI = 'WorldMapsUI';
    //request.showTopology = on_or_off; // "Topology" or "None"
    request.ArrowHead = on_or_off; // "Topology" or "None"
    request.Hebrew_characters_parmeter = "תומר מלוקה";
    //request.layername = layername;
    request.LayerName = layername;
    caliper.map.RunMacro('WorldMapsClass.On_OffTopology', request, 'MapService.config', 'MapControl', toolkit.example1.On_OffTopology_response);
}


toolkit.example1.On_OffTopology_response = function (response) {
  
    caliper.map.hide_progress_bar(); // stop the progress bar from spinning
    var error_message = response["Message"]; // "OK" if there are no errors
 
    caliper.map.handler.onCompleteUpdateMap(response); // redraw the map image

};

*/
/*toolkit.example1.On_OffTopology_InitialMap = function (request, layername) {

    alert(5);

    request.Command = "redraw";

    // prepare the request parameters
    request.UI = 'WorldMapsUI';
    request.layername = layername;
    request.showTopology = "None"; 
    caliper.map.RunMacro('WorldMapsClass.On_OffTopology', request, 'MapService.config', 'MapControl', caliper.map.handler.DrawInitialMap);
}


toolkit.example1.On_OffTopology_UpdateMap = function (request, requestConfig, callback_function, layername, on_or_off) {
   
    // prepare the request parameters
    request.UI = 'WorldMapsUI';
    request.layername = layername;
    request.showTopology = on_or_off; // "Topology" or "None"
    caliper.map.RunMacro('WorldMapsClass.On_OffTopology', request, requestConfig, 'MapControl', callback_function); //callback_function == caliper.map.handler.onCompleteUpdateMap
}*/ 

// -----------------------------------------------





