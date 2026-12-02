 if (typeof caliper === 'undefined')
        var caliper = {};

    if ( typeof caliper.info === "undefined" ) 
        caliper.info = {};  

    if ( typeof caliper.info.handler === "undefined" ) 
        caliper.info.handler = {};  
    
    caliper.info.INFO_WINDOW_HEIGHT = 200;
    caliper.info.INFO_WINDOW_WIDTH = 600;
    caliper.info.TAB_WIDTH = 15;
    
    caliper.info.infoRecords = null;
    
   /**
    * Resize Info content table while resizing Info window
    */
    caliper.info.updateInfoWindow = function(e, ui) {    
        if (ui.helper) {
            var winHeight = ui.size.height;
            var winWidth = ui.size.width;
            
            jQuery('#InfoInnerWrapper').css("height",winHeight);
            jQuery('#InfoInnerWrapper').css("width",winWidth);
            }
        };
    
    //*********************
    //Button click handler
    //*********************
    caliper.info.hideInfoWindow = function() {
        var iwindow = document.getElementById ("infoWindow");
        if (iwindow) iwindow.style.visibility = 'hidden';
        };
         
         
    caliper.info.startWindowDragging = function() {
        if (Utils) Utils.startToolboxDragging("infoWindow");
        };
        
            
    //*********************
    //Message handler
    //*********************
    caliper.info.handler.getInfo = function (event, request)
    {
        write_log(toJsonString(request));
        request.ConfigFile = "InfoControl.config"
        request.Command    = "info";
        request.MaxRows    = 1;
        request.MaxColumns = caliper.map_settings.request_data_columns;
        var target_layers  = caliper.map_settings.selection_layers;
        if (target_layers.length < 1)
        {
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
        request.RedrawMap   = true;
        caliper.map.RunMacro("MapService.SelectNearestRows", request, "InfoControl.config", "InfoControl", caliper.info.handler.set_location);
    };
    
   /**
    * Clear info content table, and hide info window.
    */
    caliper.info.handler.resetInfoTable = function ()
        {
        var infoContainer = jQuery("#info_contents");
        if (typeof infoContainer[0] != 'undefined')
            infoContainer[0].innerHTML = "";

        caliper.info.hideInfoWindow();
        };

    //*********************
    //Map service handler
    //*********************
   /**
    * Generate Info content table from raw data returned from web service.
    * Layer information is displayed in tabs - contents for a layer per tab.
    */
    caliper.info.handler.set_location = function(response) {
        var arg = response;
        var i, j, k;
        var infoTableObj;
        var layerInfo, layerName, layerValues, field, values;
        var infoContainer = jQuery("#info_contents");
        var textAlign = "left";

        caliper.map.hide_progress_bar();
        if (! caliper.map_settings.show_info_window) {
            return caliper.transcad.update_location(response);
        }
        
        if (arg === null) {
            if (infoContainer[0]) infoContainer[0].innerHTML = "";
            return;
            }

        if (arg.Message != "OK") {
            alert_event(arg.Message);
            return;
            }
            
        caliper.info.infoRecords = arg;     
        
        //Left or Right align
        if (arg.RightAlign && arg.RightAlign.toUpperCase() === "YES") 
            textAlign = "right";
            
        infoTableObj = "<div id='InfoContents' style='width=350px' valign='top'>";
     
        //
        //arg.Layers is returned from GISDK if not error occured
        //Layers = [layer1, layer2,...layern];
        //layer1 = {
        //  layer1.LayerName,         actual name of layer
        //  layer1.LayerDisplayName,  name that user wants to display (optional)
        //  layer1.Columns,           list of fields to get values
        //  layer1.ColumnDisplay,     list of fields to get values
        //  layer1.Rows               array of list of field values
        //  }
        //
        if (arg.Layers) {
            
            infoTableObj = infoTableObj + "<ul class='tab_header'>";
            for (i=0; i<arg.Layers.length; i++) {
                //tab headers for each of the layers
                layerInfo = arg.Layers[i];
                if (layerInfo === null) continue;
                
                layerName = layerInfo.LayerName;
                if (layerInfo.LayerDisplayName) 
                    layerName = layerInfo.LayerDisplayName;
                
                if (layerInfo.Rows)
                    infoTableObj = infoTableObj + "<li><a href='#info_layer_"+i+"'><span class='tabs_white'> &nbsp; " + layerName + " &nbsp; </span></a></li>";
                }
            infoTableObj = infoTableObj + "</ul>";
                
            for (i=0; i<arg.Layers.length; i++) {
                layerInfo = arg.Layers[i];
                if (layerInfo === null) continue;
                
                layerName = layerInfo.LayerName;
                if (layerInfo.LayerDisplayName) 
                    layerName = layerInfo.LayerDisplayName;
                
                if (layerInfo.Rows) { //if value for this layer exists
                    infoTableObj = infoTableObj + "<div id='info_layer_" + i + "' style='width=450px;'>";
                    infoTableObj = infoTableObj + "<table width='100%' border='0'><tbody>";
                    infoTableObj = infoTableObj + "<tr class='dojoxGridHeader dojoxGridRow dojoxGridRowOdd'><td align='" + textAlign +"'  colspan='3'><span class='dojoxLayerName'>Map Layer: " + layerName + " </span></td></tr>";
                    
                    var row_class_name = 'dojoxGridRow';
                    
                    for (j=0; j<layerInfo.Columns.length; j++) {
                    
                        field = layerInfo.ColumnDisplay[j];
                        if (field === null || jQuery.trim(field) === "") field = layerInfo.Columns[j];
                        
                        var hide_column = false;
                        if (jQuery.inArray(field.toLowerCase(),caliper.map_settings.hide_columns)>=0) hide_column = true;
                        
                        
                        if (hide_column === false) {
                          
                              infoTableObj = infoTableObj + "<tr class='" + row_class_name + "'>";
                              row_class_name = (row_class_name === 'dojoxGridRow' ) ? 'dojoxGridRow dojoxGridRowOdd' : 'dojoxGridRow';
      
                              //field name
                              var display_field = field.replace("[","").replace("]","").replace("_"," ").replace("-"," ").replace("_"," ").replace("_"," ");
                              if (textAlign != "right")
                                  infoTableObj = infoTableObj + "<td class='dojoxFieldName' width='120px'>" + display_field + "</td>";
                          
                              //field values
                              for (k=0; k < layerInfo.Rows.length; k++)  {
                                  if (layerInfo.Rows[k].length < j) continue;
                                  
                                  layerValue = layerInfo.Rows[k][j];
                                  if (typeof(layerValue) === "string" && layerValue.search(/http:/) > -1)
                                      infoTableObj = infoTableObj + "<td class='dojoxFieldValue' align='" + textAlign +"' ><a target=\"new_window\" href=\"" + layerValue + "\">" + layerValue + "</a></td>";
                                  else  if (layerValue != null)
                                      infoTableObj = infoTableObj + "<td class='dojoxFieldValue' align='" + textAlign +"' >" + layerValue + "</td>";
                                  else
                                      infoTableObj = infoTableObj + "<td class='dojoxFieldValue' align='" + textAlign +"' >&nbsp;</td>";
                                  }
      
                              //field name
                              if (textAlign === "right")
                                  infoTableObj = infoTableObj + "<td class='dojoxFieldName' width='120px'>" + display_field + "</td>";
                                  
                              // infoTableObj = infoTableObj + "<td width='3px' align='" + textAlign +"'>&nbsp;</td>";
                              infoTableObj = infoTableObj + "</tr>";
                        
                          }
                        
                        }
                    

                    infoTableObj = infoTableObj + "<tbody></table>";
                    infoTableObj = infoTableObj + "</div>";
                    } //if (layerInfo.Rows)
                } //for i
            } //if (arg.Layers)

        infoTableObj = infoTableObj + "</div>";

        //display info headers (layers) in tabs
        if (infoContainer[0]) {
            infoContainer[0].innerHTML = infoTableObj;
            jQuery('#InfoContents').tabs();
            }

        jQuery("#infoWindow").show().css("visibility","visible");
        caliper.map.hide_progress_bar();
        caliper.transcad.update_location(response);
        
        
        };

    //*********************
    //Public method
    //*********************
   /*
    * Generate clear HTML table that can be displayed in the broswer for printing.
    */
    caliper.info.print = function() {
        var infoContainer = jQuery("#info_contents");
        
        if (jQuery("#infoWindow").css("visibility") === "hidden") return null;

        if (typeof (infoContainer[0]) != 'undefined') {
            jQuery(".tab_header").html(" ");  //filter out tab header
            var infoRecordsPrint = jQuery("#info_contents").html();
            
            if (caliper.info.infoRecords)
                caliper.info.handler.set_location(caliper.info.infoRecords);
                
            return infoRecordsPrint;
            }
            
        return null;
        };
        
    jQuery(document).ready(function(){
        jQuery("#infoWindow").draggable({handle:'.title_bar', helper: "original", opacity: .75, start: caliper.info.startWindowDragging});
        jQuery('#infoWindow').resizable({ autohide: false, minHeight: 100, minWidth: 200, maxHeight: 800,  resize: caliper.info.updateInfoWindow });
        
        //subscribe to listen to event messages
        jQuery("#infoWindow").bind("MSG_getInfo",  caliper.info.handler.getInfo );
        jQuery("#infoWindow").bind("MSG_completeSelectingMap",  caliper.info.handler.resetInfoTable );
        
    });
