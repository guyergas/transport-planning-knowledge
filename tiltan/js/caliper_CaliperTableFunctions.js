/***
 * Format a number with a formatting string
 "12,345", "<,*>"
 "12,345.1", "<,*.0>"
 "12,345.12", "<,*.00>"
 "12,345.123", "<,*.000>"
 "12,345.1234", "<,*.0000>"
 "12,345.12345", "<,*.00000>"
 "*.*", "<*.*>"
 "$12,345", "$<,*>"
 "$12,345.12", "$<,*.00>"
 "�12,345", "�<,*>"
 "�12,345.12", "�<,*.00>"
 "�12,345", "�<,*>"
 "�12,345.12", "�<,*.00>"
 "�12,345", "�<,*>"
 "�12,345.12", "�<,*.00>"
 "12%", "<*%>"
 "12.3%", "<*.0%>"
 "12.34%", "<*.00%>"
 "12.345%", "<*.000%>"
 "1.*e*", "<*.*e*>"
 "1e001", "<*e000>"
 "1.2e001", "<*.0e000>"
 "1.23e001", "<*.00e000>"
 "1.234e001", "<*.000e000>"
 "1.2345e001", "<*.0000e000>"
 "ZIP Code", "<00000>"
 "ZIP Code 3", "<000>"
 "000000", "<000000>"
 "pre12345.00post", "pre<*.00>post"
 "12345%", "<*>%"
 ***/
