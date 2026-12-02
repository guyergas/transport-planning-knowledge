if (typeof caliper === 'undefined') var caliper = {};

if (typeof caliper.map === "undefined") caliper.map = {};

if (typeof caliper.map.handler === "undefined") caliper.map.handler = {};

//Title and balloon help for map window and map toolbox
caliper.map.map_window_title = "Map ";
caliper.map.map_window_tooltip = "To navigate this map, choose one of the zoom or pan tools and click on the map window.";
caliper.map.toolTitle = "Navigate the Map";
caliper.map.toolBalloon = "To change the map location, choose one of the zoom or pan tools and click and drag the cursor on the map. " + "To get information about the layers under the cursor, choose the (i) info button and then click on the map.";

caliper.Annotation = null;

caliper.map.SNAP_DISTANCE = 10; //10 pixels
caliper.map.MAX_MAP_HISTORY = 20; //maximum of previous maps stored in history

caliper.map.image_obj = null; // dojo object storing the image in the surface object
caliper.map.map_url = "";
caliper.map.map_legend_url = "";
caliper.map.map_scope = "";
caliper.map.map_scale = 10;

caliper.map.map_width = 0;
caliper.map.map_height = 0;

caliper.map.zoomLevels = new Array(2500, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000);
caliper.map.zoomTargetScale = 10;

caliper.map.command = 'zmin';
caliper.map.cursor = "pointer";
caliper.map.click_to_pan = false; // default to click and drag to pan

caliper.map.mapCenter = {
    x: 0,
    y: 0
};

caliper.map.mapContainer = null; //container object on which the surface object and image object display
caliper.map.mapSurface = null; //surface object to attach map image

caliper.map.shapeRect = null; //rectangle scope defined by zoom and select tools, in the format of top_left_x | top_left_y | width | height
caliper.map.shapePan = null; //pan-shifting values, in the format of shift_x|shift_y
caliper.map.shapeCircle = null; //circle specs create by select_circle tool, in the format of center_x | center_y | radius_x | radius_y

caliper.map.shapeToolContainer = null; //library of shape tools and methods: rect, circle, mark and laso
caliper.map.mouseUpHandler = null; //handler function associated with individual tool, gets called on mouse-up event on map image object
caliper.map.doubleClickHandler = null; //handler function associated with individual tool, gets called on mouse-up event on map image object

//PGL- addisional varible
caliper.map.cancelAreaSelection = false;

caliper.map.updateMapCallbackMessages = null; //a list of call-back messages set by the caller of MSG_RedrawMap, they will be fired onup
//successfully finished onCompleteUpdateMap

caliper.map.mapScopeHistory = []; //stores the map scopes in chronical order

caliper.map.closeLasso = true;
caliper.map.circleSelected = false;

caliper.map.click_orig_x = 0;
caliper.map.click_orig_y = 0;
caliper.map.mouse_down_clicked = false;

caliper.map.print_window = null;

caliper.map.bookmarks = null;
caliper.map.legendVisible = true;

caliper.map.MAPWINDOWINITX = 262; // x position of map window
caliper.map.IMAGEWIDTH = 820;
caliper.map.IMAGEHEIGHT = 295;


// compare the request image size to the response image size
// image1 and image2 are object literals: {"width":x,"height":y}
caliper.map.sizes_are_different = function(image1,image2) {
    if ((typeof image1 != "object") || (typeof image2 != "object") || (image1 === null) || (image2 === null)) return true;
    if ((! image1["width"]) || (! image1["height"]) || (! image2["width"]) || ( ! image2["height"])) return true;
    if ((isNaN(image1["width"])) || (isNaN(image1["height"])) || (isNaN(image2["width"])) || (isNaN(image2["height"]))) return true;
    if (Math.abs(image1["width"]-image2["width"])>image2["width"]*0.1) return true;
    if (Math.abs(image1["height"]-image2["height"])>image2["height"]*0.1) return true;
    return false;
};


// estimate the size of the map image
caliper.map.get_size = function () {
	var doc = this_browser.isFrame ? window.frameElement : window;
	var is_frame = window.frameElement != null;
    var _width =  Math.round(Math.min(2*screen.width,jQuery(doc).width())); // account for very large monitors
    var _height = Math.round(Math.max(400, jQuery(window).height()));
    var _origin = jQuery("#DisplayMap").offset();
	if ((typeof _origin != "object") || (_origin === null)) _origin = { left: 0, top: 0 };
    if (_origin.left>100) _width = _width - _origin.left;
    if ((typeof caliper.map.map_width == "number") && (caliper.map.map_width>100) && (caliper.map.map_width<3000)) {
        _width = caliper.map.map_width;
    }
    
    if ((typeof caliper.map.map_height == "number") && (caliper.map.map_height>100) && (caliper.map.map_height<3000)) {
        _height = caliper.map.map_height;
    }
    if (typeof _origin.top == "undefined") {
        _origin.top = 0;
    }
    if (typeof _origin.left == "undefined") {
        _origin.left = 0;
    }
	write_log("In " + String(doc) + " the map size is " + String(_width) + " by " + String(_height) + " pixels"); // correct image size
	return ({
		width: _width,
		height: _height,
		left: _origin.left,
		top: _origin.top
	});
};


// "Draw Initial Map" event handler
caliper.map.DrawMaxScaleMap = function() {
	var request = caliper.map.getRequest();
	var size = caliper.map.get_size();
	request.ImageWidth = Math.round(size.width);
	request.ImageHeight = Math.round(size.height);
	request.MapScope = caliper.map_settings.max_map_scope;
	request.Command = "redraw";
	caliper.map.RunMacro("MapService.RedrawMap", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);
};

caliper.map.theme_maps = ["#theme_map"];
caliper.map.must_redraw_map = false;
caliper.map.number_redraws = 0;
caliper.map.draw_image = function (args) {

    caliper.map.must_redraw_map = false;
    var map_image_url    = args.url;        
    caliper.map.map_url  = map_image_url;
    var map_image_scope  = args.scope;
    var map_image_height = args.height;
    var map_image_width  = args.width;
    if (jQuery("#map_container").length<1) {
        return alert_event("Missing HTML div element map_container on this web page");
    }
    caliper.map.theme_map = caliper.map.theme_maps[0];
    if (jQuery(caliper.map.theme_map).length<1) {
        return alert_event("Missing HTML div element " + caliper.map.theme_map + " on this web page");
    }
    // Compute map_container and map_image x offset
    // jQuery("#DisplayMap").css("position", "fixed"); // prevent the maps from scrolling
    // caliper.map.disable_dragging(caliper.map.mapContainer);
    var offset = { left:0, top: 0};
    jQuery("#map_container").offset(offset);
    // jQuery(caliper.map.mapContainer).offset(offset); // keep "map_image" in sync with "map_container"
    // jQuery("#theme_map").offset(offset);
    var size = caliper.map.get_size();
    if (args.set_image_size) {
        size.height = map_image_height;
        size.width  = map_image_width;
    }
    var map_element_id = caliper.map.theme_map.replace("#","");
    var this_height = document.getElementById(map_element_id).height;
    var this_width  = document.getElementById(map_element_id).width;
    var image_height = Math.round(Math.min(size.height));
    var image_width = Math.round(Math.min(size.width));
    write_log("caliper.map.draw_image size: " + image_width + " by " + image_height + " pixels");
    if (caliper.map.sizes_are_different(args,size)) {
        write_log("caliper.map.draw_image: " + String(args.url) + " size " + String(args.width) + " by " + String(args.height) +
                    " is different from request size " + String(size.width) + " by " + String(size.height));
        // we bail out, hoping that the caller will ask us to redraw the map at the correct size later
        caliper.map.must_redraw_map = true;
        return caliper.map.reset_surface();      
    }
    // if (args.url.indexOf("map.png")>=0) return;
    caliper.map.number_redraws += 1;
    // decide whether this image can be drawn or we need to call "MapService.RedrawMap" to draw it with the correct size
    var image_loaded = false;
    var set_map_offset = true;

    
    ////caliper.map.display_image = new Image();
   
    ////caliper.map.display_image.src = map_image_url;
 
    //caliper.map.display_image.onload = function () {

        var offset = { left:0, top: 0};
        jQuery("#map_container").offset(offset);
        jQuery(caliper.map.mapContainer).offset(offset); // keep "map_image" in sync with "map_container"
    ////jQuery(caliper.map.theme_map).attr("src", map_image_url).stop(true,true).fadeIn(500);
        image_loaded = true;
        caliper.map.map_width = map_image_width;
        caliper.map.map_height = map_image_height;
        // manage printable map and legend jQuery("#printable_map").attr("src",map_image_url).attr("width",image_width),attr("height",image_height);
        // store map image information using jQuery.cookie to be used in the next 30 minutes
        var expire_date = new Date();
        expire_date.setTime(expire_date.getTime() + (30 * 60 * 1000));
        // Using jQuery.cookie plugin https://github.com/carhartl/jquery-cookie
        jQuery.cookie("map_scope", map_image_scope, {expires: expire_date});
        jQuery.cookie("map_width", String(map_image_width), {expires: expire_date});
        jQuery.cookie("map_height", String(map_image_height), {expires: expire_date});
    ////jQuery.cookie("map_url", map_image_url, {expires: expire_date});
        caliper.map.reset_surface();
        toolkit.app.draw_image_completed();

        //PGL: fix the top map offset
        jQuery("#theme_map").offset({ top: 0, left: 0 });
        //jQuery("#theme_map").offset({ top: $("#header_table").height(), left: 0 });

        jQuery("#theme_map").css("left", "0px");

       
        write_log("image loaded, offset:", jQuery("#theme_map").offset());

  
    //};
};


// reset the surface annotations, tools and buttons for this map after a map redraw
caliper.map.reset_surface = function() {

   
    //PGL - change zoom out
    //if (jQuery.inArray(caliper.map.command, ["zmin", "zmout"]) >= 0) {

    if (jQuery.inArray(caliper.map.command, ["zmin"]) >= 0) {
       if (caliper.map.select_area_works()) {
           var select_area_obj = jQuery(caliper.map.mapContainer).imgAreaSelect({ instance: true });
            if (typeof select_area_obj == "object" ) select_area_obj.cancelSelection();
       }
    }

    /*//PGL - add this block code and erase it because it doesn't work in IE 10 problem of not clearing the selection. 
    /////////////////////////////////////////////////////////////////////////////////////////
    flag_imgAreaSelect = 0;

    // click an drag to draw a rectangle
    jQuery(caliper.map.theme_map).imgAreaSelect({
        "handles": true,
        "parent": "body",
        "onSelectEnd": caliper.map.onSelectEnd
    });
    /////////////////////////////////////////////////////////////////////////////////////////*/

    //caliper.map.selectButton(caliper.map.command);

    //caliper.map.init_surface();

    caliper.map.event_stack = [];
    caliper.map.start_position = null;
    caliper.map.end_position = null;
    caliper.map.pan_origin_scope = null;
      

    /*caliper.map.make_draggable(caliper.map.mapContainer);

    if (caliper.map.select_area_works()) jQuery(caliper.map.mapContainer).imgAreaSelect({ "remove": true });
    caliper.map.disable_dragging(caliper.map.mapContainer);
    jQuery(caliper.map.theme_map).unbind("click");  // avoid binding the event too many times
   
    caliper.map.enable_dragging(caliper.map.mapContainer);*/ 
   

};


// toggle showing or hiding #legend_window or #dataview
caliper.map.toggle_window = function(image_button,window_id) {
    var is_true = true;
    var expression = jQuery(image_button).attr("data-condition");
    if (typeof expression == "string") { 
        is_true = eval(expression);
    }
    if (is_true) {
        jQuery(window_id).toggle();
        var image_src = (jQuery(window_id).is(":visible")) ? jQuery(image_button).attr("data-active") : jQuery(image_button).attr("data-inactive");
        jQuery(image_button).attr("src",image_src);

        //jQuery(image_button).qtip({style: {name: 'light'},content: jQuery(image_button).attr("alt") ,show: 'mouseover',hide: 'mouseout'});

        var image_state = (jQuery(window_id).is(":visible")) ? "active" : "inactive";
        jQuery(image_button).attr("data-state",image_state);
    }


};

caliper.map.toggle_legend = function (legend_button, legend_window) {


    caliper.map.toggle_window(legend_button, legend_window);

    /*
    if ($('#slide_menus_panel').is(':visible')) {
        caliper.map.draw_legend({ 'url': caliper_map_response.LegendFile, 'scope': caliper_map_response.MapScope, 'menuOffset': { left: $(window).width() - $('#slide_menus_panel').outerWidth(true) } });
    } else {
        caliper.map.draw_legend({ 'url': caliper_map_response.LegendFile, 'scope': caliper_map_response.MapScope, 'menuOffset': null });
    };
    */

    myleft = ($('#slide_menus_panel').is(':visible')) ? $(window).width() - $('#slide_menus_panel').outerWidth(true) : null;
    mytop = ($("#bootstrap-table-warp").is(':visible')) ? window.innerHeight - $("#bootstrap-table-warp").height() : null;

    caliper.map.draw_legend({ 'url': caliper_map_response.LegendFile, 'scope': caliper_map_response.MapScope, 'menuOffset': { left: myleft }, "tableOffset": { top: mytop } });

};

caliper.map.toggle_legend_new = function (legend_button, legend_window) {

    jQuery(legend_window).toggle();
    var src_img = jQuery(legend_window).is(":visible") ? "/icons/legend-tool-active.png" : "/icons/legend-tool-inactive.png";
    jQuery(legend_button).attr("src", src_img);

    /*
    if ($('#slide_menus_panel').is(':visible')) {
        caliper.map.draw_legend({ 'url': caliper_map_response.LegendFile, 'scope': caliper_map_response.MapScope, 'menuOffset': { left: $(window).width() - $('#slide_menus_panel').outerWidth(true) } });
    } else {
        caliper.map.draw_legend({ 'url': caliper_map_response.LegendFile, 'scope': caliper_map_response.MapScope, 'menuOffset': null });
    };
    */

    myleft = ($('#slide_menus_panel').is(':visible')) ? $(window).width() - $('#slide_menus_panel').outerWidth(true) : null;
    mytop = caliper.map.calculateTop_legend();

    caliper.map.draw_legend({ 'url': caliper_map_response.LegendFile, 'scope': caliper_map_response.MapScope, 'menuOffset': { left: myleft }, "tableOffset": { top: mytop } });


};

caliper.map.show_legend = function (response) {

    response = response == null ? caliper_map_response : response; 

    //$image_button = $('#gisdk_legend_button');
    $image_button = $('#new_gisdk_legend_button');

    $('#legend_window').show();

    //$image_button.attr("src", $image_button.attr("data-active"));
    //$image_button.attr("data-state", 'active');
    $image_button.attr("src", "/icons/legend-tool-active.png");

    /*
    if ($('#slide_menus_panel').is(':visible')) {
        caliper.map.draw_legend({ 'url': caliper_map_response.LegendFile, 'scope': caliper_map_response.MapScope, 'menuOffset': { left: $(window).width() - $('#slide_menus_panel').outerWidth(true) } });
    } else {
        caliper.map.draw_legend({ 'url': caliper_map_response.LegendFile, 'scope': caliper_map_response.MapScope, 'menuOffset': null });
    };
    */

    myleft = ($('#slide_menus_panel').is(':visible')) ? $(window).width() - $('#slide_menus_panel').outerWidth(true) : null;
    mytop = caliper.map.calculateTop_legend();

    caliper.map.draw_legend({ 'url': response.LegendFile, 'scope': response.MapScope, 'menuOffset': { left: myleft }, "tableOffset": { top: mytop } });

};

caliper.map.calculateTop_legend = function () {


    const elements = [
        "#streetViewContainer",
        "#bootstrap-route-table-warp",
        "#bootstrap-table-warp"
        
    ];

    for (let selector of elements) {
        const $el = $(selector);
        if ($el.is(':visible')) {
            return window.innerHeight - $el.height() -12; // padding-bottom = 12
        }
    }

    return null;
  
}; 

//caliper.map.legend_offset = null;
caliper.map.draw_legend = function (args) {

    //PGL
    /*
    var legend_url = args.url;
    var map_scope = args.scope;
    if (typeof legend_url == "string") {
        if (typeof caliper.map.base_url == "string") {
            legend_url = caliper.map.base_url + args.url;
        }
        caliper.map.legend_url = legend_url;
        jQuery("<img>").attr("src", legend_url).load(
        function() {
            // determine legend position
            write_log("caliper.map.draw_legend load event " + legend_url);
            jQuery("#map_legend").attr("src",legend_url);
            var my_offset    = jQuery("#legend_window").offset();
            var image_height = this.height;
            var image_width  = this.width;
            var legend_left  = (my_offset.left >= window_size.width - image_width - 30) || (my_offset.left <= 30) ?
                                window_size.width - image_width - 30 :
                                my_offset.left;
            var legend_top = (my_offset.top >= window_size.height - image_height - 30) || (my_offset.top <= 30) ?
                                window_size.height - image_height - 30:
                                my_offset.top;
            var legend_width = image_width + 3;
            var legend_height = image_height + 20;
            if (jQuery("#gisdk_legend_button").attr("data-state") == "active") {
                jQuery("#legend_window").css("width",legend_width);
                jQuery("#legend_window").css("height",legend_height);
                jQuery("#legend_window").show().animate({ opacity: 0.90 }, 100);
                jQuery("#gisdk_legend_button").attr("src",jQuery("#gisdk_legend_button").attr("data-active"));
            }
            if ((! this_browser.isFF) && (! this_browser.isIE)) {
                jQuery("#legend_window").css("position","absolute");
            }
            write_log("caliper.map.draw_legend offset " + String(legend_left) + " " + String(legend_top));
            caliper.map.legend_offset = {top:legend_top,left:legend_left};
            jQuery("#legend_window").css("top",legend_top);
            jQuery("#legend_window").css("left",legend_left);
            jQuery("#legend_window").draggable({handle: '.title_bar', containment: '#map_container'});
        });
    }
    */

    var legend_url = args.url;
    var map_scope = args.scope;

    if (typeof legend_url == "string")
    {
        if (typeof caliper.map.base_url == "string") {
            legend_url = caliper.map.base_url + args.url;
        }
        caliper.map.legend_url = legend_url;
           
        // determine legend position
        write_log("caliper.map.draw_legend load event " + legend_url);
        jQuery("#map_legend").attr("src",legend_url);

        var img = new Image();
        img.src = legend_url;

        var canvas = document.getElementById("legend_canvas");
        var ctx = canvas.getContext('2d', { willReadFrequently: true });


        img.onload = function () {

            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);

            var imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            var pixels = imgData.data; // get pixel data
            for (var i = 0; i < pixels.length; i += 4) {
                var r = pixels[i];
                var g = pixels[i + 1]
                var b = pixels[i + 2];

                if (r > 250 && g > 250 && b > 250) {
                    pixels[i + 3] = 0;
                    //count++;
                }
            }
            ctx.putImageData(imgData, 0, 0);


            var height = img.naturalHeight

            /*var width = img.naturalWidth;
            
      
            jQuery("#legend_window").css("width", width+5);                                                
            jQuery("#legend_window").css("height", height+29);
            */

            //$("#legend_window").draggable({ handle: '.title_bar', scroll: false, containment: [0, $("#header_table").height(), window.innerWidth - $("#legend_window").outerWidth(), window.innerHeight - $("#legend_window").height()] });//$("#legend_window").offset().top = 79 = bottom header   
            //$("#legend_window").draggable({ handle: '.title_bar', scroll: false, containment: "#theme_canvas" });
            //$("#legend_window").draggable({ handle: "#legendTitle", scroll: false, containment: "#theme_canvas" });

            //jQuery("#legend_window").css("top", window.innerHeight - $("#legend_window").height() - 5);
            //jQuery("#legend_window").css("left", window.innerWidth - $("#legend_window").outerWidth() - 5);
          
            /*
            leftBorder = window.innerWidth;
            if (args.menuOffset != null) {

                leftBorder = (args.menuOffset.left != 0) ? args.menuOffset.left : window.innerWidth; 

            }*/
            leftBorder = (args.menuOffset != null) ? args.menuOffset.left : window.innerWidth;
            leftBorder = (leftBorder != null) ? leftBorder : window.innerWidth;

            topBorder = (args.tableOffset != null) ? args.tableOffset.top : window.innerHeight;
            topBorder = (topBorder != null) ? topBorder : window.innerHeight;

            //jQuery("#legend_window").css("top", topBorder - $("#legend_window").height() - 28 - 12); //footer height = 28 // padding-bottom = 12

            $("#map_legend").css({ display: "none" });
            $("#legend_canvas").css({ display: "block" });

            if ((height == 49) && ($("#postgresLayersLegend").is(":hidden")))
            {
                //jQuery("#legend_window").css("top", window.innerHeight - $("#legend_window").height() - 35); // 25

                //jQuery("#legend_window").css("left", leftBorder - $("#legend_window").outerWidth() + 5);

                /*
                $("#map_legend").css({ display: "none" });
                $("#legend_canvas").css({ display: "block" });
                */

                //$("#legend_window").removeClass("floating_window");
                $("#legend_window").css({ 'border': 'none', 'background-color': 'transparent' });
                
                
     
                $("#legendTitle").parent().css({ display: "none" });

            }
            else
            {
               

                //jQuery("#legend_window").css("top", window.innerHeight - $("#legend_window").height()- 35); // -5

                //jQuery("#legend_window").css("left", leftBorder - $("#legend_window").outerWidth() - 5);
               
                /*
                $("#map_legend").css({ display: "block" });
                $("#legend_canvas").css({ display: "none" });
                */
                //$("#legend_window").addClass("floating_window");
                $("#legend_window").css({ 'border': '1px solid #35a7dc', 'background-color': '#f0f0f0' });

                $("#legendTitle").parent().css({ display: "table-row" }); 

            }


            jQuery("#legend_window").css("top", topBorder - $("#legend_window").height() - 28 ); //footer height = 28
            jQuery("#legend_window").css("left", leftBorder - $("#legend_window").outerWidth()); 

             
            $("#legend_window").draggable({ handle: "#legendTitle", scroll: false, containment: [0, $("#header_panel").height(), leftBorder - $("#legend_window").outerWidth() , window.innerHeight - $("#legend_window").height() -28] });
            
        }

            
        if (jQuery("#gisdk_legend_button").attr("data-state") == "active") {
                
            jQuery("#legend_window").show().animate({ opacity: 1 }, 100);  //0.80
            jQuery("#gisdk_legend_button").attr("src", jQuery("#gisdk_legend_button").attr("data-active"));
                
        }



        /*
        if ((!this_browser.isFF) && (!this_browser.isIE)) {
            jQuery("#legend_window").css("position", "absolute");
        }
        else
        {
            $("#legendMinimizer").css("width", 5);

        }
        */ 
        
    }

    else
    {
        caliper.map.legend_url = null;
        jQuery("#legend_window").hide();
        jQuery("#gisdk_legend_button").attr("src",jQuery("#gisdk_legend_button").attr("data-inactive"));
    }
};


