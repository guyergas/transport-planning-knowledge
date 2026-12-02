var toolkit = toolkit || {};
toolkit.pgl_info = {};
//toolkit.pgl_info.data = null;
//toolkit.pgl_info.openDataviewIdsArr = new Array(); 

//toolkit.pgl_info.previous_app_layer = null;

//toolkit.pgl_info.SelectionName = null;

//toolkit.pgl_info.active_selections = new Array();


toolkit.pgl_info.on_initial_map = function (request) {
    // Set a default example target layer when the user clicks on the map
    toolkit.pgl_info.target_layer = "תוכניות בינוי";
    toolkit.pgl_info.table_template = Handlebars.compile(jQuery("#simple_table_template").html());
    toolkit.pgl_info.map_clicked = false;

    return request;
};

toolkit.pgl_info.get_target_layer = function () {
    var target_layer = toolkit.pgl_info.target_layer;
    if (typeof target_layer != "string") {
        target_layer = toolkit.info.get_target_layer(caliper.map.map_name);
    }
    return target_layer;
};

// to bind this function to a map click, modify line 29 in TouchMapControl.ascx gisdk_action="toolkit.pgl_info.click_on_map"


toolkit.pgl_info.my_click_on_map = function (evt) {


    toolkit.pgl_map.clickOnMapPos = getMousePos(evt, selectionCanvas);

    jQuery('#alwaysShow_window').hide();

    var request = caliper.map.getRequest();

    request.UI = toolkit.regions.World.app_name;
    //request.Command = "info";

    //request.TargetLayers = toolkit.pgl_info.target_layer;
    //request.InfoTarget = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup]["infotarget"][0];
    //request.InfoTarget = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infotarget[0];
    //x = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup];
    //request.InfoTarget = x.infotarget[0];


    //var targetLayerId = ($("#list_of_thematicMaps").select2('data')[0].targetLayer != null) ? $("#list_of_thematicMaps").select2('data')[0].targetLayer : global_target_Layer;
    //var targetLayerId = $("#list_of_thematicMaps").select2('data')[0].targetLayer;
    var targetLayerId = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];
    var index_info = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer.indexOf(targetLayerId);    //CurrentLayer = index_info

    request.infoTarget = targetLayerId;

    request.infoOfColumns = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].info[index_info];
    request.infoMode = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infomode[index_info];

    /*
    request.PixelX = caliper.map.event_x;
    request.PixelY = caliper.map.event_y;
    */
    request.PixelX = toolkit.pgl_map.clickOnMapPos.x;
    request.PixelY = toolkit.pgl_map.clickOnMapPos.y;

    //caliper_map_response is a global variable that stores the last valid response from the GISDK
    ///////////////////request.selectionName = targetLayerId + "_sel" + caliper_map_response.UserID;

    //request.SelectionName = tpoolkit.gl_info.SelectionName;
    //request.SelectionName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].selectionName[index_info];

    //request.showSelections = toolkit.pgl_info.active_selections;
    ///////////////////request.showSelections = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].activeSelections[index_info];

    request.infoFactor = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoFactor[index_info];


    caliper.map.RunMacro('BasicClass.GetInfo', request, "MapService.config", "MapControl", toolkit.pgl_info.get_place_info_response, 'transparent');

}
    

