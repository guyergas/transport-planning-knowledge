if (caliper === undefined)
    var caliper = {};
else if (caliper.gisdk === undefined)
    caliper.gisdk = {};

caliper.gisdk.ArrayController = function(data, element_id, display_key, callback)
{
    if (data != undefined && data.length != undefined)
        this.Data = data;
    else
        this.Data = new Array();
    this.Selection = null;
    this.element_id = element_id;
    this.display_key = display_key;
    this.UpdateItemValues();
    this.Callback = callback;
    this.MultiSelect = (jQuery(element_id).attr("multiple") === true);
    
    var ctrl = this;
    jQuery(element_id).unbind("change").change(function() { 
        ctrl.SelectionChanged();
        });
};

caliper.gisdk.ArrayController.prototype.SetMultipleSelection = function(flag)
{
    if (this.MultiSelect === flag) return;
    this.MultiSelect = flag;
    if (this.MultiSelect)
        this.Selection = (this.Selection != null ? new Array(this.Selection) : new Array());
    else
        this.Selection = (this.Selection.length > 0 ? this.Selection[0] : null);
};

caliper.gisdk.ArrayController.prototype.UpdateItemValues = function()
{
    if (this.element_id === undefined) return;
    var list = jQuery(this.element_id);
    list.empty();
    jQuery.each(this.display_key != undefined ? this.GetValuesForKey(this.display_key) : this.GetValues(), 
        function(i, val){ list.append("<option value='" + val + "'>" + val + "</option>"); });
};

caliper.gisdk.ArrayController.prototype.UpdateItemSelection = function()
{
    if (this.element_id === undefined) return;

    if (!this.MultiSelect)
        jQuery(this.element_id).attr("selectedIndex", this.Selection);
    else
        {
        //clear selection
        jQuery(this.element_id + " option").each(function(i){
            this.attr("selected", false)
            });
        //set selected
        jQuery.each(this.Selection, function(i, item){
            jQuery(this.element_id + " option:" + i.toString()).attr("selected", true);
            });
        }
};

caliper.gisdk.ArrayController.prototype.SelectionChanged = function()
{
    if (this.element_id === undefined) return;
    if (!this.MultiSelect)
        {
        this.Selection = jQuery(this.element_id).attr("selectedIndex");
        if (this.Selection < 0)
            this.Selection = null;
        }
    else
        {
        this.Selection = new Array();
        var ctrl = this;
        jQuery(this.element_id + " option").each(function(i){
            if (jQuery(this).attr("selected"))
                ctrl.Selection.push(i);
            });
        }
        
    if (this.Callback != undefined)
        this.Callback();
};

caliper.gisdk.ArrayController.prototype.GetValues = function()
{
    return this.Data;
};

caliper.gisdk.ArrayController.prototype.GetValuesForKey = function(key)
{
    var vals = new Array(this.Data.length);
    for (var i = 0; i < this.Data.length; i++)
        vals[i] = this.Data[i][key];
    return vals;
};

caliper.gisdk.ArrayController.prototype.Select = function(idx)
{
    if (!this.MultiSelect)
        this.Selection = idx;
    else
        this.Selection.push(idx);
    this.UpdateItemSelection();
};

caliper.gisdk.ArrayController.prototype.ClearSelection = function()
{
    if (!this.MultiSelect)
        this.Selection = null;
    else
        this.Selection = new Array();
    this.UpdateItemSelection();
};

caliper.gisdk.ArrayController.prototype.SelectValue = function(value)
{
    pos = this.Data.indexOf(value);
    if (pos >= 0)
        this.Select(pos);
    else if (!this.MultiSelect)
        this.ClearSelection();
};

caliper.gisdk.ArrayController.prototype.SelectKey = function(key, value)
{
    for (var i = 0; i < this.Data.length; i++)
        if (this.Data[i][key] === value)
            {
            this.Select(i);
            return;
            }
    if (!this.MultiSelect)
        this.ClearSelection();
};

caliper.gisdk.ArrayController.prototype.GetSelection = function()
{
    if (this.Selection === null)
        return null;
        
    if (typeof this.Selection === "number")
        return this.Data[this.Selection];

    //multi selection
    var vals = new Array(this.Selection.length);
    for (var i = 0; i < vals.length; i++)
        vals[i] = this.Data[this.Selection[i]];
    return vals;
};

caliper.gisdk.ArrayController.prototype.GetSelectionKey = function(key)
{
    var val = this.GetSelection();
    if (val === null)
        return null;

    if (typeof this.Selection === "number")
        return val[key];

    //multi selection
    for (var i = 0; i < vals.length; i++)
        val[i] = val[i][key];
    return val;
};