caliper.draw_second_map = false;
caliper.DrawInitialMap = function(static_map) {


    //alert(4);
    pgl_alert(flag_alert, 4);

    //set map window and toolbox title and balloon help
    jQuery("#map_window_title").html(caliper.map.map_window_title);
    jQuery("#map_window_tooltip").attr("title", caliper.map.map_window_tooltip);

    //subscribe to listen to event messages
    jQuery("#map_window").bind("MSG_RedrawMap", caliper.map.handler.redrawMap);
    jQuery("#map_window").bind("MSG_clearTools", caliper.map.clearTools);
    jQuery("#map_window").bind("MSG_completeSelectingMap", caliper.map.handler.closePrintWindow);
    jQuery("#map_window").bind("MSG_completeMapSurface", caliper.map.handler.updatePosition);
    jQuery("#map_window").bind("MSG_updateToolboxPosition", caliper.map.handler.updatePosition);
    jQuery('#zoomMinus').click(caliper.map.zoomMinus);
    jQuery('#zoomPlus').click(caliper.map.zoomPlus);

    // Load the config file for the current user, store caliper.map.Data, and redraw the initial map.
    // You can retrieve it later with caliper.map.getData()
    var map_name = caliper.map_settings.initial_map_name;

    // Parse URL "ViewMap.aspx?map=Data Folder//Map Name.map"
    var input_map_file = jQuery.map(window.location.search.substring(1).split("&"), function (item) {
        var parts = item.split("=");
        if (parts.length === 2 && parts[0] === "map") {
            return decodeURIComponent(parts[1]).replace(/\+/g, " ");
        }
        return null;
    });

    if (jQuery.isArray(input_map_file)) {
        if (input_map_file.length > 0) {
            map_name = input_map_file[0];
        }
    }

    caliper.map.map_name = map_name;
    caliper.map.map_file = caliper.map.get_map_file(map_name);


    var previous_map_scope = jQuery.cookie("map_scope");

    if (previous_map_scope === null || previous_map_scope.length < 10) {
        write_log("resetting map scope to initial scope");
        previous_map_scope = caliper.map_settings.initial_map_scope;
    }
    write_log("previous_map_scope: " + previous_map_scope);
    var previous_map_width = jQuery.cookie("map_width");
    if (previous_map_width === null || previous_map_width.length < 3 || parseInt(previous_map_width, 10) < 100) {
        previous_map_width = 250;
    } else {
        previous_map_width = parseInt(previous_map_width);
    }

    var previous_map_height = jQuery.cookie("map_height");
    if (previous_map_height === null || previous_map_height.length < 3 || parseInt(previous_map_height, 10) < 100) {
        previous_map_height = 200;
    } else {
        
    }

    var previous_map_url = jQuery.cookie("map_url");
    if (previous_map_url === null || previous_map_url.length < 5) {
        previous_map_url = jQuery("#theme_map").attr("src"); // caliper.map_settings.base_url + "/icons/map.png";
    }
    

    // compute fixed map window width and height
    var size = caliper.map.get_size();
    previous_map_width = Math.round(Math.min(caliper.map_settings.max_image_size, size.width));//1600;//
    previous_map_height = Math.round(Math.min(caliper.map_settings.max_image_size, size.height));//800;//
    caliper.draw_second_map = true;

    // jQuery("#map_control,#map_container,#map_image").css("max-height", "" + String(previous_map_height) + "px");
    jQuery("#map_control,#map_container,#map_image").offset({ left: 0, top: 0 }).css("height", "" + String(previous_map_height) + "px");
   

    write_log("caliper.DrawInitialMap: previous_map_width: " + String(previous_map_width) + " previous map height: " + String(previous_map_height));

    caliper.map.show_progress_bar();
    var drawing_parameters = {
        "MapAttributes": "map.xml",
        "ImageHeight": previous_map_height,
        "MaxCircleRadius": 100,
        "MapName": map_name,
        "MapFile": caliper.map.map_file,
        "ImageWidth": previous_map_width,
        "MapScope": previous_map_scope,
        "InitialMapScope": previous_map_scope,
        "MapControl": "1.0",
        "ImageQuality": 81,
        "MapURL": previous_map_url,
        "IsInitialMap": true,
        "StaticMap": static_map,
        "MinWidth": 1 //,
        //"Transparent": 1
    };

    for (var module_name in toolkit) {
        if (toolkit.hasOwnProperty(module_name) && (typeof toolkit[module_name] == "object")) {
            if (jQuery.isFunction(toolkit[module_name].on_initial_map)) {
                drawing_parameters = toolkit[module_name].on_initial_map(drawing_parameters);

            }
        }

    }

    //drawing_parameters["TomerStatus"] = { "tomer1": 1, "tomer2": 2 };

    //PGL
    //caliper.map.handler.DrawInitialMap(drawing_parameters);
    toolkit.pgl_map.add_drawing_parameters_initial_map(drawing_parameters);

};


// Parse a map_name "Topic Name|Map Name" into a map file "Topic Name\\Map Name.map"
caliper.map.get_map_file = function(map_name) {
    if (typeof map_name != "string") return null;
    var map_file = map_name.replace(/\+/g, " ") + ".map";
    return map_file.replace(/\|/g, "\\");
};

// Translate a map file "Topic Name\\Map Name.map" to a map name "Topic Name|Map Name"
caliper.map.get_map_name = function(map_file) {
    if (typeof map_file != "string") return null;
    var map_name = map_file.replace(/\\/g, "|");
    return map_name.replace(/\.map/, "");
};

caliper.map.getZoomValue = function(evt) {
    var CARRIAGE_RETURN = 13; //key code for carriage return
    var BACK_SPACE = 8; //key code for back-space
    var ALEFT = 37,
        AUP = 38,
        ARIGHT = 39,
        ADOWN = 40;
    var validKeys = [CARRIAGE_RETURN, BACK_SPACE, ALEFT, AUP, ARIGHT, ADOWN];

    var hitReturn = false;
    var zoomValue, zoomValueInt = -1;
    var keyCode = -1;

    zoomValue = jQuery("#zoomValue").attr("value");

    if (this_browser.isIE) keyCode = window.event.keyCode;
    else keyCode = evt.keyCode;

    if (validKeys.indexOf(keyCode) < 0 && (keyCode < 48 || keyCode > 57)) {
        jQuery("#zoomValue").attr("value", zoomValue.substring(0, zoomValue.length - 1));
        return; //must be between 0-9
    }
    if (keyCode === CARRIAGE_RETURN) hitReturn = true;

    if (hitReturn) {
        var segments = zoomValue.split(":");
        if (segments.length > 1) zoomValue = segments[segments.length - 1];
        zoomValueInt = parseInt(zoomValue);

        if (typeof(zoomValueInt) != "NaN" && zoomValueInt > 0) {

            caliper.map.zoomTargetScale = zoomValueInt;
            caliper.map.onZoomBarEnd(evt);
        }
    }
};

caliper.map.adjustZoomBarPosition = function() {
    return;

    var zoomBar = jQuery("#zoomBar");
    var height_shift = 90;

    if (zoomBar[0]) {
        var map_left = parseInt(jQuery("#map_window").css("left"));
        var map_top = parseInt(jQuery("#map_window").css("top"));

        jQuery("#zoomBar").css("left", map_left + 10);
        jQuery("#zoomBar").css("top", map_top + caliper.map.map_height + height_shift);
        jQuery("#zoomMinus").css("left", map_left + 5);
        jQuery("#zoomMinus").css("top", map_top + caliper.map.map_height + height_shift + 13);
        jQuery("#zoomPlus").css("left", map_left + 220);
        jQuery("#zoomPlus").css("top", map_top + caliper.map.map_height + height_shift + 13);
        jQuery("#zoomValuePrefix").css("left", map_left + 238);
        jQuery("#zoomValuePrefix").css("top", map_top + caliper.map.map_height + height_shift + 15);
        jQuery("#zoomValue").css("left", map_left + 248);
        jQuery("#zoomValue").css("top", map_top + caliper.map.map_height + height_shift + 12);
    }

    // if(typeof (caliper.map.zoomLevels) != "object") jQuery("#zoomBar").slider("disable");
    // caliper.map.zoomLevels.sort(function(a,b){return a - b});
};

caliper.map.setCommand = function(input_command) {
    // write_log("caliper.map.setCommand " + input_command);
    caliper.map.command = input_command;
};


/**
 * Mouse_Down event handler: record mouse coordinate, create drawing object.
 */
caliper.map.onMouseDown = function (event, ui) {

    var clickType = caliper.gisdk.ButtonController.getCurrentToolType();
    if (clickType === undefined) {
        write_log("caliper.map.onMouseDown clickType is null, returning...");
        return;
    }
    
    caliper.map.mouse_down_clicked = true;
    caliper.map.ctrlKey = event.ctrlKey || (event.metaKey && navigator.appVersion.indexOf("Macintosh") >= 0);
    if (this_browser.isIE) {
        if (caliper.map.shapeToolContainer && caliper.map.shapeToolContainer.lassoSegments) {
            caliper.map.click_orig_x = event.x - caliper.map.click_orig_offset.x;
            caliper.map.click_orig_y = event.y - caliper.map.click_orig_offset.y;
        } else {
            caliper.map.click_orig_x = event.layerX;
            caliper.map.click_orig_y = event.layerY;
            caliper.map.click_orig_offset = {
                x: event.clientX - event.layerX,
                y: event.clientY - event.layerY
            };
        }
    } else {
        caliper.map.click_orig_x = event.layerX;
        caliper.map.click_orig_y = event.layerY;

        if (Utils.isFF35 && typeof(event.target.offsetTop) != 'undefined') caliper.map.click_orig_y = caliper.map.click_orig_y - event.target.offsetTop;
    }
    write_log("caliper.map.onMouseDown event stack",caliper.map.event_stack);
    write_log("clickType: " + clickType + " " + String(caliper.map.click_orig_x) + " " + String(caliper.map.click_orig_y));
    switch (clickType) {
        case 'rect':
        if (caliper.map.shapeToolContainer) caliper.map.shapeToolContainer.createRect({
            x: caliper.map.click_orig_x,
            y: caliper.map.click_orig_y,
            rect_shreshold: 2
        });
        break;
        case 'pan':
        if (caliper.map.event_stack.indexOf("startDragging")<0) {
            caliper.map.startDragging(event, ui);
            
        } else {
            // do something
        }
        break;
    case 'point':
        if (caliper.map.shapeToolContainer) {
            if (caliper.map.shapeToolContainer.existsMark()) caliper.map.shapeToolContainer.mark.update({
                x: caliper.map.click_orig_x,
                y: caliper.map.click_orig_y
            });
            else
            caliper.map.shapeToolContainer.createMark({
                x: caliper.map.click_orig_x,
                y: caliper.map.click_orig_y
            });
        }
        break;
    case 'circle':
        if (caliper.map.shapeToolContainer) {
            if (caliper.map.shapeToolContainer.circle) caliper.map.shapeToolContainer.circle.destroy();
            caliper.map.shapeToolContainer.createCircle({
                x: caliper.map.click_orig_x,
                y: caliper.map.click_orig_y
            });
        }
        break;
    case 'shape':
    case 'line':
        var lasso_length = 0;
        if (caliper.map.shapeToolContainer) {
            if (caliper.map.shapeToolContainer.lasso) {
                caliper.map.shapeToolContainer.lasso.destroy();
                caliper.map.shapeToolContainer.createLasso({
                    x: caliper.map.click_orig_x,
                    y: caliper.map.click_orig_y
                });
            } else if (caliper.map.shapeToolContainer.lassoSegments) {
                lasso_length = caliper.map.shapeToolContainer.lassoSegments.addNode({
                    x: caliper.map.click_orig_x,
                    y: caliper.map.click_orig_y
                });
                var arguments = {
                    distance_pixel: lasso_length
                };
                jQuery("div.listener").trigger("MSG_updateDistance", new Array(arguments));
            } else
            caliper.map.shapeToolContainer.createLasso({
                x: caliper.map.click_orig_x,
                y: caliper.map.click_orig_y
            });
        }
        break;
    }
    //event.preventDefault();
    if (clickType != "pan") { this_browser.stopEvent(event); };
};

/**
 * Mouse_DoubleClick event handler -  gets called in addition to onMouseDown
 * double click to close shape tool
 */
caliper.map.onDoubleClick = function(event) {

    if (!caliper.map.mouse_down_clicked) return;

    var clickType = caliper.gisdk.ButtonController.getCurrentToolType();
    if (clickType === undefined) return;

    if ((clickType === 'shape' || clickType === 'line') && caliper.map.shapeToolContainer.lassoSegments) {
        var arg = {};
        arg.autoClose = (caliper.map.command === 'shape');
        caliper.map.shapeToolContainer.completeLasso(caliper.map.shapeToolContainer.lassoSegments, arg);
        caliper.map.mouse_down_clicked = false;
        var measuringString = caliper.map.shapeToolContainer.generateSelectingString();
        var segments = measuringString.split("|");
        if (segments.length > 3) caliper.gisdk.ButtonController.runCurrentTool(event);
    }

    this_browser.stopEvent(event);
};

caliper.map.onDrop = function(event) {
    caliper.map.event_stack.push("onDrop");
    write_log("caliper.map.onDrop",caliper.map.event_stack);
    jQuery(caliper.map.mapContainer).css('cursor','move');
    var end_position = caliper.map.getEventPosition(event);
    if ((end_position.top > 0) && (end_position.left > 0)) {
        caliper.map.end_position = end_position;
    };
    event.preventDefault();
};

caliper.map.onDragEnter = function(event) {
    caliper.map.event_stack.push("onDragEnter");
    write_log("caliper.map.onDragEnter",caliper.map.event_stack);
    jQuery(caliper.map.mapContainer).css('cursor','move');
    var end_position = caliper.map.getEventPosition(event);
    if ((end_position.top > 0) && (end_position.left > 0)) {
        caliper.map.end_position = end_position;
    };
    event.preventDefault();  
};

caliper.map.onDragOver = function (event) {
    // Chrome on the Mac sequence of events: 
    // ["startDragging","moveDragging","onDragEnter","onDraggingOver","onDrop"]  
    // Internet Explorer 10 on Windows 7 sequence of events:
    // ["startDragging","moveDragging","stopDragging","finishDragging"] 

    jQuery(caliper.map.mapContainer).css('cursor', 'move');
    jQuery(document).css('cursor','move');
    var end_position = caliper.map.getEventPosition(event);
    if ((end_position.top > 0) && (end_position.left > 0)) {
        caliper.map.end_position = end_position;
        var delta_y = caliper.map.end_position.top - caliper.map.start_position.top;
        var delta_x = caliper.map.end_position.left - caliper.map.start_position.left;
        jQuery(caliper.map.mapContainer).offset({top:delta_y,left:delta_x});
    }
    if (caliper.map.event_stack.indexOf("onDraggingOver")<0) {
        write_log("caliper.map.onDragOver",caliper.map.event_stack);
        caliper.map.event_stack.push("onDraggingOver"); 
    }
    event.preventDefault();
};

/**
 * Mouse_Move event handler: update drawing object.
 */