toolkit.pgl_info.get_place_info_response = function (response) {

    caliper.map.hide_progress_bar(); // stop the progress bar from spinning
    $.unblockUI();

    

    //var targetLayerId = ($("#list_of_thematicMaps").select2('data')[0].targetLayer != null) ? $("#list_of_thematicMaps").select2('data')[0].targetLayer : global_target_Layer;
    //var targetLayerId = $("#list_of_thematicMaps").select2('data')[0].targetLayer;
    var targetLayerId = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];
                    
    var index_info = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer.indexOf(targetLayerId);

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


    if (!response.Error) {

        //ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].selectionName[index_info] = response.SelectionName;
        //toolkit.pgl_info.SelectionName = response.SelectionName;

        /*if ($("#list_of_apps").val())
        {
            var id = $("#list_of_apps").select2('data').id;
        }*/


        var canvas_selec_id, dataview_cointiner_id;

        if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infomode[index_info] != "overlap") {

            temp = response.vals;
            response.vals = [];
            response.vals[0] = temp;

            temp = response.coordsAndPixels;
            response.coordsAndPixels = [];
            response.coordsAndPixels[0] = temp;
        }
        else {

            if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[CurrentLayer].length > 0) {
                for (i = 0; i < ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[CurrentLayer].length; i++) {

                    canvas_selec_id = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[CurrentLayer][i].replace("dataview_", "canvas_");

                    //jQuery("#" + canvas_selec_id).remove();
                    leafletUtil.clearMarkersByID(canvas_selec_id);

                    /*
                    index_canvasSelection = null;
                    for (j = 0; j < canvasSelectionArray.length; j++) {
                        if (canvasSelectionArray[j][0] == canvas_selec_id) {
                            index_canvasSelection = j;
                            break;
                        }
                    }
                    canvasSelectionArray.splice(index_canvasSelection, 1);
                    */

                    jQuery("#" + ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[CurrentLayer][i]).remove();
                }
                pre_dataview_cointiner_id = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[CurrentLayer][0].replace("dataview_", "dataview_cointiner_");
                jQuery("#" + pre_dataview_cointiner_id).remove();
                ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[CurrentLayer] = [];
            }


            dataview_cointiner_id = "dataview_cointiner_" + CurrentClass + "_" + CurrentApp + "_" + CurrentGroup + "_" + index_info + "_" + response.vals[0][0];
            toolkit.pgl_info.dataview_cointiner_template.clone().attr("id", dataview_cointiner_id).addClass("dataview-class").appendTo("#DisplayMap");

        }

        //console.log("response.valsresponse.valsresponse.valsresponse.valsresponse.valsresponse.vals", response.vals);
        //alert(response.vals[0]);

        for (j = 0; j < response.vals.length; j++) {

            var dataview_id = "dataview_" + CurrentClass + "_" + CurrentApp + "_" + CurrentGroup + "_" + index_info + "_" + response.vals[j][0];

            //var img_selec_id = "img_" + CurrentApp + "_" + index_info + "_" + response.vals[j][0];

            canvas_selec_id = "canvas_" + CurrentClass + "_" + CurrentApp + "_" + CurrentGroup + "_" + index_info + "_" + response.vals[j][0];

            //if (jQuery.inArray(dataview_id, toolkit.pgl_info.openDataviewIdsArr) != -1)
            if ((ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infomode[index_info] != "overlap") && (jQuery.inArray(dataview_id, ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[index_info]) != -1)) {

                toolkit.pgl_info.display_dataview(dataview_id);

                /////////////////caliper.map.hide_progress_bar(); // stop the progress bar from spinning
                /////////////////$.unblockUI();
            }
            else // create new dataview
            {
                var infoOfColumnsArr = new Array();
                for (k = 1; k < ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].info[index_info].length; k++) { // skip the first element 

                    infoOfColumnsArr.push(dict.dictionary[targetLayerId][ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].info[index_info][k]].name + " : ");

                    if ((dict.dictionary[targetLayerId][ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].info[index_info][k]].hasvalues == 1) || (dict.dictionary[targetLayerId][ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].info[index_info][k]].hasvalues == 2)) {
                        for (i = 0; i < dict.dictionary[targetLayerId][ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].info[index_info][k]].values.length; i++) {
                            if (dict.dictionary[targetLayerId][ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].info[index_info][k]].values[i].value == response.vals[j][k]) {
                                response.vals[j][k] = dict.dictionary[targetLayerId][ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].info[index_info][k]].values[i].label;
                                break;
                            }

                        }

                    }
                    else {
                        field = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].info[index_info][k];
                        if ((dict.dictionary[targetLayerId][field].type == "Real") && (response.vals[j][k] != null)) {

                            //response.vals[j][k] = Math.round(response.vals[j][k] * 100) / 100;
                            response.vals[j][k] = parseFloat(response.vals[j][k]).toFixed(2);
                        }
                    }

                }

                //toolkit.pgl_info.active_selections.push(response.vals[j][0]);
                //////////////////ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].activeSelections[index_info].push(response.vals[j][0]);

                response.vals[j].splice(0, 1); // delete the first element 

                my_data = [];


                for (i = 0; i < infoOfColumnsArr.length; i++) {

                    elem = _.object(['name', 'value'], [infoOfColumnsArr[i], response.vals[j][i]]);
                    my_data.push(elem);

                }


                //toolkit.pgl_info.data = { "rows": my_data };
                info_data = { "rows": my_data };


                if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infomode[index_info] != "overlap") {

                    jQuery(toolkit.pgl_info.dataview_template).clone().attr("id", dataview_id).addClass("dataview-class").appendTo("#DisplayMap");
                }
                else {

                    jQuery(toolkit.pgl_info.dataview_template).clone().attr("id", dataview_id).addClass("dataview-class").appendTo("#" + dataview_cointiner_id + " .overlap_dataview");//table tbody tr:nth-child(1) td:first-child
                    $("#" + dataview_id).css({ "position": "static" });


                }


                if ($.isArray(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infotitle[index_info])) {
                    index = jQuery.inArray(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infotitle[index_info][0], ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].info[index_info]);

                    var title = null;

                    if (response.vals[j][index - 1] == null) {
                        title = "";
                    }
                    else {
                        title = response.vals[j][index - 1] + " - ";
                    }


                    for (i = 1; i < ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infotitle[index_info].length; i++) {
                        index = jQuery.inArray(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infotitle[index_info][i], ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].info[index_info]);


                        if (response.vals[j][index - 1] != null) {

                            title += response.vals[j][index - 1] + " - ";
                        }
                    }

                    title = title.slice(0, -3);

                    jQuery("span.location-title", "#" + dataview_id).html(title);


                }
                else {
                    jQuery("span.location-title", "#" + dataview_id).html(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infotitle[index_info]);
                }

                //heder_color = (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoicon != null) ? "#" + ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoicon[index_info].split("_")[0] : '#4E4E4E';
                heder_color = (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].selectColor != null) ? ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].selectColor[index_info] : '#4E4E4E';

                jQuery("td.title_bar.title_white_bold", "#" + dataview_id).css({ "background": heder_color, "border-color": heder_color });
                jQuery("td.title_bar_minimizer", "#" + dataview_id).css({ "background": heder_color, "border-color": heder_color });

                //jQuery("span.location-title", "#" + dataview_id).html(infoOfColumnsArr[0].replace(/:/g, "-") + response.vals[j][0]);

                /*var container = jQuery("div.dataview-table", "#" + dataview_id);
        
                if (container.length != 1) {
                    return alert_event("toolkit.pgl_info.get_place_info error: cannot find one div.dataview-table in #" + dataview_id);
                } */

                //var container_html = toolkit.pgl_info.handlebars_template(toolkit.pgl_info.data);
                var container_html = toolkit.pgl_info.handlebars_template(info_data);

                //container.html(container_html);

                jQuery("div.dataview-table", "#" + dataview_id).html(container_html); // same to:  jQuery("#" + dataview_id).find("div.dataview-table").html(container_html); 

                if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infomode[index_info] == "single") {

 
                    toolkit.pgl_info.remove_Alldataviews(CurrentClass, CurrentApp, CurrentGroup, index_info);


                    //toolkit.pgl_info.active_selections.splice(0, toolkit.pgl_info.active_selections.length); // clean array

                    /////////////////////ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].activeSelections[index_info].splice(0, ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].activeSelections[index_info].length); // clean array

                }

               

                //src_img = (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoicon != null) ? "/icons/infoPlaceholder/" + ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoicon[index_info] : '/icons/infoPlaceholder/cc0000_circle.png';


                //addAndDrawCanvasSelection([canvas_selec_id, response.layerType, heder_color, response.coordsAndPixels[j].pixels, response.coordsAndPixels[j].coords]);

                //if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infomode[index_info] != "overlap") {
                    leafletUtil.drawMarker([canvas_selec_id, response.layerType, heder_color, response.coordsAndPixels[0].pixels, response.coordsAndPixels[0].coords, targetLayerId]);
                /*}
                //else {
                    leafletUtil.drawMarker([canvas_selec_id, response.layerType, heder_color, response.coordsAndPixels[j].pixels, response.coordsAndPixels[j].coords, targetLayerId]);
                }*/ 
                
                
                //ImageSelectionArray.push([img_selec_id, src_img, response.xy, response.longlat]);

                //toolkit.pgl_info.openDataviewIdsArr.push(dataview_id);
                ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[index_info].push(dataview_id);

                /*// display image selection
                var img = $('<img />').
                attr({
                    'id': img_selec_id,
                    'src': src_img //,
                        //'alt': 'JSFiddle logo',
                        //'title': 'JSFiddle logo',
                        //'width': 20,
                        //'height':20
                }).appendTo('#map_image');//.css({ position: 'absolute', top: response.xy[1] + $("#header_table").height() -12, left: response.xy[0] -12 });
    
                //get the actual image width and height from "img_selec_id" 
                $("<img>") 
                  .attr("src", $("#" + img_selec_id).attr("src")) 
                    .load(function () {
                        $("#" + img_selec_id).css({ position: 'absolute', top: response.xy[1] + $("#header_table").height() - this.height / 2, left: response.xy[0] - this.width / 2 });
                      
                    });
                */

                if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infomode[index_info] != "overlap") {
                    toolkit.pgl_info.display_dataview(dataview_id);
                }
                else {
                    if (j > 0) {
                        toolkit.pgl_info.display_dataview(dataview_id, true, true);
                    }
                    else {

                        toolkit.pgl_info.display_dataview(dataview_id, true, false);
                    }

                }

                /////////////////pgl_json_response = caliper.get_json_string(response);
                /////////////////response = windows1255.encode(pgl_json_response);

                /////////////////caliper.map.handler.onCompleteUpdateMap(response); // redraw the map image 


            }

        }

        if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infomode[index_info] == "overlap") {

            $(".total_dataview_cointiner").text(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[index_info].length);
            $(".curr_dataview_cointiner").text(1);

            //toolkit.pgl_info.display_dataview(dataview_cointiner_id);
            jQuery("#" + dataview_cointiner_id).css("width", "100%");
            jQuery("#" + dataview_cointiner_id).show();
            var max_width = 0;
            for (i = 0; i < ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[index_info].length; i++) {
                $("#" + ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[index_info][i]).css({ "position": "absolute" });
                jQuery("#" + ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[index_info][i]).show();
                width = jQuery("#" + ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[index_info][i]).outerWidth();
                max_width = width > max_width ? width : max_width;
                $("#" + ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[index_info][i]).css({ "position": "static" });
                jQuery("#" + ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[index_info][i]).hide();
            }
            jQuery("#" + ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[index_info][0]).show();

            toolkit.pgl_info.display_dataview(dataview_cointiner_id, false, false, max_width + 12); //12 is style width 


        }

    }
    else {
        /////////////////caliper.map.hide_progress_bar(); // stop the progress bar from spinning

        /////////////////$.unblockUI();

        alwaysShow("אין מידע במיקום זה.");

        // alert("אין מידע במיקום זה.")
        //jQuery("#warning_window").css("top", Math.round(Math.min(caliper.map.event_y + 10, jQuery(window).height() - 150)));
        //jQuery("#warning_window").css("left", Math.round(Math.min(caliper.map.event_x + 10, jQuery(window).width() - 150)));




        //if ((ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infomode[index_info] == "single") && (toolkit.pgl_info.openDataviewIdsArr.length > 0)) {
        if ((ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infomode[index_info] == "single") && (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[index_info].length > 0)) { //same to : ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[index_info].length == 1   

            /////////////////toolkit.pgl_info.remove_dataviewsAndSelection();
            toolkit.pgl_info.remove_Alldataviews(CurrentClass, CurrentApp, CurrentGroup, index_info);

            //toolkit.pgl_info.remove_Alldataviews();
        }


    }

    //PGL - add this block code and erase it because it doesn't work in IE 10 problem of not clearing the selection. 
    //flag_imgAreaSelect = 0;

    // click an drag to draw a rectangle
    /*jQuery(caliper.map.theme_map).imgAreaSelect({
        "handles": true,
        "parent": "body",
        "onSelectEnd": caliper.map.onSelectEnd
    });*/

    //////////////caliper.map.hide_progress_bar(); // stop the progress bar from spinning
    //////////////$.unblockUI();

};