Number.prototype.format = function (fmt) {
    var dollar = false;
    var comma = false;
    var swap_comma_w_period = false;
    var exp = false;
    var exp_cap = false;
    var percent = false;
    var left_all = false;
    var right_all = false;
    var exp_all = false;

    var left_req = 0;     // required digits left of decimal
    var left_opt = 0;     // optional digits
    var right_req = 0;    // right of decimal
    var right_opt = 0;
    var exp_req = 0;      // in exponent
    var exp_opt = 0;

    var negative = false;
    var num_left = 0;     // digits in the number left of the decimal
    var num_right = 0;    // right of the decimal

    var exponent = 0;     // exponent;
    var exp_neg = false;
    var exp_digits = 0;   // digits in exponent

    var whole = 0;
    var remainder = 0.;

    var d_left, d_right, d_exp, len, i, n_significant;
    var d;

    var p, prefix;
    var c, p, prefix, suffix, str, buf, format;

    // Check for null format or missing value
    if (typeof fmt != "string")
        return ""; // sanity check

    var num = this;

    // Analyze copied format string

    // Slice off any suffix, prefix (after saving input string!)
    if ((p = fmt.indexOf('<')) >= 0) {
        prefix = fmt.substr(0, p);
        fmt = fmt.substr(p + 1);
    }

    if ((p = fmt.indexOf('>')) >= 0) {
        suffix = fmt.substr(p + 1);
        fmt = fmt.substr(0, p);
    }

    // For backward compatibility, retain detection of dollar sign
    // in format string, but only use if no prefix
    if (fmt.indexOf('$') >= 0) dollar = true;
    if (fmt.indexOf(',') >= 0) comma = true;
    if (fmt.indexOf('i') >= 0) swap_comma_w_period = true;
    if (fmt.indexOf('e') >= 0) exp = true;
    if (fmt.indexOf('E') >= 0) {
        exp = true;
        exp_cap = true;
    }
    if (fmt.indexOf('%') >= 0) percent = true;

    // Digits left of the decimal
    p = fmt.indexOf('.');
    if (p < 0) p = fmt.indexOf('e');
    if (p < 0) p = fmt.indexOf('E');
    if (p < 0) p = fmt.length;      // end of format string

    for (c = 0; c < p; c++) {
        if (fmt.charAt(c) === '0') left_req++;
        if (fmt.charAt(c) === '#') left_opt++;
        if (fmt.charAt(c) === '*') left_all = true;
    }

    // Digits right of the decimal
    c = fmt.indexOf('.');
    if (c >= 0) {
        p = fmt.indexOf('e');
        if (p < 0) p = fmt.indexOf('E');
        if (p < 0) p = fmt.length;

        for (; c < p; c++) {
            if (fmt.charAt(c) === '0') right_req++;
            if (fmt.charAt(c) === '#') right_opt++;
            if (fmt.charAt(c) === '*') right_all = true;
        }
    }

    // Digits in the exponent
    c = fmt.indexOf('e');
    if (c < 0) c = fmt.indexOf('E');
    if (c >= 0) {
        p = fmt.length;
        for (; c < p; c++) {
            if (fmt.charAt(c) === '0') exp_req++;
            if (fmt.charAt(c) === '#') exp_opt++;
            if (fmt.charAt(c) === '*') exp_all = true;
        }
    }

    // Analyze the input number
    if (percent)
        num *= 100.;

    if (num < 0.) {
        negative = true;
        num *= -1.0;
    }

    function log10(n) {
        var l = 0;
        if (n === Infinity) return 1;
        if (n === -Infinity) return 1;
        while ((n >= 10) && (n <= 999999999)) {
            l++;
            n /= 10.0;
        }
        return l;
    }

    if (exp) {
        // If using exponential notation, compute the exponent
        // and treat the number as between 1.0 and 10.0.
        if (num === 0) exponent = 0;
        else          exponent = Math.floor(log10(num));
        num = num / Math.pow(10, exponent);

        if (exponent < 0) {
            exp_neg = true;
            exponent *= -1;
        }
        if (exponent === 0) exp_digits = 1;
        else               exp_digits = Math.floor(log10(exponent));
    }

    if (num === 0.) num_left = 1;
    else           num_left = Math.max(Math.floor(log10(num)) + 1, 0);

    if (num >= 0) {
        whole = Math.floor(num);
        remainder = num - whole;
    }
    else {
        whole = Math.ceil(num);
        remainder = num - whole;
    }

    if (remainder > 0.) {
        // Figure out how many digits to the right of the decimal pt.
        // A double really has only 17 (or so) significant digits
        n_significant = 16;   // 16 means sprintf will round the last one for us!
        if (whole > 0) {
            // decrease to account for significant digits to the left of decimal pt.
            n_significant -= num_left;
        }
        else {
            // no significant digits to the left of decimal
            // also account for leading zeros to the right of decimal
            n_significant += -log10(remainder);
        }
        if (!right_all)
        // the caller doesn't really want all of them
            n_significant = Math.min(n_significant, right_req + right_opt);

        for (num_right = 1; num_right < n_significant; num_right++) {
            d = remainder * Math.pow(10, num_right);
            if (d === Math.floor(d)) break;
        }
    }

    // Always put the leading zero in, since printf appears to want do
    // so whether you ask for it or not.
    if (num_left === 0) num_left = 1;

    // Compute number of digits in each position
    d_left = Math.max(left_req, num_left);
    if (!left_all) d_left = Math.min(left_req + left_opt, d_left);

    d_right = Math.max(right_req, num_right);
    if (!right_all) d_right = Math.min(right_req + right_opt, d_right);

    d_exp = Math.max(exp_req, exp_digits);
    if (!exp_all) d_exp = Math.min(exp_req + exp_opt, d_exp);

    // Compute length of string
    len = d_left + d_right;
    if (d_right > 0) len += 1;  // for decimal
    if (exp) len += d_exp + 2;  // for E+
//    if (dollar) len += 1;
    if (negative) len += 1;
    if (percent) len += 1;
    if (comma && whole != 0.) len += Math.floor(log10(whole + 1) / 3.0);

    if (prefix) len += prefix.length;
    if (suffix) len += suffix.length;

    // Check for overflow
    if (!left_all && num_left > left_req + left_opt) {
        // If overflowing, make sure not to return more #'s than
        // the format specified as allowable digits, since the
        // whole point of detecting overflow is *not* to overflow
        // the caller's buffer.
        for (c = 0; c < left_req + left_opt; c++)
            str += '#';

        return str;
    }

    // Fill in numbers
    if (d_right === 0) {
        str = Math.floor(num).toString();
        while (str.length < d_left)
            str = '0' + str;
    }
    else {
        str = num.toFixed(d_right);
        while (str.length < d_left + d_right + 1)
            str = '0' + str;
    }


    // Strip off unwanted zeros

    if (d_right > 0 && !exp) {
        for (i = str.length - 1; i > d_left + right_req; i--)
            if (str.charAt(i) != '0') break;
        if (i < str.length - 1)
            str = str.substr(0, i + 1);
        if (right_req === 0 && str.charAt(i) === '.')
            str = str.substr(0, i);
    }

    // Add commas
    if (comma) {
        p = str.indexOf('.');
        if (p < 0) p = str.length;
        for (p -= 3; p > 0; p -= 3) {
            buf = str.substr(0, p);
            buf += ',';
            buf += str.substr(p);
            str = buf;
        }
    }

    // Add dollar sign
    if (dollar && prefix === undefined)
        str = '$' + str;

    // Add minus sign
    if (negative)
        str = '-' + str;

    // Add exponent
    if (exp) {
        if (exp_cap) str += "E";
        else         str += "e";

        if (exp_neg) str += "-";
        else         str += "+";

        buf = exponent.toString();
        while (buf.length < d_exp)
            buf = '0' + buf;
        str += buf;
    }

    // Add percent
    if (percent)
        str += "%";

    if (swap_comma_w_period) {
        var dec_pos = str.indexOf('.');
        str = str.replace(',', '.');
        if (dec_pos >= 0)
            str = str.substr(0, dec_pos - 1) + "," + str.substr(dec_pos + 1);
    }

    if (prefix)
        str = prefix + str;

    if (suffix)
        str += suffix;

    return str;
}

caliper.tables = {};
/**
 * Filter all the rows marked with data-value=input_elem.val
 * The rows must have the following format: <tr data-value='some value' class='filtered'></tr>
 * @param input_elem HTML text input
 */
caliper.tables.filter_table = function (input_elem) {
    var jtable = jQuery(jQuery(input_elem).attr("data-table"));
    if (jtable.length < 1) {
        return alert_event("caliper.tables.filter_table error: cannot find HTML table " + jQuery(input_elem), attr("data-table"));
    }
    var filter_text = jQuery(input_elem).val();
    if ((typeof filter_text != "string") || filter_text.length < 2 || filter_text == "" || filter_text == " ") {
        jQuery("tr.filtered", jtable).show();
    } else {
        filter_text = trim_string(filter_text.toLowerCase()).replace(" ", "_");
        var jrows = jQuery("tr.filtered[data-value*=" + filter_text + "]", jtable);
        if (jrows.length >= 1) {
            jQuery("tr.filtered", jtable).hide();
            jrows.show();
        } else {
            jQuery("tr.filtered", jtable).show();
        }
    }
    write_log("filter_table " + filter_text);
};
/**
 * Returns an HTML table string from input response.Landmarks
 *
 * @param {Object} options
 *        options.data: response.Data object
 *            response.Data.Columns: array of column specs: [ "field_name" , "Integer|Real|String" , length , ... ]
 *            response.Data.Rows: array of data values
 *            response.Data.Sets: array of sample values stored in Field
 *            response.Data.Field: type field name
 *            response.Data.CountField: count field name
 *        options.display_columns: {{"input_field","display_name"}}
 *        options.section_columns: ["From","To"]
 *        options.element_id: "table element id"
 *        options.class_name: "table css class name"
 *        options.filter: true if add a filter to the response.Landmarks.Field column
 *
 * @return {String} html table string.
 */