caliper.map.onMouseMoveForDraggable = function (event) {

    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

    if (gisdk_response.MinXY != null) //if (gisdk_response.startCoord != null)
    {
        // curr_position.clientX == event.clientX
        // curr_position.clientY == event.clientY

        var curr_position = caliper.map.getEventPosition(event);

        coord_X = gisdk_response.MinXY[0] + (curr_position.clientX / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
        coord_Y = gisdk_response.MinXY[1] - (curr_position.clientY / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

        //$("#currCoord").text("X: " + coord_X.toFixed(1) + " Y: " + coord_Y.toFixed(1) + " px: " + curr_position.clientX + " py: " + curr_position.clientY);
        $("#currCoord").text("X: " + coord_X.toFixed() + " Y: " + coord_Y.toFixed());

    }
};

caliper.map.onMouseMove = function(event) {

    //closeAllParentButtonToolBox();

    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

    if (gisdk_response.MinXY != null) //if (gisdk_response.startCoord != null)
    {
        // curr_position.clientX == event.clientX
        // curr_position.clientY == event.clientY

        var curr_position = caliper.map.getEventPosition(event);

        coord_X = gisdk_response.MinXY[0] + (curr_position.clientX / gisdk_response.ImageWidth) * gisdk_response.MapWidth*1000;  
        coord_Y = gisdk_response.MinXY[1] -(curr_position.clientY / gisdk_response.ImageHeight) * gisdk_response.MapHeight*1000; 
        
        //$("#currCoord").text("X: " + coord_X.toFixed(1) + " Y: " + coord_Y.toFixed(1) + " px: " + curr_position.clientX + " py: " + curr_position.clientY);
        $("#currCoord").text("X: " + coord_X.toFixed() + " Y: " + coord_Y.toFixed());

    }

    var clickType = caliper.gisdk.ButtonController.getCurrentToolType();
    if (caliper.map.event_stack.indexOf("startDragging") < 0) return;
    if (caliper.map.event_stack.indexOf("moveDragging")<0) {
        caliper.map.event_stack.push("moveDragging");
    }

    jQuery(caliper.map.mapContainer).css('cursor','move');
    //jQuery(document).css('cursor','move');
    var end_position = caliper.map.getEventPosition(event);
    if ((end_position.top > 0) && (end_position.left > 0)) {
        caliper.map.end_position = end_position;
        if (caliper.map.event_stack.indexOf("onDragEnter")<0) {
            var delta_y = caliper.map.end_position.top - caliper.map.start_position.top;
            var delta_x = caliper.map.end_position.left - caliper.map.start_position.left;
            jQuery(caliper.map.mapContainer).offset({top:delta_y,left:delta_x});
        }
    }

    // http://stackoverflow.com/questions/2745028/chrome-sets-cursor-to-text-while-dragging-why
    // if (typeof event.originalEvent == "object") event.originalEvent.preventDefault();
    // event.preventDefault();
    
    // write_log("caliper.map.onMouseMove " + clickType,caliper.map.event_stack);
    return false;


    if (!caliper.map.mouse_down_clicked) return;

    if (clickType === undefined) return;

    if (this_browser.isIE) {
        current_x = event.x - caliper.map.click_orig_offset.x;
        current_y = event.y - caliper.map.click_orig_offset.y;
    } else {
        current_x = event.layerX;
        current_y = event.layerY;

        if (Utils.isFF35 && typeof(event.target.offsetTop) != 'undefined') current_y = current_y - event.target.offsetTop;
    }

    if (current_x < 0) current_x = 0;
    else if (current_x > caliper.map.map_width - 1) current_x = caliper.map.map_width - 1;
    if (current_y < 0) current_y = 0;
    else if (current_y > caliper.map.map_height - 1) current_y = caliper.map.map_height - 1;
    if (caliper.map.mouse_down_clicked) {
        rect_orig_x = caliper.map.click_orig_x;
        rect_orig_y = caliper.map.click_orig_y;
        switch (clickType) {
        case 'rect':
            if (caliper.map.shapeToolContainer && caliper.map.shapeToolContainer.rect) caliper.map.shapeToolContainer.rect.update({
                x: current_x,
                y: current_y
            });
            break;
        case 'pan':
            if (current_x > caliper.map.map_width) current_x = caliper.map.map_width;
            else if (current_x < 0) current_x = 0;
            if (current_y > caliper.map.map_height) current_y = caliper.map.map_height;
                else if (current_y < 0) current_y = 0;
            break; //PAN
        case 'circle':
            r1 = Math.floor(Math.sqrt((current_x - caliper.map.click_orig_x) * (current_x - caliper.map.click_orig_x) + (current_y - caliper.map.click_orig_y) * (current_y - caliper.map.click_orig_y)));

            if (caliper.map.shapeToolContainer && caliper.map.shapeToolContainer.circle) {
                r1 = caliper.map.shapeToolContainer.circle.update({
                    r: r1
                });
                var arguments = {
                    distance_pixel: r1
                };
                jQuery("div.listener").trigger("MSG_updateDistance", new Array(arguments));
            }
            break;
        case 'shape':
        case 'line':
            if (caliper.map.shapeToolContainer.lassoSegments) caliper.map.shapeToolContainer.lassoSegments.update({
                x: current_x,
                y: current_y
            });
            break;
        }
    } //if(caliper.map.mouse_down_clicked)
    this_browser.stopEvent(event);
};

//
//image coordinate values of mouse clicks that get set to hidden variables:
// zmin/zmout/info/select_by_rect/select_by_point:
//  caliper.map.shapeRect  -  string in the format of top_left_x | top_left_y | width | height
//
// pan:
//  caliper.map.shapePan   -  string in the format of shift_x | shift_y 
//
// circle:
//  caliper.map.shapeCircle-  String in the format of center_x | center_y | radius_x | radius_y
//
/**
 * Mouse_Up event handler: generate drawing object shape, destroy drawing object, and send
 * command and shape coordinates to web service.
 */
caliper.map.onMouseUp = function (event, ui) {

    if (event.button == 0) { //left mouse button
        var clickType = caliper.gisdk.ButtonController.getCurrentToolType();
        if ((typeof clickType === "undefined") || (clickType === undefined)) {
            write_log("caliper.map.onMouseUp clickType is null! returning...");
            return;
        }
        var pos = caliper.map.getEventPosition(event);
        caliper.map.event_x = pos.left;
        caliper.map.event_y = pos.top;
        caliper.map.shapeRect = String(caliper.map.event_x) + "|" + String(caliper.map.event_y) + "|0|0";
        var shift_x = Math.round((caliper.map.map_width * 0.5) - pos.left);
        var shift_y = Math.round((caliper.map.map_height * 0.5) - pos.top);
        write_log("caliper.map.onMouseUp event stack",caliper.map.event_stack);
        if (clickType == "drag")
        {
            if ((caliper.map.event_stack.indexOf("stopDragging")>=0) || (caliper.map.running_method)) {
                if (caliper.map.event_stack.indexOf("finishDragging")<0) {
                    caliper.map.event_stack.push("finishDragging");

                    write_log("caliper.map.onMouseUp called after stopDraggging...",caliper.map.event_stack);
                }
                //this_browser.stopEvent(event);
                return false;
            }

            caliper.map.stopDragging(event,ui);
        }
        if ((typeof caliper.map.start_position === "object") && (typeof caliper.map.end_position === "object") &&
            (caliper.map.start_position != null) && (caliper.map.end_position != null)) {
            shift_x = Math.round(caliper.map.end_position.left - caliper.map.start_position.left);
            shift_y = Math.round(caliper.map.end_position.top - caliper.map.start_position.top);
        }
        caliper.map.shapePan = String(shift_x) + "|" + String(shift_y);
        write_log("clickType: " + clickType + " pos.type: " + pos.type + " pos.message: " + pos.message + " caliper.map.shapeRect: " + caliper.map.shapeRect);
        switch (clickType) {
            case 'rect':
                // you may have clicked or clicked and dragged 
                if (caliper.map.shapeToolContainer && caliper.map.shapeToolContainer.rect) {
                    caliper.map.shapeRect = caliper.map.shapeToolContainer.rect.toString(); //rectangle shape specification in the format of UL_x|UL_y|width|height
                    caliper.map.shapeToolContainer.rect.destroy();
                }


                break;
            case 'pan':
                shift_x = 0;
                shift_y = 0;            
                if ((typeof caliper.map.start_position === "object") && (typeof caliper.map.end_position === "object") && (caliper.map.start_position != null) && (caliper.map.end_position != null)) {
                    shift_x = Math.round(caliper.map.end_position.left - caliper.map.start_position.left);
                    shift_y = Math.round(caliper.map.end_position.top - caliper.map.start_position.top);
                }           
                caliper.map.shapePan = String(shift_x) + "|" + String(shift_y);
                write_log("shapePan:" + String(caliper.map.shapePan));

                jQuery(caliper.map.mapContainer).css('cursor', 'default');

                break;
            case 'point':
                if (caliper.map.shapeToolContainer.existsMark()) {
                    caliper.map.shapeRect = caliper.map.shapeToolContainer.mark.complete();
                    caliper.map.shapeRect = caliper.map.shapeToolContainer.addMark(caliper.map.shapeRect = caliper.map.shapeToolContainer.mark);
                    caliper.map.shapeRect = caliper.map.shapeToolContainer.mark.toString() + "|0|0";
                    write_log("shapeRect:" + caliper.map.shapeRect + " event_x:" + String(caliper.map.event_x) + " event_y:" + String(caliper.map.event_y));
                }
                break;
            case 'circle':
                if (caliper.map.shapeToolContainer && caliper.map.shapeToolContainer.circle) {
                    caliper.map.shapeToolContainer.circle.complete();
                    caliper.map.shapeCircle = caliper.map.shapeToolContainer.circle.toString();
                }
                caliper.map.circleSelected = false;
                break;

        }

        /*//PGL - add this block code and erase it because it doesn't work in IE 10 problem of not clearing the selection. 
        /////////////////////////////////////////////////////////////////////////////////////////
        if (clickType == 'rect')
        {
            caliper.map.mouse_down_clicked = false;

            //PGL ADD IN Futures
            /////////////////////////////////////////////////////////////////////////////////////////
            //flag_imgAreaSelect = 1;
            //jQuery(caliper.map.theme_map).imgAreaSelect({ "remove": true });
            //caliper.gisdk.ButtonController.runCurrentTool(event);
            /////////////////////////////////////////////////////////////////////////////////////////

            this_browser.stopEvent(event);
            return false;
        }
        /////////////////////////////////////////////////////////////////////////////////////////*/ 
     
        if (clickType != 'shape' && clickType != "line") {

            caliper.map.mouse_down_clicked = false;

            //PGL - avoid click to zoom in 
            /////////////////////////////////////////////////////////////////////////////////////////
            if (clickType != 'rect')
            {
                caliper.gisdk.ButtonController.runCurrentTool(event);
            }
            //caliper.gisdk.ButtonController.runCurrentTool(event);
            /////////////////////////////////////////////////////////////////////////////////////////

            this_browser.stopEvent(event);
            return false;
        }
        event.preventDefault();
        this_browser.stopEvent(event);
        return false;
    }
};

caliper.map.adjustZoomBarLevel = function() {
    return;

    var i;

    if (caliper.map.map_scale >= caliper.map.zoomLevels[caliper.map.zoomLevels.length - 1]) jQuery("#zoomBar").slider("moveTo", 0);
    else {
        for (i = 0; i < caliper.map.zoomLevels.length; i++) {
            if (caliper.map.map_scale <= caliper.map.zoomLevels[i]) {
                jQuery("#zoomBar").slider("moveTo", 100 - parseInt(i / caliper.map.zoomLevels.length * 100));
                break;
            }
        }

    }

    jQuery("#zoomValue").attr("value", caliper.map.map_scale);
};

caliper.map.onZoomBarStart = function(event) {
    caliper.map.zoomTargetScale = caliper.map.map_scale;
};


caliper.map.onZoomBarMove = function(event, ui) {
    var i, position;
    var slideValue = 101 - jQuery("#zoomBar").slider("value");
    var current_x, current_y;

    if (!event && !ui) return;

    //current_x = event.clientX; 
    //current_y = event.clientY; 

    position = parseInt(slideValue / 100 * caliper.map.zoomLevels.length);
    if (position >= caliper.map.zoomLevels.length) caliper.map.zoomTargetScale = caliper.map.zoomLevels[caliper.map.zoomLevels.length - 1];
    else caliper.map.zoomTargetScale = caliper.map.zoomLevels[position];

    jQuery("#zoomValue").attr("value", caliper.map.zoomTargetScale);
};

caliper.map.onZoomBarEnd = function(event, ui) {
    var args = [];
    var slideValue = 101 - jQuery("#zoomBar").slider("value");
    var position, scale;
    var bZoomStepClicked = false;

    try {
        var eventSrcID = event.originalEvent.srcElement.id;
        bZoomStepClicked = (eventSrcID === "zoomMinus" || eventSrcID === "zoomPlus") ? true : false;
    } catch (ex) {}

    if (event != null && ((event.originalEvent && event.originalEvent.type === "mouseup") || (event.type && event.type === "keyup") || bZoomStepClicked)) {
        //         || ui != null) {
        args.Command = "redraw";
        if (event && event.originalEvent && event.originalEvent.type === "mouseup") args.Command = "redraw_zoombar";
        else if (ui && ui.value != null) {
            position = parseInt((slideValue + 1) / 100 * caliper.map.zoomLevels.length);
            if (position >= caliper.map.zoomLevels.length) scale = caliper.map.zoomLevels[caliper.map.zoomLevels.length - 1];
            else scale = caliper.map.zoomLevels[position];
            if (scale === caliper.map.map_scale) return;

            args.Command = "redraw_zoombar";
            caliper.map.zoomTargetScale = scale;
        }

        args.MapScale = caliper.map.zoomTargetScale;
        caliper.map.clickImageHandler(args);

    }

    return false;

};

caliper.map.zoomPlus = function(evt) {
    var args = [];
    var position;
    var slideValue = 101 - jQuery("#zoomBar").slider("value");


    position = parseInt(slideValue / 100 * caliper.map.zoomLevels.length);
    if (position >= caliper.map.zoomLevels.length) {
        caliper.map.zoomTargetScale = caliper.map.zoomLevels[caliper.map.zoomLevels.length - 2];
        caliper.map.onZoomBarEnd(evt);
    } else if (position >= 1) {
        caliper.map.zoomTargetScale = caliper.map.zoomLevels[position - 1];
        caliper.map.onZoomBarEnd(evt);
    }
};

caliper.map.zoomMinus = function(evt) {
    var args = [];
    var position;
    var slideValue = 101 - jQuery("#zoomBar").slider("value");


    position = parseInt(slideValue / 100 * caliper.map.zoomLevels.length);
    if (position < caliper.map.zoomLevels.length - 1) {
        caliper.map.zoomTargetScale = caliper.map.zoomLevels[position + 1];
        caliper.map.onZoomBarEnd(evt);
    }
};
/**
 * Enable the imgAreaSelect plugin only in IE8, IE9, Firefox, Chrome and Safari, and not touch browsers
 **/
caliper.map.select_area_works = function() {
    var enabled = jQuery.fn.imgAreaSelect && jQuery.isFunction(jQuery.fn.imgAreaSelect);

    //PGL
    //if (this_browser.isTouch) enabled = false;

    if (this_browser.isIE && jQuery.browser.version < 8) enabled = false;
    return enabled;
};
caliper.map.make_draggable = function (map_container) {
    //return(true);
    if (!jQuery(map_container).hasClass("ui-draggable")) {
        // http://wowmotty.blogspot.com/2011/10/adding-swipe-support.html
        // caliper.map.bindTouchEvents("pan");
        // boundary defined as [x1, y1, x2, y2] that the contained elements origin can move within.
        // jQuery(caliper.map.theme_map).unbind("click");  // avoid binding the event too many times
        var not_used_options = {"cursor":      "crosshair",
                                "iframeFix":   true,
                                "handle":      caliper.map.theme_map,
                                "containment": [-1000,-1000,jQuery(window).width(),jQuery(window).height()]};
        write_log("caliper.map.make_draggable: calling jQuery('" + map_container + "'').draggable()...");
        jQuery(map_container).draggable({
            "cursor":      "crosshair",
            /* "iframeFix":   true, */
            "opacity": 1.0,
            /* "disabled": false, */
            /* "containment": [-2000,-2000,jQuery(window).width(),jQuery(window).height()], */
            /* "handle":  caliper.map.theme_map, */
            "start": caliper.map.startDragging,//caliper.map.onMouseDown,//caliper.map.startDragging, //caliper.map.startDraggingEx
            "drag": caliper.map.moveDraggingEx,//caliper.map.onMouseMove,//caliper.map.logEvent, 
            "stop": caliper.map.stopDraggingEx //caliper.map.stopDragging //caliper.map.onMouseUp//caliper.map.stopDraggingEx //
            /* "revert": true */
        });
    } else {

        $(map_container).draggable("destroy");

        /*
        write_log("caliper.map.make_draggable: jQuery('" + map_container + "'') is draggable, enabling it...");
        jQuery(map_container).draggable("disable");
        jQuery(map_container).removeClass("ui-draggable");
        
        // jQuery(map_container).offset({top:0,left:0});
        jQuery(map_container).removeClass("ui-draggable-disabled").draggable("enable");
        // jQuery(map_container).draggable("option","revert",true);
        */ 
    }
};
caliper.map.enable_dragging = function(map_container) {
    // jQuery(map_container).unbind("click");
    // caliper.map.make_draggable(map_container);
    // jQuery(map_container).removeClass("ui-draggable-disabled").draggable("enable");
    // http://www.html5rocks.com/en/tutorials/dnd/basics/
    // https://developer.mozilla.org/en-US/docs/DragDrop/Drag_Operations
    jQuery(map_container).on("mousedown dragstart", caliper.map.onMouseDown);
    jQuery(map_container).on("mousemove", caliper.map.onMouseMove);
    jQuery(map_container).on("mouseup dragend", caliper.map.onMouseUp);
    jQuery(map_container).attr("draggable","true");
    jQuery(map_container).css("cursor","move");
    jQuery(map_container).css("overflow","hidden");
    document.onselectstart = function(){ return false; };
};
caliper.map.disable_dragging = function(map_container) {
    document.onselectstart = function(){ return true; };
    jQuery(map_container).css("draggable","false");
    jQuery(map_container).css("overflow","hidden");
    if (jQuery(map_container).hasClass("ui-draggable")) {
        // caliper.map.make_draggable(map_container);
        write_log("caliper.map.disable_dragging: Calling jQuery('"+map_container+"'').draggable('disable')...");;
        jQuery(map_container).draggable("disable").removeClass("ui-state-disabled").offset({top:0,left:0});
    } else {
        write_log("caliper.map.disable_dragging: the map container is not draggable...");
    }
};
caliper.map.event_stack = [];
/**
 * bind the event handlers for the map image when a button tool is selected
 * input command string can be: "zmin" , "zmout" , "pan" and "info"
 */




caliper.map.selectButton = function (command) {
    //console.log("commandcommandcommandcommandcommandcommandcommandcommandcommandcommandcommandcommandcommandcommandcommandcommandcommandcommand", command);
    //jQuery(caliper.map.theme_map).imgAreaSelect({ "remove": true });
    if (typeof command == "string") {

        caliper.map.init_surface();
        $('.multi-container-swap-buttons.multi-container-target-tools').removeClass('selected-multi-container-swap-buttons');


        //var currTool = caliper.gisdk.ButtonController.currentTool;
        //var buttonID = currTool.button.attr("id");

        
        //if ($('#tool_message').is(":visible") && !($("#" + buttonID).parent().hasClass('multi-container-target-tools')) ) {

       
        if (($('#tool_message').css("visibility") === "visible") && (command != "clickOnMap") && (command != "popup") ) {

            jQuery('#tool_message').css('visibility', 'hidden');
            $("#DisplayMap").append($("#tool_message"));
            $('.multi-container-swap-buttons').first().parents('tr').eq(1).next().children(":first").hide(); 

        }
         
       
        //alert($('#tool_message').css("visibility") === "visible"); 

        caliper.map.command = command;
        write_log("caliper.map.selectButton " + command + " event stack", caliper.map.event_stack);

        var currTool = caliper.gisdk.ButtonController.currentTool;

        // Restore mouse interaction and apply the active tool cursor.
        $(selectionCanvas).css({
            "cursor": currTool.button.attr("gisdk_cursor"),
            "pointer-events": "auto"
        });

        switch (command) {

            case 'popup':
            case 'pan' :

                // Reset the selection canvas cursor and allow mouse events
                // to reach the PostgreSQL vector layers.
                $(selectionCanvas).css({
                    "cursor": "",
                    "pointer-events": "none"
                });



                leafletUtil.map.scrollWheelZoom.enable();
                leafletUtil.map.dragging.enable();
                leafletUtil.map.touchZoom.enable();
                leafletUtil.map.doubleClickZoom.disable();
                leafletUtil.map.boxZoom.enable();
                leafletUtil.map.keyboard.enable();
                if (leafletUtil.map.tap) { leafletUtil.map.tap.enable(); }

                $(selectionCanvas).css({ "z-index": 400 });
                L.DomUtil.removeClass(leafletUtil.map._container, 'crosshair-cursor-enabled');
                jQuery(selectionCanvas).imgAreaSelect({ "remove": true });
                $(caliper.map.mapContainer).unbind("click");
                $(caliper.map.mapContainer).unbind("mousedown");
                $(caliper.map.mapContainer).unbind("mouseup");
                $(caliper.map.mapContainer).unbind("mousemove");

                toolkit.pgl_map.unbindingCanvasEvents();
                $(caliper.map.mapContainer).on("mousemove", caliper.map.onMouseMoveForDraggable);
                caliper.map.make_draggable(caliper.map.mapContainer); //toggle make or destroy draggable

                if (command == "popup")  {

                    var currTool = caliper.gisdk.ButtonController.currentTool;
                    var buttonID = currTool.button.attr("id");
                    $("#" + buttonID).parent('.multi-container-swap-buttons').addClass('selected-multi-container-swap-buttons');
                }

                break;
            case 'measuring':

                /*
                if (selection_canvas != null) {
                    //clean and reset
                    dis_x = 0;
                    dis_y = 0;
                    shape_context_arr.splice(0, shape_context_arr.length);
                    is_click_point = 0;
                    is_delete_line = 0;

                    selection_canvas.width = 0;
                    selection_canvas.height = 0;


                    selection_canvas = null; 

                }
                */

                //clean and reset
                /*dis_x = 0;
                dis_y = 0;
                distance_context_arr.splice(0, distance_context_arr.length);
                //distance_point_context_arr.splice(0, distance_point_context_arr.length);
               
                is_click_point = 0;
                is_delete_line = 0;

                distance_canvas = document.getElementById('distanceCanvas');
            
                distance_canvas.width = window.innerWidth;
                distance_canvas.height = window.innerHeight;

                var currTool = caliper.gisdk.ButtonController.currentTool;
                var cursorButton = currTool.button.attr("gisdk_cursor");
                distance_canvas.style.cursor = cursorButton;
                
                //is_measureonMousewheel = 0;
    
                //disable right mouse button 
                distance_canvas.oncontextmenu = function (event) {
                    return false;
                };
                */ 






                /*
                leafletUtil.map.scrollWheelZoom.disable();
                leafletUtil.map.dragging.disable();
                leafletUtil.map.touchZoom.disable();
                leafletUtil.map.doubleClickZoom.disable();
                leafletUtil.map.boxZoom.disable();
                leafletUtil.map.keyboard.disable();
                if (leafletUtil.map.tap) { leafletUtil.map.tap.disable(); }


                $(caliper.map.mapContainer).unbind("click");
                $(caliper.map.mapContainer).unbind("mousedown");
                $(caliper.map.mapContainer).unbind("mouseup");
                $(caliper.map.mapContainer).unbind("mousemove");

                toolkit.pgl_map.unbindingCanvasEvents(); 

                $(measuringCanvas).css({ "z-index": 403 });
                $(selectionCanvas).css({ "z-index": 402 });

                var currTool = caliper.gisdk.ButtonController.currentTool;
                measuring_by = currTool.button.attr("by");

                //var currTool = caliper.gisdk.ButtonController.currentTool;
                //var byType = currTool.button.attr("by");
                //
                //switch (byType) {
                //
                //    case 'line':
                //        $(measuringCanvas).css({ "opacity": 1.0 });
                //        break;
                //    case 'shape':
                //        $(measuringCanvas).css({ "opacity": 0.8 });
                //        break;
                //}

                //rest
                //is_click_point = 0;
                //is_delete_line = 0;


                measuringCanvas.addEventListener('mousedown', deleteByMeasureMousedown, false);
                measuringCanvas.addEventListener('click', measureMouseClicking, false);
                measuringCanvas.addEventListener("mousemove", measureMouseMoving, false);
                measuringCanvas.addEventListener("dblclick", measureMouseDblclicking, false);
                */







                /*switch (measuring_by) {

                    case 'line':

                        //rest
                        is_click_point = 0;
                        is_delete_line = 0;

                        measuringCanvas.addEventListener('mousedown', deleteByMeasureMousedown, false);
                        measuringCanvas.addEventListener('click',  measureMouseClicking, false);
                        measuringCanvas.addEventListener("mousemove", measureMouseMoving, false);
                        measuringCanvas.addEventListener("dblclick", measureMouseDblclicking, false);
                        
                       

                    case 'shape':

                        //rest
                        is_click_point = 0;
                        is_delete_line = 0;

                        //clean and reset
                        dis_x = 0;
                        dis_y = 0;
                        shape_context_arr.splice(0, shape_context_arr.length);
                        is_click_point = 0;
                        is_delete_line = 0;

                        //measuringCanvas.addEventListener('mousedown', function () { deleteByMeasureMousedown(event, measuring_by); }, false);
                        //measuringCanvas.addEventListener('click', function () { measureMouseClicking(event, measuring_by); }, false);
                        //measuringCanvas.addEventListener("mousemove", function () { measureMouseMoving(event, measuring_by); }, false);
                        //measuringCanvas.addEventListener("dblclick", function () { measureMouseDblclicking(event, measuring_by); }, false);

                        measuringCanvas.addEventListener('mousedown', deleteShape, false);
                        measuringCanvas.addEventListener('click', shapeMouseClicking, false);
                        measuringCanvas.addEventListener("mousemove", shapeMouseMoving, false);
                        measuringCanvas.addEventListener("dblclick", shapeMouseDblclicking, false);

                    default:

                        measuringCanvas.addEventListener('mousedown', deleteByMeasureMousedown, false);
                        measuringCanvas.addEventListener('click', measureMouseClicking, false);
                        measuringCanvas.addEventListener("mousemove", measureMouseMoving, false);
                        measuringCanvas.addEventListener("dblclick", measureMouseDblclicking, false);

                }*/


                
                /*
                //distance_canvas.addEventListener("mousewheel", measureonMousewheel, false);
                $(distance_canvas).on('mousewheel', measureonMousewheel);
                */ 

                break;
            case 'RSSelection':

                //leafletUtil.map.scrollWheelZoom.disable();
                leafletUtil.map.dragging.disable();
                leafletUtil.map.touchZoom.disable();
                leafletUtil.map.doubleClickZoom.disable();
                leafletUtil.map.boxZoom.disable();
                leafletUtil.map.keyboard.disable();
                if (leafletUtil.map.tap) { leafletUtil.map.tap.disable(); }

                L.DomUtil.removeClass(leafletUtil.map._container, 'crosshair-cursor-enabled');
                jQuery(selectionCanvas).imgAreaSelect({ "remove": true });
                $(caliper.map.mapContainer).unbind("click");
                $(caliper.map.mapContainer).unbind("mousedown");
                $(caliper.map.mapContainer).unbind("mouseup");
                $(caliper.map.mapContainer).unbind("mousemove");

                toolkit.pgl_map.unbindingCanvasEvents();

                //$(measuringCanvas).css({ "z-index": 402 });
                //$(selectionCanvas).css({ "z-index": 403 });
                $(selectionCanvas).css({ "z-index": 402 });

                var currTool = caliper.gisdk.ButtonController.currentTool;
                var selection_by = currTool.button.attr("by");
                switch (selection_by) {

                    case 'shape':

                        /*
                        //clean and reset
                        dis_x = 0;
                        dis_y = 0;
                        shape_context_arr.splice(0, shape_context_arr.length);
                        is_click_point = 0;
                        is_delete_line = 0;
                        */
                        
                        selectionCanvas.addEventListener('mousedown', deleteShapeMousedown, false);
                        selectionCanvas.addEventListener('click', shapeMouseClicking_RS, false);
                        selectionCanvas.addEventListener("mousemove", shapeMouseMoving_RS, false);
                        selectionCanvas.addEventListener("dblclick", shapeMouseDblclicking_RS, false);

                        //distance_canvas.addEventListener("mousewheel", measureonMousewheel, false);
                        ////$(selection_canvas).on('mousewheel', measureonMousewheel);

                        break;
                    case 'circle':

                        //reset
                        is_click_point = 0;

                        selectionCanvas.addEventListener('mousedown', startCircle_RS, false);
                        selectionCanvas.addEventListener('mousemove', circleMouseMoving_RS, false);
                        selectionCanvas.addEventListener('mouseup', endCircle_RS, false);

                        ////$(selection_canvas).on('mousewheel', measureonMousewheel, false);



                        break;

                }



                break;

            case 'flowSelection':

                //leafletUtil.map.scrollWheelZoom.disable();
                leafletUtil.map.dragging.disable();
                leafletUtil.map.touchZoom.disable();
                leafletUtil.map.doubleClickZoom.disable();
                leafletUtil.map.boxZoom.disable();
                leafletUtil.map.keyboard.disable();
                if (leafletUtil.map.tap) { leafletUtil.map.tap.disable(); }

                L.DomUtil.removeClass(leafletUtil.map._container, 'crosshair-cursor-enabled');
                jQuery(selectionCanvas).imgAreaSelect({ "remove": true });
                $(caliper.map.mapContainer).unbind("click");
                $(caliper.map.mapContainer).unbind("mousedown");
                $(caliper.map.mapContainer).unbind("mouseup");
                $(caliper.map.mapContainer).unbind("mousemove");

                toolkit.pgl_map.unbindingCanvasEvents();

                //$(measuringCanvas).css({ "z-index": 402 });
                //$(selectionCanvas).css({ "z-index": 403 });
                $(selectionCanvas).css({ "z-index": 402 });

                var currTool = caliper.gisdk.ButtonController.currentTool;
                var selection_by = currTool.button.attr("by");
                switch (selection_by) {

                    case 'shape':


                        selectionCanvas.addEventListener('mousedown', deleteShapeMousedown, false);
                        selectionCanvas.addEventListener('click', shapeMouseClicking_flow, false);
                        selectionCanvas.addEventListener("mousemove", shapeMouseMoving_flow, false);
                        selectionCanvas.addEventListener("dblclick", shapeMouseDblclicking_flow, false);

                        //distance_canvas.addEventListener("mousewheel", measureonMousewheel, false);
                        ////$(selection_canvas).on('mousewheel', measureonMousewheel);

                        break;


                }


                break;

            case 'clickOnMap':

                //leafletUtil.map.scrollWheelZoom.disable();
                leafletUtil.map.dragging.disable();
                leafletUtil.map.touchZoom.disable();
                leafletUtil.map.doubleClickZoom.disable();
                leafletUtil.map.boxZoom.disable();
                leafletUtil.map.keyboard.disable();
                if (leafletUtil.map.tap) { leafletUtil.map.tap.disable(); }

                L.DomUtil.removeClass(leafletUtil.map._container, 'crosshair-cursor-enabled');
                jQuery(selectionCanvas).imgAreaSelect({ "remove": true });
                $(caliper.map.mapContainer).unbind("click");
                $(caliper.map.mapContainer).unbind("mousedown");
                $(caliper.map.mapContainer).unbind("mouseup");
                $(caliper.map.mapContainer).unbind("mousemove");

                toolkit.pgl_map.unbindingCanvasEvents();


                $(selectionCanvas).css({ "z-index": 402 });

                var currTool = caliper.gisdk.ButtonController.currentTool;
                var function_name = currTool.button.attr("function_name");
                var buttonID = currTool.button.attr("id");

                switch (function_name) {

                    case 'station_countsControl_info':

                        $(selectionCanvas).css({ "cursor": currTool.button.attr("gisdk_cursor") });

                        selectionCanvas.addEventListener('click', station_countsControl_info, false);

                        $("#" + buttonID).parent('.multi-container-swap-buttons').addClass('selected-multi-container-swap-buttons');

                                           
                        break;

                    case 'station_countsControl_create_chart':

                        $(selectionCanvas).css({ "cursor": currTool.button.attr("gisdk_cursor") });

                        selectionCanvas.addEventListener('click', station_countsControl_create_chart, false);

                        $("#" + buttonID).parent('.multi-container-swap-buttons').addClass('selected-multi-container-swap-buttons');


                        break;


                    case 'toolkit.pgl_info.my_click_on_map':


                        $(selectionCanvas).css({ "cursor": currTool.button.attr("gisdk_cursor") });

                        selectionCanvas.addEventListener('click', toolkit.pgl_info.my_click_on_map, false);

                        $("#" + buttonID).parent('.multi-container-swap-buttons').addClass('selected-multi-container-swap-buttons');

                        //$this = $('#container_target_click_info_button').find('.multi-container-swap-buttons');
                        //$this.addClass('selected-multi-container-swap-buttons');


                        break;

                    case 'GetMultiInfo':

                        $(selectionCanvas).css({ "cursor": currTool.button.attr("gisdk_cursor") });

                        selectionCanvas.addEventListener('click', GetMultiInfo, false);


                    break;


                    case 'selectByPoint':

                        $(selectionCanvas).css({ "cursor": currTool.button.attr("gisdk_cursor") });

                        selectionCanvas.addEventListener('click', selectByPoint, false);


                        break;

                    case 'selectAreaByClick':

                        $(selectionCanvas).css({ "cursor": currTool.button.attr("gisdk_cursor") });

                        selectionCanvas.addEventListener('click', selectAreaByClick, false);


                        break;

                    case 'celSelectToAreaByClick':

                        $(selectionCanvas).css({ "cursor": currTool.button.attr("gisdk_cursor") });

                        selectionCanvas.addEventListener('click', celSelectToAreaByClick, false);


                        break;

                    case 'celSelectFromAreaByClick':

                        $(selectionCanvas).css({ "cursor": currTool.button.attr("gisdk_cursor") });

                        selectionCanvas.addEventListener('click', celSelectFromAreaByClick, false);


                        break;

                    case 'getStopInfoByPixels':

                        $(selectionCanvas).css({ "cursor": currTool.button.attr("gisdk_cursor") });

                        selectionCanvas.addEventListener('click', getStopInfoByPixels, false);

                        $("#" + buttonID).parent('.multi-container-swap-buttons').addClass('selected-multi-container-swap-buttons');

                        //$this = $('#container_target_click_stop_info_button').find('.multi-container-swap-buttons');
                        //$this.addClass('selected-multi-container-swap-buttons');


                        break; 

                    case 'setRSLinkSelection':

                        $(selectionCanvas).css({ "cursor": currTool.button.attr("gisdk_cursor") });

                        selectionCanvas.addEventListener('click', setRSLinkSelection, false);


                        break;

                    case 'setRSInstitutionSelection':

                        $(selectionCanvas).css({ "cursor": currTool.button.attr("gisdk_cursor") });

                        selectionCanvas.addEventListener('click', setRSInstitutionSelection, false);


                        break;

                    case 'RS_selectAreaByClick':

                        $(selectionCanvas).css({ "cursor": currTool.button.attr("gisdk_cursor") });

                        selectionCanvas.addEventListener('click', RS_selectAreaByClick, false);


                        break;

                    case 'Madad_selectAreaByClick':

                        $(selectionCanvas).css({ "cursor": currTool.button.attr("gisdk_cursor") });

                        selectionCanvas.addEventListener('click', Madad_selectAreaByClick, false);


                        break;

                    case 'South_selectAreaByClick':

                        $(selectionCanvas).css({ "cursor": currTool.button.attr("gisdk_cursor") });

                        selectionCanvas.addEventListener('click', South_selectAreaByClick, false);


                        break;

                    case 'toolkit.pgl_map.SelectBootstrapTableRows':

                        $(selectionCanvas).css({ "cursor": currTool.button.attr("gisdk_cursor") });

                        selectionCanvas.addEventListener('click', toolkit.pgl_map.SelectBootstrapTableRows, false);


                        break;
                        
                        


                }



                break;
            case 'selection':

                /*
                if (distance_canvas != null) { 

                    //clean and reset
                    dis_x = 0;
                    dis_y = 0;
                    distance_context_arr.splice(0, distance_context_arr.length);
                    //distance_point_context_arr.splice(0, distance_point_context_arr.length);
                    is_click_point = 0;
                    is_delete_line = 0;

                    //hideMeasureWindow();

                    distance_canvas.width = 0;
                    distance_canvas.height = 0;

                    // avoid binding the event too many times
                    ////distance_canvas.removeEventListener('mousedown', deleteByMeasureMousedown, false);
                    ////distance_canvas.removeEventListener('click', measureMouseClicking, false);
                    ////distance_canvas.removeEventListener("mousemove", measureMouseMoving, false);
                    ////distance_canvas.removeEventListener("dblclick", measureMouseDblclicking, false);

                    //distance_canvas.removeEventListener("mousewheel", measureonMousewheel, false);
                    ////$(distance_canvas).unbind("mousewheel"); 

                    distance_canvas = null; 

                }
                */



                /*selection_canvas = document.getElementById('selectionCanvas');

                selection_canvas.width = window.innerWidth;
                selection_canvas.height = window.innerHeight;

                var currTool = caliper.gisdk.ButtonController.currentTool;
                var cursorButton = currTool.button.attr("gisdk_cursor");
             
                selection_canvas.style.cursor = cursorButton;

                //disable right mouse button 
                selection_canvas.oncontextmenu = function (event) {
                    return false;
                };


                selection_canvas.removeEventListener('mousedown', deleteShape, false);
                selection_canvas.removeEventListener('click', shapeMouseClicking, false);
                selection_canvas.removeEventListener("mousemove", shapeMouseMoving, false);
                selection_canvas.removeEventListener("dblclick", shapeMouseDblclicking, false);
              
                selection_canvas.removeEventListener('mousedown', startCircle, false);
                selection_canvas.removeEventListener('mousemove', drawCircle, false);
                selection_canvas.removeEventListener('mouseup', endCircle, false);
         
                $(selection_canvas).unbind("mousewheel");*/

                //leafletUtil.map.scrollWheelZoom.disable();
                leafletUtil.map.dragging.disable();
                leafletUtil.map.touchZoom.disable();
                leafletUtil.map.doubleClickZoom.disable();
                leafletUtil.map.boxZoom.disable();
                leafletUtil.map.keyboard.disable();
                if (leafletUtil.map.tap) { leafletUtil.map.tap.disable(); }

                L.DomUtil.removeClass(leafletUtil.map._container, 'crosshair-cursor-enabled');
                jQuery(selectionCanvas).imgAreaSelect({ "remove": true });
                $(caliper.map.mapContainer).unbind("click");
                $(caliper.map.mapContainer).unbind("mousedown");
                $(caliper.map.mapContainer).unbind("mouseup");
                $(caliper.map.mapContainer).unbind("mousemove");

                toolkit.pgl_map.unbindingCanvasEvents(); 

                //$(measuringCanvas).css({ "z-index": 402 });
                //$(selectionCanvas).css({ "z-index": 403 });
                $(selectionCanvas).css({ "z-index": 402 });

                var currTool = caliper.gisdk.ButtonController.currentTool;
                var selection_by = currTool.button.attr("by");  
                switch (selection_by) {
                    case 'shape':

                        /*
                        //clean and reset
                        dis_x = 0;
                        dis_y = 0;
                        shape_context_arr.splice(0, shape_context_arr.length);
                        is_click_point = 0;
                        is_delete_line = 0;
                        */ 

                        selectionCanvas.addEventListener('mousedown', deleteShapeMousedown, false);
                        selectionCanvas.addEventListener('click', shapeMouseClicking, false);
                        selectionCanvas.addEventListener("mousemove", shapeMouseMoving, false);
                        selectionCanvas.addEventListener("dblclick", shapeMouseDblclicking, false);

                        //distance_canvas.addEventListener("mousewheel", measureonMousewheel, false);
                        ////$(selection_canvas).on('mousewheel', measureonMousewheel);

                        break;
                    case 'circle':

                        //reset
                        is_click_point = 0;

                        selectionCanvas.addEventListener('mousedown', startCircle, false);
                        selectionCanvas.addEventListener('mousemove', circleMouseMoving, false);
                        selectionCanvas.addEventListener('mouseup', endCircle, false);
                       
                        ////$(selection_canvas).on('mousewheel', measureonMousewheel, false);

  

                        break;
                    case 'point':
                        break;


                }
                
                break;
         
            default:

                /*if (distance_canvas != null) {

                    //clean and reset
                    dis_x = 0;
                    dis_y = 0;
                    distance_context_arr.splice(0, distance_context_arr.length);
                    //distance_point_context_arr.splice(0, distance_point_context_arr.length);
                    is_click_point = 0;
                    is_delete_line = 0;

                    //hideMeasureWindow();

                    distance_canvas.width = 0;
                    distance_canvas.height = 0;

                    distance_canvas = null; 

                }
                if (selection_canvas != null) {

                    dis_x = 0;
                    dis_y = 0;
                    shape_context_arr.splice(0, shape_context_arr.length);
                    is_click_point = 0;
                    is_delete_line = 0;

                    selection_canvas.width = 0;
                    selection_canvas.height = 0;                  

                    selection_canvas = null; 

                }*/ 


                //leafletUtil.map.scrollWheelZoom.disable();
                leafletUtil.map.dragging.disable();
                leafletUtil.map.touchZoom.disable();
                leafletUtil.map.doubleClickZoom.disable();
                leafletUtil.map.boxZoom.disable();
                leafletUtil.map.keyboard.disable();
                if (leafletUtil.map.tap) { leafletUtil.map.tap.disable(); }


                toolkit.pgl_map.unbindingCanvasEvents(); 


                jQuery(caliper.map.mapContainer).on("mousedown", caliper.map.onMouseDown);
                jQuery(caliper.map.mapContainer).on("mousemove", caliper.map.onMouseMove);
                jQuery(caliper.map.mapContainer).on("mouseup", caliper.map.onMouseUp);
                jQuery(caliper.map.mapContainer).on("click", caliper.map.onMouseUp);

                caliper.map.event_stack = [];
                caliper.map.start_position = null;
                caliper.map.end_position = null;
                caliper.map.pan_origin_scope = null;
                //caliper.map.make_draggable(caliper.map.mapContainer);
                //var pan_command = "pan"; // click and pan to pan (this_browser.isTouch || (window.frameElement != null)) ? "click_to_pan" : "pan";

                switch (command) {
                    /*case pan_command:
                        
                        if (caliper.map.select_area_works()) jQuery(caliper.map.mapContainer).imgAreaSelect({ "remove": true });

                        caliper.map.disable_dragging(caliper.map.mapContainer);
                        jQuery(caliper.map.theme_map).unbind("click");  // avoid binding the event too many times
                        // jQuery(caliper.map.theme_map).on("click", caliper.map.onMouseUp);
                        caliper.map.enable_dragging(caliper.map.mapContainer);
                        
                        break;*/
                    case "zmin":

                        //PGL - change zoom out
                        //case "zmout":
                        //caliper.map.disable_dragging(caliper.map.mapContainer);
                        if (caliper.map.select_area_works()) {
                            var select_area_obj = jQuery(selectionCanvas).imgAreaSelect({ instance: true });
                            if (typeof select_area_obj == "object") {
                                select_area_obj.cancelSelection(); // Hack for IE8 and IE7 - remove imgAreaSelect all together
                                //jQuery(caliper.map.theme_map).imgAreaSelect({"remove":true});
                            }
                            $(selectionCanvas).css({ "z-index": 402 });
                            L.DomUtil.addClass(leafletUtil.map._container, 'crosshair-cursor-enabled');
                            // click an drag to draw a rectangle
                            jQuery(selectionCanvas).imgAreaSelect({ // PGL note: all "imgAreaSelect" call - replace "caliper.map.theme_map" apperance to "caliper.map.mapContainer"
                                "handles": true,
                                "parent": "body",
                                "onSelectEnd": caliper.map.onSelectEnd
                            });

                            // click or double click to zoom in and out
                            jQuery(caliper.map.theme_map).unbind("click");  // avoid binding the event too many times
                            jQuery(caliper.map.theme_map).on("click", caliper.map.onMouseUp);
                        } else {

                            //double click to zoom in and out on mobile browsers or if the imgAreaSelect plugin is missing
                            jQuery(caliper.map.mapContainer).on("mousedown", caliper.map.onMouseDown);
                            jQuery(caliper.map.mapContainer).on("mousemove", caliper.map.onMouseMove);
                            jQuery(caliper.map.mapContainer).on("mouseup", caliper.map.onMouseUp);
                            jQuery(caliper.map.mapContainer).on("touchmove", caliper.map.logEvent);
                        }
                        break;

                    default:

                        write_log("caliper.map.selectButton applying default behavior...");
                        //caliper.map.disable_dragging(caliper.map.mapContainer);
                        // command = "info" or "pan" when click to pan
                        var container = this_browser.IsFrame ? document : caliper.map.mapContainer;
                        if (caliper.map.select_area_works()) {
                            L.DomUtil.removeClass(leafletUtil.map._container, 'crosshair-cursor-enabled');
                            jQuery(selectionCanvas).imgAreaSelect({ "remove": true });
                        }
                        jQuery(container).on("mousedown", caliper.map.onMouseDown);
                        jQuery(container).on("mousemove", caliper.map.onMouseMove);
                        jQuery(container).on("mouseup", caliper.map.onMouseUp);


                        leafletUtil.map.scrollWheelZoom.enable();
                        leafletUtil.map.dragging.enable();
                        leafletUtil.map.touchZoom.enable();
                        leafletUtil.map.doubleClickZoom.disable();
                        leafletUtil.map.boxZoom.enable();
                        leafletUtil.map.keyboard.enable();
                        if (leafletUtil.map.tap) { leafletUtil.map.tap.enable(); }

                        $(selectionCanvas).css({ "z-index": 400 });


                    // jQuery(container).on("touchmove", caliper.map.logEvent); 


                }
               
        }


    }
};



//
// Example usage of http://odyniec.net/projects/imgareaselect/
//
//      imgAreaSelect callback function
//      Usage: jQuery("#theme_map").imgAreaSelect({onSelectEnd:caliper.map.onSelectEnd})
//      The callback functions are: onSelectStart, onSelectChange and onSelectEnd
//      To remove: jQuery("#theme_map).imgAreaSelect({remove:true});
//
// img: reference to the image that the plugin is attached to
// selection.x1,y1: top left corner 
// selection.x2,y2: bottom right corner
// selection.width: width
// selection.height: height


//PGL
/////////////////////////////////////////////////////////////////////////////////////////

//PGL - add this line code and erase it because it doesn't work in IE 10 problem of not clearing the selection. 
//var flag_imgAreaSelect = 0;

caliper.map.onSelectEnd = function (img, selection) {

    //PGL - add this block code and erase it because it doesn't work in IE 10 problem of not clearing the selection. 
    /*if (flag_imgAreaSelect) {

        //PGL ADD IN Futures
        /*
        flag_imgAreaSelect = 0;

        // click an drag to draw a rectangle
        jQuery(caliper.map.theme_map).imgAreaSelect({
            "handles": true,
            "parent": "body",
            "onSelectEnd": caliper.map.onSelectEnd
        });

        // click or double click to zoom in and out
        jQuery(caliper.map.theme_map).unbind("click");  // avoid binding the event too many times
        jQuery(caliper.map.theme_map).on("click", caliper.map.onMouseUp);*/ 
          
    /*}
    else
    {*/
  
    if (!caliper.map.cancelAreaSelection) {

        var jcontainer = jQuery(document);
        if (typeof img == "object") jcontainer = jQuery(img);
        if (typeof selection != "object") return null;
        var obj = {};
        obj.top_left = { "x": selection.x1, "y": selection.y1 };
        obj.bottom_right = { "x": selection.x2, "y": selection.y2 };
        obj.width = selection.width;
        obj.height = selection.height;
        write_log("caliper.map.onSelectEnd: " + toJsonString(obj));
        // rectangle scope defined as "top_left_x|top_left_y|width|height"
        //caliper.map.shapeRect = "" + selection.x1.toFixed() + "|" + (selection.y1 - $("#header_table").height()).toFixed() + "|" +
            //selection.width.toFixed() + "|" + selection.height.toFixed();


        /*
        caliper.map.shapeRect = "" + selection.x1.toFixed() + "|" + selection.y1.toFixed() + "|" + selection.width.toFixed() + "|" + selection.height.toFixed();
        // pan-shifting values, in the format of "shift_x|shift_y"
        caliper.map.shapePan = null;
        caliper.map.event_x = ((selection.x1 + selection.x2) * 0.5).toFixed(); // rectangle center x
        //caliper.map.event_y = (((selection.y1 - $("#header_table").height()) + (selection.y2 - $("#header_table").height())) * 0.5).toFixed(); // rectangle center y
        caliper.map.event_y = ((selection.y1 + selection.y2) * 0.5).toFixed(); // rectangle center y
        caliper.map.clickImageHandler({ Command: caliper.map.command });
        */


        var nwCorner = L.point(obj.top_left.x, obj.top_left.y);
        var nw = leafletUtil.map.layerPointToLatLng(leafletUtil.map.containerPointToLayerPoint(nwCorner)); 

        var seCorner = L.point(obj.bottom_right.x, obj.bottom_right.y);
        var se = leafletUtil.map.layerPointToLatLng(leafletUtil.map.containerPointToLayerPoint(seCorner));   

        var bounds = L.latLngBounds(nw, se);
        leafletUtil.map.fitBounds(bounds);

        if (caliper.map.select_area_works()) {
            var select_area_obj = jQuery(selectionCanvas).imgAreaSelect({ instance: true });
            if ((typeof select_area_obj == "object") && (select_area_obj != null)) {
                select_area_obj.setSelection(0, 0, 0, 0, true); // work around IE 8 problem of not clearing the selection = { x1: 0, y1: 0, x2: 0, y2: 0, width: 0, height: 0 }
                select_area_obj.cancelSelection();
                select_area_obj.update();
            }
        }
    }
    else {

        caliper.map.cancelAreaSelection = false; 
    } 
        //PGL - add this block code and erase it because it doesn't work in IE 10 problem of not clearing the selection. 
        //jQuery(caliper.map.theme_map).imgAreaSelect({ "remove": true });   

    /*}*/
    
    return false;

};
/////////////////////////////////////////////////////////////////////////////////////////

caliper.map.logEvent = function(event) {
    var pos = caliper.map.getEventPosition(event);
};

caliper.map.moveDraggingEx = function (event) {

    //var pos = caliper.map.getEventPosition(event);

    if (caliper.map.event_stack.indexOf("moveDragging") < 0) {
        caliper.map.event_stack.push("moveDragging");
        write_log("caliper.map.logMoveEvent");
    }
    window.scrollTo(0, 0);//prevent the body to scroll down

};

/****
 * get the event position relative to the map image
 * event.clientX and clientY: coordinate relative to the window
 * http://www.quirksmode.org/js/events_properties.html
 ****/
caliper.map.getEventPosition = function (event) {
    
    var message = "OK";
    var event_type = "none";
    var clickType = caliper.gisdk.ButtonController.getCurrentToolType();
    var container_id = (jQuery.inArray(clickType,["pan","info","point"])>=0) ? "#map_container" : "#map_image";
    var origin = jQuery(container_id).offset(); // TODO used to be "#map_container

    //PGL: fix to current top offset map  
    //origin.top = origin.top + $("#header_table").height();

    var width  = jQuery("#map_image").width();  // used to be "#DisplayMap

    //PGL: fix to current map height
    var height = jQuery("#map_image").height();
    //var height = jQuery("#map_image").height() - $("#header_table").height();

    if ((typeof event != "object") || (event === null)) {
        write_log("cannot detect event");
        message = "cannot detect event";
        event = {
            "clientX": Math.round(origin.left + (width / 2)),
            "clientY": Math.round(origin.top + (height / 2)),
            "message": message,
            "type": event_type
        };
    } else {
        //PGL: add to future use 
        //console.log("hiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii", detectZoom.zoom());
        //console.log("hiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii", detectZoom.device());
        /*var zoom_level = detectZoom.zoom();

        event.clientX = event.clientX * zoom_level;
        event.clientY = event.clientY * zoom_level; 
        */

        event_type = String(event.type);
    }
    var console_log = "";
    console_log = "e:" + event_type + " layerX,Y:" + String(event.layerX) + "," + String(event.layerY) + " clientX,Y:" + String(event.clientX) + "," + String(event.clientY) + " pageX,Y:" + String(event.pageX) + "," + String(event.pageY) + " offset: " + String(Math.round(origin.left)) + "," + String(Math.round(origin.top));
    if (event.touches && event.touches.length >= 1) {
        console.log = console_log + " e:touches[0]:" + String(event.touches[0].pageX) + "," + String(event.touches[0].pageY);
        if (event.touches.length > 1) {
            console.log = console_log + " e:touches[" + String(event.touches.length - 1) + "]:" + String(event.touches[event.touches.length - 1].pageX) + "," + String(event.touches[event.touches.length - 1].pageY);
        }
    }
    var has_parent = false;
    if (isNaN(event.pageX) && (typeof event.originalEvent === "object") && (event.originalEvent != null)) {
        event_type = event_type + " " + String(event.originalEvent.type);
        event = event.originalEvent;
        has_parent = true;
    }
    var event_x = isNaN(event.clientX) ? event.pageX : event.clientX;
    event_x = Math.round(event_x - origin.left);
    if (!this_browser.isTouch) event_x += document.body.scrollLeft + document.documentElement.scrollLeft;
    var event_y = isNaN(event.clientY) ? event.pageY : event.clientY;
    event_y = event_y - Math.floor(origin.top) + 1;
    if (!this_browser.isTouch) event_y += document.body.scrollTop + document.documentElement.scrollTop;
    if (isNaN(event_x) || isNaN(event_y)) {
        write_log("cannot detect event position");
        event_x = Math.round(origin.left + (width / 2));
        event_y = Math.round(origin.top + (height / 2));
        message = "cannot detect event position";
    }
    if (has_parent) {
        console_log = "o:" + event_type + " layerX,Y:" + String(event.layerX) + "," + String(event.layerY) + " clientX,Y:" + String(event.clientX) + "," + String(event.clientY) + " pageX,Y:" + String(event.pageX) + "," + String(event.pageY) + " offset: " + String(Math.round(origin.left)) + "," + String(Math.round(origin.top));
        if (event.touches && event.touches.length >= 1) {
            console_log = console_log + " o:touches[0]:" + String(event.touches[0].pageX) + "," + String(event.touches[0].pageY);
            if (event.touches.length > 1) {
                console_log = console_log + " o:touches[" + String(event.touches.length - 1) + "]:" + String(event.touches[event.touches.length - 1].pageX) + "," + String(event.touches[event.touches.length - 1].pageY);
            }
        }
    }
   

    return ({
        "clientX": event.clientX,
        "clientY": event.clientY,
        "top": event_y,
        "left": event_x,
        "width": width,
        "height": height,
        "message": message,
        "type": event_type
    });
};




caliper.map.start_dragging_example = function(event, ui) {
    var origin = jQuery("#map_container").position();
    write_log("start_dragging " + String(event.pageX - origin.left) + " " + String(event.pageY - origin.top));
};


caliper.map.stop_dragging_example = function(event, ui) {
    var origin = jQuery("#map_container").position();
    write_log("stop_dragging " + String(event.pageX - origin.left) + " " + String(event.pageY - origin.top));
};


caliper.map.startDragging = function (event, ui) {
    //if (event.toElement) {
        // http://api.jquery.com/one/
        // http://stackoverflow.com/questions/3486760/how-to-avoid-jquery-ui-draggable-from-also-triggering-click-event
       //jQuery( event.toElement ).one('click', function(e){ e.stopImmediatePropagation(); })
    //}
    //if (caliper.map.command == "pan") {
        //jQuery(caliper.map.mapContainer).removeClass("ui-draggable-disabled");
        jQuery(caliper.map.mapContainer).css('cursor','move');
    //}
    caliper.map.start_position = (caliper.map.start_position == null) ? caliper.map.getEventPosition(event) : caliper.map.start_position;
    write_log("caliper.map.startDragging ",caliper.map.start_position);
    if (caliper.map.event_stack.indexOf("startDragging")>=0) {
        var current_position = caliper.map.getEventPosition(event);
        var delta_y = current_position.top - caliper.map.start_position.top;
        var delta_x = current_position.left - caliper.map.start_position.left;
        jQuery(caliper.map.mapContainer).offset({top:delta_y,left:delta_x});
    }
    caliper.map.event_stack.push("startDragging");

    //event.stopPropagation();
    //event.preventDefault();

    //return false;
};

caliper.map.startDraggingEx = function(event,ui) {

    if (caliper.map.command == "pan") {
        jQuery(caliper.map.mapContainer).removeClass("ui-draggable-disabled");
    }
    write_log("caliper.map.startDraggingEx...");
    if (caliper.map.event_stack.indexOf("startDragging")<0) {
        caliper.map.startDragging(event,ui);
    }
    if (caliper.map.event_stack.indexOf("stopDragging")>=0) {
        // caliper.map.disable_dragging(caliper.map.mapContainer);
        return false;
    }


};


caliper.map.stopDragging = function (event, ui)
{
   
    if (caliper.map.command == "pan") {
        //jQuery(caliper.map.mapContainer).removeClass("ui-draggable-disabled");
        caliper.map.event_stack.push("stopDragging");

        jQuery(caliper.map.mapContainer).css('cursor', 'default');
    }
    
    var end_position = caliper.map.getEventPosition(event); 
    if ((end_position.top > 0) && (end_position.left > 0)) {
        caliper.map.end_position = end_position;
    }
    
    write_log("caliper.map.stopDragging ",caliper.map.end_position);

    if ((caliper.map.end_position == null) || (caliper.map.start_position == null)) 
        return;
        
    //caliper.map.event_stack.push("stopDragging");
    
    var delta_y = caliper.map.end_position.top - caliper.map.start_position.top;
    var delta_x = caliper.map.end_position.left - caliper.map.start_position.left;

    if (Math.abs(delta_x)>0 || Math.abs(delta_y)>0) {
        write_log("caliper.map.stopDragging moving map_image by delta_x: " + delta_x + " delta_y: " + delta_y,caliper.map.start_position);
        jQuery(caliper.map.mapContainer).offset({top:delta_y,left:delta_x});
    }

};

caliper.map.forceStopDragging = function (event, ui) {



    var clickType = caliper.gisdk.ButtonController.getCurrentToolType();

    if (clickType == "pan") {

        if (caliper.map.start_position != null) {

            console.log("caliper.map.forceStopDragging");
            caliper.map.stopDraggingEx(event, ui);
        /*
            //event.stopPropagation();
            //event.preventDefault();


            var request = caliper.map.getRequest();
            request.UI = toolkit.regions.World.app_name;

            request.Command = "pan";
            request.PanShift = String(event.clientX - caliper.map.start_position.left) + "|" + String(event.clientY - caliper.map.start_position.top); //"459|34";
            //request.PanShift = String(event.clientX - caliper.map.start_position.left) + "|" + String(event.clientY - $("#header_table").height() - caliper.map.start_position.top); //"459|34";

            caliper.map.RunMacro("BasicClass.RedrawSession", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);
        */  
        /*
            
            var delta_y = event.clientY - caliper.map.start_position.top;
            var delta_x = event.clientX - caliper.map.start_position.left;

            if (Math.abs(delta_x) > 0 || Math.abs(delta_y) > 0) {
                //write_log("caliper.map.stopDragging moving map_image by delta_x: " + delta_x + " delta_y: " + delta_y, caliper.map.start_position);
                jQuery(caliper.map.mapContainer).offset({ top: delta_y, left: delta_x });

                caliper.map.shapePan = String(delta_x) + "|" + String(delta_y);
            }

            caliper.gisdk.ButtonController.runCurrentTool(event);
         */
        }

    }
    else if (jQuery.inArray(caliper.map.command, ["selection"]) >= 0) { 

        var currTool = caliper.gisdk.ButtonController.currentTool;
        var selection_by = currTool.button.attr("by");  

        if ((is_click_point) && (selection_by == "circle")) {
  
            endCircle(event);

            /*is_click_point = 0;
            shape_context_arr.splice(0, shape_context_arr.length);

            var context = selectionCanvas.getContext('2d');
            context.clearRect(0, 0, selectionCanvas.width, selectionCanvas.height);

            redraw_shape(exsiting_circle_arr);*/ 



        }


    }

};

caliper.map.stopDraggingEx = function(event,ui) {

    /*write_log("caliper.map.stopDraggingEx...");
    if (caliper.map.event_stack.indexOf("stopDragging")<0) {
        caliper.map.stopDragging(event,ui);
    } else {
        // caliper.map.disable_dragging(caliper.map.mapContainer);
        return false;
    }*/

    if (caliper.map.command == "pan") {
        //jQuery(caliper.map.mapContainer).removeClass("ui-draggable-disabled");
        caliper.map.event_stack.push("stopDragging");

        jQuery(caliper.map.mapContainer).css('cursor', 'default');
    }

    var end_position = caliper.map.getEventPosition(event);
    if ((end_position.top > 0) && (end_position.left > 0)) {
        caliper.map.end_position = end_position;
    }

    write_log("caliper.map.stopDraggingEx ", caliper.map.end_position);

    if ((caliper.map.end_position == null) || (caliper.map.start_position == null))
        return;

    //caliper.map.event_stack.push("stopDragging");

    var delta_y = caliper.map.end_position.top - caliper.map.start_position.top;
    var delta_x = caliper.map.end_position.left - caliper.map.start_position.left;

    if (Math.abs(delta_x) > 0 || Math.abs(delta_y) > 0) {
        write_log("caliper.map.stopDragging moving map_image by delta_x: " + delta_x + " delta_y: " + delta_y, caliper.map.start_position);
        //jQuery(caliper.map.mapContainer).offset({ top: delta_y, left: delta_x });
        jQuery(caliper.map.mapContainer).css({ top: delta_y, left: delta_x });
        caliper.map.shapePan = String(delta_x) + "|" + String(delta_y);
    }

    caliper.gisdk.ButtonController.runCurrentTool(event);
};


/**
 * DEPRECATED! Bind touch events to command === "pan"
 */
caliper.map.bindTouchEvents = function(command) {
    if (!this_browser.isTouch) return;
    write_log("binding touch events");
    jQuery(caliper.map.mapContainer).on("swipeleft", caliper.map.onSwipeLeft);
    jQuery(caliper.map.mapContainer).on("swiperight", caliper.map.onSwipeRight);
    jQuery(caliper.map.mapContainer).on("scrollstart", caliper.map.onScrollStart);
    jQuery(caliper.map.mapContainer).on("scrollstop", caliper.map.onScrollStop);
};

caliper.map.onSwipeLeft = function(event) {
    // caliper.gisdk.ButtonController.getButton("gisdk_pan_button").Select(true);
    var end = caliper.map.getEventPosition(event);
    var start = {
        top: end.top,
        left: Math.round(end.left + (end.width / 2))
    };
    caliper.map.end_position = end;
    caliper.map.start_position = start;
    if ((typeof caliper.map.start_position === "object") && (typeof caliper.map.end_position === "object")) {
        return caliper.map.onMouseUp(event);
    }
};


caliper.map.onSwipeRight = function(event) {
    // caliper.gisdk.ButtonController.getButton("gisdk_pan_button").Select(true);
    var end = caliper.map.getEventPosition(event);
    var start = {
        top: end.top,
        left: Math.round(end.left - (end.width / 2))
    };
    caliper.map.end_position = end;
    caliper.map.start_position = start;
    if ((typeof caliper.map.start_position === "object") && (typeof caliper.map.end_position === "object")) {
        return caliper.map.onMouseUp(event);
    }
};

caliper.map.onScrollStart = function(event) {
    caliper.gisdk.ButtonController.getButton("gisdk_pan_button").Select(true);
    return caliper.map.startDragging(event);
};

caliper.map.onScrollStop = function(event) {
    // caliper.gisdk.ButtonController.getButton("gisdk_pan_button").Select(true);
    return caliper.map.stopDragging(event);
};


//
// on map image click event handlers
//
caliper.map.clickBookmark = function() {
    jQuery('#mapBookmarkTool').css("visibility", "visible");
};

caliper.map.clickButtonRestore = function () {
    caliper.map.clearPreviousMapHistory();
    caliper.map.resetMap();
};

// use this tool when clicking the map to zoom in
caliper.map.clickButtonZoomin = function () {
    caliper.map.command = 'zmin';
    caliper.map.clickImageHandler({Command: caliper.map.command});
    return false;
};


// use this tool when clicking the map to zoom out
caliper.map.clickButtonZoomout = function() {
    caliper.map.command = 'zmout';
    caliper.map.clickImageHandler({Command: caliper.map.command});
    return false;
};



caliper.map.clickButtonPan = function () {
   
    //$(caliper.map.mapContainer).draggable("destroy");
    caliper.map.command = 'pan';
    caliper.map.clickImageHandler({ Command: caliper.map.command });
    return false;
};


caliper.map.clickButtonInfo = function () {
    caliper.map.command = 'info';
    caliper.map.clickImageHandler({ Command: caliper.map.command, Callback: caliper.info.handler.set_location });
    return false;
};

/**
 * Redraw the map at a specific location, and a specific image size, e.g,:
 * caliper.map.redrawMap({"Command":"redraw","MapFile":response.MapFile,"MapScope":response.MapScope,"ImageWidth":size.width,"ImageHeight": size.height})
 **/
caliper.map.redrawMap = function(opts) {
   
 
    //PGL
    //alert(7.3);  
    pgl_alert(flag_alert, 7.3)

    var request = caliper.map.getRequest();

    request = jQuery.extend(request, opts);
    if (caliper_map_response["AnnotationCoord"] && (!jQuery.isArray(request["NodeCoords"]))) {
        request["AnnotationCoord"] = caliper_map_response["AnnotationCoord"];
    }

    request.Command = "redraw";
    var size = caliper.map.get_size();
    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
    request.ImageWidth = Math.round(size.width);
    request.ImageHeight = Math.round(size.height);// - $("#header_table").height();
    request.MapScope = (typeof gisdk_response["MapScope"] == "string") ? gisdk_response["MapScope"] : caliper.map.map_scope;

    //request.UI = null;
    request.UI = toolkit.regions.World.app_name;

    caliper.map.RunMacro("BasicClass.RedrawSession", request, "MapService.config", "MapControl", caliper.map.redrawMap_Response);
    //caliper.map.RunMacro("MapService.RedrawMap", request, "MapService.config", "MapControl", caliper.map.redrawMap_Response);

  
   
};

caliper.map.redrawMap_Response = function(response) {

    //PGL - encode caliper_map_response before extend to response
    pgl_caliper_map_response = caliper.get_json_string(caliper_map_response);
    encode_caliper_map_response = windows1255.encode(pgl_caliper_map_response);
    //var full_response = jQuery.extend(caliper_map_response,response);
    var full_response = jQuery.extend(encode_caliper_map_response, response);

    full_response["Avoid Recursion"] = true;

    return caliper.map.handler.onCompleteUpdateMap(full_response);   
    
};


/** 
 * reset the application - map image, map scope, map url, and send message to other
 * controls that a reset is in process
 */
caliper.map.resetMap = function() {
    caliper.map.clickImageHandler({Command: "resetMap"});
};
/**
 * Collect current tool command and coordinates, map scope and map width/height, send them to server
 * to update map
 */
caliper.map.clickImageHandler = function (args) { // let args specify the image size and the command, and optional arguments when drawing the initial map

    //alert(7);
    pgl_alert(flag_alert, 7);
 
    //alert(caliper.map.shapeRect);
    var rect_value = caliper.map.shapeRect;
    var pan_value = caliper.map.shapePan;
    var event_x = caliper.map.event_x;
    var event_y = caliper.map.event_y;
    var info_gisdk_macro = (typeof args.GisdkMacro == "string" ) ? args.GisdkMacro : "MapService.SelectNearestRows";

    var request = caliper.map.getRequest(args);

    request.Longitude = null;
    request.Latitude = null;
    if (args.hasOwnProperty("MapFile")) {
        // alert_event("caliper.map.clickImageHandler " + args.MapFile);
        request.MapFile = args.MapFile;
    }

    var command = args.Command;

    if (typeof args.Command === 'undefined') {
        command = "redraw"
    };
    
    if (typeof args["ImageHeight"] == "number") {
        request.ImageHeight = args["ImageHeight"];
    }
    if (typeof args["ImageWidth"] == "number") {
        request.ImageWidth = args["ImageWidth"];
    }

    //PGL 

    //note: 
    //caliper.map_settings.max_map_scope == toolkit.regions.World.max_map_scope;
    //caliper.map_settings.map_scope == null  ==>  caliper.map_settings.map_scope != toolkit.regions.World.map_scope;

    //var diff = caliper.transcad.get_scope_difference(caliper.map_settings.max_map_scope, request.MapScope);

    var curr_scope = request.MapScope.split(" ");

    //max_Ortho_scope = caliper.map_settings.max_Ortho_scope.split(" ");

    if (command === "zmin") {

        //curr_widthScale ~ curr_heightScale
        curr_widthScale = parseFloat(curr_scope[2]) / request.ImageWidth;
        curr_heightScale = parseFloat(curr_scope[3]) / request.ImageHeight;

        zoom_rect = rect_value.split("|");
        zoom_widthPX = parseFloat(zoom_rect[2]); //extract width
        zoom_heightPX = parseFloat(zoom_rect[3]); //extract height

        zoom_widthKM = zoom_widthPX * curr_widthScale;
        zoom_heightKM = zoom_heightPX * curr_heightScale;

       
        min_scope = caliper.map_settings.min_map_scope.split(" ");

        if ((zoom_widthKM < parseFloat(min_scope[2])) && (zoom_heightKM < parseFloat(min_scope[3]))) {

            write_log("caliper.map.clickImageHandler " + command + ": Cannot zoom in any further from " + request.MapScope);

            eventInstance = 0;

            return;
        }

       
        if (((zoom_widthKM / 2.56) <= parseFloat(max_Ortho_scope[2])) && (zoom_heightKM <= parseFloat(max_Ortho_scope[3]))) {

            $(".imgView.orthoView").css({ opacity: 1, cursor: "pointer" });

        } 

    }
 
    var initScope = args.InitScope;

    write_log("clickImageHandler command:" + caliper.map.command + " rect_value:" + rect_value + " pan_value:" + pan_value);   

    //caliper.map.disable_dragging(caliper.map.mapContainer);
    //caliper.map.show_progress_bar();

    if (command) {
        request.Command = command;
        if (command === 'resetMap') {
            // passing a null as map scope so that the map will be displayed in its initial scope
            request.Command = "redraw";
            previous_map_scope = jQuery.cookie("map_scope");
            if ((typeof previous_map_scope === "string") && (previous_map_scope.length > 10)) {
                request.MapScope = previous_map_scope;
            } else {
                request.MapScope = caliper.map_settings.initial_map_scope;
            }
        } else {
            request.ImageX = event_x;
            request.ImageY = event_y;

            //PGL - change zoom out
            //if (command != "info") {
            if ((command != "info") && (command != "zmout")) {
                request.Rect = rect_value;
                request.PanShift = pan_value;
                //request.SetZoomFactor = (command === "zmin") ? 0.33 : 3;
                //request.SetZoomFactor = ((command === "zmin") || (command === "zmout")) ? request.SetZoomFactor : 1;
                request.SetZoomFactor = (command === "zmin") ? 0.33 : 1;
            } else {
                request.Rect = String(event_x) + "|" + String(event_y) + "|0|0";
            }
        }
    }

    if (typeof(initScope) != 'undefined' && initScope != null) request.MapScope = initScope;
    else if (Utils.getGisdkProperties("NewMapScope") === "True") { //map file is from a different folder
        request.MapScope = null;
        //clear NewMapScope flag
        Utils.setGisdkProperties({
            NewMapScope: null
        });
    }

    if (typeof(args.MapScale) != "undefined" && args.MapScale > 0) request.MapScale = args.MapScale;

    request.ConfigFile = "MapService.config";

    self.status = "";

    if (args.hasOwnProperty("InitialMapScope") && (typeof args.InitialMapScope === "string")) {
        // alert_event("InitialMapScope = " + args.InitialMapScope);
        request.MapScope = args.InitialMapScope;
    }

    if (command === 'info') {
        if (caliper.info) {
            var callback_function = caliper.map.handler.onCompleteUpdateMap;
            if (args.hasOwnProperty("Callback") && jQuery.isFunction(args.Callback)) {
                // get information about the point that was clicked, and redraw the map
                callback_function = args.Callback;
                request.RedrawMap = true;
                if (((typeof caliper.map_settings.node_layer) == "string") && ((typeof caliper.map_settings.snap_to_node_field) == "string")) {
                    request["Snap To Layer"] = caliper.map_settings.node_layer;
                    request["Snap To Field"] = caliper.map_settings.snap_to_node_field;
                }
                if (typeof caliper.map_settings.street_layer == "string") {
                    request["Street Layer"] = caliper.map_settings.street_layer;
                    request["Street Name Field"] = caliper.map_settings.street_name_field;
                }
                caliper.map.RunMacro(info_gisdk_macro, request, "InfoControl.config", "InfoControl", callback_function);
                // caliper.map.RunMacro("MapService.RedrawMap", request, request.ConfigFile, "MapControl", callback_function);
            } else {
                // broadcast the event message so that subscribed listeners will handle
                jQuery("div.listener").trigger("MSG_getInfo", new Array(request));
            }
        } else if (request.Rect != null && typeof(request.Rect) === "string") {
            caliper.map.hide_progress_bar();
            var temp = request.Rect.split("|");
            if (temp != null && temp.length > 2) alert_event("Add an InfoControl to handle the event MSG_getInfo on mouse click x:" + temp[0] + ", y:" + temp[1]);
        }
    } else {
        var callback_function = caliper.map.handler.onCompleteUpdateMap;
        if (args.hasOwnProperty("Callback") && jQuery.isFunction(args.Callback)) {
            callback_function = args.Callback;
        }

        //PGL
        //toolkit.info.remove_dataviews();
      
        //caliper.map.RunMacro("MapService.RedrawMap", request, request.ConfigFile, "MapControl", callback_function);
        //PGL
        if (request.Command == "redraw")
        {

            //alert(7.1);
            pgl_alert(flag_alert, 7.1);
            request.UI = toolkit.regions.World.app_name;        

            request.crs = leafletUtil.crs;

            if (toolkit.pgl_map.start_macro != null) {

                request.StartMacro = toolkit.pgl_map.start_macro; 
                
            }

            request.LayersOn = [];

            if (toolkit.pgl_map.layers_on) {

                request.LayersOn = toolkit.pgl_map.layers_on;


            }

            if (lay_url != null) {

                $.each(lay_url, function (i, item) {

                    if (item.map != null) {
                        layer_name = _.findKey(dict.dictionary, { "lyrid": parseInt(item.id) });
                        if (!request.LayersOn.includes(layer_name)) {
                            request.LayersOn.push(layer_name);
                        }
                    }

                });

                request.labelLayersArr = lay_url
                    .map(({ id, label }) => {
                        /*
                        const layerName = _.findKey(dict.dictionary, function (value) {
                            return value.lyrid === id;
                        });
                        */
                        const layerName = _.findKey(dict.dictionary, value => value.lyrid === id);
                        if (!layerName) return null;

                        const layer = dict.dictionary[layerName];
                        const labels = layer?.labels;

                        
                        if (label === '*') {

                            dict.dictionary[layerName].labelactive = 0; 
                            
                            const layerId = layer.lyrid;
                            const noneRadio = document.querySelector(`#label_layer_${layerId} input[type="radio"][value="none"]`);
                            if (noneRadio) {
                                noneRadio.checked = true;
                            }
                            return null;
                        }

                        if (label === null || !labels) return null;

                        const labelKeys = Object.keys(labels);
                        if (label >= 0 && label < labelKeys.length) {

                            dict.dictionary[layerName].labelactive = label + 1;  

                            const expression = labelKeys[label];
                            return { layerName, expression, lyrid: layer.lyrid, pos: label + 1 };
                        }

                        return null;
                    })
                    .filter(Boolean);

 
                request.labelLayersArr.forEach(({ layerName, expression }) => {
                    const layer = dict.dictionary[layerName];
                    if (!layer) return;

                    const layerId = layer.lyrid;
                    const radioGroup = document.querySelectorAll(`#label_layer_${layerId} input[type="radio"]`);

                    radioGroup.forEach(radio => {
                        if (radio.value === expression) {
                            radio.checked = true;
                        }
                    });
                });

                //console.log("request.labelLayersArrrequest.labelLayersArrrequest.labelLayersArr", request.labelLayersArr);
            }


            if ((data_url.route) || (data_url.phstop))
            {

                if (data_url.route && dict.dictionary[data_url.route.layer] && dict.dictionary[data_url.route.layer][data_url.route.field]) {

                    request.routesQuery = data_url.route.query;

                    //console.log("request.routesQuery----------", request.routesQuery);

                }
                else if (dict.dictionary[data_url.phstop.layer] && dict.dictionary[data_url.phstop.layer][data_url.phstop.field]) {

                    request.stopQuery = data_url.phstop.query;
                }

            }


            //caliper.map.RunMacro("BasicClass.PrepareSession", request, "MapService.config", "MapControl", callback_function);
            caliper.map.RunMacro('BasicClass.PrepareSession', request, "MapService.config", "MapControl", toolkit.pgl_map.PrepareSession_response);
    
        }
        else
        {
            //PGL - change zoom out
            if (request.Command == "zmout")
            {
                //request.Command = "redraw";
             
                var zmout = new Object();

                zmout.width = curr_scope[2];
                zmout.height = curr_scope[3];
            

                if (eventInstance > 0)
                {
                    factor = 1.8 + (eventInstance - 1) * 0.2;
                }
                else
                {
                    factor = 1.8; 
                }
                
                zmout.factor = factor.toFixed(1);

                //var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
                //var last_scope = gisdk_response.MapScope.split(" ");
                              
                var layer_status = request.LayerStatus; //  request.LayerStatus; == gisdk_response.LayerStatus
                var current_status = layer_status["ortho"];

                max_scope = (current_status.Show == "On") ? caliper.map_settings.max_Ortho_scope.split(" ") : caliper.map_settings.max_map_scope.split(" ");
 
                if (((zmout.width * zmout.factor / 2.56) >= parseFloat(max_scope[2])) && ((zmout.height * zmout.factor) >= parseFloat(max_scope[3]))) {

                    if (((curr_scope[2] < max_scope[2]) && (curr_scope[3] != max_scope[3])) || ((curr_scope[3] < max_scope[3]) && (curr_scope[2] != max_scope[2])) ) {

                        zmout.width = max_scope[2];
                        zmout.height = max_scope[3];

                        zmout.factor = String(1);
 
                    }
                    else {
                                    
                        write_log("caliper.map.clickImageHandler " + command + ": Cannot zoom out or pan any further from " + request.MapScope);

                        // PGL - Mousewheel
                        eventInstance = 0;

                        if (current_status.Show == "On") {
                            $("#mapViewMenu").css("display", "block");
                        }
                     

                        return;
                    }


                }


                if (current_status.Show == "Off") {

                    $(".imgView.orthoView").css({ opacity: 0.4, cursor: "not-allowed" }); 
                }
             
                request.zmout = zmout;

               
            }

            //alert(7.2);
            pgl_alert(flag_alert, 7.2);
            request.UI = toolkit.regions.World.app_name;

            //console.log("requestrequestrequestrequestrequestrequestrequestrequest", request);

            caliper.map.RunMacro("BasicClass.RedrawSession", request, "MapService.config", "MapControl", callback_function);
            //caliper.map.RunMacro("MapService.RedrawMap", request, request.ConfigFile, "MapControl", callback_function);

           
            
        }
         
    }

    // return false from a click event handler to avoid bubbling of events in Internet Explorer 9   
    return false;
};


caliper.map.onCompleteMeasuring = function(arg) {
    caliper.map.running_method = false;
    if (arg.Message != "OK") {
        caliper.map.hide_progress_bar();
        caliper.map.clearTools();
        alert_event(arg.Message);
        return;
    }

    var arguments = {};
    arguments.area = arg.Area;
    arguments.area_sqkm = arg.AreaSqkm;

    jQuery("div.listener").trigger("MSG_updateDistance", new Array(arguments));

};


// Return a json response object with the latest gisdk response    
caliper.map.getData = function() {
    return Utils.getGisdkProperties();
};

// build JSON request object of map file, image width, height, desired input scope, command, and annotation, an optionally additional arguments in new_args 
caliper.map.getRequest = function (new_args) {
    var map_args = Utils.getGisdkProperties();
    // remove pass-once items
    map_args.ImageFile = null;
    map_args.BoundingBox = null;
    map_args.InitMap = null;
    map_args.InitScope = null;
    map_args.MapScale = null;
    map_args.ZoomLevel = null;
    map_args.Command = caliper.map.command;
    //alert(map_args.Command);
    map_args.ImageWidth = caliper.map.map_width;
    //alert(map_args.ImageWidth);
    map_args.ImageHeight = caliper.map.map_height;
    //alert(map_args.ImageHeight);
    map_args.MapScope = caliper.map.map_scope;
    //alert(map_args.MapScope);

    // The cache parameters should be set after I call caliper.map.getRequest()
    map_args["Cache Key"] = null;
    map_args["Cache Parameters"] = null;
    map_args["GISDK Macro"] = null;
    
    // draw initial map?
    if (map_args.MapScope.length < 10) {
        previous_map_scope = jQuery.cookie("map_scope");
        if ((typeof previous_map_scope === "string") && (previous_map_scope.length > 10)) {
            map_args.MapScope = previous_map_scope;
        } else {
            map_args.MapScope = caliper.map_settings.initial_map_scope;
        }
       
    }
    if ((!map_args.hasOwnProperty("MapFile")) || (map_args.MapFile.length < 5)) {
        map_args.MapFile = caliper.map.get_map_file(caliper.map_settings.initial_map_name);
        //alert(map_args.MapFile);
    }

    if ((typeof(caliper.Annotation) === "object") && (caliper.Annotation != null)) {
        var lon = parseFloat(caliper.Annotation.Lon) * 1000000;
        var lat = parseFloat(caliper.Annotation.Lat) * 1000000;
        map_args.AnnotationCoord = new Array(lon, lat);
    } else
    map_args.AnnotationCoord = null;

    // draw AnnotationCoord from previous map?
    if (caliper.transcad.location != null) {
        if (jQuery.isArray(caliper.transcad.location.AnnotationCoord)) {
            map_args.AnnotationCoord = caliper.transcad.location.AnnotationCoord;
        } else {
            map_args.AnnotationCoord = null;
        }
    }

    // draw live sets from previous map?
    if (_.isArray(caliper.transcad.live_sets)) {
        map_args.LiveSets = caliper.transcad.live_sets;
    }

    // draw annotation path?
    if (caliper.map_settings.draw_path) {
        if (caliper.transcad.path.nodes != null) {
            if (jQuery.isArray(caliper.transcad.path.nodes)) {
                map_args.NodeCoords = caliper.transcad.path.nodes;
            } else {
                map_args.NodeCoords = null;
            }
        }
        if (caliper.transcad.path.links != null) {
            if (jQuery.isArray(caliper.transcad.path.links)) {
                map_args.LinkCoords = caliper.transcad.path.links;
            } else {
                map_args.LinkCoords = null;
            }
        }
        if (caliper.map_settings.draw_shortest_path && (typeof caliper.map_settings.shortest_path_layer === "string")) {
            map_args.ShortestPathNetwork = caliper.map_settings.shortest_path_network || alert_event("Missing parameter caliper.map_settings.shortest_path_network!");
            map_args.ShortestPathLayer   = caliper.map_settings.shortest_path_layer || alert_event("Missing parameter caliper.map_settings.shortest_path_layer!");
            map_args.DrawShortestPath    = "yes";
            map_args.LinkCoords = null;
        } else {
            map_args.DrawShortestPath = null;
        }
    }

    if (typeof caliper.gisdk === "object") {
        if (typeof caliper.user.profile === "object") {
            if (typeof caliper.user.profile.DataFolder === "string") map_args.DataFolder = caliper.user.profile.DataFolder;
        }
        // PGL dissabled rows
        /*if (jQuery.isArray(caliper.map_settings.selection_layers)) {
            map_args.SelectionLayers = caliper.map_settings.selection_layers;
            map_args.TargetLayers = caliper.map_settings.selection_layers;
            map_args.SelectionLayer = jQuery("#selection_layer").val();
            map_args.ThemeLayers = caliper.map_settings.selection_layers;
            map_args.SelectedTheme = jQuery("#theme_name").val();
        }*/  
    }
    if (typeof new_args == "object") { // merge map_args with the input new_args.Request or new_args 
        var input_args = (typeof new_args["Request"] == "object") ? new_args["Request"] : new_args;
        for (property_name in input_args) {
           if (input_args.hasOwnProperty(property_name) && (typeof input_args[property_name] != "undefined") && (input_args[property_name] !== null)) {
                map_args[property_name] = input_args[property_name];
            }
        }
    }

    //PGL - canvas - send Array with annotations
    ////////////////////////////////////////////////////////////////////
    //map_args["annotations"] = AnnotationArray;
    ////////////////////////////////////////////////////////////////////
    //map_args["canvasSelections"] = canvasSelectionArray;
    ////////////////////////////////////////////////////////////////////

    //map_args["distanceContext"] = distance_context_arr;

    //map_args["circleContext"] = exsiting_circle_arr;

    //map_args["polygonContext"] = exsiting_polygon_arr;



    map_args["invisibleLayers"] = invisible_layers_arr;

    //console.log("map_args['invisibleLayers']--------------------", map_args["invisibleLayers"]); 

    //map_args["Transparent"] = 1;


    //var blue = [0 * 256, 0 * 256, 255 * 256]; // color array as [ red , green , blue ] in gisdk-friendly format 
    //var opacity = 100; // 0: transparent, 255: opaque 
    //map_args["AlphaChannels"] = [[[255 * 256, 255 * 256, 255 * 256], 0], [[0 * 256, 0 * 256, 255 * 256], 50]];

    map_args["AlphaChannels"] = map_args["AlphaChannels"] == null ? [[[255 * 256, 255 * 256, 255 * 256], 0]] : map_args["AlphaChannels"]; 
    //map_args["AlphaChannels"] = [[[255 * 256, 255 * 256, 255 * 256], 0]];


    //console.log("AlphaChannelsAlphaChannelsAlphaChannels", map_args["AlphaChannels"]); 

    //var grn1 = [0, 65535, 0];  
    //var red1 = [0, 65535, 0];

    /*
    var red1 = [255*256, 0, 0];
    var grn1 = [0, 255*256, 0];
    map_args["AlphaChannels"] = [[[255 * 256, 255 * 256, 255 * 256], 0], [red1, 102], [grn1, 102]];
    */

    //map_args["AlphaChannels"] = [[[255 * 256, 255 * 256, 255 * 256], 0], [[96*256, 0, 192*256], 0]];

    //map_args["AlphaChannels"] = [[[255 * 256, 255 * 256, 255 * 256], 0], [[96 * 256, 0, 192 * 256], 0]];


    /*
    map_args["AlphaChannels"] = [[[65280, 65280, 65280], 0], [[32768, 32768, 32768], 51], [[65535, 65535, 65535], 127],
                                 [[0, 32768, 0], 127], [[0, 0, 65535], 127], [[24576, 0, 49152], 127], [[49152, 0, 24576], 127], [[65535, 32768, 0], 127]]*/ 


    //map_args["leafletMapScales"] = leafletMapScales;

    map_args["flagControl"] = flag_control ? 1 : 0;
    
    return map_args;
};


caliper.map.clearTools = function() {
    if (caliper.map.shapeToolContainer) caliper.map.shapeToolContainer.clearAll();
};


caliper.map.clearPreviousMapHistory = function() {
    var prevMapButton = jQuery("#gisdk_previous_button");
    var pimg = prevMapButton.attr("preload");

    if (pimg && pimg.length > 5) prevMapButton.attr("src", pimg);

    caliper.map.mapScopeHistory = [];
};

caliper.map.addToPreviousMapHistory = function(scope_string) {
    var prevMapButton = jQuery("#gisdk_previous_button");
    var simg = prevMapButton.attr("active");

    if (simg && simg.length > 5) prevMapButton.attr("src", simg);

    if (caliper.map.mapScopeHistory.length > caliper.map.MAX_MAP_HISTORY) caliper.map.mapScopeHistory.shift(); //removes the earliest scope object from the array

    caliper.map.mapScopeHistory.push(scope_string);
};

caliper.map.clickBackToPreviousMap = function() {
    if (caliper.map.mapScopeHistory.length === 0) return;

    var request = caliper.map.getRequest();
    var prevMapButton = jQuery("#gisdk_previous_button");
    var simg = prevMapButton.attr("inactive");
    var mapScope = caliper.map.mapScopeHistory.pop();

    if (mapScope === caliper.map.map_scope) {
        if (caliper.map.mapScopeHistory.length === 0) {
            prevMapButton.attr("src", simg);
            //save the scope of current map in hostory
            caliper.map.mapScopeHistory.push(mapScope);
            return;
        }

        //first time the Prev_Map button is clicked, the last scope in history object is the current map scope
        mapScope = caliper.map.mapScopeHistory.pop();
    }

    if (typeof(mapScope) === 'undefined' || mapScope === "") return;

    request.MapScope = mapScope;
    request.Command = "prev_map";

    //set prev_map button image to be inactive
    if (caliper.map.mapScopeHistory.length === 0 && simg && simg.length > 5) {
        prevMapButton.attr("src", simg);
        //save the scope of current map in hostory
        caliper.map.mapScopeHistory.push(mapScope);
    }

    request.SkipMapHistory = true;

    caliper.map.show_progress_bar();

    caliper.map.RunMacro("MapService.RedrawMap", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);
};

caliper.map.clickSaveExcel = function() {

    if (caliper.map.print_window && !caliper.map.print_window.closed) caliper.map.print_window.close();

    caliper.map.print_window = window.open('SelectControl.PrintToExcel.aspx', 'PrintingWindow', 'width=820,resizable=yes,scrollbars=yes,toolbar=yes,location=yes,status=yes,menubar=yes');

};

caliper.map.startToolboxDragging = function() {
    if (Utils) Utils.startToolboxDragging("mapToolBox");
};

caliper.map.updateWindow = function(e, ui) {
    return;
    if (ui) {
        var winHeight = ui.size.height;
        var winWidth = ui.size.width;

        jQuery('#map_window').css("height", winHeight);
        jQuery('#map_window').css("width", winWidth);

        var height_shift = caliper.map.height_shift();

        jQuery("#map_image").css("width", parseInt(winWidth) - 5);
        jQuery("#map_image").css("height", parseInt(winHeight) - height_shift);

        write_log("caliper.map.updateWindow ui.helper not null");
    }

};


caliper.map.height_shift = function() {
    return parseInt(jQuery("#mapToolBox").css("height"), 10) + parseInt(jQuery("#map_window #map_windowBar").css("height"), 10) + parseInt(jQuery("#map_window .map_footer:first").css("height"), 10);
}

caliper.map.resizeMap = function(e, ui) {
    write_log('caliper.map.resizeMap  Position after resizing. top: ' + ui.position.top + ' left: ' + ui.position.left);
    write_log('caliper.map.resizeMap  Current element size. height: ' + ui.size.height + ' width: ' + ui.size.width);
    return;
    if (ui) {
        var winHeight = ui.size.height; // ui.size.height;
        var winWidth = ui.size.width; // ui.size.width;

        jQuery('#map_window').css("height", winHeight);
        jQuery('#map_window').css("width", winWidth);

        var height_shift = caliper.map.height_shift();

        jQuery("#map_image").width(parseInt(winWidth) - 5);
        jQuery("#map_image").height(parseInt(winHeight) - height_shift);

        caliper.map.map_width = parseInt(winWidth) - 5;
        caliper.map.map_height = parseInt(winHeight) - height_shift;
        caliper.map.mapSurface.setDimensions(caliper.map.map_width, caliper.map.map_height);
        if (caliper.map.mapSurface.clipNode != undefined) //fixes a bug in dojo1.0
        {
            var cs = caliper.map.mapSurface.clipNode.style;
            cs.width = caliper.map.map_width;
            cs.height = caliper.map.map_height;
            cs.clip = "rect(0px " + caliper.map.map_width + "px " + caliper.map.map_height + "px 0px)";
        }
        var args = {
            "map_width": caliper.map.map_width,
            "map_height": caliper.map.map_height,
            "surface": caliper.map.mapSurface
        };
        Utils.init(args);
        caliper.map.handler.redrawMap();
    }
};

/**
 ** Draw the initial static map
 **/
caliper.map.handler.DrawInitialMap = function (response) {

    //PGL: fix to current height  
    response.ImageHeight = response.ImageHeight; //- $("#header_table").height();

    //alert(5);
    pgl_alert(flag_alert, 5);

    caliper.map.running_method = false;
    var i, counter, zoomLevels;
    var LOW = 0,
        MID_LOW = 1,
        MEDIUM = 2,
        MID_HIGH = 3,
        HIGH = 4;

    // store the user config file in the object caliper.user.Data
    if (typeof(caliper.user) != 'undefined') {
        caliper.user.Data = jQuery.extend(true, {}, response);
    }

    // TODO set caliper.map.map_width
    write_log("DrawInitialMap size: " + String(response.ImageWidth) + " by " + String(response.ImageHeight));
    
    caliper.map.map_width = response.ImageWidth;
    caliper.map.map_height = response.ImageHeight;
    var size = caliper.map.get_size(); // TODO lock the size of the image to be the initial size

    if (typeof(caliper.map.map_width) === 'undefined' || caliper.map.map_width === null || caliper.map.map_width <= 0) {
        caliper.map.map_width = size.width;
        response.ImageWidth = size.width;
    }
    if (typeof(caliper.map.map_height) === 'undefined' || caliper.map.map_height === null || caliper.map.map_height <= 0) {
        caliper.map.map_height = size.height;
        response.ImageHeight = size.height ;
    }
    
    if (typeof(response.ZoomLevels) === "string") {
        zoomLevels = response.ZoomLevels.split(",");

        if (zoomLevels.length === 1) //no parse
        zoomLevels = response.ZoomLevels.split(" ");

        if (zoomLevels.length > 1) {
            caliper.map.zoomLevels = new Array(); //empty array  
            counter = 0;

            for (i = 0; i < zoomLevels.length; i++) {
                zoomLevels[i] = jQuery.trim("" + zoomLevels[i]);
                if (zoomLevels[i] != "" && zoomLevels[i] != null) {
                    caliper.map.zoomLevels[counter] = parseInt(zoomLevels[i]);
                    counter++;
                }
            }
        } //if (zoomLevels.length > 1)
    } //if (typeof(response.ZoomLevels) === "string")

    caliper.map.mapCenter = {
        x: caliper.map.map_width / 2,
        y: caliper.map.map_height / 2
    };
    caliper.map.mapContainer = document.getElementById("map_image"); // TODO add this to initialize the data when drawing the map the first time

    // Draw the very first image (map.png) once 

    caliper.map.image_obj = null;
    caliper_map_request["ImageHeight"] = response.ImageHeight;
    caliper_map_request["ImageWidth"] = response.ImageWidth;
    caliper_map_response["ImageHeight"] = response.ImageHeight;
    caliper_map_response["ImageWidth"] = response.ImageWidth;

    caliper_map_response["UserID"] = randomPassword();

    
    var first_map_url = jQuery("#theme_map").attr("src");

    caliper.map.draw_image({"url":first_map_url,"scope":response.MapScope,"width":response.ImageWidth,"height":response.ImageHeight});
   

    var height_shift = caliper.map.height_shift();

    if (response.hasOwnProperty("MapFile")) {
        var map_title = caliper.map.get_map_name(response.MapFile).replace(/\|/g, "  -  ");
        jQuery("#map_title").text(caliper.map_settings.window_title);
        caliper.map.map_file = response.MapFile;
        caliper.map.map_name = caliper.map.get_map_name(response.MapFile);
        if (caliper.map_settings.info_layers.hasOwnProperty(caliper.map.map_name)) {
            caliper.map_settings.selection_layers = caliper.map_settings.info_layers[caliper.map.map_name];
        } else {
            caliper.map_settings.selection_layers = caliper.map_settings.info_layers["Default"];
        }
    }


    //
    // This message triggers caliper.map.clickImageHandler = function(response)
    // which will launch MapService.RedrawMap on the server.
    //
    // alert_event("MSG_RedrawMap " + response.MapFile);
    if (!response.StaticMap) {
        jQuery("div.listener").trigger("MSG_RedrawMap", new Array(response));
    }
    //send message that the map image surface is ready

    jQuery("div.listener").trigger("MSG_completeMapSurface", null);

    // Select the zoom in tool by default
    // var zmin_button = caliper.gisdk.ButtonController.getButton("gisdk_zmin_button");
    // if ((typeof zmin_button === "object") && (typeof zmin_button.button === "object")) {
    //     zmin_button.button.mousedown();
    // }

    
};



/**
 * Call this init_surface function once
 * */
caliper.map.init_surface_called = false;
caliper.map.init_surface = function() {
    if ((caliper.map.mapContainer == null) || (caliper.map.shapeToolContainer == null)) {
        caliper.map.init_surface_called = true;
        var size = caliper.map.get_size();
        caliper.map.map_width = size.width;
        caliper.map.map_height = size.height;
        caliper.map.mapCenter = {"x": Math.round(caliper.map.map_width * 0.5),"y": Math.round(caliper.map.map_height*0.5)};
        caliper.map.mapContainer = document.getElementById("map_image");
        var args = {"map_width": caliper.map.map_width,"map_height": caliper.map.map_height,"surface": caliper.map.mapSurface};
        Utils.init(args);
        caliper.map.shapeToolContainer = new Utils.selectionToolContainer({snapDist: caliper.map.SNAP_DISTANCE});
    }
};

/**
 * gets called when other controls want to update map
 */
caliper.map.handler.redrawMap = function(event, arg) {

    //alert(6);
    pgl_alert(flag_alert, 6);
    if (arg === null) arg = {};
    caliper.map.updateMapCallbackMessages = arg.callbackMessages;
    if (typeof arg.ImageFile == "string")
    {
        
        caliper.map.handler.onCompleteUpdateMap(arg);
    }
       
    else
    {
        
        caliper.map.clickImageHandler(arg);
    }
       
};

/**
 * Update positions of map toolbox and legend pane
 */
caliper.map.handler.updatePosition = function() {

    return;

    var height_shift = this_browser.isIE ? 103 : 95;
    var width_shift = this_browser.isIE ? 3 : 22;

    if (!Utils.isDocked("MapControl")) return;

    //jQuery("#mapToolBox").css("left",0);
    //jQuery("#mapToolBox").css("top", Utils.getControlPosition("MapControl"));
};

/**
 * After the toolbox is moved (dragged), check if it is in docking position, and change the toolbar color accordingly.
 * The actual position of the toolbox is adjusted by the MSG_updateToolboxPosition message sent from Utils.checkDocking()
 */
caliper.map.checkToolboxDocking = function() {
    return;
    if (Utils.checkDocking({
        top: jQuery("#mapToolBox").attr("offsetTop"),
        left: jQuery("#mapToolBox").attr("offsetLeft"),
        ControlName: "MapControl"
    })) jQuery("#mapToolBox .title_bar").each(function() {
        this.className = "title_bar_dock";
    });
    else
    jQuery("#mapToolBox .title_bar_dock").each(function() {
        this.className = "title_bar";
    });

};

/**
 * Update map image and legend image (if applicable), record current map scope and scale,
 * send messages to update other controls.
 */

caliper.map.handler.onCompleteUpdateMap = function (response) {


    if (response === null) return;

    if (response.Message != "OK") {
        alert_event(response.Message);
        return;
    }
    else {


        t4 = savestatustime("return to client -----------t4----------- ");

        pgl_alert(flag_alert, "end");

        tileLayerCounter--;

        if (tileLayerCounter == 1) {

            is_existed_macro = false;
        }
        else if (tileLayerCounter > 1) {

            is_existed_macro == true
        }


        $.unblockUI();
        NProgress.done();

        //PGL - Hebrew Support
        ///////////////////////////////////////////////////////////////////////
        pgl_json_response = caliper.get_json_string(response);

        //pgl_json_response_windows1255 = windows1255.decode(pgl_json_response);
        pgl_json_response_utf8 = decodeUtf8(pgl_json_response);

        //response = fromJsonString(pgl_json_response_windows1255);
        response = fromJsonString(pgl_json_response_utf8);
        ///////////////////////////////////////////////////////////////////////

        if (cityReport.windowContent != null) {

            $(".blockUI.blockMsg.blockPage").css({

                width: '815px',
                height: (jQuery(window).height() / 1.15).toFixed(0) + 'px',
                left: ((jQuery(window).width() - 815 - 10) / 2).toFixed(0) + 'px',
                top: ((jQuery(window).height() - jQuery(window).height() / 1.15 - 42) / 2).toFixed(0) + 'px'
            });

        }
        else if (odcel.windowContent != null) {

            $(".blockUI.blockMsg.blockPage").css({

                width: '815px',
                height: (jQuery(window).height() / 1.15).toFixed(0) + 'px',
                left: ((jQuery(window).width() - 815 - 10) / 2).toFixed(0) + 'px',
                top: ((jQuery(window).height() - jQuery(window).height() / 1.15 - 42) / 2).toFixed(0) + 'px'
            });

            // to fix width footer because scroll bar style 
            $("#bootstrap-cel-table-tamplate").bootstrapTable('resetWidth');
            $("#bootstrap-cel-table-tamplate").bootstrapTable('resetView');


        }
        else if (client_RS.windowContent != null) {
            boostrap_table_height = $('#bootstrap-route-table-warp').prop('aria-disabled') ? 0 : $('#bootstrap-route-table-warp').height();

            $(".blockUI.blockMsg.blockPage").css({
                width: '815px',
                height: (jQuery(window).height() / 1.15 - boostrap_table_height).toFixed(0) + 'px',
                left: ((jQuery(window).width() - 815 - 10) / 2).toFixed(0) + 'px',
                top: ((jQuery(window).height() - jQuery(window).height() / 1.15 - 42) / 2).toFixed(0) + 'px'
            });

        }
        else if (isDisplayNodeFlowHelp) {

            DisplayNodeFlowHelp();
        }

        //clean privious image
        cleanPlaceholder($('#placeholder_' + response.UserID));

        //PGL- Mousewheel
        eventInstance = 0;


        var currTool = caliper.gisdk.ButtonController.currentTool;
        if (currTool != null) {
            var commandButton = currTool.button.attr("gisdk_command");
            var buttonID = currTool.button.attr("id")
            if ((commandButton == "RSSelection") || (buttonID == "gisdk_RSselectionByPoint_button") || (buttonID == "gisdk_RSselectionByInstitution")
                || (commandButton == "selection") || (buttonID == "gisdk_selectionByPoint_button") || (buttonID == "gisdk_cel_to_area_Select_button")
                || (buttonID == "gisdk_cel_from_area_Select_button") || (buttonID == "gisdk_madad_area_geoSelect_button") || (buttonID == "gisdk_south_area_geoSelect_button"))  //|| (buttonID == "gisdk_area_geoSelect_button") || (buttonID == "gisdk_RS_area_geoSelect_button")
            {   

                temp = caliper.gisdk.ButtonController.getButton("gisdk_pan_button");
                temp.mouseDown();
            }
        }


        if ((CurrentClass != null) && (CurrentApp != null) && (CurrentGroup != null)) {
            if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup] != null) {
                if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].name == "סקר סלולרי") {

                    if (odcel.is_run_startMacro) {

                        //caliper_map_response is a global variable that stores the last valid response from the GISDK
                        //$("#celSurveyText").val("");

                        //$("#celSurveyText").val(response.rtvalue.zStory);

                        $("#text_celSurvey").children('span').eq(1).text(response.rtvalue.zStory);

                        odmap["tab" + CelularSurvey.curr_idx].minTrips = odmap.main_minTrips = parseInt(response.rtvalue.MinTrips);

                        //$("#celular_minimum_line").val(odmap.minTrips)
                        
                        $("#minimum_line_celSurvey" + CelularSurvey.curr_idx).val(odmap["tab" + CelularSurvey.curr_idx].minTrips);

                        odcel.is_run_startMacro = false;
                    }
                }
            }
        }

        caliper.map.initial_progress_bar = false;


        myleft = ($('#slide_menus_panel').is(':visible')) ? $(window).width() - $('#slide_menus_panel').outerWidth(true) : null;
        mytop = caliper.map.calculateTop_legend();

        caliper.map.draw_legend({ 'url': response.LegendFile, 'scope': response.MapScope, 'menuOffset': { left: myleft }, "tableOffset": { top: mytop } });


        // store the last gisdk response in a global javascript object - caliper_map_response
        // update contents in gisdk_response 
        Utils.setGisdkProperties(response);

        //load image
        jQuery("#theme_map").attr("src", response.ImageFile);

        if (tileLayerCounter <= 0) {

            t5 = savestatustime("start loading img -----------t5----------- ");

            // its occurs after first tc loading  
            if (tileLayerCounter < 0) {

                tileLayerCounter = 0;
                caliper.map.is_tc_layer = true; // if there are tc layers set flag to true otherwise false 
            }


            console.log("*****************************************************************************************11111111111111111111", tileLayerCounter);


            if (is_existed_macro == true) {

                is_existed_macro = false;

                console.log("unloaddddddddddddddddddddddddddddd");


            }

            else if (is_existed_macro == false) {
                console.log("^^^^^^^^^^^^^^^^^^^^^loaddddddddddddddddddddddddddddd");


                t6 = savestatustime("leaflet imageOverlay start  -----------t6----------- ");


                pre_imageOverlay = null;
                if (leafletUtil.imageOverlay != null) {


                    pre_imageOverlay = leafletUtil.imageOverlay;
                    //leafletUtil.imageOverlay.remove();

                }

                leafletUtil.createImageOverlay();

                if (pre_imageOverlay != null) {

                    pre_imageOverlay.remove();

                }

                leafletUtil.imageOverlay.addTo(leafletUtil.map);


                //leafletUtil.setImageOverlay();

                //leafletUtil.setImageOverlay();

                // Fade in
                // $(leafletUtil.imageOverlay).fadeIn(0);

                /*
                if (pre_imageOverlay != null) {

                    // Fade out
                    $(pre_imageOverlay).fadeOut(250, function () {
                        leafletUtil.map.removeLayer(pre_imageOverlay);
                    });
                   
                   

                }
                */

                CreateStationMapTiles();

                UpdateTreeStatus();

                t7 = savestatustime("leaflet imageOverlay finished  -----------t7----------- ");

                ShowTimesStatusMessage();

                SetTimeStatusObj();

                //newsletterOnce('newsletter/newsletter070524_forBlockUI.htm');
                newsletterOnce();





            }

        }
       
    }

};

