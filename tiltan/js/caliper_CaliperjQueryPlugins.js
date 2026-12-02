/****
        Caliper jQuery Plugins
 ***/
jQuery.isObject = function(val) {
     return (val && typeof val === "object");   
};
// Added support for custom HTML5 attributes: http://unmatchedstyle.com/news/html5-data-attributes-jquery.php
jQuery.Plugin = function(plugin_name) {
        var plugin = function(method, options) {
                var opts = null;
                var method_name = null;
                if (! jQuery.isFunction(jQuery.fn[plugin_name])) {
                        alert_event("Plugin " + plugin_name + " is not defined!");
                        return this;
                }
                // Execute method by name
                if (typeof method === "string") {
                        method_name = method;
                        if (jQuery.isFunction(jQuery.fn[plugin_name][method_name])) {
                                write_log("calling jQuery.fn." + plugin_name + "." + method_name);
                                opts = Array.prototype.slice.call(arguments, 1);
                                return jQuery.fn[plugin_name][method_name].apply(this, opts);
                        }
                        alert_event("method " + method_name + " does not exist in jQuery plugin " + plugin_name);
                        return this;
                }
                // Execute the init method, in which case method stores the desired options
                if (jQuery.isFunction(jQuery.fn[plugin_name].init)) {
                       // write_log("calling jQuery.fn." + plugin_name + ".init");
                       if ((typeof method === "object") && (method != null)) {
                           opts = jQuery.extend({}, jQuery.fn[plugin_name].defaults, method);
                       } else {
                           opts = jQuery.extend({}, jQuery.fn[plugin_name].defaults);
                       }
                       return jQuery.fn[plugin_name].init.apply(this, [opts]);
                } else {
                        alert_event("method init does not exist in jQuery plugin " + plugin_name);
                }
        };
        return plugin;
};
/****
  Sparkline chart with a target between a min, average and a max, See BarChart.html
 ****/
jQuery.fn.minichart = jQuery.Plugin("minichart");
jQuery.fn.minichart.defaults = {
    version: 1
};
jQuery.fn.minichart.init = function(options) {
    this.each(function(index,div) {
        jQuery(div).addClass("chart-container").empty();
        var data = {};
        data.min_value      = jQuery(div).attr('data-min-value');
        data.min_name       = jQuery(div).attr('data-min-name');
        data.target_value   = jQuery(div).attr('data-target-value');
        data.target_name    = jQuery(div).attr('data-target-name');
        data.max_value      = jQuery(div).attr('data-max-value');
        data.max_name       = jQuery(div).attr('data-max-name');
        data.field_name     = jQuery(div).attr('data-field-name');
        // x = [ min_value, target_value , max_value ]
        var x = _.map([data.min_value,data.target_value,data.max_value],function(v){
            var s = v.replace(/\$/g,"").replace(/,/g,"");
            var r = parseFloat(s);
            var s1 = r.toFixed(2);
            var r1 = parseFloat(s1);
            return isNaN(r1) ? 0 : r1;
        });
        // wrong units? target_value is percentage (30) and max_value is (0.3)
        if ((x[0]<1) && (x[2]<=1) && (x[1]>x[2])) {
            x[0] = 100 * x[0];
            data.min_value = x[0].toFixed(2) + "%";
            x[2] = 100 * x[2];
            data.max_value = x[2].toFixed(2) + "%";
        };
        var avg     = 0.5 * (x[0] + x[2]);
        var scale   = [ 100 * x[0] / x[2] , 100 * avg/x[2] , 100 ];    // Min, Avg, Max
        var regions = [ Math.round(Math.max(scale[0],1)) , Math.round(Math.max(scale[1] - scale[0],1)) , Math.round(Math.max(100 - scale[1],1)) ];
        // rounding error? can't exceed 100% of the container width
        if (regions[0] + regions[1] + regions[2]>100) {
            regions[0] = (regions[0]>1) ? Math.round(Math.max(regions[0]-1,1)) : regions[0];
            regions[1] = (regions[1]>1) ? Math.round(Math.max(regions[1]-1,1)) : regions[1];
            regions[2] = (regions[2]>1) ? Math.round(Math.max(regions[2]-1,1)) : regions[2];
        }
        var region_tips = [
            "<b>Min: " + data.min_value + " " + data.min_name  + "</b>",
            "<b>Avg: " + avg.format(data.min_value.indexOf("$")>=0 ? "$<,*.00>" : "<,*.00>") + "</b>",
            "<b>Max: " + data.max_value + " " + data.max_name + "</b>"
        ];
        for (var r=0;r<regions.length;r++) {
            jQuery(div).append("<div data-tip='" + region_tips[r] + "' class='chart-region chart-region-" + String(r+1) + "' style='width:" + String(regions[r]) + "%;'></div>");
        }
        var target_pos = (x[1]>=x[2]) ? 94 : Math.round(Math.min(100 * x[1]/x[2],94));
        var target_tip = "<b>Target: " + data.target_value + " " + data.target_name+"</b>";
        jQuery(div).append("<div data-tip='" + target_tip + "' class='chart-target' style='left:" + String(target_pos) + "%;'></div>");
        jQuery(div).children().each(function(nth,child){
            jQuery(child).qtip({style: {name: 'light', 'font-size': 9, title: { 'font-size': 9}} ,
                content: {'text': jQuery(child).attr('data-tip') } ,
                width: 500,
                show: 'mouseover',
                hide: 'mouseout'});}
        );
    });
    return this;
};
/****
        Caliper jQuery minitabs plugin
        Show one conten div, hide other content divs in the same class.
        Example Usage: see RoutesPage.ascx
        jQuery("#container_div ul li").minitabs();
 ***/