caliper.gisdk.ArrayController.prototype.GetCount = function()
{
    return this.Data.length;
};

caliper.gisdk.ButtonController = function(id, action)
{

    this.button = jQuery("#" + id);
    if (!this.button) return;
    this.isTool = this.button.is(".gisdk_tools");
    
    if (typeof action === 'function')
        this.handler = action;

    var img_src = this.button.attr("src");
    this.img_prefix = img_src.substr(0, img_src.length - 5);
    this.img_suffix = img_src.substr(img_src.length - 4);

    
    var obj = this;
    this.button.click( function() { obj.clickHandler(); });
    this.button.mousedown( function() { obj.mouseDown(); });
    this.button.mouseup( function() { obj.mouseUp(); });
    this.button.mouseout( function() { obj.mouseUp(); });
    this.button.attr("title", this.button.attr("gisdk_status"));

    if (!this.button.hasClass("without_qtip")) {

        this.button.qtip({ style: { name: 'light' } });
    }
    
    
    caliper.gisdk.ButtonController.addButton(this);
};

caliper.gisdk.ButtonController.prototype.Enable = function()
{
    this.disabled = false;
    this.button.attr("src", this.button.attr("inactive"));
    this.button.css("cursor", "pointer");
};

caliper.gisdk.ButtonController.prototype.Disable = function()
{
    this.disabled = true;
    this.button.attr("src", this.button.attr("preload"));
    this.button.css("cursor", "not-allowed");

    var currTool = caliper.gisdk.ButtonController.currentTool;
    if (currTool != null) {
        var commandButton = currTool.button.attr("gisdk_command");

        if (commandButton == this.button.attr("gisdk_command")) {


            temp = caliper.gisdk.ButtonController.getButton("gisdk_pan_button");
            temp.mouseDown();

        }
    }


    //temp = caliper.gisdk.ButtonController.getButton("gisdk_pan_button");
    //temp.mouseDown();
};

inactiveAllParentButtonToolBox = function () {

    $('#measure_button').attr('src', '/icons/aameasure1.gif');

    if (leafletUtil.map.hasLayer(stations_marker)) {
        leafletUtil.map.removeLayer(stations_marker);
    }

    // Reset the station validations interface only when active.
    if (typeof isStationValidationsActive === "function" && isStationValidationsActive()) {

        hideStationValidationsLayer();

        // Restore the default Leaflet renderer mouse interaction
        // when the PostgreSQL station layer is removed.
        var renderer = leafletUtil.map._renderer;

        if (renderer && renderer._container) {
            renderer._container.style.pointerEvents = "";
        }

        toolkit.pgl_map.show_layer(["תחנות אוטובוס"], "On");

    }

    // meanwhile only three parent buttons ....
}

caliper.gisdk.ButtonController.prototype.Select = function(on)
{
    if (this.disabled) return;
    var button_image = this.button.attr("inactive");
    var button_background = 'transparent';

    window["inactiveAllParentButtonToolBox"].call();

    // list of available cursors: http://www.echoecho.com/csscursors.htm
    // another list of available cursors: http://www.w3schools.com/cssref/playit.asp?filename=playcss_cursor&preval=move
    // map image event handlers in caliper/MapControlEvents.js:
    //      caliper.map.select_area_works,
    //      caliper.map.selectButton,
    //      caliper.map.onSelectEnd,
    //      caliper.map.clickImageHandler
    if (on) {
        if (this.button.attr("click") != null) {

            window[this.button.attr("click")]();  //same to: window[this.button.attr("click")].call();
        }

        caliper.map.set_cursor(this.button.attr("gisdk_cursor"));
        button_image = this.button.attr("active");
        button_background = 'rgb(184, 201, 255)';
    }

    this.button.attr("src", button_image);

    if (this.button.hasClass("circleborderbutton"))
        this.button.css({ 'background-color': button_background });

    caliper.map.selectButton(this.button.attr("gisdk_command"));
}


caliper.gisdk.ButtonController.prototype.SetAction = function(f)
{
    if (typeof f === 'function')
        this.handler = f;
};

caliper.gisdk.ButtonController.prototype.SetToolAction = function(f)
{
    this.isTool = true;
    if (typeof f === 'function')
        this.handler = f;
};

caliper.gisdk.ButtonController.prototype.clickHandler = function()
{
    if (this.handler === undefined || this.disabled || this.isTool)
        return;
    this.handler();
};