caliper.map.handler.onCompleteUpdateMap_old = function (response) {

    //PGL - Hebrew Support
    ///////////////////////////////////////////////////////////////////////
    pgl_json_response = caliper.get_json_string(response);

    //pgl_json_response_windows1255 = windows1255.decode(pgl_json_response);
    pgl_json_response_utf8 = decodeUtf8(pgl_json_response);

    //response = fromJsonString(pgl_json_response_windows1255);
    response = fromJsonString(pgl_json_response_utf8);
    ///////////////////////////////////////////////////////////////////////

    t4 = savestatustime("return to client -----------t4----------- ");

    //alert("2 " + leafletUtil.isClientScope);
    // write_log("caliper.map.handler.onCompleteUpdateMap");
    pgl_alert(flag_alert, "end");

    tileLayerCounter--;

    //alert(tileLayerCounter);

    if (tileLayerCounter == 1) {

        is_existed_macro = false;
    }
    else if (tileLayerCounter > 1) {

        is_existed_macro == true
    }

    //caliper.map.draw_image({ "set_image_size": false, "url": response.ImageFile, "scope": response.MapScope, "width": response.ImageWidth, "height": response.ImageHeight }); 

    //PGL - enable in wait end 
    ///////////////////////////////////////////////////////////////////////

    //document.getElementById('page_container').style.pointerEvents = 'auto';

    //$.unblockUI();
        
    ///////////////////////////////////////////////////////////////////////

    //PGL ADD IN Futures
    /////////////////////////////////////////////////////////////////////////
    //last_command.mouseDown();
    /////////////////////////////////////////////////////////////////////////




    //console.log("2 response.MapScope :::::::::::::::::::::", response.MapScope);
    //console.log("2 response.imageSize :::::::::::::::::::::", [response.ImageWidth, response.ImageHeight]);


    var targetMapWindow = null;
    var mapWidth, mapHeight;
    var imageSpanObj = null;

    var mapScaleDiv = jQuery("#mapScale");
    var mapScopeSegs, mapScopeWidth, mapScopeHeight;

    caliper.map.running_method = false;
    //caliper.map.hide_progress_bar();
    caliper.map.clearTools();

    if (response === null) return;

    if (response.Message != "OK") {
        alert_event(response.Message);
       
        ////
        $.unblockUI();
        caliper.map.hide_progress_bar();
        ///

        return;
    }; 

    // store the last gisdk response in a global javascript object   
    if (response) {
        // update contents in gisdk_response
        Utils.setGisdkProperties(response);
        if (response.MapScope && (typeof(response.SkipMapHistory) === 'undefined' || response.SkipMapHistory === null)) caliper.map.addToPreviousMapHistory(response.MapScope);
        Utils.setGisdkProperties({SkipMapHistory: null});
    };

    if (caliper.cache && response.CacheKey) {
        caliper.cache.store_data(caliper_map_request,response);    
    };
    
    if (response.Annotation && typeof(response.Annotation) === "array") {
        caliper.Annotation = response.Annotation;
    };

    if (response.MapFile && typeof(response.MapFile) === "string") {
        var mapFile = response.MapFile;

        //remove 'DATA\' prefix and '.map' suffix from mapFile string
        if (mapFile.substr(0, 5).toUpperCase() === "DATA\\") mapFile = mapFile.substr(5, mapFile.length - 5);
        if (mapFile.substr(mapFile.length - 4, 4).toUpperCase() === ".MAP") mapFile = mapFile.substr(0, mapFile.length - 4);

        //replace '\' with ' - '
        mapFile = mapFile.replace(/\\/ig, " - ");
 
        jQuery("#map_name").html(mapFile);
    };

    if (response && response.ImageFile) {
        // Draw the map image with the appropriate size

        /*var avoid_recursion = response["Avoid Recursion"] ? true : false;
        var size = caliper.map.get_size();

        var response_size = { "width": response.ImageWidth, "height": response.ImageHeight }; //- $("#header_table").height()

        if ((!avoid_recursion) && caliper.map.sizes_are_different(response_size, size)) {
            jQuery("#printable_map").attr("src",response["ImageFile"]).load(function() {
                write_log("image " + response["ImageFile"] + " loaded!");
            });
            return caliper.map.redrawMap({"Command":     "redraw",
                                          "MapFile":     response.MapFile,
                                          "MapScope":    response.MapScope,
                                          "ImageWidth":  size.width,
                                          "ImageHeight": size.height});    
        };*/  

        // reset and recreate map image object
        caliper.map.map_url = response.ImageFile;   // will be corrected by caliper.map.draw_image()
        caliper.map.map_scope = response.MapScope;
        caliper.map.map_scale = response.MapScale;
        caliper.map.must_redraw_map = false;


        caliper.map.draw_image({ "set_image_size": false, "url": response.ImageFile, "scope": response.MapScope, "width": response.ImageWidth, "height": response.ImageHeight }); 
        //caliper.map.draw_image({ "set_image_size": avoid_recursion, "url": response.ImageFile, "scope": response.MapScope, "width": response.ImageWidth, "height": response.ImageHeight }); 

        /*
        if ($('#slide_menus_panel').is(':visible')) {
            caliper.map.draw_legend({ 'url': caliper_map_response.LegendFile, 'scope': caliper_map_response.MapScope, 'menuOffset': { left: $(window).width() - $('#slide_menus_panel').outerWidth(true) } });
        } else {
            caliper.map.draw_legend({ 'url': caliper_map_response.LegendFile, 'scope': caliper_map_response.MapScope, 'menuOffset': null });
        };
        */ 
        //caliper.map.draw_legend({ "url": response.LegendFile, "scope": response.MapScope, "menuOffset": $('.menu-body', '.menu-item.active').offset() });

        myleft = ($('#slide_menus_panel').is(':visible')) ? $(window).width() - $('#slide_menus_panel').outerWidth(true) : null;
        mytop = caliper.map.calculateTop_legend();

        caliper.map.draw_legend({ 'url': caliper_map_response.LegendFile, 'scope': caliper_map_response.MapScope, 'menuOffset': { left: myleft }, "tableOffset": { top: mytop } });


        if (caliper.map.mapContainer) caliper.map.mapContainer.style.visibility = "visible";
        if (jQuery.isFunction(caliper.map_settings.print_function)) {
            caliper.map_settings.print_function.call(this,false);
        }
    }
    // hide the progress bar and update the current tool button command
    //caliper.map.hide_progress_bar();


    //AddStatus(response.MapName + " " + response.MapFile + " - 1:" + response.MapScale, flag_statusWindow);   

    ////PGL - canvas - redraw annotations

    ////////////////////////////////////////////////////////////////////
    if (response.annotations != null)
    {     
        redrawannotations(response.annotations);
    }

    ////////////////////////////////////////////////////////////////////
    //clean privious image
    cleanPlaceholder($('#placeholder_' + caliper_map_response.UserID));
    ////////////////////////////////////////////////////////////////////

    if (response.canvasSelections != null)
    {    
        redrawCanvasSelections(response.canvasSelections);
    }
    ////////////////////////////////////////////////////////////////////

    if (response.distanceContext != null)
    {
       
        //clear context on canvas
        var context = measuringCanvas.getContext('2d');
        context.clearRect(0, 0, measuringCanvas.width, measuringCanvas.height);

        distance_context_arr.splice(0, distance_context_arr.length); //clean   
        distance_context_arr = response.distanceContext.slice(); //copy


        /*var currTool = caliper.gisdk.ButtonController.currentTool;
        var commandButton = currTool.button.attr("id");

        temp = caliper.gisdk.ButtonController.getButton("toolkit.pgl_map.measuring");
        temp.mouseDown();*/ 

        redraw_context(distance_context_arr, measuring_by);

        if ((measuring_by == 'shape') && (distance_context_arr.length >= 9)) {

            redraw_shape_area(measuringCanvas, distance_context_arr, 3);

            measuring_dis = distance_context_arr.pop();// distance
            measuring_line = distance_context_arr.pop(); // line
            measuring_point = distance_context_arr.pop(); // point

            redraw_sum_area(measuringCanvas, distance_context_arr);

            distance_context_arr.push(measuring_point);
            distance_context_arr.push(measuring_line);
            distance_context_arr.push(measuring_dis);

        }

        /*temp = caliper.gisdk.ButtonController.getButton(commandButton);
        temp.mouseDown();*/ 
       
    }

    if ((response.circleContext != null) || (response.polygonContext != null)) {

        //clear context on canvas
        var context = selectionCanvas.getContext('2d');
        context.clearRect(0, 0, selectionCanvas.width, selectionCanvas.height);

        if (response.circleContext != null)
        {
            exsiting_circle_arr.splice(0, exsiting_circle_arr.length); //clean   
            exsiting_circle_arr = response.circleContext.slice(); //copy

        }

        if (response.polygonContext != null)
        {
            exsiting_polygon_arr.splice(0, exsiting_polygon_arr.length); //clean   
            exsiting_polygon_arr = response.polygonContext.slice(); //copy


            temp_exsiting_fill_arr = new Array();

            count_element = 0; 

            for (i = 0; i < exsiting_fill_arr.length; i++) {

                temp_exsiting_fill_arr[i] = exsiting_polygon_arr.slice(count_element, exsiting_fill_arr[i].length + count_element);
               
                count_element += exsiting_fill_arr[i].length; 
            }

            if (exsiting_fill_arr.length > 0)
            {

                exsiting_fill_arr.splice(0, exsiting_fill_arr.length); //clean 
                exsiting_fill_arr = temp_exsiting_fill_arr.slice(); //copy

                for ( j= 0; j < exsiting_fill_arr.length; j++) {

                    isExsits = false;
                    for (i = 0; i < hidden_layer_drawings_arr.length; i++)
                    {
                        if (exsiting_fill_arr[j][0].indexOf(hidden_layer_drawings_arr[i]) != -1)
                        {
                            isExsits = true;
                            break; 
                        }
                    }

                    if (!isExsits)
                    {
                        redraw_shape_area(selectionCanvas, exsiting_fill_arr[j], 2);
                    }
                }

            } 


        }

        join_arr = exsiting_circle_arr.concat(exsiting_polygon_arr);
        show_arr = [];

        for (j = 0; j < join_arr.length; j++) {

            isExsits = false;
            for (i = 0; i < hidden_layer_drawings_arr.length; i++)
            {
                if (join_arr[j].indexOf(hidden_layer_drawings_arr[i]) != -1) {              
                    isExsits = true;
                    break;
                }
            }

            if (!isExsits) {
                show_arr.push(join_arr[j]);
            }

        }

        redraw_shape(selectionCanvas, show_arr);
        //redraw_shape(exsiting_circle_arr.concat(exsiting_polygon_arr));


    }


    /*
    if (response.invisibleLayers != null) {
        invisible_layers_arr = response.invisibleLayers;
    }
    */ 

    $("#currCoord").text(""); 

    if (response.MapScale != null) {

        $("#currScale").text("(~ 1: " + response.MapScale.toFixed(0) + ")");
    }
    

    //PGL- Mousewheel
    eventInstance = 0;
    
    // caliper_map_response is a global variable that stores the last valid response from the GISDK

    
    /*
    if (response.MinXY == null) //|| ((caliper.map.map_height != caliper_map_response.ImageHeight) && (Math.abs(caliper_map_response.ImageHeight - caliper.map.map_height) > 1)) ||
    //(caliper_map_response.scopeHaschanged)) { 
    {
        //caliper_map_response.scopeHaschanged = false;
        //caliper.map.map_height = caliper_map_response.ImageHeight; 
        var request = caliper.map.getRequest();
        request.UI = toolkit.regions.World.app_name;     
        request.Command = "redraw";

        caliper.map.RunMacro("BasicClass.RedrawSession", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);
      
    }
    */

    /*
    temp = caliper.gisdk.ButtonController.getButton("gisdk_pan_button");
    temp.mouseDown();
    */

    var currTool = caliper.gisdk.ButtonController.currentTool;
    if (currTool != null) {
        var commandButton = currTool.button.attr("gisdk_command");
        var buttonID = currTool.button.attr("id")
        if ((commandButton == "RSSelection") || (buttonID == "gisdk_RSselectionByPoint_button") || (buttonID == "gisdk_RSselectionByInstitution")
            || (commandButton == "selection") || (buttonID == "gisdk_selectionByPoint_button") || (buttonID == "gisdk_cel_to_area_Select_button")
            || (buttonID == "gisdk_cel_from_area_Select_button") || (buttonID == "gisdk_madad_area_geoSelect_button") || (buttonID == "gisdk_south_area_geoSelect_button"))  //|| (buttonID == "gisdk_area_geoSelect_button") || (buttonID == "gisdk_RS_area_geoSelect_button")
        {
            temp = caliper.gisdk.ButtonController.getButton("gisdk_pan_button");
            temp.mouseDown();
        }
    }

};