caliper.tables.get_count_table = function (options) {
    var response = options["data"];
    var hide_columns = [];
    var element_id = options["element_id"];
    var class_name = options["class_name"];
    if (typeof response != "object") return null;
    var type_field = typeof response["Field"] == "string" ? response["Field"] : "[Landmark Type]";
    var count_field = typeof response["CountField"] == "string" ? response["CountField"] : "Count";
    var display_columns = options["display_columns"]; // a collection of {"input_field_name","display name"}
    var section_columns = jQuery.isArray(options["section_columns"]) ? options["section_columns"] : [ "From" , "To"];
    if (!jQuery.isArray(response.Columns)) return null;
    if (!jQuery.isArray(response.Rows)) return null;
    if ((typeof display_columns == "undefined") || (typeof display_columns != "object")) display_columns = null; // show all columns
    if (typeof element_id !== "string") element_id = "map_table_1";
    if (typeof class_name !== "string") class_name = "count_table";
    var table = "<table id='" + element_id + "' class='" + class_name + "'>";
    // head
    var c = 0;
    var column_specs = response.Columns;
    var column_names = [];
    var column_types = [];
    var type_column_idx = -1;
    var count_column_idx = -1;
    for (c = 0; c < column_specs.length; c++) {
        column_names[c] = column_specs[c][0];
        column_types[c] = column_specs[c][1];
        if (column_names[c] == type_field) type_column_idx = c;
        if (column_names[c] == count_field) count_column_idx = c;
    }
    ;
    table += "<thead><tr>";
    for (c = 0; c < column_names.length; c++) {
        if ((display_columns === null) || (display_columns.hasOwnProperty(column_names[c]))) {
            var display_name = column_names[c].replace("[", "").replace("]", "").replace("_", " ").replace("-", " ").replace("_", " ").replace("_", " ");
            if (display_columns.hasOwnProperty(column_names[c])) {
                display_name = display_columns[column_names[c]];
            }
            table += "<th class='theader'>" + display_name + "</th>";
        } else {
            hide_columns.push(column_names[c]);
        }
    }
    table += "</tr></thead>";
    // body
    var r = 0;
    var val = null;
    table += "<tbody>";
    var row_style = "roweven";
    var row_section_name = "";
    var last_section_name = "";
    var row_type_name = "";
    if (options["filter"]) {
        var tr_filter = "<tr class='rowfilter'>";
        for (c = 0; c < column_names.length; c++) {
            if ((display_columns === null) || (display_columns.hasOwnProperty(column_names[c]))) {
                if (c == type_column_idx) {
                    tr_filter += "<td><input type='text' id='filter_table' data-table='#" + element_id + "' onkeydown='caliper.tables.filter_table(this)'></td>"
                } else {
                    tr_filter += "<td>&nbsp;</td>"
                }
            }
        }
        tr_filter += "</tr>";
        table += tr_filter;
    }
    for (r = 0; r < response.Rows.length; r++) {
        row = response.Rows[r];
        row_type_name = "";
        row_section_name = "";
        var tr_section = "<tr class='rowsection'>";
        var tr = "<tr data-row='" + String(r) + "' data-value='{row_type_name}' class='{row_class_name} filtered' >";
        // row_style = (row_style == "roweven") ? "rowodd" : "roweven";
        var row_class_name = row_style;
        for (c = 0; c < row.length; c++) {
            if ((c < column_names.length) && jQuery.inArray(column_names[c], hide_columns) < 0) {
                val = row[c];
                if (column_names[c] == type_field) {
                    row_type_name = String(val);
                    if (display_columns.hasOwnProperty(row_type_name)) {
                        row_type_name = display_columns[row_type_name];
                    }
                }
                if (jQuery.inArray(column_names[c], section_columns) >= 0) {
                    // fill section row
                    row_section_name += ".".concat(String(val));
                    tr_section += "<td class='tnumber'>" + String(column_names[c]).toLowerCase() + " " + format_integer(val) + "</td>";
                    tr += "<td class='tnumber'>&nbsp;</td>";
                } else {
                    // fill data row
                    tr_section += "<td class='tnumber'>&nbsp;</td>";
                    if ((typeof val == "number") && !isNaN(val)) {
                        tr += "<td class='tnumber'>" + format_integer(val) + "</td>"; // hack - we force all numbers to be integer for now
                    } else {
                        var display_value = String(val).replace("[", "").replace("]", "").replace("_", " ").replace("-", " ").replace("_", " ").replace("_", " ");
                        if (display_columns.hasOwnProperty(String(val))) {
                            display_value = display_columns[String(val)];
                        }
                        tr += "<td class='tstring'>" + display_value + "</td>";
                    }
                }
            }
        }
        tr = tr.replace("{row_type_name}", row_type_name.toLowerCase().replace(" ", "_")).replace("{row_class_name}", row_class_name).concat("</tr>");
        tr_section += "</tr>";
        if (last_section_name != row_section_name) {
            // Add tr_section divider
            last_section_name = row_section_name;
            table += tr_section;
        }
        table += tr;
    }
    ;
    table += "</tbody></table>";
    return (table);
};

