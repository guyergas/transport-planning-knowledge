// Global functions for application events, page loading, page switching and event logging

var one_page_rendered = false;

function filter_message(message) {
    caliper.map.hide_progress_bar();
    if (typeof message != "string") return false;
    if (typeof caliper.map_settings.messages != "object") { show_warning_message(message); return false };
    for (var grep in caliper.map_settings.messages) {
        if (message.toLowerCase().lastIndexOf(grep.toLowerCase()) >= 0) {
            show_warning_message(caliper.map_settings.messages[grep]);
            return false;
        }
    }
    show_warning_message(message);
    return false;
};


function alert_event(message, data) {
    if (typeof message === "string") {
        console.log(message);
        if (typeof data != "undefined") {
            var str_data = toJsonString(data);
            console.log(str_data);
            message = message + " " + str_data;
        }

        if (one_page_rendered) filter_message(message);
    }
    return false;
};


// pass an div.data-role='Page' element_id to this function, without the "#" prefix
function display_page(page_id) {
    write_log("display_page: #" + page_id);
    /// var active_page_id = jQuery(jQuery.mobile.activePage).attr("id");
    // if ((page_id != "DisplayMap") && (active_page_id != page_id)) {
    // jQuery.mobile.changePage("#"+page_id);
    // }
    one_page_rendered = true;
};

// http://davidwalsh.name/function-debounce
// IE8: the "onresize" event is firing once on page load, and then performs as expected after that.
var page_loading = this_browser.isIE && jQuery.browser.version < 9;

//PGL
//var browser_zoom_to_reload = true;
var height_browser_zoom = jQuery(window).height();
var width_browser_zoom = jQuery(window).width();

var is_library_open = false;



/*var redraw_on_resize = _.debounce(function () {*/

    //hideOverlay();

    //PGL - erase these lines
    /*
    var do_it = (! page_loading) && Math.round(jQuery(window).width())>=400 && Math.round(jQuery(window).height())>=400; // check that the browser window is at least 400x400
    write_log("called redraw_on_resize do_it == " + String(do_it));
    if ((! page_loading) && (! page_changing)) {
        toolkit.app.resize_map(null, null);
    }
    page_loading = false;
    page_changing = false;
    */

    /*
    //PGL - add these lines
    var right_size = Math.round(jQuery(window).width()) >= 1024 && Math.round(jQuery(window).height()) >= 640;
    if ((height_browser_zoom != jQuery(window).height()) || (width_browser_zoom != jQuery(window).width())) {
        browser_zoom_to_reload = true;
    }

    if ((right_size) && (Math.floor(detectZoom.zoom() / 0.05) * 0.05 == 1) && (browser_zoom_to_reload)) {

        height_browser_zoom = jQuery(window).height();
        width_browser_zoom = jQuery(window).width();

        if (!browser_startZoom_and_startSize) {
            location.reload();
        }
        else {
            $.unblockUI();

            toolkit.app.resize_map(null, null);

            //$(".slide-menu").slidemenu('close');
            $(".slide-menu").slidemenu('resizeHeightMenu');
            

            redrawLayersWindowHeight();
           
            placingAllElementOnWindow();

            if (is_library_open) {
                setLibrary();
            }

            $("#mapViewMenu").css("display", "none");

            measuringCanvas.width = window.innerWidth;
            measuringCanvas.height = window.innerHeight;

            selectionCanvas.width = window.innerWidth; 
            selectionCanvas.height = window.innerHeight; 

        }

    }
    else if (Math.floor(detectZoom.zoom() / 0.05) * 0.05 != 1) {
        hideOverlay();

        browser_zoom_to_reload = false;

        caliper.map.hide_progress_bar();
        $.blockUI({
            message: "<br>נא שנה תצוגת מסך בדפדפן ל-100%<br>&nbsp;",
            css: { top: '50%' },
            overlayCSS: { backgroundColor: 'white', opacity: 0.4 }
        });

    }
    else if (!right_size) {
        hideOverlay();

        caliper.map.hide_progress_bar();
        $.blockUI({
            message: "<br>נא הגדל מסך<br>&nbsp;",
            css: { top: '50%' },
            overlayCSS: { backgroundColor: 'white', opacity: 0.4 }
        });

    }
    else if (!browser_zoom_to_reload) {
        browser_zoom_to_reload = true;
        $.unblockUI();
    }

}, 500);    // Run toolkit.app.resize_map at most once every 0.5 seconds
*/