/*display and resize the dataview to match the table inside of it*/
toolkit.pgl_info.display_dataview = function (dataview_id, disable_draggble, to_hide, width) {


    /*if (typeof dataview_id != "string") { dataview_id = "#dataview"; };
    if (jQuery(dataview_id).length != 1) {
        return alert_event("toolkit.info.display_dataview error: cannot find single element " + dataview_id);
    }*/
    // show the dataview so that we can grab its dimensions
    //jQuery("div.dataview-class").show();

    jQuery("#" + dataview_id).css("visibility", "visible");
    jQuery("#" + dataview_id).show();

    jQuery('#warning_window').hide();

    //jQuery("#" + dataview_id).show();
    /*var corner = {
        top: Math.round(Math.min(caliper.map.event_y + 10, jQuery(window).height() - 150)),
        left: Math.round(Math.min(caliper.map.event_x + 10, jQuery(window).width() - 150))
    };*/



    //jQuery("#" + dataview_id).css("width", jQuery("table.info-table", "#" + dataview_id).css("width"));
    width = width == null ? "auto" : width + "px";
    jQuery("#" + dataview_id).css("width", width);


    jQuery("#" + dataview_id).css({ "height": jQuery("table.info-table", "#" + dataview_id).css("height") + 20 });


    if ((disable_draggble == null) | (disable_draggble == false)) {

        //var side_menu_width = $('.menu-body', '.menu-item.active').offset() == null ? 0 : $(window).width() - $('.menu-body', '.menu-item.active').offset().left;
        var side_menu_width = $("#slide_menus_panel").is(":visible") ? $("#slide_menus_panel").outerWidth(true) : 0;

        var corner = {
            top: Math.round(Math.min(toolkit.pgl_map.clickOnMapPos.y + 10, jQuery(window).height() - jQuery("#" + dataview_id).outerHeight() - 15)),
            left: Math.round(Math.min(toolkit.pgl_map.clickOnMapPos.x + 10, jQuery(window).width() - jQuery("#" + dataview_id).outerWidth() - side_menu_width))    
        };

        jQuery("#" + dataview_id).offset({ top: corner.top, left: corner.left }).animate({ opacity: 0.95 }, 100);
        //jQuery("#" + dataview_id).show().offset({ top: corner.top, left: corner.left }).animate({ opacity: 0.95 }, 100);

        /*toolkit.info.table_width = Math.round(Math.max(340, parseInt(jQuery("table.info-table", dataview_id).css("width"), 10)));
        toolkit.info.table_height = Math.round(Math.max(100, parseInt(jQuery("table.info-table", dataview_id).css("height"), 10)));
        // resize the dataview to fit the table
        jQuery(dataview_id).css("width", toolkit.info.table_width + 10);
        jQuery(dataview_id).css("height", toolkit.info.table_height + 20);*/

        //jQuery("#" + dataview_id).css("width", jQuery("table.info-table", "#" + dataview_id).css("width"));
        //jQuery("#" + dataview_id).css("height", jQuery("table.info-table", "#" + dataview_id).css("height") + 20);
        //jQuery("#" + dataview_id).show();//.animate({ opacity: 0.95 }, 100);


        /*if (jQuery("#" + dataview_id).height() > 350)
        {
            jQuery("#" + dataview_id).css("width", jQuery("#" + dataview_id).width() + 25);
        }
        else
        {
            jQuery("#" + dataview_id).css("width", jQuery("#" + dataview_id).width() + 7);
        }*/



        //alert(jQuery("table.info-table", "#" + dataview_id).css("width"));
        //alert(jQuery("div.info-container", "#" + dataview_id).css("width"));

        jQuery("#" + dataview_id).show();

        //$("#" + dataview_id).draggable({ handle: '.title_bar', scroll: false, containment: [0, 79, window.innerWidth - $("#" + dataview_id).outerWidth(), window.innerHeight - $("#" + dataview_id).height()] });//$("#" + dataview_id).offset().top = 79 = bottom header   


        $("#" + dataview_id).draggable({ handle: '.title_bar', scroll: false, containment: "#selection_canvas" });
    }
    else {

        if (to_hide) {

            jQuery("#" + dataview_id).hide();
        }
    }



};