/**
 * Returns an HTML table string combining two or more input response tables, and a title for the table
 * @param {Object} options
 *        options.data.time_limit: 30
 *        options.data.query_text: "30 Minutes"
 *        options.data.responses: array of two or more response objects (one per map)
 *            response.Data object
 *            response.Data.Columns: array of column specs: [ "field_name" , "Integer|Real|String" , length , ... ]
 *            response.Data.Rows: array of data values
 *            response.Data.Sets: array of sample values stored in Field
 *            response.Data.Field: type field name
 *            response.Data.CountField: count field name
 *        options.display_columns: {{"input_field","display_name"},{"input_field|average","display_name"}}
 *        options.section_columns: ["From","To"]
 *        options.element_id: "outer table element id"
 *        options.class_name: "outer table css class name"
 *        options.filter: true if add a filter to the response.Landmarks.Field column
 *
 * @return {String[]} [0]: a title for the side-by-side table
 *					  [1]: an html table string containing the side-by-side tables
 */
caliper.tables.get_side_by_side_table = function(options) {
    var element_id = options["element_id"] ? options["element_id"] : "map_table_1";
    var time_limit = options.data.time_limit;
    var time_title = options.data.query_text;
    var responses  = options.data.responses;
    var hide_columns = [];
    var element_id = arguments[0]["element_id"];
    var class_name = arguments[0]["class_name"];
    var type_field = (_.isObject(responses[0]["Data"]) && (typeof responses[0]["Data"]["Field"] == "string")) ? responses[0]["Data"]["Field"] : "[Landmark Type]";
    var count_field = (_.isObject(responses[0]["Data"]) && (typeof responses[0]["Data"]["CountField"] == "string")) ? responses[0]["Data"]["CountField"] : "Count";
    var display_columns = options["display_columns"]; // a collection of {"input_field_name","display name"}
    var section_columns = jQuery.isArray(options["section_columns"]) ? options["section_columns"] : [ "From" , "To"];

	if ((typeof display_columns == "undefined") || (typeof display_columns != "object")) display_columns = null; // show all columns
    if (typeof element_id !== "string") element_id = "map_table_1";
    if (typeof class_name !== "string") class_name = "count_table";
	var table = "<table id='" + element_id + "' class='" + class_name + "'>";
	var colHeaders = []; //map titles, to be edited below to create column headers

    var compute_overall = function(name,sum,items) {
        if (display_columns.hasOwnProperty(name+"|average")) {
            if (sum>0 && items>0) {
                return Math.round(sum/items);
            }
            return;
        }
        var operations = ["dominant","max", "min","stddev"];
        for (var n=0;n<operations.length;n++) {
            if (display_columns.hasOwnProperty(name+"|"+operations[n])) {
                return;
            }
        }
        return sum;
    };



    var rowLbl = [];	//category names, used to key rows in case some categories aren't present in all time bands (grows dynamically)
    var colLbl = [];	//band names
    var cells = [];	    // 2d array of cell values, keyed by row and column labels
    var counts = [];    // 2d array of cell counts, keyes by row and column labels

    // head
		
	var c = 0;
	var column_names = [];
	var column_types = [];
	var type_column_idx = -1;
	var count_column_idx = -1;

    // body

	var r = 0;
	var val = null;
	var row_style = "roweven";
	var row_section_name = "";
	var last_section_name = "";
	var row_type_names = [];
	var row_class_names = [];
	var some_data = false;

	for (var i = 0; i < responses.length; i++) { //iterate over input maps

		colHeaders[i] = responses[i]["Long Map Title"];

		var data = responses[i].Data || {};
//		var map_title = responses[i]["Long Map Title"];
		var rows = data["Rows"] || [];
		var columns = data["Columns"] || [];

		for (c = 0; c < columns.length; c++) {
			column_names[c] = data.Columns[c][0];
			column_types[c] = data.Columns[c][1];
			if (column_names[c] == type_field) type_column_idx = c;
			if (column_names[c] == count_field) count_column_idx = c;
		}
	  
		for (c = 0; c < column_names.length; c++) {
			if ((display_columns !== null) && (!display_columns.hasOwnProperty(column_names[c]))) {
				hide_columns.push(column_names[c]);
			}
		}

		rowLoop:
		for (r = 0; r < rows.length; r++) {	//iterate over travel bands
//			row = responses[i].Rows[r];
			row_type_names[r] = "";
//			row_section_name = "";
			var tr = "<tr data-row='" + String(r) + "' data-value='{row_type_name}' class='{row_class_name} filtered' >";
			row_style = (row_style == "roweven") ? "rowodd" : "roweven";
			row_class_names[r] = row_style;

			var rowIdx = -1;
			var colIdx = -1;

			for (c = 0; c < rows[r].length; c++) {		//iterate over travel-bands' fields
				if ((c < column_names.length) && jQuery.inArray(column_names[c], hide_columns) < 0) {
					val = rows[r][c];
					if (column_names[c] == type_field) {
						row_type_names[r] = String(val);
						if (display_columns.hasOwnProperty(row_type_names[r])) {
							row_type_names[r] = display_columns[row_type_names[r]];
						}
					}

					//replace: instead of using from and to as headers, ignore from, and simply test whether to is <= the specified max.
					//if true, keep on so we can sum. otherwise continue.
					if (jQuery.inArray(column_names[c], section_columns) >= 0) {
						var lbl = String(column_names[c]).toLowerCase();
						if (lbl === "to" && val > time_limit) {
							
							//beyond time limit: don't count
							continue rowLoop;
						}
						var b = ""; //this is ridiculous but if I don't put a statement after the previous "if," and if 
									//and if the expression is false, control flows to the "continue" statement INSIDE
									//the if statement!!!
					} else {

                        some_data = true;
						// fill data cell
						if ((typeof val == "number") && !isNaN(val)) {
							
							//if cell is null, initialize to zero
							if (isNaN(cells[rowIdx][i])) {
								cells[rowIdx][i] = 0;
                                counts[rowIdx][i] = 0;
							}

							cells[rowIdx][i] += val;
	                        counts[rowIdx][i] += 1;

						} else { //add label if necessary
							var display_value = String(val).replace("[", "").replace("]", "").replace("_", " ").replace("-", " ").replace("_", " ").replace("_", " ");
							if (display_columns.hasOwnProperty(String(val))) {
								display_value = display_columns[String(val)];
							}

							//find the row index for the current category (adding the category first if necessary)
							rowIdx = jQuery.inArray(display_value, rowLbl);
							if (rowIdx < 0 && display_value !== "null") {
								rowLbl.push(display_value);
								rowIdx = jQuery.inArray(display_value, rowLbl);
								cells[rowIdx] = [];	//create row array if it doesn't exist yet
                                counts[rowIdx] = [];
							}
						}
					}
				}
			}
		}
    }

	/* build header row */

	var title = "";
	var head = "<thead><tr><th></th>";
	var locs = [];
	var modes = [];
	var dirs = [];
	var locsDiffer = false;		//whether any of the locations differ from one another
	var modesDiffer = false;	//whether any of the modes differ from one another
	var dirsDiffer = false;		//whether there is a mix of directions ("from" and "to")

	//first iteration: record locations and modes; determine whether they differ
	for (i = 0; i < colHeaders.length; i++) {
		var toIdx = colHeaders[i].indexOf("to");
		var byIdx = colHeaders[i].indexOf("by");
		if (toIdx >= 0) {
			dirs[i] = "to ";
			locs[i] = colHeaders[i].substring(toIdx + 3, byIdx - 1);
		} else {
			dirs[i] = "from ";
			locs[i] = colHeaders[i].substring(colHeaders[i].indexOf("from") + 5, byIdx - 1);
		}
		modes[i] = colHeaders[i].substring(byIdx + 3, colHeaders[i].length);
		if (i > 0) {
			if (locs[i] !== locs[i - 1]) {
				locsDiffer = true;
			}
			if (modes[i] !== modes[i - 1]) {
				modesDiffer = true;
			}
			if (dirs[i] !== dirs[i - 1]) {
				dirsDiffer = true;
			}
		}
	}

	//now that we know which components differ, re-iterate to build the headers
	for (i = 0; i < colHeaders.length; i++) {
		head += "<th class='theader'>" +
				(dirsDiffer ? dirs[i] : "") +
				(dirsDiffer && modesDiffer && !locsDiffer ? "; " : "") +
				(locsDiffer ? locs[i] : "") +
				(locsDiffer && modesDiffer ? "<br>by " : "") +
				(modesDiffer ? modes[i] : "") + "</th>";
	}

	//using similar logit to the column headers, build the table title
	title = time_title +
			(dirsDiffer ? ": " : (" " + dirs[0])) +
			(!dirsDiffer && !modesDiffer && locsDiffer ? "location by " : "") +
			(locsDiffer ? "" : locs[0]) +
			(!locsDiffer && !modesDiffer ?  " by " : "") +
			(modesDiffer ? "" : modes[0]);

    table += head + "</tr></thead>";

    /* populate body cells */

    table += "<tbody>";

    for (r = 0; r < cells.length; r++) {
        var rowStr = "<tr data-row='" + r + "' data-value='{row_type_name}' class='{row_class_name} filtered'><td class='tstring dontWrap'>" + rowLbl[r] + "</td>";
        for (c = 0; c < cells[0].length; c++) {
            if (cells[r][c] + "" === "undefined") {
                rowStr += "<td class='tnumber'>&mdash;</td>";
                //	if (typeof cells[r][c] in window) { //test for undefined
            } else {
                rowStr += "<td class='tnumber'>" + format_integer(compute_overall(rowLbl[r],cells[r][c],counts[r][c])) + "</td>"; // hack - we force all numbers to be integer for now
            }
            //	alert("r/c" + r + ", " + c);
        }
        //append row total
        rowStr = rowStr.replace("{row_type_name}", row_type_names[r].toLowerCase().replace(" ", "_")).replace("{row_class_name}", row_class_names[r]).concat("</tr>");
        table += rowStr + "</tr>";

    }
    table += "</tbody></table>";
    if ((! _.isArray(cells)) || (cells.length<1) || (! some_data)) {
        table += "<br/><p style='text-align: center'>There is no data to compare.</p>";
    }
	var retVal = [];
	retVal[0] = title;
	retVal[1] = table;
    return retVal;
}