jQuery.fn.minitabs = jQuery.Plugin("minitabs");
// Default values for the minitabs plugin
jQuery.fn.minitabs.defaults = {
        version: 1,
        refresh: false
};
// minitabs init method
jQuery.fn.minitabs.init = function(opts) {
        this.each(function(index, li) {
                jQuery(li).find("a").on("click", function() {
                        var items = jQuery(this).attr("data-tab").split("|");
                        jQuery(items[0]).hide();
                        jQuery(items[1]).show();
                        jQuery(this).addClass("ui-btn-active");
                });
        });
        this.find("a").first().click();
        return this;
};
// select one of the tabs
jQuery.fn.minitabs.select = function(desired_index) {
        this.each(function(index, li) {
                var items = jQuery(li).find('a').attr("data-tab").split("|");
                if (index == desired_index) {
                        jQuery(items[0]).hide();
                        jQuery(items[1]).show();
                        jQuery(li).find('a').addClass("ui-btn-active");
                } else {
                        jQuery(li).find('a').removeClass("ui-btn-active");
                }
        });
        return this; 
};
// custom method in the minitabs plugin
jQuery.fn.minitabs.log = function(message, data) {
        write_log(message, data);
        return this;
};
// simple list plugin - fill a list like list_maps in HistoryPage.ascx
jQuery.fn.simple_list = jQuery.Plugin("simple_list");
jQuery.fn.simple_list.defaults = {
  "version": 1,
  // http://www.isgoodstuff.com/2012/06/10/html5-custom-listviews-with-jquerymobile/
  "template": "<li><a href='#_Page_' onclick='_OnClick_'><h1 class='simple-list-heading ui-li-heading'>"+
              "<img src='_Image_' width='250' height='150'></h1>" + 
              "<p class='simple-list-desc ui-li-desc' >_Description_<p></a></li>"
};
jQuery.fn.simple_list.init = function(options) {
        this.each(function(i,select) {
            var select_name = jQuery(select).attr("id");
            var variable = jQuery(select).attr("data-values");
            var func = null;
            var values = null;
            if (typeof variable != "string") return (log_event("simple_list.init() error: cannot find attribute data-values for " + select_name));
            try {
                func = eval(variable);
            } catch (e) {
                return (log_event("simple_list.init() data-values error: Cannot find a javascript function named " + variable + " for " + select_name));
            }
            if (jQuery.isFunction(func)) {
                values = func.call(select);
            } else {
                if (jQuery.isArray(func)) {
                  values = func;
                } else {
                  return log_event("simple_list.init() data-values error: The variable " + variable + " must be either a function or an array.");
                }
            }
            var container_page = jQuery(select).attr("data-list-page");
            jQuery(select).empty();
            if (jQuery.isArray(values) && (values.length>=1)) {
                        for (var i=0;i<values.length;i++) {
                                var obj = jQuery.extend({"Page":container_page},values[i]);
                                var val = {};
                                for (key in obj) {
                                        val["_"+key+"_"] = obj[key];
                                }
                                jQuery(select).append(get_html_string(options.template,val));
                        }
            }       
                
        });
        return this;
};