/**
 * Remove one particular dataview 
 */
toolkit.pgl_info.remove_dataview = function (element) {

    var dataview = jQuery(element).parents('div.dataview-class');

    var selec = dataview[Object.keys(dataview)[0]].id.replace("dataview_", "");

    var selec_arr = selec.split("_");

    
    //if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infomode[CurrentLayer] == "overlap") {
    if (ClassesObjArr[parseInt(selec_arr[0])].AppsObjArr[parseInt(selec_arr[1])].GroupsObjArr[selec_arr[2]].infomode[parseInt(selec_arr[3])] == "overlap") {
        toolkit.pgl_info.remove_Alldataviews(parseInt(selec_arr[0]), parseInt(selec_arr[1]), parseInt(selec_arr[2]), parseInt(selec_arr[3]));
    }
    else {
        //var targetLayerId = $("#list_of_thematicMaps").select2('data')[0].targetLayer;
        //var index_info = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer.indexOf(targetLayerId);

        //var dataview = jQuery(element).parents('div.dataview-class').first();

         /*
        var dataview = jQuery(element).parents('div.dataview-class');


        var selec = dataview[Object.keys(dataview)[0]].id.replace("dataview_", "");

        var selec_arr = selec.split("_");
        */
        //alert(ClassesObjArr[parseInt(selec_arr[1])].AppsObjArr[parseInt(selec_arr[3])].targetLayer[parseInt(selec_arr[3])]);

        //index_id = jQuery.inArray(dataview[Object.keys(dataview)[0]].id, toolkit.pgl_info.openDataviewIdsArr);
        index_id = jQuery.inArray(dataview[Object.keys(dataview)[0]].id, ClassesObjArr[parseInt(selec_arr[0])].AppsObjArr[parseInt(selec_arr[1])].GroupsObjArr[selec_arr[2]].openDataviewIdsArr[parseInt(selec_arr[3])]);

        //toolkit.pgl_info.openDataviewIdsArr.splice(index_id, 1);
        ClassesObjArr[parseInt(selec_arr[0])].AppsObjArr[parseInt(selec_arr[1])].GroupsObjArr[selec_arr[2]].openDataviewIdsArr[parseInt(selec_arr[3])].splice(index_id, 1);

        jQuery(dataview).remove();

        /*
        //index_selec = jQuery.inArray(parseInt(selec), toolkit.pgl_info.active_selections);
        index_selec = jQuery.inArray(parseInt(selec_arr[3]), ClassesObjArr[CurrentClass].AppsObjArr[parseInt(selec_arr[0])].activeSelections[parseInt(selec_arr[1])]);
    
        //toolkit.pgl_info.active_selections.splice(index_selec, 1);
        ClassesObjArr[CurrentClass].AppsObjArr[parseInt(selec_arr[0])].activeSelections[parseInt(selec_arr[1])].splice(index_selec, 1);
      
        var request = caliper.map.getRequest();
    
        request.UI = toolkit.regions.World.app_name;
    
        request.infoTarget = ClassesObjArr[CurrentClass].AppsObjArr[parseInt(selec_arr[0])].targetLayer[parseInt(selec_arr[1])]; //targetLayerId;
    
        //request.SelectionName = toolkit.pgl_info.SelectionName;
        //request.SelectionName = ClassesObjArr[CurrentClass].AppsObjArr[parseInt(selec_arr[0])].selectionName[parseInt(selec_arr[1])];
    
        //request.showSelections = toolkit.pgl_info.active_selections;
        request.showSelections = ClassesObjArr[CurrentClass].AppsObjArr[parseInt(selec_arr[0])].activeSelections[parseInt(selec_arr[1])];
    
        request.infoOfColumns = ClassesObjArr[CurrentClass].AppsObjArr[parseInt(selec_arr[0])].info[parseInt(selec_arr[1])];
        //if (toolkit.pgl_info.active_selections.length > 0)
    
        //caliper_map_response is a global variable that stores the last valid response from the GISDK
        request.selectionName = ClassesObjArr[CurrentClass].AppsObjArr[parseInt(selec_arr[0])].targetLayer[parseInt(selec_arr[1])] + "_sel" + caliper_map_response.UserID;
    
        if (ClassesObjArr[CurrentClass].AppsObjArr[parseInt(selec_arr[0])].activeSelections[parseInt(selec_arr[1])].length > 0)
        {
            caliper.map.RunMacro('SelectClass.MakeSelectByIDs', request, "MapService.config", "MapControl", toolkit.pgl_info.remove_dataview_response);
        }
        else
        {
            caliper.map.RunMacro('SelectClass.ClearSelection', request, "MapService.config", "MapControl", toolkit.pgl_info.remove_dataview_response);
        }
        */
        var canvas_selec_id = dataview[Object.keys(dataview)[0]].id.replace("dataview_", "canvas_");

        //jQuery("#" + canvas_selec_id).remove();
        leafletUtil.clearMarkersByID(canvas_selec_id);


        /*
        index_canvasSelection = null;
        for (i = 0; i < canvasSelectionArray.length; i++) {
            if (canvasSelectionArray[i][0] == canvas_selec_id) {
                index_canvasSelection = i;
                break;
            }
        }
        canvasSelectionArray.splice(index_canvasSelection, 1);
        */

    }
};