caliper.map.handler.closePrintWindow = function() {
    if (caliper.map.print_window && !caliper.map.print_window.closed) caliper.map.print_window.close();

};


/**
 ** Public functions
 **/

// Single threaded DoMethod - only one at the time!
// caliper.map.timer = null;
// jQuery(document).ready(function(){
//     caliper.map.timer = new caliper.jobs.Timer({ expression: function_to_call });
//     caliper.map.timer.Start();
// });

caliper.map.profiling = null;
caliper.map.running_method = false;
caliper.map.running_method_name = "";
caliper.map.RunMacro = function (class_dot_method, request, application, control_name, response_handler, background_color) {

    $("#TASKIR").remove();

    //if (!caliper.map.running_method) {
        if (true) {
        // log.clear();
        // caliper.map.timer.Start();
        caliper.map.running_method = true;
        caliper.map.running_method_name = class_dot_method;
        request.Profiling = 0;
        request.FirstRow = null // 1;
        request.Rows = null;
        request.Columns = null;
        if (caliper.map.profiling === true) {
            request.Profiling = 1;
        }

        // TODO extend the request with the list of parameter names
        if (caliper.cache && caliper.cache.parameters) {
            request = jQuery.extend(request,caliper.cache.get_parameters(class_dot_method));
        }

        // write_log("DoSingleMethod " + class_dot_method + "...");
        // execute the onCompleRequest method in the objects attached to the "map_listener" elements
        jQuery(".map_listener").each(function(index) {
            var controller = jQuery(this).data("controller");
            // write_log("" + jQuery(this).attr("id") + " " + controller);
            if ((typeof controller === "object") && (jQuery.isFunction(controller.onCompleteRequest))) {
                controller.onCompleteRequest(request);
            }
        });
        //caliper.map.show_progress_bar();
        write_log("ImageX: " + String(request.ImageX) + " ImageY: " + String(request.ImageY) + " ImageWidth: " + String(request.ImageWidth) + " ImageHeight: " + String(request.ImageHeight));
        caliper_map_request = request;

        caliper.mapService.DoMethod(class_dot_method, request, application, control_name, response_handler, background_color);
    } else {

        // write_log("Please wait! " + caliper.map.running_method_name + " is running...");
        self.status = "Please wait...";
        caliper.map.set_cursor("wait");
    }
};