/**
 * Returns an HTML table string from input response.Data, with the rows
 * and columns transposed. Copied and modified from get_count_table. -JG
 *
 * @param {Object} options
 *        options.data: response.Data object
 *            response.Data.Columns: array of column specs: [ "field_name" , "Integer|Real|String" , length , ... ]
 *            response.Data.Rows: array of data values
 *            response.Data.Sets: array of sample values stored in Field
 *            response.Data.Field: type field name
 *            response.Data.CountField: count field name
 *        options.display_columns: {{"input_field","display_name"},{"input_field|average","display_name"}}
 *        options.section_columns: ["From","To"]
 *        options.element_id: "table element id"
 *        options.class_name: "table css class name"
 *        options.filter: true if add a filter to the response.Landmarks.Field column
 *
 * @return {String} html table string.
 */
caliper.tables.get_transposed_table = function (options) {
    var response = options["data"];
    var hide_columns = [];
    var element_id = options["element_id"];
    var class_name = options["class_name"];
    if (typeof response != "object") return null;
    var type_field = typeof response["Field"] == "string" ? response["Field"] : "[Landmark Type]";
    var count_field = typeof response["CountField"] == "string" ? response["CountField"] : "Count";
    var display_columns = options["display_columns"]; // a collection of {"input_field_name","display name"},{"input_field_name|operation","display name"}
    var section_columns = jQuery.isArray(options["section_columns"]) ? options["section_columns"] : [ "From" , "To"];
    if (!jQuery.isArray(response.Columns)) return null;
    if (!jQuery.isArray(response.Rows)) return null;
    if ((typeof display_columns == "undefined") || (typeof display_columns != "object")) display_columns = null; // show all columns
    if (typeof element_id !== "string") element_id = "map_table_1";
    if (typeof class_name !== "string") class_name = "count_table";
    var table = "<table id='" + element_id + "' class='" + class_name + "'>";
    var head = "";

    var rowLbl = [];	//category names, used to key rows in case some categories aren't present in all time bands (grows dynamically)
    var colLbl = [];	//band names
    var cells = [];	// 2d array of cell values, keyed by row and column labels

    // head
    var c = 0;
    var column_specs = response.Columns;
    var column_names = [];
    var column_types = [];
    var type_column_idx = -1;
    var count_column_idx = -1;
    for (c = 0; c < column_specs.length; c++) {
        column_names[c] = column_specs[c][0];
        column_types[c] = column_specs[c][1];
        if (column_names[c] == type_field) type_column_idx = c;
        if (column_names[c] == count_field) count_column_idx = c;
    }
    head += "<thead><tr><th class='theader'>Minutes</th>";
    for (c = 0; c < column_names.length; c++) {
        if ((display_columns !== null) && (!display_columns.hasOwnProperty(column_names[c]))) {
            hide_columns.push(column_names[c]);
        }
    }

    // body
    var r = 0;
    var val = null;
    var row_style = "roweven";
    var row_section_name = "";
    var last_section_name = "";
    var row_type_names = [];
    var row_class_names = [];
    var compute_overall = function(name,sum,items) {
        if (display_columns.hasOwnProperty(name+"|average")) {
            if (sum>0 && items>0) {
                return Math.round(sum/items);
            }
            return;
        }
        var operations = ["dominant","max", "min","stddev"];
        for (var n=0;n<operations.length;n++) {
            if (display_columns.hasOwnProperty(name+"|"+operations[n])) {
                return;
            }
        }
        return sum;
    };

    for (r = 0; r < response.Rows.length; r++) {
        row = response.Rows[r];
        row_type_names[r] = "";
        row_section_name = "";
        var colHeader = "";
        var tr = "<tr data-row='" + String(r) + "' data-value='{row_type_name}' class='{row_class_name} filtered' >";
        row_style = (row_style == "roweven") ? "rowodd" : "roweven";
        row_class_names[r] = row_style;

        var rowIdx = -1;
        var colIdx = -1;

		for (c = 0; c < row.length; c++) {
            if ((c < column_names.length) && jQuery.inArray(column_names[c], hide_columns) < 0) {
                val = row[c];
                if (column_names[c] == type_field) {
                    row_type_names[r] = String(val);
                    if (display_columns.hasOwnProperty(row_type_names[r])) {
                        row_type_names[r] = display_columns[row_type_names[r]];
                    }
                }
                if (jQuery.inArray(column_names[c], section_columns) >= 0) {
                    // fill header cell
                    row_section_name += ".".concat(String(val));
                    var lbl = String(column_names[c]).toLowerCase();
                    if (lbl === "from") {
                        colHeader += "<th class='" + "nowrap"/*"theader"*/ + "'>&nbsp;&nbsp;&nbsp;" + /*String(column_names[c]).toLowerCase() + " " + */ format_integer(val) + "&ndash;" /*"</th>"*/;
                    } else {
                        colHeader += format_integer(val) + "</th>";

                        // record column index after closing the header cell:
                        colIdx = jQuery.inArray(colHeader, colLbl);
                        if (colIdx < 0) {
                            colLbl.push(colHeader);
                            colIdx = jQuery.inArray(colHeader, colLbl);
                        }
                    }
                    //          tr    += "<td class='tnumber'>D["+r+","+c+"]&nbsp;</td>";
                } else {
                    // fill data cell
                    if ((typeof val == "number") && !isNaN(val)) {
                        cells[rowIdx][colIdx] = val;
                    } else {
                        var display_value = String(val).replace("[", "").replace("]", "").replace("_", " ").replace("-", " ").replace("_", " ").replace("_", " ");
                        if (display_columns.hasOwnProperty(String(val))) {
                            display_value = display_columns[String(val)];
                        }

                        //find the row index for the current category (adding the category first if necessary)
                        rowIdx = jQuery.inArray(display_value, rowLbl);
                        if (rowIdx < 0 && display_value !== "null") {
                            rowLbl.push(display_value);
                            rowIdx = jQuery.inArray(display_value, rowLbl);
                            cells[rowIdx] = [];	//create row array if it doesn't exist yet
                        }

                        //tr += "<td class='tstring'>G["+r+","+c+"]"+display_value+"</td>";
                    }
                }
            }
        }

        if (last_section_name != row_section_name) {
            // Add tr_section divider
            last_section_name = row_section_name;
            head += colHeader;
        }
    }
  
    table += head + "<th class='theader'>&nbsp;&nbsp;&nbsp;Overall</th></tr></thead>";

    //populate body cells
    table += "<tbody>";
    for (r = 0; r < cells.length; r++) {
        var rowStr = "<tr data-row='" + r + "' data-value='{row_type_name}' class='{row_class_name} filtered'><td class='tstring dontWrap'>" + rowLbl[r] + "</td>";
        var sum = 0;
        for (c = 0; c < cells[0].length; c++) {
            if (cells[r][c] + "" === "undefined") {
                rowStr += "<td class='tnumber'>&mdash;</td>";
                //	if (typeof cells[r][c] in window) { //test for undefined
            } else {
                rowStr += "<td class='tnumber'>" + format_integer(cells[r][c]) + "</td>"; // hack - we force all numbers to be integer for now
                sum += cells[r][c];
            }
            //	alert("r/c" + r + ", " + c);
        }
        //append row total
        rowStr += "<td class='tnumber'>" + format_integer(compute_overall(rowLbl[r],sum,cells[0].length)) + "</td>";
        rowStr = rowStr.replace("{row_type_name}", row_type_names[r].toLowerCase().replace(" ", "_")).replace("{row_class_name}", row_class_names[r]).concat("</tr>");
        table += rowStr + "</tr>";

    }
    table += "</tbody></table>";
    return (table);
}; //end get_transposed_table

