 // find a property in obj that match property name case-insentive

 function find_property(obj, property_name) {
  if ((typeof obj != "object") || (typeof property_name != "string")) return null;
  var key = trim_view_name(property_name).toLowerCase();
  for (var prop in obj) {
   if (trim_view_name(prop).toLowerCase() === key) {
    return obj[prop];
   }
  }
  return null;
 }
 // trim "View Name:1" to "View Name"

 function trim_view_name(view_name) {
  if (typeof view_name != "string") return view_name;
  var words = trim_string(view_name).replace(/\[\]/g, "").split(":");
  return words[0];
 };
 // the trim function may not be implemented in all browsers!

 function trim_string(str) {
  return str.replace(/^\s+|\s+$/g, "");
 };

 function validate_plan_name() {
  var str = trim_string(jQuery(this).val());
  if (typeof str != "string") return false;
  var x = str.replace(/^\s+|\s+$/g, "");
  if (x.length < 3) return false;
  if (x.length > 64) return false;
  if (x.match(/^[a-zA-Z0-9_\- ]+$/g) === null) return false;
  return true;
 };

 function limit_textarea_size(AId, BId) {
  var e1 = document.getElementById(AId);
  var e2 = document.getElementById(BId);
  var l1 = e1.value.length;
  (l1 > 1125) ? e1.value = e1.value.substring(0, 1125) : e2.innerHTML = "" + Math.round((1125 - l1) / 4.5);
 };
 