/*
toolkit.pgl_info.remove_dataview_response = function (response) {
    
    //$.unblockUI();

    //toolkit.pgl_info.SelectionName = response.SelectionName;

    //var targetLayerId = $("#list_of_thematicMaps").select2('data')[0].targetLayer;
    //var index_info = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer.indexOf(targetLayerId);
    //ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].selectionName[index_info] = response.SelectionName;

    caliper.map.handler.onCompleteUpdateMap(response); // redraw the map image 

}
*/
/**
 * Remove all the dataviews from the current HTML document
 */
toolkit.pgl_info.remove_Alldataviews = function (index_class, index_app, index_group, index_layer) {

    //var targetLayerId = ($("#list_of_thematicMaps").select2('data')[0].targetLayer != null) ? $("#list_of_thematicMaps").select2('data')[0].targetLayer : global_target_Layer;
    //var targetLayerId = $("#list_of_thematicMaps").select2('data')[0].targetLayer;
    var targetLayerId = ClassesObjArr[index_class].AppsObjArr[index_app].GroupsObjArr[index_group].targetLayer[index_layer];

    var index_info = ClassesObjArr[index_class].AppsObjArr[index_app].GroupsObjArr[index_group].targetLayer.indexOf(targetLayerId); //index_info == index_layer

    //toolkit.pgl_info.openDataviewIdsArr.forEach(function (dataview_id) {
    ClassesObjArr[index_class].AppsObjArr[index_app].GroupsObjArr[index_group].openDataviewIdsArr[index_info].forEach(function (dataview_id) {

        //jQuery("#" + dataview_id.replace("dataview_", "canvas_")).remove();
        leafletUtil.clearMarkersByID(dataview_id.replace("dataview_", "canvas_"));


        /*
        index_canvasSelection = null;
        for (i = 0; i < canvasSelectionArray.length; i++) {
            if (canvasSelectionArray[i][0] == dataview_id.replace("dataview_", "canvas_")) {
                index_canvasSelection = i;
                break;
            }
        }
        canvasSelectionArray.splice(index_canvasSelection, 1);
        */


        jQuery("#" + dataview_id).remove();
    });

    if (ClassesObjArr[index_class].AppsObjArr[index_app].GroupsObjArr[index_group].infomode[index_layer] == "overlap") {
        pre_dataview_cointiner_id = ClassesObjArr[index_class].AppsObjArr[index_app].GroupsObjArr[index_group].openDataviewIdsArr[index_layer][0].replace("dataview_", "dataview_cointiner_");

        jQuery("#" + pre_dataview_cointiner_id).remove();
       
    }

    //toolkit.pgl_info.openDataviewIdsArr.splice(0, toolkit.pgl_info.openDataviewIdsArr.length);
    ClassesObjArr[index_class].AppsObjArr[index_app].GroupsObjArr[index_group].openDataviewIdsArr[index_info].splice(0, ClassesObjArr[index_class].AppsObjArr[index_app].GroupsObjArr[index_group].openDataviewIdsArr[index_info].length);

    jQuery('#warning_window').hide();
};

