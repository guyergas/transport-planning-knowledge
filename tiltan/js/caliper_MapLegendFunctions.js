if (typeof caliper === 'undefined') var caliper = {};
if (typeof caliper.layers === 'undefined') caliper.layers = {};


//do the same thing as the Perl "keys" subroutine
caliper.array_keys = function (o) {
      if ( typeof o != "object") return null;
      var accumulator = [];
      for (var propertyName in o) {
        accumulator.push(propertyName);
      }
      return accumulator;
}
       
// get the values instead of the keys
caliper.array_values = function (o) {
    if (typeof o != "object") return null;
      var accumulator = [];
      for (var propertyName in o) {
        accumulator.push(o[propertyName]);
      }
      return accumulator;
}

caliper.layers.manager = null;

/***
 * Legend + Layer + label control:
 * When the map redraws:
 *
 * - collect layer and label status array from the response
 * - refresh the layer html control in MapToolbox.ascx
 * 
 * When the user clicks the redraw button in the layer html control:
 *
 * - collect the layer status and the label status array
 * - add them in the proper format to the request.
 * - redraw the map.
 * 
 * Uses the following arrays in the GISDK response:
 * 
 * LayerStatus:
 *      [ "layer_name" , [ "Min" , int ] , [ "Max" , int ] , [ "Show" , string ("On" or "Off") ] ]
 * LabelStatus:
 *      [ "layer_name" , [ "Min" , int ] , [ "Max" , int ] , [ "Show" , string ("On" or "Off" ] , [ "Expression" : string (field name) ] ]
 * LayerSamples:
 *      [ "layer_name" , string (url for the sample image file) ]
 * 
 ***/
caliper.layers.control          = function(options)
{
    // options and defaults
    this.defaults               = {};
    this.defaults.html_table    = "#layer_table";
    this.defaults.show_layers   = [ "Districts" ];           // always show the redistricting layers
    this.defaults.ignore_layers   = [ "Populated Place" , "Intersections" , "Node" , "Highway Node" , "River Node" , "Interstate Node" , "Nodes" , "Centroid" , "5-Digit ZIP Code" , "Nation" , "5-Digit ZIP Centroid" ];       // always hide some selected layers
    this.options                = jQuery.extend(this.defaults,options);
    
    // data
    this.data                        = {};
    this.data.MapFile                = "Default Map";
    this.data.LayerStatus            = {};
    this.data.LabelStatus            = {};
    this.data.LayerSamples           = {};
    this.data.MapLayerSamples        = {};

    // html view
    this.view = {};
    var $table = jQuery(this.options.html_table);
    if ($table.length === 0)
    {
        return;
    }
    else
    {
        $table.data("controller",this);
        $table.addClass("map_listener");
        this.view.$table = $table;
        this.view.$body  = jQuery(this.options.html_table + " tbody");
        this.view.row_template = jQuery(this.options.html_table + " tr.legend_row_template").html();
        this.view.static_template = jQuery(this.options.html_table + " tr.legend_static_template").html();
        this.view.bottom_template = jQuery(this.options.html_table + " tr.legend_bottom_template").html();
        this.view.$body.html();
    }
};



// event handler: before running a gisdk method
caliper.layers.control.prototype.onCompleteRequest = function(request)
{
    var m = request.MapFile;
    if (typeof m != "string") return request;
    var o = this.data.MapLayerSamples[m];
    var show_layer_samples = true;	
    if ( show_layer_samples && ((typeof o === "undefined") || (typeof o != "object")))
    {
        request.GetLayerSamples = true;		
        jQuery('#legendWindow').show();
    }
    write_log("caliper.layers.control.OnCompleteRequest");
    return request;
};