/**
 * Returns an HTML table string from input response and list of desired columns
 *
 * @param {Object} options
 *        options.data: response object
 *            response.Columns: array of column names
 *            response.Rows: array of data values
 *            response.ColumnTypes: array of types
 *        options.display_columns: {{"input_field","display_name"}}
 *        options.element_id: "table element id"
 *        options.class_name: "table css class name"
 *
 * @return {String} html table string.
 */
caliper.tables.get_html_table = function (options) {
    var response = options["data"];
    var hide_columns = [];
    var element_id = options["element_id"];
    var class_name = options["class_name"];
    var transpose = options["transpose"];
    var display_columns = options["display_columns"]; // a collection of {"input_field_name","display name"}
    if (typeof response != "object") return null;
    if (!jQuery.isArray(response.Columns)) return null;
    if (!jQuery.isArray(response.Rows)) return null;
    if ((typeof display_columns == "undefined") || (typeof display_columns != "object")) display_columns = null; // show all columns
    if (typeof element_id !== "string") element_id = "map_table_1";
    if (typeof class_name !== "string") class_name = "ttable";
    var table = "<table id='" + element_id + "' class='" + class_name + " tablesorter'>";
    // head
    var c = 0;
    var column_names = response.Columns;
    table += "<thead><tr>";
    for (c = 0; c < column_names.length; c++) {
        if ((display_columns === null) || (display_columns.hasOwnProperty(column_names[c]))) {
            var display_name = column_names[c].replace("[", "").replace("]", "").replace("_", " ").replace("-", " ").replace("_", " ").replace("_", " ");
            if (display_columns.hasOwnProperty(column_names[c])) {
                display_name = display_columns[column_names[c]];
            }
            table += "<th class='theader'>" + display_name + "</th>";
        } else {
            hide_columns.push(column_names[c]);
        }
    }
    table += "</tr></thead>";
    // body
    var r = 0;
    var val = null;
    table += "<tbody>";
    var row_style = "roweven";
    for (r = 0; r < response.Rows.length; r++) {
        row = response.Rows[r];
        table += "<tr data-row='" + String(r) + "' class='" + row_style + "'>";
        row_style = (row_style == "roweven") ? "rowodd" : "roweven";
        for (c = 0; c < row.length; c++) {
            if ((c < column_names.length) && jQuery.inArray(column_names[c], hide_columns) < 0) {
                val = row[c];
                if ((typeof val == "number") && !isNaN(val)) {
                    table += "<td class='tnumber'>" + format_integer(val) + "</td>"; // hack - we force all numbers to be integer for now
                } else {
                    table += "<td class='tstring'>" + String(val) + "</td>";
                }
            }
        }
        table += "</tr>";
    }
    ;
    table += "</tbody></table>";
    return (table);
};
/**
 * Translate an HTML table to an object with Rows and Columns properties
 * @param table_id HTML table (e.g. "#map_table_1")
 * @return {Object} with properties: grid_rows, grid_columns, grid_layout
 */