/*
toolkit.pgl_info.remove_dataviewsAndSelection = function () {


    var targetLayerId = ($("#list_of_thematicMaps").select2('data')[0].targetLayer != null) ? $("#list_of_thematicMaps").select2('data')[0].targetLayer : global_target_Layer;
    //var targetLayerId = $("#list_of_thematicMaps").select2('data')[0].targetLayer;

    var index_info = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer.indexOf(targetLayerId);
    
    //toolkit.pgl_info.openDataviewIdsArr.forEach(function (dataview_id) {
    ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[index_info].forEach(function (dataview_id) {
        jQuery("#" + dataview_id).remove();
    });

 
    //toolkit.pgl_info.openDataviewIdsArr.splice(0, toolkit.pgl_info.openDataviewIdsArr.length);
    ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[index_info].splice(0, ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].openDataviewIdsArr[index_info].length);

    var request = caliper.map.getRequest();

    request.UI = toolkit.regions.World.app_name

    //request.infoTarget = [targetLayerId];

    request.infoTarget = targetLayerId;

    //caliper_map_response is a global variable that stores the last valid response from the GISDK
    request.selectionName = targetLayerId + "_sel" + caliper_map_response.UserID;

    //request.SelectionName = [toolkit.pgl_info.SelectionName];

    /////request.SelectionName = [ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].selectionName[index_info]] ;

    //caliper.map.RunMacro('BasicClass.DeletePreviousInfoSelc', request, "MapService.config", "MapControl", toolkit.pgl_info.remove_dataviewsAndSelection_response);

    caliper.map.RunMacro('SelectClass.ClearSelection', request, "MapService.config", "MapControl", toolkit.pgl_info.remove_dataview_response);
   
}
*/