// event handler: after the map has redrawn
caliper.layers.control.prototype.onCompleteUpdateMap = function(response)
{
    if (typeof response != "object") return;
    
    write_log("caliper.layers.control.OnCompleteUpdateMap");
    
    this.UpdateRegionMaps(response);
    this.UpdateLegend(response);
    
    if (typeof response.LayerStatus != "object") return;
    if (typeof response.LayerStatus === "undefined") return;
    if (response.LayerStatus === "undefined") return;
    
    // copy layer status
    if (typeof response.LayerStatus === "object")
    {
        this.data.LayerStatus = jQuery.extend(true, {}, response.LayerStatus);
        caliper.gisdk.toolbox.onCompleteUpdateMap(response);
        if (typeof caliper.editor === "object") {
            if (jQuery.isFunction(caliper.editor.onCompleteUpdateMap)) {
                  caliper.editor.onCompleteUpdateMap(response);
            }
        }
        
    }
    // copy label status
    if (typeof response.LabelStatus === "object")
    {
        this.data.LabelStatus = jQuery.extend(true, {}, response.LabelStatus);    
    }
    // copy layer samples
    var m = this.data.MapFile;
    if (typeof response.MapFile === "string")
    {
        m = response.MapFile;
        this.data.MapFile = m;
    }
    if (typeof response.LayerSamples === "object")
    {
        this.data.MapLayerSamples[m] = jQuery.extend(true,{},response.LayerSamples);        
    }
    // only redraw the layer table if you have layer samples
    if (typeof this.data.MapLayerSamples[m] === "object")
    {
        this.data.LayerSamples = this.data.MapLayerSamples[m];
        this.RedrawTable(parseInt(response.MapScale,10));
    }
    
    
};