caliper.map.timeout_id = null;

caliper.map.is_tc_layer = false;

caliper.map.initial_progress_bar = true;
caliper.map.show_progress_bar = function (timeout_limit) {

    if (typeof(timeout_limit) === 'undefined' || timeout_limit === null) {
        timeout_limit = 60000; // 45 seconds;
    } else if (timeout_limit < 0 || timeout_limit > 60) {
        timeout_limit = 60000; // 45 seconds;
    } else {
        timeout_limit = timeout_limit * 1000;
    }
    window.status = "Please wait...";
    caliper.map.set_cursor("wait");


    if (caliper.map.initial_progress_bar == true) {

        //jQuery('#initial_progress_bar').show();
        NProgress.start();

    }
    else {

        jQuery('#progress_bar').show();
       
    }
    
    jQuery("div.with_map_hide,div.hide_on_start").hide();
    write_log("showing progress bar");
};


caliper.map.hide_progress_bar = function () {
    
    if (caliper.map.timeout_id != null) {
        window.clearTimeout(caliper.map.timeout_id);
        caliper.map.timeout_id = null;
    }
    window.status = "Done.";
    caliper.map.running_method = false;

 
    //jQuery('#initial_progress_bar').hide();
    NProgress.done();
    

    jQuery('#progress_bar').hide();
   
    
    caliper.map.set_cursor();
    jQuery("div.with_map_hide").hide();
    write_log("hiding progress bar");
};

caliper.map.getControlPaneHeight = function() {
    //height of map toolbox
    return 52;
};

caliper.map.set_cursor = function(css_cursor) {
    if (typeof css_cursor != "string" || css_cursor.length < 2) {
        css_cursor = caliper.map.cursor;
    }
    jQuery("#map_container").css("cursor", css_cursor);
    jQuery("#map_image").css("cursor", css_cursor);
    if (css_cursor != "wait") {
        caliper.map.cursor = css_cursor;
    }
    // write_log("setting map cursor to: " + css_cursor);
};