/*toolkit.pgl_info.remove_dataviewsAndSelection_response = function (response) {

    //toolkit.pgl_info.SelectionName = null;
    /////var targetLayerId = $("#list_of_thematicMaps").select2('data')[0].targetLayer;
    /////var index_info = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer.indexOf(targetLayerId);
    /////ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].selectionName[index_info] = null;
   
    caliper.map.handler.onCompleteUpdateMap(response);

}*/


toolkit.pgl_info.replace_cointiner_to_right = function ($this) {

    //alert($this.parents('tr').prev().children('td').eq(0).children('div:visible').attr('id')); 
    dataview_id = $this.parents('tr').prev().find('.overlap_dataview').children('div:visible').attr('id');
    var dataview_id_arr = dataview_id.split("_");

    dataview_index = ClassesObjArr[dataview_id_arr[1]].AppsObjArr[dataview_id_arr[2]].GroupsObjArr[dataview_id_arr[3]].openDataviewIdsArr[dataview_id_arr[4]].indexOf(dataview_id);

    if (dataview_index > 0) {

        $(".curr_dataview_cointiner").text(dataview_index);
        prev_dataview_id = ClassesObjArr[dataview_id_arr[1]].AppsObjArr[dataview_id_arr[2]].GroupsObjArr[dataview_id_arr[3]].openDataviewIdsArr[dataview_id_arr[4]][dataview_index - 1];

        jQuery("#" + dataview_id).hide();
        jQuery("#" + prev_dataview_id).show();

    }


};