caliper.tables.html_to_object = function(table_id) {
    var data         = jQuery(table_id).first(); // Only one table
    var cell_text    = '';
    var as_float     = null;
    var as_int       = null;
    var column_names = [];
    var rows         = [];
    var layout       = [];
    jQuery("thead th",data).each(function(index,value){
        cell_text = trim_string(jQuery(value).text());
        column_names.push(cell_text);
        layout.push({"field":cell_text,"name":cell_text,"styles":"width:120px;","hidden":false});
    });
    jQuery("tbody tr",data).each(function(index,row) {
        var one_row = [];
        jQuery("td",row).each(function(cellindex,value) {
                cell_text = trim_string(jQuery(value).text());
                as_float  = parseFloat(cell_text.replace(/,/g,''));
                as_int    = parseInt(cell_text.replace(/,/g,''));
                if ((typeof as_float == "number") && (! isNaN(as_float))) {
                    one_row.push((as_float == as_int) ? as_int : as_float);
                } else {
                    one_row.push(cell_text);
                }
        });
        rows.push(one_row);
    });
    var obj = {"grid_rows":rows,"grid_columns":column_names,"grid_layout":layout};
    return obj;
};
/***
 url: data.csv:
 heading1|type1,heading2|type2,heading3|type3,heading4|type4,heading5|type5
 value1_1,value2_1,value3_1,value4_1,value5_1
 value1_2,value2_2,value3_2,value4_2,value5_2
 table_handler:
 a function which takes as input the response array
 ***/