caliper.gisdk.ButtonController.prototype.mouseDown = function()
{
    if (this.disabled) return;
   
    if (this.isTool)
        {
        if (caliper.gisdk.ButtonController.currentTool != undefined) {
            caliper.gisdk.ButtonController.currentTool.Select(false);
        }

        caliper.gisdk.ButtonController.currentTool = this;

        //PGL
        ////////////////////////////////////////////////
        var cur_commandButton = caliper.gisdk.ButtonController.currentTool.button.attr("gisdk_command");
        if ((cur_commandButton != "RSSelection_by_point") && (cur_commandButton != "RSSelection") && (cur_commandButton != "RS_selectAreaByClick")) {
            $('.RSSelectionOptions').hide();
        }
        ////////////////////////////////////////////////

        caliper.map.clearTools();
        }
    this.Select(true);
};

caliper.gisdk.ButtonController.prototype.mouseUp = function()
{
    if (this.disabled || this.isTool)  return;
    this.Select(false);
};

caliper.gisdk.ButtonController.prototype.getToolType = function()
{
    if (!this.isTool) return;
    return this.button.attr("gisdk_click_method");
};

caliper.gisdk.ButtonController.getCurrentToolType = function()
{
    var currTool = caliper.gisdk.ButtonController.currentTool;
    if (currTool === undefined || currTool.disabled) return;
    return currTool.getToolType();
};

caliper.gisdk.ButtonController.runCurrentTool = function(event)
{
    var currTool = caliper.gisdk.ButtonController.currentTool;
    if (currTool === undefined || currTool.disabled) return;
    caliper.map.command = currTool.button.attr("id");
    currTool.handler();
};

caliper.gisdk.ButtonController.addButton = function(buttonObj)
{
    if (caliper.gisdk.ButtonController.cachedButtons === undefined)
        caliper.gisdk.ButtonController.cachedButtons = new Array();
    caliper.gisdk.ButtonController.cachedButtons.push(buttonObj);
};

caliper.gisdk.ButtonController.getButton = function(id)
{
    if (caliper.gisdk.ButtonController.cachedButtons === undefined)
        return;
    for (var i = 0; i < caliper.gisdk.ButtonController.cachedButtons.length; i++)
        if (id === caliper.gisdk.ButtonController.cachedButtons[i].button.attr("id"))
            return caliper.gisdk.ButtonController.cachedButtons[i];
}       

jQuery(document).ready(function(){
   jQuery(".gisdk_buttons, .gisdk_tools").each(function(){
        var func_name = $(this).attr("gisdk_action");
        if (func_name === undefined) return;
        var parts = func_name.split('.');
        var item = window;
        var parent;
        
        jQuery.each(parts, function(i, part){ 
            parent = item;
            if ((typeof item == "object") && (typeof part == "string")) { 
                item = item[part];

            }; 
        });
        var tool = new caliper.gisdk.ButtonController(this.id, function(){
            item.call(parent);
            //item.call();
        });
    });



    /*$('#info_fastMaps_button').qtip("destroy");

    $("#info_fastMaps_button").qtip({
        style: { name: 'light', 'white-space': 'nowrap', 'width': 'auto' }, content: jQuery("#info_fastMaps_button").attr("alt"), show: 'mouseover', hide: 'mouseout',
        position: {
            corner: {
                target: 'topleft',
                tooltip: 'bottomRight'
            }
        }

    });*/
    
});    


caliper.gisdk.utils = {};
caliper.gisdk.utils.CopyArray = function(arr)
{
    try
        {
        if (arr.length === undefined)
            return new Array();
        }
    catch(e)
        {
        return new Array();
        }
        
    var vals = new Array(arr.length);
    for (var i = 0; i < vals.length; i++)
        vals[i] = (arr[i] === null || arr[i].length === undefined || typeof arr[i] === "string") ? arr[i] : caliper.gisdk.utils.CopyArray(arr[i]);
        
    return vals;
};

caliper.gisdk.utils.ConvertOptionsArray = function(arr)
{
    if (arr === undefined || arr.length === undefined || typeof arr === "string")
        return arr;
        
    //is this an options array
    for (var i = 0; i < arr.length; i++)
        if (arr[i].length === undefined || arr[i].length != 2 || typeof arr[i][0] != "string")
            break;

    if (i === arr.length)
        {
        var vals = {};
        for (i = 0; i < arr.length; i++)
            vals[arr[i][0]] = caliper.gisdk.utils.ConvertOptionsArray(arr[i][1]);
        return vals;
        }

    var vals = new Array(arr.length);
    for (i = 0; i < arr.length; i++)
        vals[i] = caliper.gisdk.utils.ConvertOptionsArray(arr[i]);
    return vals;
};