function format_integer(n) {
    if (typeof n == "number") {
      if (isNaN(n)) return "--";
      return Math.round(n).format('<,*>');
    }
    return n;
};

 function validate_positive_number() {
  var x = trim_string(jQuery(this).val());
  var n = parseFloat(x);
  if (typeof n != "number") return false;
  if (isNaN(n)) return false;
  if (n < 0) return false;
  return true;
 };

 function validate_text() {
  var x = trim_string(jQuery(this).val());
  if (x.length < 2) return false;
  if (x.length > 1125) return false;
  return true;
 }

 /* validate one or more emails separated by commas */
 function validate_email() {
  var words = trim_string(jQuery(this).val()).split(",");
  if (!_.isArray(words)) return false;
  if (words.length<1) return false;
  for (var i=0;i<words.length;i++) {
      var x = words[i];
      if (x.search(/^\w+((-\w+)|(\.\w+))*\@[A-Za-z0-9]+((\.|-)[A-Za-z0-9]+)*\.[A-Za-z0-9]+$/) == -1) {
  return false;
 }
  }
  return true;
 }

 function validate_name() {
  var x = trim_string(jQuery(this).val());
  if (x.length < 2) return false;
  if (x.length > 64) return false;
  return true;
 };

 function validate_zipcode() {
  var x = trim_string(jQuery(this).val());
  var zip = parseInt(x, 10);
  if ((zip < 100) || (zip > 99999)) return false;
  return true;

 };

 function validate_telephone() {
  var x = trim_string(jQuery(this).val());
  if (x.length < 10) return false;
  var rgx = new RegExp(/\(?([0-9]{3})\)?-?([0-9]{3})-?([0-9]{4})/);
  var parts = rgx.exec(x);
  if (parts === null) return false;
  if (parts.length < 4) return false;
  // parts[0] is the complete match
  // parts[1] is the area code
  // parts[2] is the first three digits
  // parts[3] is the last four digits
  var telephone_number = parts[1] + "-" + parts[2] + "-" + parts[3];
  // store the formatted number
  jQuery(this).val(telephone_number);
  return true;
 };
 // return an object of {key:value} pairs from an array of [key,value] pairs

 function array_to_dictionary(vals) {
  if (!jQuery.isArray(vals)) return null;
  var dict = new Object;
  for (var i = 0; i < vals.length; i++) {
   var pair = vals[i];
   if (jQuery.isArray(pair)) {
    if (pair.length === 2) {
     dict["" + pair[0]] = pair[1];
    }
   }
  }
  return dict;
 };

 function count_options(select_element, display_element, display_text) {
  var jselect = jQuery(select_element);
  if (jselect.length < 1) return (alert_event("select_options() error: cannot find HTML input select element " + select_element));
  var count = jQuery(select_element + " :selected").length;
  var text = display_text.replace(/\{n\}/, "" + count);
  jQuery(display_element).html(text);
  console.log("count_options " + text);
  return count;
 };
 // what can be: 'all' , 'none' , 'first' or 'last'

 
 // Returns a valid request object on success, else alert an error message and returns null
 function validate_request(form_id) {
  var $form = jQuery("#" + form_id);
  var request = {};
  var templates = {};
  if ($form.length < 0) {
   alert_event("cannot find form " + form_id);
   request["Error"] = "missing input form " + form_id;
   return (request);
  }
  // Update the items with a data-value parameter set
  var this_val = null;
  jQuery("#" + form_id + " input[data-value]").each(function(index,element){
    this_val = eval(jQuery(element).attr("data-value"));
    jQuery(element).val(String(this_val));
  })
  // select all text, hidden, checkboxes, textarea, and select items inside form_id
  var $items = jQuery("#" + form_id + " input").add("#" + form_id + " textarea").add("#" + form_id + " select");
  if ($items.length < 1) {
   alert_event("the form " + form_id + " contains no input elements");
   request["Error"] = "no input elements in form " + form_id;
   return (request);
  }
  for (var i = 0; i < $items.length; i++) {
   var $obj = jQuery($items[i]);
   if ($obj.length > 0) {
    var func_name = $obj.attr("data-validate");
    if ((typeof func_name === "string") && (func_name.length > 2)) {
     try {
      var func = eval(func_name);
     } catch (ex) {
      return (alert_event("Missing javascript function " + func_name));
     }
     if (jQuery.isFunction(func)) {
      var is_valid = func.apply($obj[0]);
      if (!is_valid) {
       var message = $obj.attr("data-message");
       if ((typeof message != "string") || (message.length < 1)) {
        message = $obj.attr("id") + " is not valid. Please try again.";
       }
       alert_event(message);
       request["Error"] = $obj.attr("name") + " " + message;
       return (request);
      }
     }
    }
    var item_type = $obj.attr("type");
    var param_name = $obj.attr("param");
    if ((typeof param_name != "string") || (param_name.length < 2)) {
     param_name = $obj.attr("data-parameter");
    }
    if ((typeof param_name != "string") || (param_name.length < 2)) {
     param_name = $obj.attr("name");
    }
    if ((typeof param_name != "string") || (param_name.length < 2)) {
     param_name = $obj.attr("id");
    }
    var template_name = $obj.attr("data-template");
    if (typeof template_name === "string") {
     templates[param_name] = template_name;
    }
    var val = cast_value($obj.val(), $obj.attr("data-type"));
    if (typeof val === "string") {
     if (item_type === "checkbox") {
       if ($obj.is(":checked")) {
        val = [ jQuery.trim(val) ];
        if (jQuery.isArray(request[param_name])) {
          val = val.concat(request[param_name]);
        }
        request[param_name] = val;
       }
     } else {
       request[param_name] = jQuery.trim(val);
     }
    } else {
     if ((typeof val === "number") && (isNaN(val))) {
      var message = "The " + $obj.attr("name") + " must be a number";
      alert_event(message);
      request["Error"] = $obj.attr("name") + " " + message;
      return (request);
     }
     request[param_name] = val;
    }
   }
  }
  return (set_template_values(request, templates));
 };

 
 
 //
 // Replace the string values in request using a set of template values
 // If:
 //  request["Template"] = "{One} and {Two} and {Three}"
 //  request["One"]      = "X"
 //  request["Two"]      = "Y"
 //  request["Three"]    = "Z"
 //  templates["Name"]   = "Template"
 // Then:
 //  request["Name"]     = "X and Y and Z"
 //

 function set_template_values(request, templates) {
  if (typeof request != "object") return request;
  if (typeof templates != "object") return request;
  var array_values = [];
  for (var param in templates) {
   if (request.hasOwnProperty(templates[param])) {
    var template = request[templates[param]];
    var template_value = template;
    if (typeof template === "string") {
     for (var key in request) {
      if (typeof request[key] === "string") {
       if ((request[key].indexOf("{") < 0) && (template.indexOf("{" + key + "}") >= 0)) {
        // replace "{key}" with request[key] in template
        template_value = template_value.replace(new RegExp("{" + key + "}", "gm"), request[key]);
       }
      } else if (jQuery.isArray(request[key]) && (template.indexOf("{" + key + "}") >= 0)) {
       // create an array of size request[key] and replace "{key}" with each request[key] value in each item
       array_values.push({
        "param": param,
        "template": template,
        "key": key,
        "values": request[key]
       });
      }
     }
     request[param] = template_value;
    }
   }
  }
  return explode_template_values(request, array_values);
 };
 // array_values = [ {"param":param,"template":template,"key":key,"values":request[key]} ];

 function explode_template_values(request, array_values) {
  if (!jQuery.isArray(array_values)) return request;
  if (array_values.length < 1) return request;
  for (var i = 0; i < array_values.length; i++) {
   var value = array_values[i]; // replacement specs
   var param = value.param; // parameter to set
   var template = value.template; // template string
   var key = value.key; // key to replace in template
   var values = value.values; // array of values
   var template_values = [];
   for (j = 0; j < values.length; j++) {
    template_values.push(template);
   }
   for (j = 0; j < template_values.length; j++) {
    // replace "{key}" with request[key] in template_values[i]
    template_values[j] = template_values[j].replace(new RegExp("{" + key + "}", "gm"), values[j]);
    for (var other_key in request) {
     if (typeof request[other_key] === "string") {
      if ((request[other_key].indexOf("{") < 0) && (template_values[j].indexOf("{" + other_key + "}") >= 0)) {
       // replace "{other_key}" with request[other_key] in template_values[i]
       template_values[j] = template_values[j].replace(new RegExp("{" + other_key + "}", "gm"), request[other_key]);
      }
     }
    }
   }
   // request[param] is an array
   request[param] = template_values;
  }
  return request;
 };
 // modal prompt dialog
 var mprompt_dialog_html = "none";

 function show_mprompt_dialog(prompt_line_1, prompt_line_2, input_value, on_success, on_cancel, validator_name) {
  if (mprompt_dialog_html === "none") mprompt_dialog_html = trim_string(jQuery("#mprompt_dialog_container").html());
  var dialog = jQuery("#mprompt_dialog");
  if (dialog.length < 1) {
   dialog = jQuery(mprompt_dialog_html);
  }
  if (dialog.length < 1) {
   return (alert_event("Cannot find html element mprompt_dialog"));
  }
  if (!jQuery.isFunction(on_success)) {
   return (alert_event("show_mprompt_dialog: missing input on_success event handler function."));
  }
  jQuery("#mprompt_line_1").html(prompt_line_1);
  jQuery("#mprompt_line_2").html(prompt_line_2);
  jQuery("#mprompt_input_text").val(input_value);
  jQuery("#mprompt_input_text").attr("onvalidate", "validate_plan_name").attr("disabled", false).focus();
  if (validator_name & (typeof validator_name === "string")) {
   jQuery("#mprompt_input_text").attr("onvalidate", validator_name);
  }
  jQuery("#mprompt_ok_button").unbind("click");
  jQuery("#mprompt_ok_button").click(function() {
   var r = validate_request("mprompt_form");
   if ((typeof r === "object") & (r.hasOwnProperty("NewPlanName")) & (!r.hasOwnProperty("Error"))) {
    jQuery.unblockUI();
    // jQuery("#mprompt_dialog").hide();
    on_success.apply(r);
   };
  });
  jQuery("#mprompt_cancel_button").unbind("click");
  jQuery("#mprompt_cancel_button").click(function() { /*jQuery("#mprompt_dialog").hide();*/
   jQuery.unblockUI();
   on_cancel.apply(dialog[0]);
  }); /* jQuery("#mprompt_dialog").show(); */
  jQuery.blockUI({
   centerX: false,
   centerY: false,
   css: {
    top: '150px',
    left: '200px'
   },
   message: dialog
  });
 };


 function resize_report_window(e, ui, stop) {
  if (ui.helper) {
   var winHeight = ui.size.height;
   var winWidth = ui.size.width;
   jQuery('#reportWindow').css("height", winHeight);
   jQuery('#reportWindow').css("width", winWidth);
   var ttlHeight = jQuery("#reportWindow .title_bar:first").css("height");
   jQuery('#report_container').css("height", parseInt(winHeight) - (ttlHeight === undefined ? 15 : parseInt(ttlHeight)));
   jQuery('#report_container').css("width", parseInt(winWidth));
  }
  if (stop) {
   // refresh window
  }
 };

 function load_report_window() {
  jQuery("#report_title").html("My Report Title Yes!");
  jQuery.get("/TempMapFiles/something.html", null, show_report_window, "html");
 }

 function show_report_window(html_content, text_status, request_obj) {
  jQuery("#report_table").html(html_content);
  jQuery("#reportWindow").css("height", 425);
  jQuery("#reportWindow").css("width", 800);
  jQuery("#report_container").css("height", 428);
  jQuery("#report_container").css("width", 805);
  jQuery("#reportWindow").css("z-index", 29999);
  jQuery("#reportWindow").show();
 };

 function show_popup_window(window_url) {
  if (typeof window_url != "string") {
   window_url = "help/Search.html";
   if (window.location.href.indexOf("ViewMap.aspx") >= 0) window_url = "help/Navigate.html";
  }
  var help_window = new caliper.PopupWindow(window_url);
  return false;
 };

 function show_inline_window(window_title, window_url) {
  if (typeof window_title != "string") window_title = "Contact Information";
  if (typeof window_url != "string") window_url = "help/Contact2.html";
  // var contact_window = new caliper.PopupWindow("help/Contact.html");
  jQuery("#report_title").html(window_title);
  jQuery.get(window_url, null, show_report_window, "html");
 };