//var resize_map = false;
//var redraw_on_resize = _.debounce(function () {


redraw_on_resize = function () {

    //if ((height_browser_zoom != jQuery(window).height()) || (width_browser_zoom != jQuery(window).width())) {

    //height_browser_zoom = jQuery(window).height();
    //width_browser_zoom = jQuery(window).width();


    //$.unblockUI();

    //resize_map = true; 

    leafletUtil.resize_map = true;

    toolkit.app.resize_map(null, null);



    //$(".slide-menu").slidemenu('close');
    //$(".slide-menu").slidemenu('resizeHeightMenu');

    $("#legend_table").css({ 'max-height': window.innerHeight - 28 - $("#header_panel").outerHeight(true) - $("#legendTitle").outerHeight(true) });  //footer height = 28

    $("#slide_menus_panel").css({ 'height': window.innerHeight - 28 - $("#header_panel").outerHeight(true), left: window.innerWidth - $("#slide_menus_panel").outerWidth(true) });

    redrawLayersWindowHeight();

    //var auto_scale_height = $("#autoscale_layer_message").is(':visible') ? $("#autoscale_layer_message").outerHeight(true) : 0;
    //$("#apps_window").css({ 'max-height': window.innerHeight - 28 - $("#header_panel").outerHeight(true) - $("#class_apps_panel").outerHeight(true) - auto_scale_height }); 
    $("#apps_window").css({
        'max-height': window.innerHeight - 28 - $("#header_panel").outerHeight(true) - $("#class_apps_panel").outerHeight(true) -
            $("#video_help").parent().closest('div').outerHeight(true)
    });  // video_help  or autoscale_layer_message id 


    //placingAllElementOnWindow();


    closeFloatingWindowContainer();

    if (is_library_open) {
        setLibrary();
    }

    $("#mapViewMenu").css("display", "none");

    //measuringCanvas.width = window.innerWidth;
    //measuringCanvas.height = window.innerHeight;

    selectionCanvas.width = window.innerWidth;
    selectionCanvas.height = window.innerHeight;

    //if ($(".bootstrap-table").length) {
    if ($("#bootstrap-route-table-warp").is(':visible')) {
        //if ($(".bootstrap-table").length) {

        //var side_menu_width = $('.menu-body', '.menu-item.active').offset() == null ? 0 : $(window).width() - $('.menu-body', '.menu-item.active').offset().left;
        var side_menu_width = $("#slide_menus_panel").is(":visible") ? $("#slide_menus_panel").outerWidth(true) : 0;

        if (side_menu_width == $(window).width()) {

            side_menu_width = 0;
        }

        $("#bootstrap-route-table-warp").css({ 'width': ($(window).width() - side_menu_width) + 'px' });

        //$("#bootstrap-route-table-tamplate").bootstrapTable('refresh');
        //$("#bootstrap-route-table-tamplate").bootstrapTable('resetWidth');

        ///$(".fixed-table-toolbar").children("div").eq(10).width($(window).width() - side_menu_width - 50 - (36 + 5) - (36 + 5) - (36 + 5) - (36 + 5) - (36 + 5) - (36 + 5) - (36 + 5) - (36 + 5) - 36); //title header
        $(".title-fixed-table-toolbar").children(":first").width($(window).width() - side_menu_width - 24 - 10 - 10);


        /*
        // footer height + fix header table height + header button wrap height = 71
        // header height = 17 
        if (window.innerHeight - 71 - 17 < $(".fixed-table-container.fixed-height").height()) {
            $(".fixed-table-container.fixed-height").height(window.innerHeight - 71 - 17);
        }
        */

        $("#bootstrap-route-table-warp").css({ top: window.innerHeight - ($(".fixed-table-container.fixed-height").height() + 36 + 36 + 33 + 28) }); //title-fixed-table-toolbar + fixed-table-toolbar + fixed-table-header + footer height 

        $("#bootstrap-route-table-tamplate").bootstrapTable('resetView', { height: $(".fixed-table-container.fixed-height").height() + 36 }); //fixed-table-toolbar = 36 

    }

    if ($("#bootstrap-table-warp").is(':visible')) {

        var side_menu_width = $("#slide_menus_panel").is(":visible") ? $("#slide_menus_panel").outerWidth(true) : 0;

        if (side_menu_width == $(window).width()) {

            side_menu_width = 0;
        }

        $("#bootstrap-table-warp").css({ 'width': ($(window).width() - side_menu_width) + 'px' });


        $(".fixed-table-toolbar").children("div").eq(2).width($(window).width() - side_menu_width - 38 - 24 - 10 - 10); //title header 

        /*
        // footer height + fix header table height + header button wrap height = 71
        // header height = 17 
        if (window.innerHeight - 71 - 17 < $(".fixed-table-container.fixed-height").height()) {
            $(".fixed-table-container.fixed-height").height(window.innerHeight - 71 - 17);
        }
        */

        $("#bootstrap-table-warp").css({ top: window.innerHeight - ($(".fixed-table-container.fixed-height").height() + 36 + 39 + 31 + 28) });  //fixed-table-toolbar + fixed-table-pagination + fixed-table-header + footer height   

        $("#bootstrap-table-tamplate").bootstrapTable('resetView', { height: $(".fixed-table-container.fixed-height").height() + 36 }); //fixed-table-toolbar = 36 

    }


    if ($("#bootstrap-cel-table-tamplate").is(':visible')) {
        //if ($("#bootstrap-cel-table-tamplate").length) {

        $("#bootstrap-cel-table-tamplate").bootstrapTable('resetView'); // to fix width footer because scroll bar style 

        //$("#bootstrap-cel-table-tamplate").bootstrapTable('refresh');
        //$("#bootstrap-cel-table-tamplate").bootstrapTable('resetWidth');
    }

    //tc_scope = leafletUtil.changeCenterTranscadScope(tc_scope, " ");
    //tc_scope = leafletUtil.calculateTranscadScope();

    //}

    //$.unblockUI();
   
};
   