toolkit.pgl_info.replace_cointiner_to_left = function ($this) {

    //alert($this.parents('tr').prev().children('td').eq(0).children('div:visible').attr('id')); 
    dataview_id = $this.parents('tr').prev().find('.overlap_dataview').children('div:visible').attr('id');
    var dataview_id_arr = dataview_id.split("_");

    dataview_index = ClassesObjArr[dataview_id_arr[1]].AppsObjArr[dataview_id_arr[2]].GroupsObjArr[dataview_id_arr[3]].openDataviewIdsArr[dataview_id_arr[4]].indexOf(dataview_id);

    if (dataview_index + 1 < ClassesObjArr[dataview_id_arr[1]].AppsObjArr[dataview_id_arr[2]].GroupsObjArr[dataview_id_arr[3]].openDataviewIdsArr[dataview_id_arr[4]].length) {

        $(".curr_dataview_cointiner").text(dataview_index + 2);
        next_dataview_id = ClassesObjArr[dataview_id_arr[1]].AppsObjArr[dataview_id_arr[2]].GroupsObjArr[dataview_id_arr[3]].openDataviewIdsArr[dataview_id_arr[4]][dataview_index + 1];

        jQuery("#" + dataview_id).hide();
        jQuery("#" + next_dataview_id).show();

    }


};


/**
 * Load HTML dataview templates when the document loads
 */


jQuery(document).ready(function () {

    toolkit.pgl_info.handlebars_template = Handlebars.compile(jQuery("#simple_table_template").html());

    //toolkit.pgl_info.dataview_template = jQuery("#dataview").clone().first();

    toolkit.pgl_info.dataview_template = jQuery("#dataview").clone();

    toolkit.pgl_info.dataview_cointiner_template = jQuery("#dataview_cointiner").clone();


});