caliper.tables.get_csv_table = function (url, table_handler,options) {
    if ((typeof url) != "string") url = "data.csv";
    if (!jQuery.isFunction(table_handler)) table_handler = function (data) {
        write_log("caliper.tables.parse_csv done!")
    };
    jQuery.ajax({
        type: "GET",
        url: url,
        dataType: "text",
        success: function (data) {
            var csv_data = caliper.tables.parse_csv(data,options);
            return table_handler(csv_data);
        }
    });
};

caliper.tables.csv_data = [];
caliper.tables.parse_csv = function (response_text,options) {
    var response_lines = response_text.split(/\r\n|\n/);
    var headers = response_lines[0].split(',');
    var columns = [];
    var parse = (typeof options == "object" && _.isFunction(options["parse"])) ? options["parse"] : null;
    var column_names = [];
    for (c = 0; c < headers.length; c++) {
        if ((typeof headers[c] == "string") && (headers[c].length > 0)) {
            var col_spec = headers[c].split("|");
            if (col_spec.length == 1) col_spec.push("string");
            var col_name = col_spec[0].replace(/"/g,'');
            column_names.push(col_name);
            columns.push({"name": col_name, "type": col_spec[1]});
        }
    }
    if (options && _.isArray(options["model"]) && _.difference(options["model"],column_names).length>0) {
        var error = {};
        error.Error = "The input data does not contain all of the required columns";
        error.Columns = columns;
        error.RequiredColumns = options["model"];
        write_log("caliper.tables.parse_csv error",error);
        return error;
    }
    var rows = [];
    for (var r = 1; r < response_lines.length; r++) {
        var data = response_lines[r].split(',');
        var obj = {};
        var has_some_data = false;
        if (data.length >= 1) {
            for (var c = 0; c < data.length; c++) {
                if (c < columns.length) {
                    obj[columns[c].name] = cast_value(data[c], columns[c].type);
                    if (obj[columns[c].name] === "") obj[columns[c].name] = null;
                    caliper.tables.collect_range(columns[c].name, obj[columns[c].name]);
                    has_some_data = obj[columns[c].name] ? true : has_some_data;
                }
            }
            if (has_some_data) {
                rows.push((parse == null) ? obj : parse(obj));
            }
        }
    }
    var response = {};
    response.Columns = columns;
    response.Rows = rows;
    return response;
};


caliper.tables.csv_range = {};
caliper.tables.collect_range = function (name, value) {
    if ((!typeof name === "string") || (!typeof value === "number")) return;
    if (!jQuery.isObject(caliper.tables.csv_range[name])) {
        caliper.tables.csv_range[name] = {'min': value, 'max': value};
        return caliper.tables.csv_range[name];
    }
    if (caliper.tables.csv_range[name].min > value) caliper.tables.csv_range[name].min = value;
    if (caliper.tables.csv_range[name].max < value) caliper.tables.csv_range[name].max = value;
    return caliper.tables.csv_range[name];
};


caliper.tables.get_range = function (name) {
    if (typeof name != "string") return null;
    return caliper.tables.csv_range[name];
};


caliper.tables.get_next_value = function (name) {
    if (typeof name != "string") name = "ID";
    var range = caliper.tables.get_range(name);
    if (jQuery.isObject(range)) {
        range['max'] = range['max'] + 1;
        return range['max'];
    }
    caliper.tables.csv_range[name] = {'min': 1, 'max': 1};
    return 1;
};


// escape characters so that they can be stringified to json and evaluated correctly
function escape_chars(str) {
    return String(str).replace(/[\"]/g, '')
        .replace(/[\']/g, "")
        .replace(/[\\]/g, '\\\\')
        .replace(/[\/]/g, '\\/')
        .replace(/[\b]/g, ' ')
        .replace(/[\f]/g, ' ')
        .replace(/[\n]/g, ' ')
        .replace(/[\r]/g, ' ')
        .replace(/[\t]/g, ' ')
};


// cast a value to a desired data type
function cast_value(val, data_type) {
    if ((typeof data_type != "string") || (typeof val != "string")) return val;
    else if (data_type == "string") return escape_chars(val);
    else if (data_type === "int") return parseInt(val, 10);
    else if (data_type === "float") return parseFloat(val);
    else if ((data_type === "array") && (jQuery.isArray(val))) return val;
    else if (data_type === "array") return val.split("|");
    else if ((data_type === "lon") || (data_type === "lat")) {
        val = parseFloat(val) / 1000000.0;
    }
    return val;
};