//}, 500);    // Run toolkit.app.resize_map at most once every 0.5 seconds

var window_size = null;

jQuery(document).ready(function () {
    //alert(3);
  
    var current_url = "" + document.location;
    window_size = {
        "width": Math.round(Math.min(2 * screen.width, jQuery(window).width())),   // account for very large monitors
        "height": Math.round(Math.min(screen.height, jQuery(window).height()))
    };
    write_log("document.ready app version: " + app_version + " url: " + current_url + " window size: " + window_size.width + "x" + window_size.height);
   
    //PGL - erase these lines
    /* */

    
    if (window.addEventListener) {
        window.addEventListener("resize", redraw_on_resize, false);
    } else {
        window.attachEvent("onresize", redraw_on_resize);
    }
    

    //$('#map_image').on('mousewheel', toolkit.pgl_map.onMousewheel); //map_image = caliper.map.mapContainer

    document.addEventListener('keydown', isEscapeButtonPressed, false); 


    /* 
    // Select all text input elements
    const inputs = document.querySelectorAll('input[type="text"]');
    // Add event listeners to each input
    inputs.forEach(input => {
        input.addEventListener("keydown", function (event) {
            const cursorPosition = input.selectionStart;

            if (event.key === "ArrowLeft") {
                // Move cursor left, if not at the beginning
                if (cursorPosition > 0) {
                    input.setSelectionRange(cursorPosition - 1, cursorPosition - 1);
                    event.preventDefault(); // Prevent default behavior
                }
            } else if (event.key === "ArrowRight") {
                // Move cursor right, if not at the end
                if (cursorPosition < input.value.length) {
                    input.setSelectionRange(cursorPosition + 1, cursorPosition + 1);
                    event.preventDefault(); // Prevent default behavior
                }
            }
        });
    });
    */


    //$('.forceStopDrag, .floating_window').mouseover(caliper.map.forceStopDragging);



    //disable right mouse button

    /*themeCanvas.oncontextmenu = function (event) {
        return false;
    };

    $('.unselectable').contextmenu(function (event) {
        return false;
    });*/




    /** /
    $(this).contextmenu(function (event) {
        return false;
    });
    / **/
    this.addEventListener("contextmenu", function (event) {
        event.preventDefault();
    }, true);
    

   
    //app_size.height = jQuery(window).height();



    toolkit.app.resize_map_containers();
    //toolkit.app.start();




    //$('#Help').dialog({ autoOpen: false });
    
    
});