// Redraw my html table based on new data stored in this.data
caliper.layers.control.prototype.RedrawTable = function(map_scale)
{
    if ((this.view.row_template === null) || (this.view.static_template === null))
    {
        console.log("caliper.layers.control: cannot find legend_row_template and/or legend_static_template in " + this.options.html_table + " tbody");
        return;
    }
    this.view.$body.html("");
    var html_row     = "";
    var layer_names  = caliper.array_keys(this.data.LayerStatus);
    for (var i=0;i<layer_names.length;i++)
    {
        var layer_name        = layer_names[i];
        var quoted_layer_name = layer_names[i];
        var layer_showing     = true;           // layer showing at this scale
        if (jQuery.browser.msie)  // work around writing value="layer name with spaces" in a checkbox
        {
            quoted_layer_name = "\""+layer_name+"\"";
        }
        if ( jQuery.inArray(trim_string(layer_name),this.options.ignore_layers) < 0 ) // ignore a layer if it is in ignore_layers
        {
            label_expression = "None";
            layer_checked    = "";
            label_checked    = "";
            display_layer_checkbox = "block";
            display_label_checkbox = "none";
            layer_sample     = "/icons/sample.png";
            layer_status     = this.data.LayerStatus[layer_name];         // { Min: , Max: , Show: "On" or "None" }
            if (typeof layer_status === "object")
            {
                if ( layer_status.Show === "On" ) layer_checked = "checked=\"checked\"";
                if ( map_scale > 0)
                {
                    var min_scale = map_scale - 1;
                    if (layer_status.hasOwnProperty("Min")) min_scale = parseInt(layer_status.Min,10);
                    var max_scale = map_scale + 1;
                    if (layer_status.hasOwnProperty("Max")) max_scale = parseInt(layer_status.Max,10);
                    if ( (map_scale>max_scale) || (map_scale < min_scale))
                    {
                        layer_showing = false;    
                    }
                }
            }
            var selection_layer = jQuery("#selection_layer").val();
            if (layer_name === selection_layer)
            {
                layer_checked = "checked=\"checked\""; 
            }
            label_status = this.data.LabelStatus[layer_name];         // { Min: , Max: , Show: , Expression: }
            if (typeof label_status === "object")
            {
                if ( label_status.Show === "On" ) label_checked = "checked=\"checked\"";  // this attribute works for all browsers
                if ( typeof label_status.Expression === "string") label_expression = label_status.Expression;
                if ( label_expression === "Label" || label_expression === "Formula" ) label_expression = "Name";
                if ( label_expression != "None" ) { display_label_checkbox = "block"; } else { label_expression = "&nbsp;"; };
            }
            // only add a row if you have a layer sample
            if (layer_showing && (typeof this.data.LayerSamples === "object") && (typeof this.data.LayerSamples[layer_name] === "string" ))
            {
                var layer_sample = this.data.LayerSamples[layer_name];
                var template = this.view.row_template;
                if (jQuery.inArray(layer_name,this.options.show_layers) >= 0) // static layer: always show this layer
                {
                    display_layer_checkbox = "none";
                    layer_checked = "checked=\"checked\""; 
                    template = this.view.static_template;
                }
                if (typeof layer_status === "object" )
                {
                    html_row = template.replace(/xix/ig,""+i);
                    html_row = html_row.replace(/quoted_layer_name/ig,quoted_layer_name);
                    html_row = html_row.replace(/label_expression/ig,label_expression);
                    html_row = html_row.replace(/layer_checked=\"true\"/ig,layer_checked);
                    html_row = html_row.replace(/label_checked=\"true\"/ig,label_checked); 
                    html_row = html_row.replace(/layer_sample_file\.gif/ig,"/TempMapfiles/"+layer_sample);
                    html_row = html_row.replace(/layer_style=\"display: none/ig,"style=\"display: "+display_layer_checkbox);
                    html_row = html_row.replace(/label_style=\"display: none/ig,"style=\"display: "+display_label_checkbox);
                    html_row = html_row.replace(/layer_name/ig,layer_name);
                    this.view.$body.append(jQuery(html_row));
                }
                else
                {
                    log.error("caliper.layers.control.RedrawTable: missing this.data.LayerStatus[\"" + layer_name + "\"]");
                }
            }
            else
            {
                // log.error("caliper.layers.control.RedrawTable: missing this.data.LayerSamples[\"" + layer_name + "\"]");
            }
        }
    }
    this.view.$body.append(this.view.bottom_template);
    jQuery(".m_layer_checkbox").change(caliper.layers.checkbox_changed);
};

// cannot change the "checked" value of the selection layer!
caliper.layers.checkbox_changed = function()
{
    if ( jQuery(this).val() === jQuery("#selection_layer").val())
    {
        if (caliper.layers.toggle_checked(this))
        {
            this.checked = true;
            jQuery(this).attr("checked",true);
            alert_event(jQuery(this).val() + " is the selection layer and must be displayed on the map.");
        }
    }
}


// toggle the checked attribute between not checked and checked
caliper.layers.toggle_checked = function(element)
{
    if (jQuery(element).attr("checked") === "checked") return false;
    if (jQuery(element).attr("checked") === true) return false;
    var true_or_false = this.checked;
    if (typeof true_or_false === "undefined") return true;
    if (true_or_false === false) return true;
    if ((true_or_false === true || true_or_false === "checked")) return false;
    if (true_or_false === "") return true
    return true;
}

// show one layer
caliper.layers.control.prototype.ShowLayer = function(layer_name,true_or_false,update_checkbox)
{
    // do not change the selection layer status
    var selection_layer  = jQuery("#selection_layer").val();
    if ((typeof layer_name != "string") || ((layer_name === selection_layer) && (true_or_false != true))) return;
    
    var layer_status     = this.data.LayerStatus[layer_name];         // { Min: , Max: , Show: "On" or "None" }
    if (typeof layer_status === "object")
    {
        if ((typeof true_or_false === "undefined") || (true_or_false === "")) true_or_false = false;
        if ((true_or_false === true) || (true_or_false === "checked")) { layer_status.Show = "On"; true_or_false = true; } else { layer_status.Show = "Off"; true_or_false = false};
        if (update_checkbox) { jQuery(".m_layer_checkbox").each(function(index){ if (jQuery(this).val() === layer_name) { this.checked = true_or_false; jQuery(this).attr("checked",true_or_false) }; }); }
    }
    else
    {
        // empty layer, never mind
        // alert_event("caliper.layers.control.ShowLayer error: this.data.LayerStatus[\"" + layer_name + "\"] is missing!");
    }
};

// toggle display of one layer
caliper.layers.control.prototype.ToggleLayer = function(layer_name)
{
    // do not change the selection_layer status
    var selection_layer  = jQuery("#selection_layer").val();
    if (layer_name === selection_layer) return;
    
    var x = this;
    jQuery(".m_layer_checkbox").each(function(index){ if (jQuery(this).val() === layer_name) { x.ShowLayer(layer_name,caliper.layers.toggle_checked(this),true) }}); 
};

// show one label
caliper.layers.control.prototype.ShowLabel = function(layer_name,true_or_false,update_checkbox)
{
    var label_status = this.data.LabelStatus[layer_name];         // { Min: , Max: , Show: , Expression: }
    if (typeof label_status === "object")
    {
        if ((typeof true_or_false === "undefined") || (true_or_false === "")) true_or_false = false;
        if ((true_or_false === true) || (true_or_false === "checked")) { label_status.Show = "On"; true_or_false = true; } else { label_status.Show = "Off"; true_or_false = false; }
        if (update_checkbox) { jQuery(".m_label_checkbox").each(function(index){ if (jQuery(this).val() === layer_name) { this.checked = true_or_false; jQuery(this).attr("checked",true_or_false) }; }); };
    }
};

// toggle display of one label
caliper.layers.control.prototype.ToggleLabel = function(layer_name)
{
    var x = this;
    jQuery(".m_label_checkbox").each(function(index){ if (jQuery(this).val() === layer_name) { x.ShowLabel(layer_name,caliper.layers.toggle_checked(this),true) }}); 
};


// Show or hide all layers
caliper.layers.control.prototype.ShowLayers = function(true_or_false)
{
    var layer_names  = caliper.array_keys(this.data.LayerStatus);
    var update_checkbox = true;
    for (var i=0;i<layer_names.length;i++)
    {
        this.ShowLayer(layer_names[i],true_or_false,update_checkbox);
    }
};


// show or hide all labels
caliper.layers.control.prototype.ShowLabels = function(true_or_false)
{
    var layer_names  = caliper.array_keys(this.data.LayerStatus);
    var update_checkbox = true;
    for (var i=0;i<layer_names.length;i++)
    {
        this.ShowLabel(layer_names[i],true_or_false,update_checkbox);
    }
};


// overlay small regional map windows on top of the live map if the current map scale is more than 1:17,000,000
caliper.layers.control.prototype.UpdateRegionMaps = function(response)
{
      if (typeof response != "object") return;
      if (response.hasOwnProperty("RegionMaps") && jQuery.isArray(response.RegionMaps)) {
            caliper.map_settings.regions.region_maps = response.RegionMaps;
      }
      if (! caliper.map_settings.regions.hasOwnProperty("region_maps")) return;
      if (! jQuery.isArray(caliper.map_settings.regions.region_maps)) return;
      var offset = jQuery("#map_image").offset(); // { top: 185 , left: 12 }
      var map_width  = caliper.map.map_width;
      var map_height = caliper.map.map_height;
      var z_index    = parseInt(jQuery("#map_window").css("z-index"),10) + 10;
      if (z_index <= 0) z_index = 300;
      var $body = jQuery("body");
      for (var i=0;i<caliper.map_settings.regions.region_maps.length;i++) {
            var region  = caliper.map_settings.regions.region_maps[i];
            var onclick = "caliper.map.scale_slider.CenterMap(\"" + region.MapScope + "\")";
            var title   = "Zoom to " + region.RegionName;
            var region_id = "inset_map_" + i;
            var position  = position = {top: 0.80, left: 0.20 };
            try {
                  position  = caliper.map_settings.regions.position[region.RegionName];
                  if ((typeof position === "undefined" ) || (typeof position != "object")) position = {top: 0.80, left: 0.20 };
            } catch (position_error) {};
            var top      = Math.floor(offset.top  +  (map_height * position.top));
            var left     = Math.floor(offset.left +  (map_width  * position.left));
            var style    = "position: absolute;background-color: white;display: block;top:" + top + "px; left:" + left + "px;z-index: " + z_index;
            var $map_inset = jQuery("#"+region_id);
            if ($map_inset.length<1) {
                  $body.append("<div id='" + region_id + "' class='map_overlay' map_region='" + region.RegionName + "' style='" + style + "'>" +
                               "<a href='#' onclick='" + onclick + "' alt='" + title + "' title='" + title + "'>" +
                               "<img alt='" + title + "' src='" + region.ImageFile + "' width=" + region.ImageWidth + " height=" + region.ImageHeight + " border=1>" +
                               "</a></div>");
            }
            $map_inset = jQuery("#"+region_id);
            if (response.MapScale >= caliper.map_settings.regions.display_scale) {
                  $map_inset.css("top",top).css("left",left).show();
            } else {
                  $map_inset.hide();
            }
      }
};


// Update the map image legend
caliper.layers.control.prototype.UpdateLegend = function(response)
{
      if (typeof response.LegendFile === "string")
      {
            caliper.map.legend_url = response.LegendFile;
            jQuery("#theme_legend").attr("src",response.LegendFile).load(
              function() {
                  var image_height = this.height;
                  var image_width  = this.width;
                  // jQuery(this).css("height",""+image_height+"px");
                  // console.log("legend image size is " + image_width + "x" + image_height + " px");
              }
            );
      }
      
};

// Show a theme by name on the current selection layer
caliper.layers.control.prototype.ShowTheme = function(theme_name)
{
    var request            = caliper.map.getRequest();
    request.ImageWidth     = caliper.map.map_width;
    request.ImageHeight    = caliper.map.map_height;
    request.Command        = "redraw";
    request.ThemeLayer     = jQuery("#selection_layer").val();
    request.ThemeLayers    = caliper.map_settings.selection_layers;
    request.SelectedTheme  = "% Black";
    if (typeof theme_name === "string")
    {
         request.SelectedTheme = theme_name;
    }
    var x = this;
    jQuery(".m_layer_checkbox").each(function(index){ x.ShowLayer(jQuery(this).val(),this.checked); });
    jQuery(".m_label_checkbox").each(function(index){ x.ShowLabel(jQuery(this).val(),this.checked); });
    request.LayerStatus  = this.data.LayerStatus; 
    request.LabelStatus  = this.data.LabelStatus;
    caliper.map.RunMacro("MapService.ShowTheme", request, "MapService.config" , null , caliper.map.handler.onCompleteUpdateMap);
};


caliper.layers.control.prototype.RedrawMap = function()
{
    var map_data         = caliper.map.getData();
    var request          = caliper.map.getRequest();
    request.MapFile      = map_data.MapFile;
    request.MapScope     = map_data.MapScope;
    request.ImageWidth   = caliper.map.map_width;
    request.ImageHeight  = caliper.map.map_height;
    request.Command      = "redraw";
    var x = this;
    jQuery(".m_layer_checkbox").each(function(index){ x.ShowLayer(jQuery(this).val(),this.checked); });
    jQuery(".m_label_checkbox").each(function(index){ x.ShowLabel(jQuery(this).val(),this.checked); });
    request.LayerStatus = this.data.LayerStatus;
    request.LabelStatus  = this.data.LabelStatus;
    caliper.map.RunMacro("MapService.RedrawMap", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);
    
};



caliper.layers.resize_window = function(e, ui) {    
    if (ui.helper) {
        var winHeight = ui.size.height;
        var winWidth = ui.size.width;
    }
};

jQuery(document).ready(function(){
    caliper.layers.manager = new caliper.layers.control({ html_table: "#layer_table" , ignore_layers: caliper.map_settings.ignore_layers });
    jQuery("#layer_redraw_button").click(function(){caliper.layers.manager.RedrawMap();});
    jQuery("#theme_redraw_button").click(function () {caliper.layers.manager.RedrawMap();});
    jQuery('#legendWindow').hide();
      
    //jQuery("#legendWindow").draggable({handle:'.title_bar'});
    //jQuery("#legendWindow").resizable({ autohide: false, minHeight: 200, minWidth: 300, maxWidth: 600, maxHeight: 600, resize: caliper.layers.resize_window });       
});