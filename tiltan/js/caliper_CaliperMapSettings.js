
    if (typeof caliper === 'undefined')
        var caliper = {};
    
    // Change these parameters to match your web site
    caliper.map_settings                    = {};
    caliper.map_settings.image_size         = null; // {"width": 1680, "height": 1050}; // set it to null if you don't want fixed image size
    caliper.map_settings.max_image_size     = Math.round(Math.max(2 * screen.width,2 * screen.height)); // maximum image width or height in pixels
    caliper.map_settings.reload_on_resize   = true; // whether to redraw the map on window resize or change orientation
    caliper.map_settings.legend_window_width = 310;
    caliper.map_settings.cache_parameters   = {"MapService.MethodName": ["Parameter1","Parameter2","Parameter2"]};
    //caliper.map_settings.map_server_url = isproduction ? "MapServer.aspx" : "tiltan/MapServer.aspx";
    caliper.map_settings.map_server_url = "MapServer.aspx";
    caliper.map_settings.map_server_timeout = 60; // in seconds === 1 minute
    caliper.map_settings.base_url           = "/AccessMaps3";
    caliper.map_settings.state_abbreviation = "DC";        // anywhere in the united states
    caliper.map_settings.window_title       = "Caliper Map Viewer";
    caliper.map_settings.contact_email      = "support@caliper.com";
    caliper.map_settings.data_folder        = "Data";
    caliper.map_settings.slider_steps       = [    0   ,    10   ,    20  ,      30 ,      40 ,      50 ,     60  ,      70  ,     80  , 90     ,       100    ];
    caliper.map_settings.slider_scales      = [ 5000   , 100000   , 200000  , 300000  , 400000 , 500000  , 1000000 , 2500000  , 5000000 , 10000000 ,  21656600 ],
    caliper.map_settings.slider_tooltips    = { "Streets"           :  [    1000  ,   200000 ],
                                        "Cities and Towns"  :  [  210000  ,  1000000 ],
                                        "Counties"          :  [ 1010000  ,  2000000 ],
                                        "States"            :  [ 2010000  , 10000000 ],
                                        "North America"     :  [10010000  , 22000000 ] };
    //caliper.map_settings.initial_map_scope   = "-77.005870 38.882905 15.062202 9 Miles"; // Washington DC
    //caliper.map_settings.max_map_scope = caliper.map_settings.initial_map_scope;
    caliper.map_settings.initial_map_name    = "TouchMap";
    // ignore these map layers in the Legend and the Info tool
    caliper.map_settings.ignore_layers       = [ "TOLL Node" , "Intermodal Terminals" , "Water Area" ,
					 "Wildlife Refuge" , "Railroad Xing (100K)" ,
					 "Commercial Airport" , "River" , "State (low)" ,
					 "State Boundary" , "Railroad (100k)" , "Indian Reservation" , 
					 "Census Place (2000)" , "Census Tract" ,
					 "North America" , "National Forest" , "2000 Urbanized Area" , "2000 Urban Cluster" , 
                     "Water Area" , "Voting District", "County" , "Populated Place" , "Intersections" ,
                     "Node" , "Hwy Nodes" , "Highway Node" , "River Node" , "Military Base" , "National Park" , 
                     "Interstate Node" , "Nodes" , "Centroid" , "5-Digit ZIP Code" ,
                     "Nation" , "5-Digit ZIP Centroid" ,  "Highway Node", "River Node" , "Landmark Area" ,
                     "Railroad Node" , "North America Land", "State" , "Railroad" , "Time Zone" , "5-Digit ZIP Code" ,
                     "County Subdivision" , "5-Digit ZIP Centroid" , 
					 "River/Brook/Stream" , "Highway/Freeway" , "Point Landmark" , "Building Footprint" ,
					 "Populated Place" , "Water Area" , "Census Tract" , "Intersections" , "City/Census Place" ];
    // ignore these map layers in the "Table" menu item
    caliper.map_settings.ignore_table_layers = caliper.map_settings.ignore_layers;
    // geocoding map file
    caliper.map_settings.geocoding_map_name     = "TouchMap";
    caliper.map_settings.geocoding_width        = 0.75;         // Miles
    caliper.map_settings.regions = {};
    caliper.map_settings.regions.list = {};
    caliper.map_settings.regions.map_files = {};
    // draw path annotation
    caliper.map_settings.draw_path              = true;    // set it to true if you want to enable the set_path() function
    caliper.map_settings.shortest_path_layer    = null;    // set it to null if you don't want to draw linked shortest path
    caliper.map_settings.shortest_path_network  = null;
    caliper.map_settings.draw_shortest_path     = false;   // if true then tries to annotate shortest path, else annotate straight lines
    // The geocoding map must include these layers: "Streets" , "5-Digit ZIP Centroid", "5-Digit ZIP Code" , "Populated Place" , and "State (low)"
    caliper.map_settings.street_layer = "Street Layer";                 // street layer used for geocoding and reverse geocoding
    caliper.map_settings.street_name_field = "Street Name Field";       // street layer name field
    caliper.map_settings.node_layer = "Node Layer";                     // street node layer used for snapping clicked coordinates to nearest node
    caliper.map_settings.snap_to_node_field = "Node Snap Field";        // snap to nodes that have non-null values of the snap_to_node_field
    // these are the default event handlers that the user can overwrite
    caliper.map_settings.print_function = function() { console.log("caliper.map_settings.print_function"); };
    caliper.map_settings.on_click    = function(response) { write_log("on_click event - location updated: " + response.Address + " " + response.City + " " + response.PostalCode + " " + response.Longitude + " " + response.Latitude )}
    caliper.map_settings.on_success  = function(response) { write_log("on_success event - found location: " + response.Address + " " + response.City + " " + response.PostalCode + " " + response.Longitude + " " + response.Latitude); };
    caliper.map_settings.on_apply    = function(response) { write_log("on_apply event - confirmed location: " + response.Address + " " + response.City + " " + response.PostalCode + " " + response.Longitude + " " + response.Latitude); };
    caliper.map_settings.on_close    = function(response) { alert_event("on_close event - closing geocoder window with Longitude " + response.Longitude + " and Latitude " + response.Latitude)};
    caliper.map_settings.on_error    = function(response) { caliper.map.hide_progress_bar();
                                                            if ((typeof response === "object") && (response.hasOwnProperty("Message")))
                                                                { write_log("on_error event - " + response.Message); alert_event(response.Message);  }
                                                           else { write_log("on_error event - the geocoding server ran into an error. Please try again."); alert_event("The geocoding server ran into an error. Please try again."); } };
    caliper.map_settings.on_path_error = function(response) { if ((typeof response === "object") && (response.hasOwnProperty("Message")))
                                                                { write_log("on_error event - " + response.Message); alert_event(response.Message);  }
                                                           else { write_log("on_error event - the geocoding server ran into an error. Please try again."); alert_event("The geocoding server ran into an error. Please try again."); } };

    // caliper.map_settings.info_layers["Topic Name|Map Name"] = list of selection layers, sorted in ascending order from the smallest areas to the largest areas
    caliper.map_settings.show_info_window     = false; // when clicking on the map run set_location and do not display the info window
    caliper.map_settings.info_layers          = { "Default" : [ "Street" , "Postal Area" , "Populated Place" ] };
    // list of selection layers used at run-time when a map is loaded
    caliper.map_settings.selection_layers    = caliper.map_settings.info_layers["Default"];
    caliper.map_settings.number_data_rows    = 256;
    caliper.map_settings.request_data_columns = 256;
    caliper.map_settings.display_data_columns = 256;
    caliper.map_settings.max_selection_width = 2; // 50 miles.
    caliper.map_settings.show_columns        = {};
    // ignore some internal data columns when you draw a dataview table
    caliper.map_settings.hide_columns        = [ "area:1" , "[area:1]" , "perimeter" , "size" ,
					 "id" , "id:1" , "[id:1]" , "length" , "dir" , "data" , "area" , "lon" , "lat" ,
					 "longitude" , "latitude" , "coloring" , "color" , "label" , "[label:1]" , "[formula:1]" ,
					 "ccstyle" , "cstyle" , "index" , "type" , "formula" , "size" ]; // , "n missoula tazs" , "[n missoula tazs]" ];
    caliper.map_settings.district_search_field = "District";   // this field must be present in every plan district layer
    caliper.map_settings.report_deviation      = true;         // report deviation from Population ideal value in district table  
    caliper.map_settings.query = null;
    // map layers to ignore in the "Layers on Map" list
    // validation steps on submitting plans. Can be: DistrictNumber, Unassigned, NonContiguous
    caliper.map_settings.on_submit_plan      = "Nothing"; // "DistrictNumber, Unassigned, NonContiguous";
    // Set a default user profile for the plan viewer
    if (typeof caliper === 'undefined') var caliper = {};
    caliper.user = {};
    caliper.user.profile = {
            UserName:   caliper.map_settings.data_folder,
            DataFolder: caliper.map_settings.data_folder,
            State:      caliper.map_settings.state_abbreviation,
            Email:      caliper.map_settings.contact_email
    };
    // this object is filled when caliper.DrawInitialMap is called.
    // It will contain all of the key-value pairs stored in caliper.user.config_file
    caliper.user.Data = {}; 
    caliper.user.config_file = "MapService.config";
    // Custom error messages                
    caliper.map_settings.messages = {
        "find nodes on the network": "Please select a location in the study area and try again",
        "unable to connect":"Sorry, the mapping server is currently turned off, please try again later.",
        "too many conn": "Sorry, the mapping server is reaching capacity, please try again later.",
        "no records found": "No data found for the input location.",
        "contains no data": "No records found matching your query."};