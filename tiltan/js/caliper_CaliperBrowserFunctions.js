var this_browser = {};

// Avoid `console` errors in browsers that lack a console, IE8 and IE9
if (!(window.console && console.log)) {
    (function() {
        var noop = function() {};
        var methods = ['assert', 'clear', 'count', 'debug', 'dir', 'dirxml', 'error', 'exception', 'group', 'groupCollapsed', 'groupEnd', 'info', 'log', 'markTimeline', 'profile', 'profileEnd', 'markTimeline', 'table', 'time', 'timeEnd', 'timeStamp', 'trace', 'warn'];
        var length = methods.length;
        var console = window.console = {};
        while (length--) {
            console[methods[length]] = noop;
        }
    }());
};
// Usage: assert_log(typeof x == "number",'x must be a number');
assert_log = function(expression,description) {
        if (typeof description != "string") description = "assertion";
        write_log(description + " is " + String(expression));
        return expression;
};
// IE8 does not provide an array indexOf function!
// https://developer.mozilla.org/en-US/docs/JavaScript/Reference/Global_Objects/Array/indexOf
if (!Array.prototype.indexOf)
{
  Array.prototype.indexOf = function(elt /*, from*/)
  {
    var len = this.length >>> 0;

    var from = Number(arguments[1]) || 0;
    from = (from < 0)
         ? Math.ceil(from)
         : Math.floor(from);
    if (from < 0)
      from += len;

    for (; from < len; from++)
    {
      if (from in this &&
          this[from] === elt)
        return from;
    }
    return -1;
  };
};


// IE8 does not support Array.filter!
if (!Array.prototype.filter)
{
    Array.prototype.filter = // Use the native array filter method, if available.
        function(a, //a function to test each value of the array against. Truthy values will be put into the new array and falsy values will be excluded from the new array
                 b, // placeholder
                 c, // placeholder
                 d, // placeholder
                 e // placeholder
            ) {
            c = this; // cache the array
            d = []; // array to hold the new values which match the expression
            for (e in c) // for each value in the array,
                ~~e + '' == e && e >= 0 && // coerce the array position and if valid,
                    a.call(b, c[e], +e, c) && // pass the current value into the expression and if truthy,
                d.push(c[e]); // add it to the new array

            return d // give back the new array
        };
};


this_browser.connect = function(element,event_name,event_handler) {
    if (typeof event_name === "string") event_name = event_name.replace(/^on/,"");
    jQuery(element).on(event_name,event_handler);
    return true;
};

this_browser.disconnect = function(element,event_name,event_handler) {
    if (typeof event_name === "string") {
        event_name = event_name.replace(/^on/,"");
        jQuery(element).unbind(event_name,event_handler);
    } else {
        jQuery(element).unbind();
    }
};

jQuery.uaMatch = function( ua ) { // From jquery-migrate-1.1.1
    ua = ua.toLowerCase();

    var match = /(chrome)[ \/]([\w.]+)/.exec( ua ) ||
        /(webkit)[ \/]([\w.]+)/.exec( ua ) ||
        /(opera)(?:.*version|)[ \/]([\w.]+)/.exec( ua ) ||
        /(msie) ([\w.]+)/.exec( ua ) ||
        ua.indexOf("compatible") < 0 && /(mozilla)(?:.*? rv:([\w.]+)|)/.exec( ua ) ||
        [];

    return {
        browser: match[ 1 ] || "",
        version: match[ 2 ] || "0"
    };
};


// Don't clobber any existing jQuery.browser in case it's different
if ( !jQuery.browser ) { // From jquery-migrate-1.1.1
    matched = jQuery.uaMatch( navigator.userAgent );
    browser = {};

    if ( matched.browser ) {
        browser[ matched.browser ] = true;
        browser.version = matched.version;
    }

    // Chrome is Webkit, but Webkit is also Safari.
    if ( browser.chrome ) {
        browser.webkit = true;
    } else if ( browser.webkit ) {
        browser.safari = true;
    }

    jQuery.browser = browser;
}

this_browser.isSafari = jQuery.browser.safari ? true : false;
this_browser.isMozilla = jQuery.browser.mozilla ? true : false;
this_browser.isFF = jQuery.browser.mozilla ? true : false;
this_browser.isIE = jQuery.browser.msie ? true : false;
this_browser.isTouch = ( "ontouchend" in document ) ? true : false;
this_browser.isFrame = window.frameElement != null;

this_browser.stopEvent = function(event) {
    if (typeof event === "object") {
        event.stopPropagation();
        // event.preventDefatult();
    }
    return false;    
};

this_browser.byId = function(element_id) {
    return document.getElementById(element_id);    
};


function do_not_scroll(event) {
    event.preventDefault();
};


// returns {target: #element_id, type: event.type, from_page: #element_id, to_page: #element_id}
function log_event(event,data) {
    var jtarget = jQuery(event.target);
    var event_data = "";
    var result = {};
    if ((typeof data === "object") && (data != null)) {
        if (data.url) event_data += " " + String(data.url);
        if (typeof data.fromPage === "object") {
            var jfrom = jQuery(data.fromPage);
            if (jfrom.length>=1) {
                event_data += " fromPage: #" + jfrom.attr("id");
                result.from_page = "#" + jfrom.attr("id");
            }
        }
        if (typeof data.toPage === "object") {
            var jto = jQuery(data.toPage);
            if (jto.length>=1) {
                event_data += " toPage: #" + jto.attr("id");
                result.to_page = "#" + jto.attr("id");
            }
        }
    }
    var element_id = jtarget.attr("id");
    if (typeof element_id != "string") {
        element_id = "document";
    } else {
        element_id = "#" + element_id;
    }
    console.log(element_id + " " + event.type + " " + event_data);
    result.type = event.type;
    result.target = element_id;
    return(result);
};


function write_log(message, data) {
    console.log(message);
    if (typeof data !== "undefined") console.log(toJsonString(data));
    var old_message = jQuery("#log_message").html();
    jQuery("#log_message").html(message + "<br/>" + old_message);
};


function show_warning_message(message) {
    jQuery("#warning_message").text(message);
    jQuery("#warning_window").show()

        //PGL
        //.offset({"top":300,"left":300})
        .offset({ "top": (jQuery(window).height() - jQuery("#warning_window").height()) / 2, "left": (jQuery(window).width() - jQuery("#warning_window").width()) / 2 })
        //.animate({ opacity: 0.80 }, 100)
         .animate({ opacity: 0.95 }, 100)

        //.draggable({handle:'.title_bar',containment: '#map_container'});
       // .draggable({ handle: '.title_bar', containment: '#map_container' });
    .draggable({ handle: '.title_bar', scroll: false, containment: [0, jQuery("#header_table").height()-13, window.innerWidth - $("#warning_window").outerWidth(), window.innerHeight - $("#warning_window").height()] });//$("#layers_window").offset().top = 79 = bottom header   
    
};

/**
 * Return a formatted string that replaces all keys in value with their values
 * @param {String} template html template string
 * @param {Object} value collection of keys and values
 * @return {String} formatted string with keys replaces by their values
 */
function get_html_string(template,value) {
    var output = String(template);
    for (key in value) {
        output = output.replace(String(key),String(value[key]));
    }
    return output;
};
