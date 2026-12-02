// pglutil.js
var pgl = pgl || {};
pgl.utilities = {};

//var leafletUtil.map = null;


//arr3 = arr1.diff(arr2);
Array.prototype.diff = function (a) {
    return this.filter(function (i) {
        return a.indexOf(i) === -1;
    });
};


function hasClass(element, cls) {
    return (' ' + element.className + ' ').indexOf(' ' + cls + ' ') > -1;
}

var dateExtraction = function (node) {
    var td_data = $(node).text(); //node.childNodes[0].data;

    if (hasClass(node, "date")) {
        var td_data = $(node).text(); // node.childNodes[0].data;
        res = td_data.split("/");
        td_data = res[2] + "/" + res[1] + "/" + res[0];
    }
    return td_data;
}


/*  translateLabelsToValues function:
    get array with lables and real values and translate only the lables and update the show_arr varible.

    subject - view or layer name
    subs_subject - array of subjects dataview table
    lablesAndValues -  2D array with lables and real values. Each element in array ordered by line of subjects dataview table.   
    show_arr - empty array to update calculation function
*/

function translateLabelsToValues(subject, subs_subject, lablesAndValues, show_arr)
{
   
    for (i = 0; i < lablesAndValues.length; i++) {

        show_arr[i] = new Array();
        for (j = 0; j < lablesAndValues[i].length; j++) {

            if (lablesAndValues[i][j] == null) {
                show_arr[i][j] = "";
            }
            else {
                if ((dict.dictionary[subject][subs_subject[j]].hasvalues == 1) || (dict.dictionary[subject][subs_subject[j]].hasvalues == 2)) {
                    for (m = 0; m < dict.dictionary[subject][subs_subject[j]].values.length; m++) {

                        if (dict.dictionary[subject][subs_subject[j]].values[m].value == lablesAndValues[i][j]) {
                            show_arr[i][j] = dict.dictionary[subject][subs_subject[j]].values[m].label;
                            break;
                        }
                    }


                }
                else {
                    show_arr[i][j] = lablesAndValues[i][j];
                }

            }

        }

    }

    //return (i == lablesAndValues.length) ? true : false;

}

/*  translateSubsSubjectToHebrew function:
    get array with english subjects and translate them to hebrew and update the show_he_arr varible.

    subject - view or layer name
    subs_subject - array of english subjects dataview table
    show_he_arr - empty array to update hebrew subjects
*/

function translateSubsSubjectToHebrew(subject, subs_subject, show_he_arr) 
{
    for (i = 0; i < subs_subject.length; i++) {
        show_he_arr[i] = dict.dictionary[subject][subs_subject[i]].name;
    }

}

/*
    generate html table from 2 array and table id.
    "headerTable" is a 1D array  and "tableData" is a 2D array 
*/
function generateHtmlTable(headerTable, tableData, tableId, tableStyle) {
    
    var table = document.getElementById(tableId);
    table.innerHTML = "";

    var header = table.createTHead();
    var newRow = header.insertRow(0);
    headerTable.forEach(function (headerData, index) {
        if (tableStyle[index][0])
        {
            newHeader = document.createElement("th");
            newHeader.innerText = headerData;

            newRow.appendChild(newHeader);

        }
    });

    var body = document.createElement('tbody');

    tableData.forEach(function (rowData) {
        newRow = document.createElement('tr');
        rowData.forEach(function (cellData , index) {
           
            if (tableStyle[index][0])
            {
                newCell = document.createElement('td');
                switch (tableStyle[index][1])
                {
                    case 'default':
                        newCell.appendChild(document.createTextNode(cellData));
                        break;
                    case 'date':
                        newCell.className = 'date';
                        newCell.appendChild(document.createTextNode(cellData));
                        break;
                    case 'href':
                        if (cellData != "")
                        {
                            $(newCell).css({"text-align": "center"});

                            cellData_link = toolkit.regions.World.base_url + tableStyle[index][2] + encodeURIComponent(cellData);
                            var a = document.createElement('a');

                            if (tableStyle[index][3] == "image") {
                                var linkImg = document.createElement('img');
                                linkImg.src = tableStyle[index][4];
                                a.appendChild(linkImg);

                            }
                            else // tableStyle[index][3] == "text"
                            {
                                a.appendChild(document.createTextNode(tableStyle[index][4]));

                            }

                            a.className = "href_pgl";
                            jQuery(a).attr("href_pgl_title", cellData);

                            a.href = cellData_link; 

                            newCell.appendChild(a);


                        }
                        
                        break;
                    case 'css':
                        $(tableStyle[index][2]).each(function (i, item) {

                            $(newCell).css(item[0], item[1]);
                        });

                        newCell.appendChild(document.createTextNode(cellData));
                        break;

                    /*default: // CSS property
                        $(newCell).css(tableStyle[index][1], tableStyle[index][2]);
                  
                        //add for width 
                        //$("#"+tableId).css(tableStyle[index][1], "+=" + tableStyle[index][2]);

                        newCell.appendChild(document.createTextNode(cellData));*/ 

                      
                }


                //newCell.appendChild(document.createTextNode(cellData));
                newRow.appendChild(newCell);
                                

            }
         
        });
       
        body.appendChild(newRow);
       
    });
  
    table.appendChild(body);
   
    jQuery(".href_pgl").each(function (i, input) {

        jQuery(input).qtip({ style: { name: 'light' }, content: jQuery(input).attr("href_pgl_title"), show: 'mouseover', hide: 'mouseout' })
    });

}


// Export data functions

function exportTableToCSV($table1, filename) {
    var $headers = $table1.find('tr:has(th)')
        , $rows = $table1.find('tr:has(td)')

        // Temporary delimiter characters unlikely to be typed by keyboard
        // This is to avoid accidentally splitting the actual contents
        , tmpColDelim = String.fromCharCode(11) // vertical tab character
        , tmpRowDelim = String.fromCharCode(0) // null character

        // actual delimiter characters for CSV format
        , colDelim = '","'
        , rowDelim = '"\r\n"';

    // Grab text from table into CSV formatted string
    var csv = '"';
    csv += formatRows($headers.map(grabRow));
    csv += rowDelim;
    csv += formatRows($rows.map(grabRow)) + '"';

    // Data URI
    var csvData = 'data:application/csv;charset=utf-8,\uFEFF' + encodeURIComponent(csv);
    
    // For IE (tested 10+)
    if (window.navigator.msSaveOrOpenBlob) {
        //var	blob = new Blob(["\ufeff", decodeURIComponent(encodeURI(csv))]);
        // var blob = new Blob([decodeURIComponent(encodeURI(csv))], {
        //    type: "text/csv;charset=utf-8;"
        //});
        var blob = new Blob(["\ufeff", decodeURIComponent(encodeURI(csv))], {
            type: "text/csv;charset=utf-8;"
        });
        navigator.msSaveOrOpenBlob(blob, filename);
    } else {
        //window.open("data:text/csv;charset=utf-8," + escape(csv));

        var link = document.createElement("a");
        link.download = filename;
        link.href = csvData;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        //var blob = new Blob(["\ufeff", csv]);
        //var url = URL.createObjectURL(blob);
        //downloadLink.href = url;
        //downloadLink.download = "data.csv";

        /*$(this)
            .attr({
                'download': filename
                ,'href': csvData
                //,'target' : '_blank' //if you want it to open in a new window
        }); */
    }

    //------------------------------------------------------------
    // Helper Functions 
    //------------------------------------------------------------
    // Format the output so it has the appropriate delimiters
    function formatRows(rows) {
        return rows.get().join(tmpRowDelim)
            .split(tmpRowDelim).join(rowDelim)
            .split(tmpColDelim).join(colDelim);
    }
    // Grab and format a row from the table
    function grabRow(i, row) {

        var $row = $(row);
        //for some reason $cols = $row.find('td') || $row.find('th') won't work...
        var $cols = $row.find('td, th');
        if (!$cols.length) $cols = $row.find('th');

        return $cols.map(grabCol)
                    .get().join(tmpColDelim);
    }
    // Grab and format a column from the table 
    function grabCol(j, col) {
        var $col = $(col),
            $text = $col.text();

        return $text.replace('"', '""'); // escape double quotes

    }

}

function exportToCSVFile(str, filename) {

    // For IE (tested 10+)
    if (window.navigator.msSaveOrOpenBlob) {
        var blob = new Blob(["\ufeff", decodeURIComponent(encodeURI(str))], {
            type: "text/csv;charset=utf-8;"
        });
        navigator.msSaveOrOpenBlob(blob, filename);
    } else {

        // Data URI
        var csvData = 'data:application/csv;charset=utf-8,\uFEFF' + encodeURIComponent(str);

        var link = document.createElement("a");
        link.download = filename;
        link.href = csvData;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

    }

}

function exportToJsonFile(str, filename) {

    // For IE (tested 10+)
    if (window.navigator.msSaveOrOpenBlob) {
        var blob = new Blob(["\ufeff", decodeURIComponent(encodeURI(str))], {
            type: "text/json;charset=utf-8;"
        });
        navigator.msSaveOrOpenBlob(blob, filename);
    } else {

        // Data URI
        var jsonData = 'data:application/json;charset=utf-8,\uFEFF' + encodeURIComponent(str);

        var link = document.createElement("a");
        link.download = filename;
        link.href = jsonData;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

    }

}

function addEventResize() {

    if (window.addEventListener) {
        window.addEventListener("resize", redraw_on_resize, false);
    } else {
        window.attachEvent("onresize", redraw_on_resize); 
    }

}

function removeEventResize() {

    if (window.addEventListener) {
        window.removeEventListener("resize", redraw_on_resize, false);
    } else {
        window.detachEvent("onresize", redraw_on_resize);
    }

}
function zoomrest() 
{
    if (window.parent.document.body.style.zoom != 0)
        window.parent.document.body.style.zoom *= 0;
    else
        window.parent.document.body.style.zoom = 0;
}


/*
    var img = $('<img />').
            attr({
                'id': my_id,
                'src':my_src.png
            }).appendTo('#map_image');//.css({ position: 'absolute', top: my_top+ $("#header_table").height() , left: my_left});

    //get the actual image width and height  
    $("<img>")
        .attr("src", $("#" + my_id).attr("src"))
        .load(function () {
            $("#" + my_id).css({ position: 'absolute', top: my_top + $("#header_table").height() - this.height / 2, left: my_left - this.width / 2 });

        });
*/


//var canvasSelectionArray = new Array();

var hidden_class_canvasSelection_arr = new Array();

function addAndDrawCanvasSelection(elem)
{
    //console.log("elemelemelemelemelem", elem);

    /*is_exsit = false;
    $.each(canvasSelectionArray, function (i, value) {
        if ((value[0] === elem[0]) && (value[2] === elem[2])) {
            is_exsit = true;
            return false; // breaks
        }
    }); */


    //if (!is_exsit) {

    //console.log("elemelemelemelemelemelemelemelemelem", elem);
        canvasSelectionArray.push(elem);
        drawCanvasSelection(elem);
    //}

    //return is_exsit; 

}

function drawCanvasSelection(elem) {
    //console.log("elemelemelemelemelemelemelem", elem);
    //console.log("hidden_class_canvasSelection_arrhidden_class_canvasSelection_arrhidden_class_canvasSelection_arr", hidden_class_canvasSelection_arr);

    var is_hidden_class = false;
    if (elem[5] != null) {

        if (_.intersection(elem[5].split(" "), hidden_class_canvasSelection_arr).length > 0) {

            is_hidden_class = true;
        }
    }
    if (!is_hidden_class) {

        switch (elem[1]) {
            case 'Point':

               
                if (elem[3][0][1] > 0) {
                    var end_circle = 2;
                    var top_circle = elem[3][0][1] - 10;

                    if (elem[3][0][1] < 10) {
                        end_circle = 1;
                        top_circle = elem[3][0][1] - 15;
                    }

                    var canvas_toAdd =
                        $('<canvas/>').
                            attr({
                                'id': elem[0],
                                'width': 20,
                                'height': 20,
                                'class': 'unselectable'

                            }).
                            css({
                                'position': 'absolute',
                                'opacity': 0.5,
                                'z-index': 401,
                                'left': elem[3][0][0] - 10,
                                'top': top_circle
                            }).appendTo('#map_image');

                    var canvas = document.getElementById(elem[0]);

                    var context = canvas.getContext("2d");

                    context.arc(10, 10, 10, 0, end_circle * Math.PI); //arc(x, y, radius, startAngle, endAngle, counterClockwise);

                    context.lineWidth = 1;
                    context.strokeStyle = 'rgba(0,0,0,0)';
                    context.fillStyle = elem[2];

                    context.fill();
                    context.stroke();

                }
             

                break;

            case 'Line':


                height_browser = $(window).height();
                width_browser = $(window).width();


                first_index = -1;
                last_index = -1;
                adjust_arr = $.map(elem[3], function (xy, i) {



                    if ((xy[0] >= 0) && (xy[0] <= width_browser) && (xy[1] >= 0) && (xy[1] <= height_browser)) {

                        if (first_index == -1) { first_index = i; }
                        last_index = i;

                        return [xy];
                        

                    }


                });



                if (adjust_arr.length > 0) {

                    //add start point 
                    if (first_index != 0) { adjust_arr.unshift(elem[3][first_index - 1]); }

                    //add end point 
                    if (last_index != elem[3].length - 1) { adjust_arr.push(elem[3][last_index + 1]); }
                    

                  
                    min_x = adjust_arr[0][0];
                    min_y = adjust_arr[0][1];

                    max_x = adjust_arr[0][0];
                    max_y = adjust_arr[0][1];

                    for (i = 1; i < adjust_arr.length; i++) {
                        min_x = (min_x > adjust_arr[i][0]) ? adjust_arr[i][0] : min_x;
                        min_y = (min_y > adjust_arr[i][1]) ? adjust_arr[i][1] : min_y;

                        max_x = (max_x < adjust_arr[i][0]) ? adjust_arr[i][0] : max_x;
                        max_y = (max_y < adjust_arr[i][1]) ? adjust_arr[i][1] : max_y;

                    }

                    if (min_y < 10) {
                        min_y = 10;
                    }


                    var canvas_toAdd =
                        $('<canvas/>').
                            attr({
                                'id': elem[0],
                                'width': max_x - min_x + 20,
                                'height': max_y - min_y + 20,
                                'class': 'unselectable ' + elem[5]

                            }).
                            css({
                                'position': 'absolute',
                                'opacity': 0.5,
                                'z-index': 401,
                                'left': min_x - 10,
                                'top': min_y - 10
                            }).
                            appendTo('#map_image');

                    var canvas = document.getElementById(elem[0]);

                    var context = canvas.getContext("2d");

                    context.moveTo(adjust_arr[0][0] - min_x + 10, adjust_arr[0][1] - min_y + 10);
                    for (i = 1; i < adjust_arr.length; i++) {
                        context.lineTo(adjust_arr[i][0] - min_x + 10, adjust_arr[i][1] - min_y + 10);
                    }

                    context.lineWidth = 10;
                    context.strokeStyle = elem[2];
                    context.fillStyle = 'rgba(0,0,0,0)';

                    context.fill();
                    context.stroke();

                    

                }


                break;

            case 'Link':
            case 'ArrowLink':

                min_x = elem[3][0][0];
                min_y = elem[3][0][1];

                max_x = elem[3][0][0];
                max_y = elem[3][0][1];

                for (i = 1; i < elem[3].length; i++) {
                    min_x = (min_x > elem[3][i][0]) ? elem[3][i][0] : min_x;
                    min_y = (min_y > elem[3][i][1]) ? elem[3][i][1] : min_y;

                    max_x = (max_x < elem[3][i][0]) ? elem[3][i][0] : max_x;
                    max_y = (max_y < elem[3][i][1]) ? elem[3][i][1] : max_y;

                }


                var canvas_toAdd =
                    $('<canvas/>').
                        attr({
                            'id': elem[0],
                            'width': max_x - min_x + 20,
                            'height': max_y - min_y + 20,
                            'class': 'unselectable'

                        }).
                        css({
                            'position': 'absolute',
                            'opacity': 1,
                            'z-index': 401,
                            'left': min_x - 10,
                            'top': min_y - 10
                        }).
                        appendTo('#map_image');

                var canvas = document.getElementById(elem[0]);

                var context = canvas.getContext("2d");


                for (i = 0; i < elem[3].length - 2; i++) {

                    var link = new Link(elem[3][i][0] - min_x + 10, elem[3][i][1] - min_y + 10, elem[3][i + 1][0] - min_x + 10, elem[3][i + 1][1] - min_y + 10);


                    link.drawWithoutArrowheads(context, elem[2]);

                }

                var link = new Link(elem[3][elem[3].length - 2][0] - min_x + 10, elem[3][elem[3].length - 2][1] - min_y + 10, elem[3][elem[3].length - 1][0] - min_x + 10, elem[3][elem[3].length - 1][1] - min_y + 10);

                if (elem[1] == "ArrowLink") {
                    // draw the arrow link
                    link.drawWithEndinArgrowhead(context, elem[2]);
                }
                else //"Link"
                {
                    link.drawWithoutArrowheads(context, elem[2]);
                }

                break;

            case 'Area':

                
                min_x = elem[3][0][0];
                min_y = elem[3][0][1];

                max_x = elem[3][0][0];
                max_y = elem[3][0][1];

                for (i = 1; i < elem[3].length; i++) {
                    min_x = (min_x > elem[3][i][0]) ? elem[3][i][0] : min_x;
                    min_y = (min_y > elem[3][i][1]) ? elem[3][i][1] : min_y;

                    max_x = (max_x < elem[3][i][0]) ? elem[3][i][0] : max_x;
                    max_y = (max_y < elem[3][i][1]) ? elem[3][i][1] : max_y;

                }

                if (min_y < 0) {
                    min_y = 0;
                }
                var canvas_toAdd =
                    $('<canvas/>').
                        attr({
                            'id': elem[0],
                            'width': max_x - min_x,
                            'height': max_y - min_y,
                            'class': 'unselectable'

                        }).
                        css({
                            'position': 'absolute',
                            'opacity': 0.5,
                            'z-index': 401,
                            'left': min_x,
                            'top': min_y
                        }).
                        appendTo('#map_image');

                var canvas = document.getElementById(elem[0]);

                var context = canvas.getContext("2d");

                context.moveTo(elem[3][0][0] - min_x, elem[3][0][1] - min_y);
                for (i = 1; i < elem[3].length; i++) {
                    context.lineTo(elem[3][i][0] - min_x, elem[3][i][1] - min_y);
                }

                context.lineWidth = 1;
                context.strokeStyle = 'rgba(0,0,0,0)';
                context.fillStyle = elem[2];

                context.fill();
                context.stroke();
                

                break;

            case 'geoSelArea':

                min_x = elem[3][0][0];
                min_y = elem[3][0][1];

                max_x = elem[3][0][0];
                max_y = elem[3][0][1];

                for (i = 1; i < elem[3].length; i++) {
                    min_x = (min_x > elem[3][i][0]) ? elem[3][i][0] : min_x;
                    min_y = (min_y > elem[3][i][1]) ? elem[3][i][1] : min_y;

                    max_x = (max_x < elem[3][i][0]) ? elem[3][i][0] : max_x;
                    max_y = (max_y < elem[3][i][1]) ? elem[3][i][1] : max_y;

                }

                if (min_y < 0) {
                    min_y = 0;
                }
                var canvas_toAdd =
                    $('<canvas/>').
                        attr({
                            'id': elem[0],
                            'width': max_x - min_x,
                            'height': max_y - min_y,
                            'class': 'unselectable ' + elem[5]

                        }).
                        css({
                            'position': 'absolute',
                            'opacity': 1,
                            'z-index': 401,
                            'left': min_x,
                            'top': min_y
                        }).
                        appendTo('#map_image');

                var canvas = document.getElementById(elem[0]);

                var context = canvas.getContext("2d");

                context.moveTo(elem[3][0][0] - min_x, elem[3][0][1] - min_y);
                for (i = 1; i < elem[3].length; i++) {
                    context.lineTo(elem[3][i][0] - min_x, elem[3][i][1] - min_y);
                }

                context.lineWidth = 2;
                context.strokeStyle = elem[2];
                context.fillStyle = 'rgba(255,255,255,0.4)';

                context.fill();
                context.stroke();
                break;
        }
    }
}


function removeClassFromCanvasSelections(class_name) {

    index_arr = $.map(canvasSelectionArray, function (elem, index) {
        if (elem[5] != null) {
            if (elem[5].indexOf(class_name) !== -1) {
                return index;
            }
        }
    });

    if (index_arr.length > 0) {
        for (i = index_arr.length - 1; i >= 0; i--) {
            canvasSelectionArray.splice(index_arr[i], 1);
        }
    }
    $('.' + class_name).remove();

}


function clearCanvasSelections() {

    canvasSelectionArray.forEach(function (canvasSelec) {

        $("#" + canvasSelec[0]).remove();
    });

    canvasSelectionArray.splice(0, canvasSelectionArray.length);
}

function redrawCanvasSelections(canvasSelecArr) {
    clearCanvasSelections();

    canvasSelecArr.forEach(function (canvasSelec) {
        drawCanvasSelection(canvasSelec);
    });

    canvasSelectionArray = canvasSelecArr.slice();

}

// -----------------------------------------------------------
// -- Annotation manager -------------------------------------
// -----------------------------------------------------------

//var AnnotationArray = new Array();

function addAnnotationArray(ann)
{
    AnnotationArray.push(ann);
}

function clearAnnotations()
{
    var canvas = document.getElementById('myCanvas');
    var context = canvas.getContext('2d');

    context.clearRect(0, 0, canvas.width, canvas.height);

    canvas.style.left = "0px";
    canvas.style.top = "0px";
 

    AnnotationArray.splice(0, AnnotationArray.length);

  
}


function redrawannotations(annArray) {

    clearAnnotations();

    annArray.forEach(function (ann) {
        addCircle(ann);
    });
    
}

function addCircle(ann) {

    drawCircleAnn(ann);

    addAnnotationArray(ann);
}

function drawCircleAnn(ann) {

    var canvas = document.getElementById('myCanvas');

    var context = canvas.getContext('2d');
    //context.clearRect(0, 0, canvas.width, canvas.height);

    /*
    //context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(50, 50);
    //context.globalCompositeOperation="source-over"; // default displays 
    context.stroke();
    */

    xy = ann[1];
    canvas.style.left = xy[0] - 10 + "px";
    canvas.style.top = xy[1] - 10 + "px";

    annStyle = ann[3];

    //context.beginPath();
    context.arc(10, 10, annStyle.radius, 0, 2 * Math.PI); //arc(x, y, radius, startAngle, endAngle, counterClockwise);
    context.fillStyle = annStyle.fillStyle; 
    context.fill();
    context.lineWidth = annStyle.lineWidth; 
    context.strokeStyle = annStyle.strokeStyle; 
    context.stroke();

}


var dis_x;
var dis_y;
var distance_context_arr = new Array();
//var distance_point_context_arr  = new Array();
measuring_by = null;
var is_click_point = 0;
var is_delete_line = 0;



function deleteDistanceLine(event) {
    if (event.button == 2) { //Right mouse button

        var currTool = caliper.gisdk.ButtonController.currentTool;
        var byType = currTool.button.attr("by");

        switch (byType) {

            case 'line':

                if (distance_context_arr.length > 3) {
                    if ((distance_context_arr[distance_context_arr.length - 1][0] == "distance") && (distance_context_arr[distance_context_arr.length - 2][0] == "line")) {

                        distance_context_arr.splice(distance_context_arr.length - 3, 3);

                        //redraw_context(distance_context_arr);

                        is_delete_line = 1;

                        //point
                        dis_x = distance_context_arr[distance_context_arr.length - 2][1];
                        dis_y = distance_context_arr[distance_context_arr.length - 2][2];

                    }
                }

                break;

            case 'shape':

                if (distance_context_arr.length > 3) {
                    if ((distance_context_arr[distance_context_arr.length - 1][0] == "distance") && (distance_context_arr[distance_context_arr.length - 2][0] == "line")) {
                       

                        distance_context_arr.splice(distance_context_arr.length - 3, 3);


                        redraw_context(distance_context_arr);

                        //if (distance_context_arr.length > 3) {

                            /*
                            console.log("dis_xdis_xdis_xdis_x", dis_x);
                            console.log("distance_context_arr[distance_context_arr.length - 1][3]", distance_context_arr[distance_context_arr.length - 1][3]);
                            console.log("dis_ydis_ydis_ydis_y", dis_y);
                            console.log("distance_context_arr[distance_context_arr.length - 1][4]", distance_context_arr[distance_context_arr.length - 1][4]);
                            */
                            

                            /*
                            distance_context_arr.push(["line", dis_x, dis_y, distance_context_arr[0][1], distance_context_arr[0][2]]);

                            var context = measuringCanvas.getContext('2d');
                            context.clearRect(0, 0, measuringCanvas.width, measuringCanvas.height);

                            redraw_context(distance_context_arr);

                            redraw_shape_area(measuringCanvas, distance_context_arr);

                            redraw_sum_area(measuringCanvas, distance_context_arr);

                            

                            distance_context_arr.pop(); //line
                            */

                        //}


                        is_delete_line = 1;

                        dis_x = distance_context_arr[distance_context_arr.length - 1][1];
                        dis_y = distance_context_arr[distance_context_arr.length - 1][2];

                    }
                }

                break;

        }


        return false;
    }
}

function getMousePos(evt, canvas) {
    //var rect = distance_canvas.getBoundingClientRect();
    //var rect = selection_canvas.getBoundingClientRect();
    var rect = canvas.getBoundingClientRect();
    return {
        x: evt.clientX - rect.left,
        y: evt.clientY - rect.top
    };

}



function createDistancePoint(mousePos) {

    if (!is_click_point) //first point 
    {
        jQuery('#measure_window').hide();
        distance_context_arr.splice(0, distance_context_arr.length);
    }

    //alert(type); 
    var currTool = caliper.gisdk.ButtonController.currentTool;
    var byType = currTool.button.attr("by");

    switch (byType) {

        case 'line':

            /*if (!is_click_point) //first point 
            {
                //clean and reset
                //dis_x = 0;
                //dis_y = 0;
                distance_context_arr.splice(0, distance_context_arr.length);
                //distance_point_context_arr.splice(0, distance_point_context_arr.length);
                //is_click_point = 0;
                //is_delete_line = 0;
                //hideMeasureWindow();
            }*/

            if (!is_delete_line) {
                var context = measuringCanvas.getContext('2d');
                context.beginPath();
                context.globalCompositeOperation = "source-over";
                //context.setLineDash([0, 0]);
                context.arc(mousePos.x, mousePos.y, 4, 0, 2 * Math.PI, false);
                context.fillStyle = 'white';
                context.fill();
                context.lineWidth = 1;
                context.strokeStyle = '#001566';
                context.stroke();

                dis_x = mousePos.x;
                dis_y = mousePos.y;

                distance_context_arr.push(["point", mousePos.x, mousePos.y]);

                is_click_point = 1;

            }

            break;

        case 'shape':

            if (!is_delete_line) {
                
                /*if (distance_context_arr.length > 3)
                {
                    if ((distance_context_arr[distance_context_arr.length - 1][1] == mousePos.x) && (distance_context_arr[distance_context_arr.length - 1][2] == mousePos.y))
                    {
                        break;
                    }
                }*/
       
                var context = measuringCanvas.getContext('2d');
                context.beginPath();
                context.globalCompositeOperation = "source-over";
                context.setLineDash([0, 0]);
                context.arc(mousePos.x, mousePos.y, 2, 0, 2 * Math.PI, false);
                context.fillStyle = 'blue';
                context.fill();
                //context.lineWidth = 1;
                //context.strokeStyle = 'red';
                //context.stroke();

                dis_x = mousePos.x;
                dis_y = mousePos.y;

                distance_context_arr.push(["point", mousePos.x, mousePos.y]);

                is_click_point = 1;

            }
            break;
                
               
    }       

}

function createDistanceLine(mousePos) {

    var currTool = caliper.gisdk.ButtonController.currentTool;
    var byType = currTool.button.attr("by");

    switch (byType)
    {
        case 'line':
            if ((is_click_point) && ((dis_x != mousePos.x) || (dis_y != mousePos.y)))
            {
                if (is_click_point) {
                    if (distance_context_arr[distance_context_arr.length - 1][0] == "distance") {
                        distance_context_arr.pop();
                        distance_context_arr.pop(); // line
                    }

                    var context = measuringCanvas.getContext('2d');
                    context.clearRect(0, 0, measuringCanvas.width, measuringCanvas.height);

                    redraw_context(distance_context_arr);

                    context.beginPath();
                    context.globalCompositeOperation = "destination-over";
                    //context.setLineDash([5, 2]);
                    context.moveTo(dis_x, dis_y);
                    context.lineTo(mousePos.x, mousePos.y);
                    context.lineWidth = 1; //1.5;

                    context.stroke();

                    distance_context_arr.push(["line", dis_x, dis_y, mousePos.x, mousePos.y]);


                    measure_distance = redraw_distance_line(measuringCanvas, dis_x, dis_y, mousePos.x, mousePos.y);

                    distance_context_arr.push(["distance", dis_x, dis_y, mousePos.x, mousePos.y, measure_distance]);

                    /*
                    // start by saving the current context (current orientation, origin)
                    context.save();

                    context.globalCompositeOperation = "source-over";
                    context.font = "bold 14px Arial";
                    context.fillStyle = 'white';
                    context.textAlign = "center";

                    context.strokeStyle = '#001566';
                    context.lineWidth = 4;
                    //context.setLineDash([0, 0]);

                    angleRad = Math.atan((mousePos.y - dis_y) / (mousePos.x - dis_x));
                    //angleDeg = angleRad * 180 / Math.PI; 

                    // when we rotate we will be pinching the
                    // top-left hand corner with our thumb and finger
                    context.translate((dis_x + mousePos.x) / 2, (dis_y + mousePos.y) / 2);

                    // now rotate the canvas anti-clockwise by degrees
                    // holding onto the translate point
                    context.rotate(angleRad);

                    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

                    dis_coordX = gisdk_response.MinXY[0] + (dis_x / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
                    dis_coordY = gisdk_response.MinXY[1] - (dis_y / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

                    mouse_coordX = gisdk_response.MinXY[0] + (mousePos.x / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
                    mouse_coordY = gisdk_response.MinXY[1] - (mousePos.y / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

                    distance = Math.sqrt(Math.pow(dis_coordX - mouse_coordX, 2) + Math.pow(dis_coordY - mouse_coordY, 2));

                    context.strokeText(distance.toFixed(2) + 'm', 0, 0);
                    context.fillText(distance.toFixed(2) + 'm', 0, 0);

                    // now restore the canvas flipping it back to its original orientation
                    context.restore();

                    distance_context_arr.push(["distance", dis_x, dis_y, mousePos.x, mousePos.y, distance.toFixed(2)]);
                    //distance_context_arr.push(["distance", distance.toFixed(2) + 'm', (dis_x + mousePos.x) / 2, (dis_y + mousePos.y) / 2, angleRad]);

                    is_delete_line = 0;*/

                }
            }

            break;

        case 'shape':

            if ((is_click_point) && ((dis_x != mousePos.x) || (dis_y != mousePos.y))) {

                if (distance_context_arr[distance_context_arr.length - 1][0] == "distance") {
                    distance_context_arr.pop();
                    distance_context_arr.pop(); // line
                }

                var context = measuringCanvas.getContext('2d');
                context.clearRect(0, 0, measuringCanvas.width, measuringCanvas.height);

                redraw_context(distance_context_arr);


                if (distance_context_arr.length > 3) {
                    distance_context_arr.push(["line", dis_x, dis_y, distance_context_arr[0][1], distance_context_arr[0][2]]);
                   
                    redraw_shape_area(measuringCanvas, distance_context_arr, 3);

                    distance_context_arr.pop();
                    
                }

                context.beginPath();
                context.globalCompositeOperation = "source-over";
                context.setLineDash([0, 0]);
                context.moveTo(dis_x, dis_y);
                context.lineTo(mousePos.x, mousePos.y);
                context.lineWidth = 1;
                context.strokeStyle = 'blue';
                context.stroke();


                distance_context_arr.push(["line", dis_x, dis_y, mousePos.x, mousePos.y]);

                measure_distance = redraw_distance_line(measuringCanvas, dis_x, dis_y, mousePos.x, mousePos.y);

                distance_context_arr.push(["distance", dis_x, dis_y, mousePos.x, mousePos.y, measure_distance]);

                if (distance_context_arr.length > 3) {
                   
                    context.globalCompositeOperation = "destination-over"; //"destination-over"; //"source-over"; //"xor" 
                    context.setLineDash([0, 0]);
                    context.lineWidth = 0.00000001;
                    context.strokeStyle = 'rgb(255,255,255)';
                    context.beginPath();

                    //context.globalAlpha =0.5;

                    context.moveTo(distance_context_arr[0][1] - 0.1, distance_context_arr[0][2] - 0.1);
                    context.lineTo(dis_x - 0.1, dis_y - 0.1);
                    context.lineTo(mousePos.x, mousePos.y);

                    context.closePath();
                    context.stroke();

                    //context.globalAlpha = 0.5;

                    context.fillStyle = 'rgba(255,255,255,0.8)';
                    context.fill();

                    /*var imageObj = new Image();
                    imageObj.src = '/icons/1.png';
                    var pattern = context.createPattern(imageObj, 'repeat');
                    context.fillStyle = pattern;
                    context.fill();*/


                    redraw_sum_area(measuringCanvas, distance_context_arr);


                }



                /*
                // start by saving the current context (current orientation, origin)
                context.save();

                context.globalCompositeOperation = "source-over";
                context.font = "bold 14px Arial";
                context.fillStyle = 'white';
                context.textAlign = "center";

                context.strokeStyle = '#001566';
                context.lineWidth = 4;
                //context.setLineDash([0, 0]);

                angleRad = Math.atan((mousePos.y - dis_y) / (mousePos.x - dis_x));
                //angleDeg = angleRad * 180 / Math.PI; 

                // when we rotate we will be pinching the
                // top-left hand corner with our thumb and finger
                context.translate((dis_x + mousePos.x) / 2, (dis_y + mousePos.y) / 2);

                // now rotate the canvas anti-clockwise by degrees
                // holding onto the translate point
                context.rotate(angleRad);

                var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

                dis_coordX = gisdk_response.MinXY[0] + (dis_x / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
                dis_coordY = gisdk_response.MinXY[1] - (dis_y / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

                mouse_coordX = gisdk_response.MinXY[0] + (mousePos.x / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
                mouse_coordY = gisdk_response.MinXY[1] - (mousePos.y / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

                distance = Math.sqrt(Math.pow(dis_coordX - mouse_coordX, 2) + Math.pow(dis_coordY - mouse_coordY, 2));

                context.strokeText(distance.toFixed(2) + 'm', 0, 0);
                context.fillText(distance.toFixed(2) + 'm', 0, 0);

                // now restore the canvas flipping it back to its original orientation
                context.restore();

                distance_context_arr.push(["distance", dis_x, dis_y, mousePos.x, mousePos.y, distance.toFixed(2)]);

                is_delete_line = 0; */


            }

            break;


    }
}

function redraw_context(distance_context_arr,by) {

   
    var context = measuringCanvas.getContext('2d');

    var currTool = caliper.gisdk.ButtonController.currentTool;

    var byType = (by == null)? currTool.button.attr("by") : by;

    switch (byType) {
        case 'line':

            distance_context_arr.forEach(function (item) {
                switch (item[0]) {
                    case "point":
                        context.beginPath();
                        context.globalCompositeOperation = "source-over";
                        //context.setLineDash([0, 0]);
                        context.arc(item[1], item[2], 4, 0, 2 * Math.PI, false);
                        context.fillStyle = 'white';
                        context.fill();
                        context.lineWidth = 1;
                        context.strokeStyle = '#001566';

                        context.stroke();
                        break;

                    case "line":
                        context.beginPath();
                        context.globalCompositeOperation = "destination-over";
                        //context.setLineDash([5, 2]);
                        context.moveTo(item[1], item[2]);
                        context.lineTo(item[3], item[4]);
                        context.lineWidth = 1;  //1.5;             
                        context.stroke();
                        break;

                    case "distance":

                        // start by saving the current context (current orientation, origin)
                        context.save();

                        context.globalCompositeOperation = "source-over";
                        context.font = "bold 14px Arial";
                        context.fillStyle = 'white';
                        context.textAlign = "center";

                        context.strokeStyle = '#001566';
                        context.lineWidth = 4;
                        //context.setLineDash([0, 0]);

                        angleRad = Math.atan((item[4] - item[2]) / (item[3] - item[1]));
                        //angleDeg = angleRad * 180 / Math.PI; 

                        // when we rotate we will be pinching the
                        // top-left hand corner with our thumb and finger
                        context.translate((item[1] + item[3]) / 2, (item[2] + item[4]) / 2);

                        // now rotate the canvas anti-clockwise by degrees
                        // holding onto the translate point
                        context.rotate(angleRad);

                        /*
                        var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

                        dis_coordX = gisdk_response.MinXY[0] + (item[1] / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
                        dis_coordY = gisdk_response.MinXY[1] - (item[2] / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

                        mouse_coordX = gisdk_response.MinXY[0] + (item[3] / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
                        mouse_coordY = gisdk_response.MinXY[1] - (item[4] / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

                        distance = Math.sqrt(Math.pow(dis_coordX - mouse_coordX, 2) + Math.pow(dis_coordY - mouse_coordY, 2));
                        */

                        context.strokeText(item[5] + 'm', 0, 0);
                        context.fillText(item[5] + 'm', 0, 0);

                        // now restore the canvas flipping it back to its original orientation
                        context.restore();

                        break;
                }

            });

            break;

        case 'shape':

            distance_context_arr.forEach(function (item) {
                switch (item[0]) {
                    case "point":
                        context.beginPath();
                        context.globalCompositeOperation = "source-over";
                        context.setLineDash([0, 0]);
                        context.arc(item[1], item[2], 2, 0, 2 * Math.PI, false);
                        context.fillStyle = 'blue';
                        context.fill();
                        //context.lineWidth = 1;
                        //context.strokeStyle = 'red';
                        //context.stroke();

                        break;
                    case "line":
                        context.beginPath();
                        context.globalCompositeOperation = "source-over";
                        context.setLineDash([0, 0]);
                        context.moveTo(item[1], item[2]);
                        context.lineTo(item[3], item[4]);
                        context.lineWidth = 1;
                        context.strokeStyle = 'blue';
                        context.stroke();
                        break;

                    case "distance":

                        // start by saving the current context (current orientation, origin)
                        context.save();

                        context.globalCompositeOperation = "source-over";
                        context.font = "bold 14px Arial";
                        context.fillStyle = 'white';
                        context.textAlign = "center";

                        context.strokeStyle = '#001566';
                        context.lineWidth = 4;
                        //context.setLineDash([0, 0]);

                        angleRad = Math.atan((item[4] - item[2]) / (item[3] - item[1]));
                        //angleDeg = angleRad * 180 / Math.PI; 

                        // when we rotate we will be pinching the
                        // top-left hand corner with our thumb and finger
                        context.translate((item[1] + item[3]) / 2, (item[2] + item[4]) / 2);

                        // now rotate the canvas anti-clockwise by degrees
                        // holding onto the translate point
                        context.rotate(angleRad);

                        /*
                        var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

                        dis_coordX = gisdk_response.MinXY[0] + (item[1] / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
                        dis_coordY = gisdk_response.MinXY[1] - (item[2] / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

                        mouse_coordX = gisdk_response.MinXY[0] + (item[3] / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
                        mouse_coordY = gisdk_response.MinXY[1] - (item[4] / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

                        distance = Math.sqrt(Math.pow(dis_coordX - mouse_coordX, 2) + Math.pow(dis_coordY - mouse_coordY, 2));
                        */

                        context.strokeText(item[5] + 'm', 0, 0);
                        context.fillText(item[5] + 'm', 0, 0);

                        // now restore the canvas flipping it back to its original orientation
                        context.restore();

                        break;
                }

            });
            break;
    }




}

function createEndDistancePoint() {

    distance_context_arr.pop(); //to fix 

    if (distance_context_arr.length > 3) {
        var currTool = caliper.gisdk.ButtonController.currentTool;
        var byType = currTool.button.attr("by");

        switch (byType) {

            case 'line':

                sum_points = 0;
                distance_context_arr.forEach(function (dis) {

                    if (dis[0] == "distance")
                    {
                        sum_points += parseFloat(dis[dis.length-1]);
                    }
                    
                });
                sum_points = sum_points/1000; 
                ShowMeasureWindow(sum_points.toFixed(2));

                /*
                //curr_lon11.pop(); 
                //curr_lat11.pop();
    
                distance_context_arr.pop(); //to fix 
    
                //console.log("distance_context_arrdistance_context_arrdistance_context_arr", distance_context_arr);
    
                
                redraw_context(distance_context_arr);
                var request = caliper.map.getRequest();
                // prepare the request parameters
                request.UI = toolkit.regions.World.app_name;
            
                distance_context_arr.forEach(function (item) {
                    if (item[0] == "point") {
                        distance_point_context_arr.push([item[0], Math.round(item[1]), Math.round(item[2])]);
                    }
                });
            
                request.point_context = distance_point_context_arr;
            
                //request.curr_lon = curr_lon11; 
                //request.curr_lat = curr_lat11;  
            
                caliper.map.RunMacro('BasicClass.GetDistancePoints', request, "MapService.config", "MapControl", GetDistancePointsResponse);
    
                //clean and reset
                //dis_x = 0;
                //dis_y = 0;
                //distance_context_arr.splice(0, distance_context_arr.length);
                //distance_point_context_arr.splice(0, distance_point_context_arr.length);
                is_click_point = 0;
                is_delete_line = 0;
                */

                break;
            case 'shape':

                //distance_context_arr.pop(); //to fix 

                if (distance_context_arr.length >= 6) {
                    //var context = measuringCanvas.getContext('2d');

                    if (distance_context_arr[distance_context_arr.length - 1][0] == "distance") {

                        distance_context_arr.push(["point", distance_context_arr[distance_context_arr.length - 1][3], distance_context_arr[distance_context_arr.length - 1][4]]);
                    }



                    /*context.beginPath();
                    context.globalCompositeOperation = "destination-over";
                    context.setLineDash([0, 0]);
                    context.moveTo(dis_x, dis_y);
                    context.lineTo(distance_context_arr[0][1], distance_context_arr[0][2]);
                    context.lineWidth = 1;
                    context.strokeStyle = 'blue';
                    context.stroke(); */

                    distance_context_arr.push(["line", distance_context_arr[distance_context_arr.length - 1][1], distance_context_arr[distance_context_arr.length - 1][2], distance_context_arr[0][1], distance_context_arr[0][2]]);

                    //redraw_context(distance_context_arr);

                    // start by saving the current context (current orientation, origin)
                    /*context.save();
    
                    context.globalCompositeOperation = "source-over";
                    context.font = "bold 14px Arial";
                    context.fillStyle = 'white';
                    context.textAlign = "center";
    
                    context.strokeStyle = '#001566';
                    context.lineWidth = 4;
                    //context.setLineDash([0, 0]);
    
                    angleRad = Math.atan((distance_context_arr[0][2] - dis_y) / (distance_context_arr[0][1] - dis_x));
    
                    //angleDeg = angleRad * 180 / Math.PI; 
    
                    // when we rotate we will be pinching the
                    // top-left hand corner with our thumb and finger
                    context.translate((dis_x + distance_context_arr[0][1]) / 2, (dis_y + distance_context_arr[0][2]) / 2);
    
                    // now rotate the canvas anti-clockwise by degrees
                    // holding onto the translate point
                    context.rotate(angleRad);*/


                    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

                    dis_coordX = gisdk_response.MinXY[0] + (dis_x / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
                    dis_coordY = gisdk_response.MinXY[1] - (dis_y / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

                    mouse_coordX = gisdk_response.MinXY[0] + (distance_context_arr[0][1] / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
                    mouse_coordY = gisdk_response.MinXY[1] - (distance_context_arr[0][2] / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

                    distance = Math.sqrt(Math.pow(dis_coordX - mouse_coordX, 2) + Math.pow(dis_coordY - mouse_coordY, 2));

                    distance_context_arr.push(["distance", distance_context_arr[distance_context_arr.length - 1][1], distance_context_arr[distance_context_arr.length - 1][2], distance_context_arr[0][1], distance_context_arr[0][2], distance.toFixed(2)]);

                    var context = measuringCanvas.getContext('2d');
                    context.clearRect(0, 0, measuringCanvas.width, measuringCanvas.height);

                    redraw_context(distance_context_arr);

                    redraw_shape_area(measuringCanvas, distance_context_arr, 3);

                    distance_context_arr.pop();// distance
                    distance_context_arr.pop(); // line
                    distance_context_arr.pop(); // point

                    redraw_sum_area(measuringCanvas, distance_context_arr);

                    distance_context_arr.push(["point", distance_context_arr[distance_context_arr.length - 1][3], distance_context_arr[distance_context_arr.length - 1][4]]);
                    distance_context_arr.push(["line", distance_context_arr[distance_context_arr.length - 1][1], distance_context_arr[distance_context_arr.length - 1][2], distance_context_arr[0][1], distance_context_arr[0][2]]);
                    distance_context_arr.push(["distance", distance_context_arr[distance_context_arr.length - 1][1], distance_context_arr[distance_context_arr.length - 1][2], distance_context_arr[0][1], distance_context_arr[0][2], distance.toFixed(2)]);



                }


                break;

        }

        //reset
        is_click_point = 0;
        is_delete_line = 0;
    }
   
}

function get_polygon_centroid(pts) {
    var first = pts[0], last = pts[pts.length - 1];
    if (first.x != last.x || first.y != last.y) pts.push(first);
    var twicearea = 0,
        x = 0, y = 0,
        nPts = pts.length,
        p1, p2, f;
    for (var i = 0, j = nPts - 1; i < nPts; j = i++) {
        p1 = pts[i]; p2 = pts[j];
        f = p1.x * p2.y - p2.x * p1.y;
        twicearea += f;
        x += (p1.x + p2.x) * f;
        y += (p1.y + p2.y) * f;
    }
    f = twicearea * 3;
    return { x: x / f, y: y / f };
}

function get_minMax_point(pts) {

    var min_x = pts[0].x;
    var max_x = pts[0].x;

    var min_y = pts[0].y;
    var max_y = pts[0].y;

    for (var i = 1; i < pts.length; i++) {

        min_x = Math.min(min_x, pts[i].x);
        max_x = Math.max(max_x, pts[i].x);

        min_y = Math.min(min_y, pts[i].y);
        max_y = Math.max(max_y, pts[i].y);
    }


    return { min: { x: min_x, y: max_y }, max: { x: max_x, y: min_y } };
    
}

function isPointInPoly(poly, pt) {
    for (var c = false, i = -1, l = poly.length, j = l - 1; ++i < l; j = i)
        ((poly[i].y <= pt.y && pt.y < poly[j].y) || (poly[j].y <= pt.y && pt.y < poly[i].y))
            && (pt.x < (poly[j].x - poly[i].x) * (pt.y - poly[i].y) / (poly[j].y - poly[i].y) + poly[i].x)
            && (c = !c);
    return c;
}

function isPointInTriangle(px, py, ax, ay, bx, by, cx, cy) {

    var v0 = [cx - ax, cy - ay];
    var v1 = [bx - ax, by - ay];
    var v2 = [px - ax, py - ay];

    var dot00 = (v0[0] * v0[0]) + (v0[1] * v0[1]);
    var dot01 = (v0[0] * v1[0]) + (v0[1] * v1[1]);
    var dot02 = (v0[0] * v2[0]) + (v0[1] * v2[1]);
    var dot11 = (v1[0] * v1[0]) + (v1[1] * v1[1]);
    var dot12 = (v1[0] * v2[0]) + (v1[1] * v2[1]);

    var invDenom = 1 / (dot00 * dot11 - dot01 * dot01);

    var u = (dot11 * dot02 - dot01 * dot12) * invDenom;
    var v = (dot00 * dot12 - dot01 * dot02) * invDenom;

    return ((u >= 0) && (v >= 0) && (u + v < 1));
}

var eps = 0.0000001;
function between(a, b, c) {
    return a - eps <= b && b <= c + eps;
}
function segment_intersection(x1, y1, x2, y2, x3, y3, x4, y4) {
    var x = ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) /
        ((x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4));
    var y = ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) /
        ((x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4));
    if (isNaN(x) || isNaN(y)) {
        return false;
    } else {
        if (x1 >= x2) {
            if (!between(x2, x, x1)) { return false; }
        } else {
            if (!between(x1, x, x2)) { return false; }
        }
        if (y1 >= y2) {
            if (!between(y2, y, y1)) { return false; }
        } else {
            if (!between(y1, y, y2)) { return false; }
        }
        if (x3 >= x4) {
            if (!between(x4, x, x3)) { return false; }
        } else {
            if (!between(x3, x, x4)) { return false; }
        }
        if (y3 >= y4) {
            if (!between(y4, y, y3)) { return false; }
        } else {
            if (!between(y3, y, y4)) { return false; }
        }
    }
    return { x: x, y: y };
}

function redraw_sum_area(currCanvas, dis_context_arr)
{

    end_x = dis_context_arr[dis_context_arr.length - 1][3];
    end_y = dis_context_arr[dis_context_arr.length - 1][4]; 


    dis_context_arr.push(["point", end_x, end_y]);

    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
    area = 0;

    point_polygon_arr = [];

    for (i = 0; i < dis_context_arr.length - 3; i += 3) {

        point_polygon_arr.push({ x: dis_context_arr[i][1], y: dis_context_arr[i][2] });

        x1 = gisdk_response.MinXY[0] + (dis_context_arr[i][1] / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
        y1 = gisdk_response.MinXY[1] - (dis_context_arr[i][2] / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

        x2 = gisdk_response.MinXY[0] + (dis_context_arr[i + 3][1] / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
        y2 = gisdk_response.MinXY[1] - (dis_context_arr[i + 3][2] / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;


        area += x1 * y2 - y1 * x2;
    }

    point_polygon_arr.push({ x: dis_context_arr[i][1], y: dis_context_arr[i][2] });

    x1 = gisdk_response.MinXY[0] + (dis_context_arr[i][1] / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
    y1 = gisdk_response.MinXY[1] - (dis_context_arr[i][2] / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

    x2 = gisdk_response.MinXY[0] + (dis_context_arr[0][1] / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
    y2 = gisdk_response.MinXY[1] - (dis_context_arr[0][2] / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

    area += x1 * y2 - y1 * x2;

    center_point = get_polygon_centroid(point_polygon_arr);
    point_polygon_arr.pop(); //get_polygon_centroid function also push first element to the end then fix array  
 
    is_center_point = isPointInPoly(point_polygon_arr, center_point);
  
    if (!is_center_point) {

        p_polygon = intersect(
            point_polygon_arr,
            [
            { x: dis_context_arr[dis_context_arr.length - 3][1], y: dis_context_arr[dis_context_arr.length - 3][2] },
            { x: end_x, y: end_y },
            { x: dis_context_arr[0][1], y: dis_context_arr[0][2] }
            ]
        );  //jquery/intersectionSolution.js

        if (p_polygon.length > 0) {

            center_point = get_polygon_centroid(p_polygon);

            if (isNaN(center_point.x) || isNaN(center_point.y)) {

                
                for (i = 0; i < point_polygon_arr.length - 1; i++) {

                    point1 = segment_intersection(end_x, end_y, dis_context_arr[0][1], dis_context_arr[0][2], point_polygon_arr[i].x, point_polygon_arr[i].y, point_polygon_arr[i+1].x, point_polygon_arr[i+1].y);
                    point2 = segment_intersection(dis_context_arr[dis_context_arr.length - 3][1], dis_context_arr[dis_context_arr.length - 3][2], end_x, end_y, point_polygon_arr[i].x, point_polygon_arr[i].y, point_polygon_arr[i + 1].x, point_polygon_arr[i + 1].y);

                    
                    if (point1 != false) {
                        if (((point1.x != end_x) && (point1.y != end_y)) && ((point1.x != dis_context_arr[0][1]) && (point1.y != dis_context_arr[0][2]))) {

                            center_point.x = (dis_context_arr[dis_context_arr.length - 3][1] + end_x + point1.x) / 3;
                            center_point.y = (dis_context_arr[dis_context_arr.length - 3][2] + end_y + point1.y) / 3;
                      
                            break;
                        }
                        else {

                            if (point2 != false) {
                                if (((point2.x != dis_context_arr[dis_context_arr.length - 3][1]) && (point2.y != dis_context_arr[dis_context_arr.length - 3][2])) && ((point2.x != end_x) && (point2.y != end_y))) {

                                    center_point.x = (point2.x + end_x + dis_context_arr[0][1]) / 3;
                                    center_point.y = (point2.y + end_y + dis_context_arr[0][2]) / 3;

                                    break;
                                }
                            }
                        }
                    }
                    else {

                        if (point2 != false) {

                            if (((point2.x != dis_context_arr[dis_context_arr.length - 3][1]) && (point2.y != dis_context_arr[dis_context_arr.length - 3][2])) && ((point2.x != end_x) && (point2.y != end_y))) {

                                center_point.x = (point2.x + end_x + dis_context_arr[0][1]) / 3;
                                center_point.y = (point2.y + end_y + dis_context_arr[0][2]) / 3;

                                break;
                            }
                        }
                
                    }
                }

                if (isNaN(center_point.x) || isNaN(center_point.y)) {

                    //TODO: 

                    //this is a temporary solution
                    center_point.x = (dis_context_arr[dis_context_arr.length - 3][1] + end_x + dis_context_arr[0][1]) / 3;
                    center_point.y = (dis_context_arr[dis_context_arr.length - 3][2] + end_y + dis_context_arr[0][2]) / 3;

                }
            }
        }
        else
        {
            //TODO: 

            //this is a temporary solution
            center_point.x = (dis_context_arr[dis_context_arr.length - 3][1] + end_x + dis_context_arr[0][1]) / 3;
            center_point.y = (dis_context_arr[dis_context_arr.length - 3][2] + end_y + dis_context_arr[0][2]) / 3;

         
        }

    }

    var context = currCanvas.getContext('2d');
    context.globalCompositeOperation = "source-over";
    
    context.fillStyle = 'white';
    context.textAlign = "center";

    context.strokeStyle = 'red';
    context.lineWidth = 4;


    context.font = "bold 10px Arial";
    context.textBaseline = "middle";


    //superscript_len = 10 + 10/2 
    //scale_units_len = 14*2 + 14/2;

    /*
    context.strokeText(" km", center_point.x + scale_units_len, center_point.y);
    context.fillText(" km", center_point.x + scale_units_len, center_point.y);

    context.strokeText((Math.abs(area / 2) * 0.000001).toFixed(2), center_point.x, center_point.y);
    context.fillText((Math.abs(area / 2) * 0.000001).toFixed(2), center_point.x, center_point.y);
    */

    if (Math.abs(area / 2) > 100000) //km
    {
        superscript_len = 3 * (10/2);
        scale_units_len = 14 * 4;

        center_point.x -= Math.floor((scale_units_len + superscript_len) / 2);

        context.strokeText("2", center_point.x + scale_units_len + superscript_len, center_point.y);
        context.fillText("2", center_point.x + + scale_units_len + superscript_len, center_point.y);

        context.font = "bold 14px Arial";
        context.textBaseline = "hanging"; 
        
        context.strokeText(" km", center_point.x + scale_units_len, center_point.y);
        context.fillText(" km", center_point.x + scale_units_len, center_point.y);

        context.strokeText((Math.abs(area / 2) * 0.000001).toFixed(4), center_point.x, center_point.y);
        context.fillText((Math.abs(area / 2) * 0.000001).toFixed(4), center_point.x, center_point.y);

    }
    else //m
    {
        superscript_len = 2 * (10/2); 
        scale_units_len = 14 * 2.5;

        center_point.x -= Math.floor((scale_units_len + superscript_len) / 2);

        context.strokeText("2", center_point.x + scale_units_len + superscript_len, center_point.y);
        context.fillText("2", center_point.x + + scale_units_len + superscript_len, center_point.y);

        context.font = "bold 14px Arial";
        context.textBaseline = "hanging"; 
       
        context.strokeText(" m", center_point.x + scale_units_len, center_point.y);
        context.fillText(" m", center_point.x + scale_units_len, center_point.y);

        context.strokeText(Math.abs(area / 2).toFixed(0), center_point.x, center_point.y);
        context.fillText(Math.abs(area / 2).toFixed(0), center_point.x, center_point.y);

    }

    //restore the textBaseline to default setting
    context.textBaseline = "alphabetic"; 

    dis_context_arr.pop(); // point

}

function redraw_distance_line(currCanvas, x1, y1, x2, y2)
{
    var context = currCanvas.getContext('2d');
    // start by saving the current context (current orientation, origin)
    context.save();

    context.globalCompositeOperation = "source-over";
    context.font = "bold 14px Arial";
    context.fillStyle = 'white';
    context.textAlign = "center";

    context.strokeStyle = '#001566';
    context.lineWidth = 4;
    //context.setLineDash([0, 0]);

    angleRad = Math.atan((y2 - y1) / (x2 - x1));
    //angleDeg = angleRad * 180 / Math.PI; 

    // when we rotate we will be pinching the
    // top-left hand corner with our thumb and finger
    context.translate((x1 + x2) / 2, (y1 + y2) / 2);

    // now rotate the canvas anti-clockwise by degrees
    // holding onto the translate point
    context.rotate(angleRad);

    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

    dis_coordX = gisdk_response.MinXY[0] + (x1 / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
    dis_coordY = gisdk_response.MinXY[1] - (y1 / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

    mouse_coordX = gisdk_response.MinXY[0] + (x2 / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
    mouse_coordY = gisdk_response.MinXY[1] - (y2 / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

    distance = Math.sqrt(Math.pow(dis_coordX - mouse_coordX, 2) + Math.pow(dis_coordY - mouse_coordY, 2));

    context.strokeText(distance.toFixed(2) + 'm', 0, 0);
    context.fillText(distance.toFixed(2) + 'm', 0, 0);

    // now restore the canvas flipping it back to its original orientation
    context.restore();

    is_delete_line = 0;

    return distance.toFixed(2); 
}



/*function GetDistancePointsResponse(response) {
    caliper.map.hide_progress_bar(); 
    $.unblockUI();

    //PGL - Hebrew Support
    ///////////////////////////////////////////////////////////////////////
    pgl_json_response = caliper.get_json_string(response);

    //pgl_json_response_windows1255 = windows1255.decode(pgl_json_response);
    pgl_json_response_utf8 = decodeUtf8(pgl_json_response);

    //response = fromJsonString(pgl_json_response_windows1255);
    response = fromJsonString(pgl_json_response_utf8);
    ///////////////////////////////////////////////////////////////////////

    for (i = 1; i < distance_point_context_arr .length; i++)
    {
        var context = distance_canvas.getContext('2d');
        context.globalCompositeOperation = "source-over";
        context.font = "bold 12px Arial";
        context.fillStyle = 'black';
        context.fillText(response.arrDistance[i - 1].toFixed(2) + ' ק"מ', distance_point_context_arr [i][1] - 5, distance_point_context_arr [i][2] - 5);

    }

    sum_points = 0;
    response.arrDistance.forEach(function (dis) {
        sum_points += dis;
    });

    ShowMeasureWindow(sum_points.toFixed(2));

 
    //clean and reset
    dis_x = 0;
    dis_y = 0;
    distance_context_arr.splice(0, distance_context_arr.length);
    distance_point_context_arr .splice(0, distance_point_context_arr .length);
    is_click_point = 0;
    is_delete_line = 0;


    //curr_lon11 = [];
    //curr_lat11 = [];

}*/


var deleteByMeasureMousedown = function (evt) {
    deleteDistanceLine(evt);

};

//curr_lon11 = [];
//curr_lat11 = [];

var measureMouseClicking = function (evt) {

    var mousePos = getMousePos(evt, measuringCanvas);

    //var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
    //curr_lon11.push([mousePos.x,gisdk_response.startCoord[0] + ((mousePos.x - gisdk_response.startPixle[0]) * gisdk_response.diffLonLat[0])]); 
    //curr_lat11.push([mousePos.y,gisdk_response.startCoord[1] + ((mousePos.y - gisdk_response.startPixle[1]) * gisdk_response.diffLonLat[1])]);  

    //curr_lon11.push(gisdk_response.MinXY[0] + (mousePos.x / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000);
    //curr_lat11.push(gisdk_response.MinXY[1] - ((mousePos.y) / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000);

    //console.log("mousePos.ymousePos.ymousePos.ymousePos.y", mousePos.y);
    //console.log("evt.clientYevt.clientYevt.clientYevt.clientY", evt.clientY);
    //alert($("#header_table").height());

    //alert(type); 

    createDistancePoint(mousePos);  
};



var measureMouseMoving = function (evt) {

    //closeAllParentButtonToolBox();
    
    var mousePos = getMousePos(evt, measuringCanvas);

    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
  
    coord_X = gisdk_response.MinXY[0] + (mousePos.x / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000 ;
    coord_Y = gisdk_response.MinXY[1] - (mousePos.y / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000; 

    //$("#currCoord").text("X: " + coord_X.toFixed(1) + " Y: " + coord_Y.toFixed(1) + " px: " + mousePos.x + " py: " + mousePos.y);
    $("#currCoord").text("X: " + coord_X.toFixed() + " Y: " + coord_Y.toFixed());

    createDistanceLine(mousePos);  
};

var measureMouseDblclicking = function (evt) {
   
    createEndDistancePoint();

};

var measureonMousewheel = function (evt) {

    /*
    //clean and reset
    dis_x = 0;
    dis_y = 0;

    distance_context_arr.splice(0, distance_context_arr.length);
    distance_point_context_arr.splice(0, distance_point_context_arr.length);

    shape_context_arr.splice(0, shape_context_arr.length);

    is_click_point = 0;
    is_delete_line = 0;*/


    //temp = caliper.gisdk.ButtonController.getButton("gisdk_pan_button");
    //temp.mouseDown();

    //is_measureonMousewheel = 1;

    //$("#map_window").trigger("mousewheel");
    toolkit.pgl_map.onMousewheel(evt);
 
};

var isEscapeButtonPressed = function (evt) {

    
    if (evt.keyCode == 27) { // escape key maps to keycode '27'

        if (jQuery.inArray(caliper.map.command, ["zmin"]) >= 0) {
            if (caliper.map.select_area_works()) {
                var select_area_obj = jQuery(caliper.map.mapContainer).imgAreaSelect({ instance: true });
                if (typeof select_area_obj == "object") select_area_obj.cancelSelection();

                caliper.map.cancelAreaSelection = true;
            }

        }
        //if (jQuery.inArray(caliper.map.command, ["measuring"]) >= 0)
        if (distance_context_arr.length > 0) {
            //clean and reset
            dis_x = 0;
            dis_y = 0;
            distance_context_arr.splice(0, distance_context_arr.length);
            is_click_point = 0;
            is_delete_line = 0;

            //clear context on canvas
            //var context = measuringCanvas.getContext('2d');
            //context.clearRect(0, 0, measuringCanvas.width, measuringCanvas.height);
            hideMeasureWindow();


        }
        //if (jQuery.inArray(caliper.map.command, ["selection"]) >= 0)


        if (jQuery.inArray(caliper.map.command, ["selection", "RSSelection", "flowSelection"]) >= 0) {

            if (((exsiting_circle_arr.length > 0) || (exsiting_polygon_arr.length > 0)) && (shape_context_arr.length == 0)) {

                //if (global_target_Layer != null)
                //{
                //var active_layer = ($("#list_of_thematicMaps").select2('data')[0].targetLayer != null) ? $("#list_of_thematicMaps").select2('data')[0].targetLayer : global_target_Layer;

                if (caliper.map.command == "RSSelection") {
                    pgl.utilities.clearDrawings([RSSelection.routesLayerName, RSSelection.routesLayerName + "_end"]);
                }
                else if (caliper.map.command == "flowSelection") {


                    pgl.utilities.clearDrawings([displayNodeFlow.PolyName]);

                }
                else {
                    //var active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];
                    pgl.utilities.clearDrawings([ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]]);
                }



                //}

            }
            else if (shape_context_arr.length > 0) {


                shape_context_arr.splice(0, shape_context_arr.length);

                //clear context on canvas
                var context = selectionCanvas.getContext('2d');
                context.clearRect(0, 0, selectionCanvas.width, selectionCanvas.height);



                is_click_point = 0;
                is_delete_line = 0;

                redraw_shape(selectionCanvas, exsiting_circle_arr.concat(exsiting_polygon_arr));


                for (j = 0; j < exsiting_fill_arr.length; j++) {

                    redraw_shape_area(selectionCanvas, exsiting_fill_arr[j], 2);

                }

            }


        }

    }
    

};

 
function ShowMeasureWindow(distance) {

    jQuery("#measures_message").html("המרחק הכולל : " + distance + ' ק"מ');

    jQuery("#measure_window").show()

     .offset({ "top": jQuery(window).height()- jQuery("#measure_window").height()*1.5, "left": jQuery(window).width() / 2 - jQuery("#measure_window").width() / 2 })

       
     .animate({ opacity: 0.95 }, 100)

   
    .draggable({
        handle: '.title_bar', scroll: false,
        containment: [0,0, window.innerWidth - $("#measure_window").outerWidth(), window.innerHeight - $("#measure_window").height()]
    });
   

};

function hideMeasureWindow() {

    jQuery('#measure_window').hide();

    //clear context on canvas
    var context = measuringCanvas.getContext('2d');
    context.clearRect(0, 0, measuringCanvas.width, measuringCanvas.height);
}


function alwaysShow(mesggage) {

    jQuery("#alwaysShow_message").html(mesggage);

    jQuery("#alwaysShow_window").show()

     .offset({ "top": (jQuery(window).height() - jQuery("#alwaysShow_window").height() )/2, "left": (jQuery(window).width() - jQuery("#alwaysShow_window").width() )/2 })
   
     .animate({ opacity: 0.95 }, 100)


    .draggable({
        handle: '.title_bar', scroll: false,
        containment: [0, 0, window.innerWidth - $("#alwaysShow_window").outerWidth(), window.innerHeight - $("#alwaysShow_window").height()]
    });


};

function load_and_update_blockUI(id, callback, dir) {
    //$("#message").load("Help/base.html"); 

    /*$.ajax({
        url: 'Help/home.html',
        success: function (data) {
            $("#" + id).html(data);   
        }
    });*/

    /*$("#" + id).load("Help/home.html", function (responseTxt, statusTxt, xhr) {
       if (statusTxt == "success")
           alert("External content loaded successfully!");
       if (statusTxt == "error")
           alert("Error: " + xhr.status + ": " + xhr.statusText);
   });*/


    $("#" + id).load(dir);

    callback();

}

function set_and_update_blockUI(id, callback, strings_arr) {

    
    $('#' + id).html("");

    /*for(i=0; i<strings_arr.length; i++)
    {
        if (i==1)
        {
            span = "<div style='width:100%; text-align:center;'><span style=' font-size: 16pt; font-family: Arial; color: #2e74b5;'>" + strings_arr[i] + "</span></div><br/>";
        }
        else if (i==3)
        {
            span = "<span style=' font-size: 11pt; font-family: Arial; color: #2e74b5;'>" + strings_arr[i] + "</span><br/>";
        }
        else
        {
            span = "<span style=' font-size: 11pt; font-family: Arial;'>" + strings_arr[i] + "</span><br/>";
        }
        
        $('#' + id).append(span);
  
    }*/

    text_type = 0;
    text = "";
    start_ul = true;

    for (i = 0; i < strings_arr.length; i++)
    {
        if (i==0)
        {
            text += "<div style='width:100%; text-align:center;'><span style=' font-size: 16pt; font-family: Arial; color: #2e74b5; font-weight:600;'>" + strings_arr[i] + "</span></div></br>";
        }
        else
        {
            var has_only_stars = new RegExp("^[*\s]+$").test(strings_arr[i]);
            if (has_only_stars)
            {
                
                text_type = (strings_arr[i].match(/[/*]/g) || []).length;

                if (text_type == 2)
                {
                    if (start_ul)
                    {
                        text += "<ul>";
                        start_ul = false;
                    }
                }
                else if (text_type == 3)
                {
                    text_type = 2;
                }
                else if (text_type == 4)
                {
                    text += "</ul>";
                    start_ul = true;
                    text_type = 1;
                }

            }
            else
            {
              
                switch (text_type)
                {
                    case 0:
                        text += "<span style=' font-size: 11pt; font-family: Arial;'>" + strings_arr[i] + "</span><br/>";
                        break;
                    case 1:
                        text += "<br/><span style=' font-size: 11pt; font-family: Arial; color: #2e74b5;'><span style='text-decoration: underline; font-weight:600;'>" + strings_arr[i] + "</span>: </span><br/>";
                        text_type = 0;
                        break;
                    case 2:
                        text += "<li style=' font-size: 11pt; font-family: Arial; color: #2e74b5; font-weight:600;'>" + strings_arr[i] + ": </li>";
                        text_type = 2.1; 
                        break;
                    case 2.1:
                        text += "<span style=' font-size: 11pt; font-family: Arial;'>" + strings_arr[i] + "</span>";
                        text_type = 2.2;
                        break;
                    case 2.2:
                        text += "<br/><span style=' font-size: 11pt; font-family: Arial;'>" + strings_arr[i] + "</span>";
                }
           
            }   
        }

    }

    $('#' + id).html(text); 
    //console.log("allHTML", $('#' + id).html()); 
    callback();
}


update_blockUI = function (id) {
    //$("#" + id).after($('<input type="button" value="test">'));

    $.blockUI({
       
        message: $('#' + id),

        css: {
            width: (jQuery(window).width() /3).toFixed(0) + 'px',
            height: (jQuery(window).height() / 1.5).toFixed(0) + 'px',
            border: 'none',
            backgroundColor: 'white',
            color: 'black',
            overflow: 'auto',
            '-webkit-transform': 'translateZ(0)',
            cursor: 'auto',
            opacity: 0.95,
            left: (jQuery(window).width() / 2 - (jQuery(window).width() /3) / 2).toFixed(0) + 'px',
            top: (jQuery(window).height() / 2 - (jQuery(window).height() /1.5) / 2).toFixed(0) + 'px',
            textAlign: 'right',
            padding: '5px 15px 0 20px'
        },
        //onOverlayClick: $.unblockUI,
        overlayCSS: {
            backgroundColor: '#404040', opacity: 0.6, cursor: 'auto'
        },
        // z-index for the blocking overlay 
        baseZ: 7502,
        // fadeIn time in millis; set to 0 to disable fadeIn on block 
        fadeIn: 500,
        // fadeOut time in millis; set to 0 to disable fadeOut on unblock 
        fadeOut: 500
    });

  
    var $new_button = $('<img id="help_cencel" src="/icons/help_cencel.png" style="position:absolute; left:5px;" onclick="$.unblockUI(); jQuery(&quot;#choice_window&quot;).hide();"/>');

    $new_button.prependTo($('.blockMsg'));

    //var $new_empty_line = $('<br/>&nbsp;');
    //$new_empty_line.appendTo($('.blockMsg'));

    //$('.blockOverlay').attr('title', 'Click to unblock').click($.unblockUI);
    //$('.blockMsg').dblclick($.unblockUI);
    //$('.blockOverlay').click($.unblockUI);


    $('.blockOverlay').click(function () {
        $.unblockUI(); 
        $('#choice_window').hide(); 
    });


}

update_blockUI_newsletter = function (id) {
    //$("#" + id).after($('<input type="button" value="test">'));

    
    //$('#' + id).height(Math.round(jQuery(window).height() - 40 - 200 - 50 - 110));
    //$('#' + id).css({ "margin": "200px 0 160px 0" });

    $('#' + id).height(Math.round(600 - 200 - 110 - 85));
    $('#' + id).css({ "margin": "200px 0 195px 0" });  //110+85
    

    /*
    $('#' + id).height(Math.round(jQuery(window).height() - 40 - 80 - 50 - 110));
    $('#' + id).css({ "margin": "80px 0 160px 0" });
    */

    $.blockUI({

        message: $('#'+ id),

        css: {
            'max-width': (jQuery(window).width()).toFixed(0) + 'px',
            width: '800px',
            //height: (jQuery(window).height() - 40).toFixed(0) + 'px',
            height: '600px',
            border: 'none',
            backgroundColor: 'white',
            color: 'black',
            overflow: 'auto',
            '-webkit-transform': 'translateZ(0)',
            cursor: 'auto',
            opacity: 1.0,
            left: (jQuery(window).width() / 2 - (800 / 2)).toFixed(0) + 'px',
            //top: (jQuery(window).height() / 2 - (jQuery(window).height() - 40) / 2).toFixed(0) + 'px',
            top: (jQuery(window).height() / 2 -  600 / 2).toFixed(0) + 'px',
            textAlign: 'right' //,
            //padding: '5px 15px 0 20px'
        },
        //onOverlayClick: $.unblockUI,
        overlayCSS: {
            backgroundColor: '#404040', opacity: 0.6, cursor: 'auto'
        },
        // z-index for the blocking overlay 
        baseZ: 7502,
        // fadeIn time in millis; set to 0 to disable fadeIn on block 
        fadeIn: 500,
        // fadeOut time in millis; set to 0 to disable fadeOut on unblock 
        fadeOut: 500
    });

    
    var $newletter_header = $('<img src="/icons/top-email-bg-photo.png" style="width: 100%; height: 200px; position: absolute; z-index:1;" />'
        + '<div style="display: flex; justify-content: center;"><img src="/icons/email-logo.png" style="position: absolute; z-index:2;" />'
        + '<span style="z-index:2; position:absolute; top:140px; font-family: Assistant-Regular; font-size: 18px; letter-spacing: 0.82px; color: #ffffff;">מערכת לניהול מידע תכנוני</span></div > ');

    
    /*
    var $newletter_header = $('<img src="/icons/israel_header_flag.png" style="width: 100%; height: 80px; position: absolute; z-index:1;" />'
        + '<div style="display: flex; justify-content: left;"><img src="/icons/logo-small-blue.png" style="position: absolute; z-index:2; top:21px; left:130px;" /> </div >');
    */

    $newletter_header.prependTo($('.blockMsg'));
    

    
    var $newletter_tools = $('<table style="border: none; border-collapse: collapse; padding:0px; margin:0; position:absolute; bottom:110px; width:100%; height:85px; font-family:Assistant-SemiBold; font-size:15px; color: #565656;">'
        
        
        + '<tr><td style="text-align: center; padding: 10px 0 0 0;"><input type="checkbox" id="newsletterCheckbox" onclick="if (this.checked) {localStorage.setItem(&apos;newsletter&apos;, false);} else {localStorage.setItem(&apos;newsletter&apos;, true);}" style="cursor:pointer;"><labe for="newsletterCheckbox" style="font-family: Assistant-Regular; font-size: 16px; position: relative; top: -1.5px;">אל תציג הודעה זו שוב</label ></td></tr>'


        + '<tr><td style="text-align: center; padding: 0 0 10px 0;"><input id="read_news_button" type="button" class="tool-menu-buttons" onclick="$.unblockUI();" onmouseenter="$(this).addClass(&apos;hover-tool-menu-buttons&apos;);" onmouseleave="$(this).removeClass(&apos;hover-tool-menu-buttons&apos;);" style="width: 70px; height: 30px;" value="סגור" /></td></tr></table>');
    $newletter_tools.appendTo($('.blockMsg'));
    

    
    var $newletter_footer = $('<div style="direction: ltr; position: absolute; bottom:0px; width: 100%; height:110px; background-color: #4f4f4f;">'
        + '<img src="/icons/email-footer-logos.png" style="display: block; margin:10px auto 0 auto;"/>'
        + '<a title="GIS Mapping software developed by PGL" href="https://pgl.co.il/" target="_blank" style="position: relative; top:5px;">'
        + '<img src="/icons/pgl-new-logo.png" style="float: left; padding: 0 0 0 10px;"/>'
        + '<span style="float: left; padding: 10px 0 0 5px; font-family:Assistant-Regular; letter-spacing: 0.42px; font-size: 11px; color: #dfdfdf;">Developed by PGL</span></a></div > ');

    $newletter_footer.appendTo($('.blockMsg'));
    


    //var $new_empty_line = $('<br/>&nbsp;');
    //$new_empty_line.appendTo($('.blockMsg'));

    //$('.blockOverlay').attr('title', 'Click to unblock').click($.unblockUI);
    //$('.blockMsg').dblclick($.unblockUI);


    //$('.blockOverlay').click($.unblockUI);


};


update_blockUI_byURL = function (id , src, title) 
{
    
    $('#' + id).attr('src', src);

    $.blockUI({

        message: $('#' + id),

        css: {
            width: (jQuery(window).width() / 1.25).toFixed(0) + 'px',
            //width: '825px',
            //height: (jQuery(window).height() / 1.15).toFixed(0) + 'px',
            height: (jQuery(window).height() / 1.2).toFixed(0) + 'px',

            border: 'none',
            backgroundColor: 'white',
            color: 'black',
            overflow: 'auto',
            //'-webkit-transform': 'translateZ(0)',
            cursor: 'pointer',
            opacity: 0.95,

            //left: ((jQuery(window).width() - 815 - 10) / 2).toFixed(0) + 'px',
            left: ((jQuery(window).width() - jQuery(window).width() / 1.25) / 2).toFixed(0) + 'px',

            //top: ((jQuery(window).height() - jQuery(window).height() / 1.15 - 42) / 2).toFixed(0) + 'px',
            top: ((jQuery(window).height() - jQuery(window).height() / 1.2 - 42) / 2).toFixed(0) + 'px',
            textAlign: 'right',
            padding: '37px 0px 5px 0px'
        },
        //onOverlayClick: $.unblockUI,
        overlayCSS: {
            backgroundColor: '#404040', opacity: 0.6, cursor: 'auto'
        },
        // z-index for the blocking overlay 
        baseZ: 7502,
        // fadeIn time in millis; set to 0 to disable fadeIn on block 
        fadeIn: 500,
        // fadeOut time in millis; set to 0 to disable fadeOut on unblock 
        fadeOut: 500
    });
      
    var $header_city_report = $('<div style="position:fixed; top:inherit; height:32px; width:' +(jQuery(window).width() / 1.25 -5).toFixed(0)+'px; margin: 3px 2px 0 0; z-index:1; background: rgba(223, 223, 223, 0.6); border-radius: 5px;"><table style="width:100%"><tr>' +

        '<td style="text-align: right; width:103px;"><a href="' + src + '" target="_blank"  style="padding: 0 20px 0 0; color: #216490;">פתח בחלון חדש</a></td>' +
        //'<td style="text-align: center;"><a href="' + src + '" target="_blank" style="position: absolute; top: 3px; width: 100%; color: transparent;"><span style="color: #666; font-family:Open Sans, sans-serif; font-size: 1.5em; font-size: 1.5em; font-weight: bold; margin: 0 0 0 0; display: block;">' + title + '</span></a></td>' +
        '<td style="text-align: left;"><img src="/icons/help_cencel.png" style="margin: 3px 0 0 0;" onclick="$.unblockUI();"/></td></tr></table>' +
        '<a href="' + src + '" target="_blank" style="position: relative; top: -20px; color: transparent; display: table; margin: 0 auto;"><span style="color: #666; font-family:Open Sans, sans-serif; font-size: 1.5em; font-size: 1.5em; font-weight: bold; margin: 0 0 0 0; display: block;">' + title + '</span></a>'+
        '</div>');

    $header_city_report.prependTo($('.blockMsg'));

    $('.blockOverlay').click($.unblockUI);

}

function update_blockUIMessage(id, dir) {
  
    $("#" + id).load(dir);

}

// displays image
var showImage = function (result, divId) {
    //jQuery("#image_test").css("visibility", "visible");

    // use URL context to display image
    var url = window.URL || window.webkitURL;
    //$("#image_test").html($("<img/>", { src: url.createObjectURL(result) }));
    $("#" + divId).html($("<img/>", { src: url.createObjectURL(result), css: { height: 'auto', width: '100%' } })); 
    // $("#image").css("position", "relative");
    //$("#image").css("zIndex", 7470); 
};

/*function load_image(image_full_name, myDivId) {
    $.ajax({
        //url: "/PglTempImage/old/~lad15.bmp",
        url: "/PglTempImage/" + image_full_name,
        type: "GET",
        dataType: 'binary',
        responseType: 'arraybuffer',
        divId: myDivId,
        processData: false,
        success: function (result) {
            // create unsigned Int array and convert this array into blob
            var arrayBufferView = new Uint8Array(result);
            result = new Blob([arrayBufferView], { type: "image/png" });
            showImage(result, this.divId);

        },
        error: function (xhr, ajaxOptions, thrownError) {
            //console.log(xhr.status);
            //console.log(thrownError);
        }
    });

}*/

function load_image(image_full_name, myDivId) {
    $.ajax({
        //url: "/PglTempImage/old/~lad15.bmp",
        url: "/PglTempMapFiles/" + image_full_name,
        type: "GET",
        dataType: 'binary',
        responseType: 'arraybuffer',
        divId: myDivId,
        processData: false,
        success: function (result) {
            // create unsigned Int array and convert this array into blob
            var arrayBufferView = new Uint8Array(result);
            result = new Blob([arrayBufferView], { type: "image/png" });
            showImage(result, this.divId);

        },
        error: function (xhr, ajaxOptions, thrownError) {
            //console.log(xhr.status);
            //console.log(thrownError);
        }
    });

}


// select2: add class "select2-rendered__match" to results search  
function markMatch(text, term) {
    // Find where the match is
    var match = text.toUpperCase().indexOf(term.toUpperCase());

    var $result = $('<span></span>');

    // If there is no match, move on
    if (match < 0) {
        return $result.text(text);
    }

    // Put in whatever text is before the match
    $result.text(text.substring(0, match));

    // Mark the match
    var $match = $('<span class="select2-rendered__match"></span>');
    $match.text(text.substring(match, match + term.length));

    // Append the matching text
    $result.append($match);

    // Put in whatever is after the match
    $result.append(text.substring(match + term.length));

    return $result;
}

// select2: change old search function to this function   
function matchStart(term, text, element) {

    if (element.search.toUpperCase().indexOf(term.toUpperCase()) != -1) {  
    //if (element.search.toUpperCase().indexOf(term.toUpperCase()) == 0) {
        return true;
    }
    return false;
}

var elementOnWindow = new Array();

function placingAllElementOnWindow()
{
    for (i = 0; i < elementOnWindow.length; i++)
    {
        placingElementOnWindow(elementOnWindow[i][0], elementOnWindow[i][1], elementOnWindow[i][2], elementOnWindow[i][3], elementOnWindow[i][4]);
    }

    $("#accordion_wrap").css({ left: 65, top: 0 });
}

function placingElementOnWindow(id, width, height, left, top)
{
  
    if ((left) > window.innerWidth) //+ width
    {
        left = $("#"+ id).outerWidth();
    }

    if ((top + height) > window.innerHeight)
    {
        top = 0;
    }

    $("#" + id).css({ left: window.innerWidth - left, top: top });

  
}

function select2_search(id, term) {

    $("#"+id).select2('open');

    // Get the search box within the dropdown or the selection
    // Dropdown = single, Selection = multiple
    var $search = $("#" + id).data('select2').dropdown.$search || $("#" + id).data('select2').selection.$search;
    // This is undocumented and may change in the future

    $search.val(term);
    $search.trigger('keyup');
    

    
    $("#פרויקטיםכבישים_sub_menu option:selected").prop("selected", false);
}


function randomPassword() {
    //var chars = "abcdefghijklmnopqrstuvwxyz!@#$%^&*()- +<>ABCDEFGHIJKLMNOP1234567890";
    var chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOP1234567890";
    var pass = "";
    for (var x = 0; x < 10; x++) {
        var i = Math.floor(Math.random() * chars.length);
        pass += chars.charAt(i);
    }
    return pass;
}

function showChoiceWindow(message, myFunction, param1, param2) {
    //jQuery("#choice_message").text(message);
    jQuery("#choice_message").html(message);
    
    jQuery("#yes_choice").unbind("click"); // avoid binding the event too many times
    jQuery("#yes_choice").on("click", { param1: param1, param2: param2 }, myFunction);
    //jQuery("#yes_choice").one("click", { param1: param1, param2: param2 }, myFunction);

    jQuery("#choice_window").show()

    .offset({ "top": jQuery(window).height() / 2 - jQuery("#choice_window").height() / 2, "left": jQuery(window).width() / 2 - jQuery("#choice_window").width() / 2 })

    .animate({ opacity:1.0 }, 100)

    .draggable({ handle: '.title_bar', scroll: false, containment: [0, 0, window.innerWidth - $("#choice_window").outerWidth(), window.innerHeight - $("#choice_window").height()] }); 

}


function printElement(elem) {

    //elem = $('#' + id).children(':first');
    //alert($(elem).get(0).tagName);

    if ($(elem).get(0).tagName != "IMG") {
        html2canvas($(elem), {
            onrendered: function (canvas) {
                printCanvas(canvas);
            }
        });
    }
    else // img
    {
        var canvas = document.createElement('canvas');
        canvas.width = $(elem).width();
        canvas.height = $(elem).height();
        var ctx = canvas.getContext("2d");
        ctx.drawImage($(elem).get(0), 0, 0, $(elem).width(), $(elem).height());
        printCanvas(canvas);
    }
}

function printCanvas(canvas) {

    var dataUrl = canvas.toDataURL(); //attempt to save base64 string to server using this var
    var windowContent = '<!DOCTYPE html>';
    windowContent += '<html>'
    windowContent += '<head><title></title></head>';
    windowContent += '<body>'
    windowContent += '<img src="' + dataUrl + '">';
    windowContent += '</body>';
    windowContent += '</html>';
    var printWin = window.open('', '', "resizable=yes,scrollbars=yes,toolbar=yes,location=yes,status=yes,menubar=yes");//window.open('', '', 'width=340,height=260');
    printWin.document.open();
    printWin.document.write(windowContent);
   
    //var is_chrome = !!window.chrome && (!!window.chrome.webstore || !!window.chrome.runtime);
    var is_chrome = /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor);

    if (is_chrome) {
        //give 1 seconds to print, then print
        setTimeout(function () { printWin.print(); }, 100);
        //and then close
        setTimeout(function () { printWin.close(); }, 101);        
    }
    else {
        printWin.document.close(); // necessary for IE >= 10
        printWin.focus();  // necessary for IE >= 10

        printWin.print();
        printWin.close();
    }
 
}

function saveCanvas(canvas) {

    canvas = canvas.get(0); //$('#theme_canvas').get(0) same to DOM element: document.getElementById('theme_canvas'); 

    // For IE (tested 10+)
    if (window.navigator.msSaveOrOpenBlob) {
        window.navigator.msSaveBlob(canvas.msToBlob(), 'map.png');
    }
    else {

        var link = document.createElement("a");
        link.download = 'map.png';
        link.href = canvas.toDataURL();
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
                      
    }
   
}

/*$.extend($.ui.autocomplete.prototype.options, {
    open: function (event, ui) {
        $(this).autocomplete("widget").css({
            "width": $(this).data("width"), //$(this).data("width") same to: $(this).attr("data-width")
            "height": $(this).data("height")
        });
    }
});*/ 


function setLibrary() {

    /*jQuery.ajax({
        type: "POST",  
        url: "libraryHandler.ashx",
        dataType: "html",
        success: function (response) {
            //alert("success");
            jQuery('#library_overlay').css({ "visibility": "visible" });
            jQuery('#library_div').append(response); // or response
            //jQuery('#library_div').css({ "visibility": "visible", "left": (jQuery(window).width() / 2 - (jQuery(window).width() /3) / 2).toFixed(0) + 'px', "top": (jQuery(window).height() / 2 - (jQuery(window).height() /1.5) / 2).toFixed(0) + 'px'});
            jQuery('#library_div').css({ "visibility": "visible", "left": jQuery(window).width() / 2 - 512 + 'px', "top": jQuery(window).height() / 2 - 300 + 'px' });

        },
        error: function () {             
            jQuery('#library_div').append('error');
        }
    });*/

    if (!is_library_open) {
        setappropriateSlys(start_key_slys);
    }
    //jQuery('#pgl_overlay').css({ "visibility": "visible" });
    $("#pgl_overlay").fadeIn(500);

    jQuery('#library_div').css({ "visibility": "visible", "left": jQuery(window).width() / 2 - 512 + 'px', "top": jQuery(window).height() / 2 - 300 + 'px' });
    

    is_library_open = true;

}

function hideOverlay() {
    $(".element_lib_visible").css({ "visibility": "hidden" });

    /*jQuery("#library_overlay").css({ "visibility": "hidden" });
    jQuery('#library_div').css({ "visibility": "hidden" });
    jQuery('#library_div').html("");*/

    $("#pgl_overlay").fadeOut(500);
    //jQuery("#pgl_overlay").css({ "visibility": "hidden" });

    //jQuery('#library_div').css({ "visibility": "hidden" });
    //document.body.style.overflow = 'hidden';

    is_library_open = false;

    $("#library_button").parent().css("background-color", "#4f4f4f");
    $("#library_button").removeClass('selected-tool-button-header');
}


var deleteShapeMousedown = function (evt) {

    deleteShape(evt, selectionCanvas, shape_context_arr, exsiting_polygon_arr, exsiting_circle_arr, exsiting_fill_arr);

};

var shapeMouseClicking = function (evt) {

    var mousePos = getMousePos(evt, selectionCanvas);
    var active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];

    createShapePoint(mousePos, selectionCanvas, active_layer, shape_context_arr, geoSelectControl.selecting_action);
};

var shapeMouseClicking_RS = function (evt) {

    if (RSSelection.shape.countChoices > 0) {

        $("input[name=RSshape_groupLine][value=2]").prop('disabled', true);
        $('input[name=RSshape_groupLine][value=2]').css('cursor', 'not-allowed');

        if ($("input[name=RSshape_groupLine][value=2]").prop('checked')) {

            $("input[name=RSshape_groupLine][value=1]").prop('checked', true);
            RSSelection.shape.groupLine = 1;
        }
    }

    var mousePos = getMousePos(evt, selectionCanvas);
    var active_layer = RSSelection.routesLayerName; 

    createShapePoint(mousePos, selectionCanvas, active_layer, shape_context_arr, "Add");
};

var shapeMouseClicking_flow = function (evt) {

    var active_layer = displayNodeFlow.PolyName;

    pgl.utilities.clearDrawings([active_layer]);

    var mousePos = getMousePos(evt, selectionCanvas);
    

    createShapePoint(mousePos, selectionCanvas, active_layer, shape_context_arr, "Add");
};


var shapeMouseMoving = function (evt) {

    var mousePos = getMousePos(evt, selectionCanvas);
    var active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];

    /*
    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

    coord_X = gisdk_response.MinXY[0] + (mousePos.x / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
    coord_Y = gisdk_response.MinXY[1] - (mousePos.y / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

    $("#currCoord").text("X: " + coord_X.toFixed() + " Y: " + coord_Y.toFixed());
    */

    createShapeLine(mousePos, selectionCanvas, active_layer, shape_context_arr, exsiting_polygon_arr, exsiting_circle_arr, exsiting_fill_arr, geoSelectControl.selecting_action);
};

var shapeMouseMoving_RS = function (evt) {

    var mousePos = getMousePos(evt, selectionCanvas);
    var active_layer = RSSelection.routesLayerName;

    /*
    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

    coord_X = gisdk_response.MinXY[0] + (mousePos.x / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;
    coord_Y = gisdk_response.MinXY[1] - (mousePos.y / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

    $("#currCoord").text("X: " + coord_X.toFixed() + " Y: " + coord_Y.toFixed());
    */

    createShapeLine(mousePos, selectionCanvas, active_layer, shape_context_arr, exsiting_polygon_arr, exsiting_circle_arr, exsiting_fill_arr, "Add");
};

var shapeMouseMoving_flow = function (evt) {

    var mousePos = getMousePos(evt, selectionCanvas);
    var active_layer = displayNodeFlow.PolyName;

    createShapeLine(mousePos, selectionCanvas, active_layer, shape_context_arr, exsiting_polygon_arr, exsiting_circle_arr, exsiting_fill_arr, "Add");


    if (isMouseDblclicking_flow) {

        isMouseDblclicking_flow = false;

        displayNodeFlow.is_change = true;

        var currTool = caliper.gisdk.ButtonController.currentTool;
        if (currTool != null) {
            var commandButton = currTool.button.attr("gisdk_command");
            //var buttonID = currTool.button.attr("id")
            if (commandButton == "flowSelection") {

                //currTool.Select(false);

                temp = caliper.gisdk.ButtonController.getButton("gisdk_pan_button");
                temp.mouseDown();
            }
        }
    }
};


var shapeMouseDblclicking = function (evt) {

    var active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];

    createEndShapePoint(selectionCanvas, active_layer, shape_context_arr, exsiting_polygon_arr, exsiting_circle_arr, exsiting_fill_arr, geoSelectControl.selecting_action, is_draw_slecShape,1);
};


var shapeMouseDblclicking_RS = function (evt) {

    RSSelection.shape.countChoices++;

    var active_layer = RSSelection.routesLayerName;

    createEndShapePoint(selectionCanvas, active_layer, shape_context_arr, exsiting_polygon_arr, exsiting_circle_arr, exsiting_fill_arr, "Add", true ,2);
};

var shapeMouseDblclicking_flow = function (evt) {

    var active_layer = displayNodeFlow.PolyName;

    createEndShapePoint(selectionCanvas, active_layer, shape_context_arr, exsiting_polygon_arr, exsiting_circle_arr, exsiting_fill_arr, "Add", true, 3);

    isMouseDblclicking_flow = true; 


};



//var selection_by = null;
//var dis_x;
//var dis_y;
var shape_context_arr = new Array();


var existing_shape_selection = [];
var hidden_shape_selection = [];

var exsiting_circle_arr = new Array();

var exsiting_polygon_arr = new Array();
var exsiting_fill_arr = new Array();

var hidden_layer_drawings_arr = new Array();



//var is_click_point = 0;

//var is_delete_line = 0;

function createShapePoint(mousePos, canvas, layer, shapeArr, action) {

    /*if (!is_click_point) //first point 
    {
        shape_context_arr.splice(0, shape_context_arr.length);
    }*/ 
    //if (global_target_Layer != null) {
        //var active_layer = ($("#list_of_thematicMaps").select2('data')[0].targetLayer != null) ? $("#list_of_thematicMaps").select2('data')[0].targetLayer : global_target_Layer;
        //var active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];
        if (!is_delete_line) {
            var context = canvas.getContext('2d');
            context.beginPath();
            context.globalCompositeOperation = "source-over";
            context.setLineDash([0, 0]);
            context.arc(mousePos.x, mousePos.y, 1, 0, 2 * Math.PI, false);
            context.fillStyle = (action == "Add") ? 'blue' : 'red'; 
            context.fill();
            //context.lineWidth = 1;
            //context.strokeStyle = 'red';
            //context.stroke();

            dis_x = mousePos.x;
            dis_y = mousePos.y;

            shapeArr.push(["point", mousePos.x, mousePos.y, context.fillStyle, layer]);
            //shape_context_arr.push(["point", mousePos.x, mousePos.y]);

            is_click_point = 1;
        }
    //}


}


function createShapeLine(mousePos, canvas, layer, shapeArr, exsitPoly, exsitCircle, exsitFill, action) {

    if (is_click_point) {
        if (shapeArr[shapeArr.length - 1][0] == "line") {
            shapeArr.pop();
        }

        var context = canvas.getContext('2d');
        context.clearRect(0, 0, canvas.width, canvas.height);

        redraw_shape(canvas, exsitPoly.concat(shapeArr, exsitCircle));
        //redraw_shape(shape_context_arr);
        for (j = 0; j < exsitFill.length; j++) {

            redraw_shape_area(canvas, exsitFill[j], 2);

        }
       
        if (shapeArr.length > 3) {
            shapeArr.push(["line", dis_x, dis_y, shapeArr[0][1], shapeArr[0][2]]);

            redraw_shape_area(canvas, shapeArr, 2);

            shapeArr.pop();
        }

        context.beginPath();
        context.globalCompositeOperation = "source-over";
        context.setLineDash([0, 0]);
        context.moveTo(dis_x, dis_y);
        context.lineTo(mousePos.x, mousePos.y);
        context.lineWidth = 1;
        context.strokeStyle = (action == "Add") ? 'blue' : 'red'; 
        context.stroke();

        //var active_layer = ($("#list_of_thematicMaps").select2('data')[0].targetLayer != null) ? $("#list_of_thematicMaps").select2('data')[0].targetLayer : global_target_Layer;
        //var active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]; 

        shapeArr.push(["line", dis_x, dis_y, mousePos.x, mousePos.y, context.strokeStyle, layer]);
        //shape_context_arr.push(["line", dis_x, dis_y, mousePos.x, mousePos.y]);


        if (shapeArr.length > 3) {
            context.globalCompositeOperation = "destination-over"; //"destination-over"; //"source-over"; //"xor"
            context.setLineDash([0, 0]);
            context.lineWidth = 0.00000001;
            context.strokeStyle = 'rgb(255,255,255)';
            context.beginPath();

            //context.globalAlpha =0.5;

            context.moveTo(shapeArr[0][1] - 0.1, shapeArr[0][2] - 0.1);
            context.lineTo(dis_x - 0.1, dis_y - 0.1);
            context.lineTo(mousePos.x, mousePos.y);

            context.closePath();
            context.stroke();

            //context.globalAlpha = 0.5;

            context.fillStyle = 'rgba(255,255,255,0.4)';
            context.fill();

            /*var imageObj = new Image();
            imageObj.src = '/icons/1.png';
            var pattern = context.createPattern(imageObj, 'repeat');
            context.fillStyle = pattern;
            context.fill();*/

        }

        is_delete_line = 0;

    }
}

function redraw_shape(currCanvas, shape_context_arr) {

    var context = currCanvas.getContext('2d');

    shape_context_arr.forEach(function (item) {

        if (_.intersection(item, hidden_layer_drawings_arr).length == 0) //arr1.some(r=> arr2.indexOf(r) == 0)
        {
            switch (item[0]) {
                case "point":
                    context.beginPath();
                    context.globalCompositeOperation = "source-over";
                    context.setLineDash([0, 0]);
                    context.arc(item[1], item[2], 1, 0, 2 * Math.PI, false);
                    context.fillStyle = item[3];
                    context.fill();
                    //context.lineWidth = 1;
                    //context.strokeStyle = 'red';
                    //context.stroke();

                    break;
                case "line":
                    context.beginPath();
                    context.globalCompositeOperation = "destination-over";
                    context.setLineDash([0, 0]);
                    context.moveTo(item[1], item[2]);
                    context.lineTo(item[3], item[4]);
                    context.lineWidth = 1;
                    context.strokeStyle = item[5];
                    context.stroke();

                    break;
                case "circle":

                    deltaX = item[1] - item[3];
                    deltaY = item[2] - item[4];
                    radius = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

                    context.beginPath();
                    context.arc(item[1], item[2], radius, 0, Math.PI * 2);
                    context.fillStyle = 'rgba(255,255,255,0.4)';
                    context.fill();
                    context.setLineDash([0, 0]);
                    context.lineWidth = 1;
                    context.strokeStyle = item[5];
                    context.stroke();

            }

        }


    });


}


function redraw_shape_area(currCanvas, shape_context_arr,step) {

    if (_.intersection(shape_context_arr[0], hidden_layer_drawings_arr).length == 0) //arr1.some(r=> arr2.indexOf(r) == 0)
    {
        var context = currCanvas.getContext('2d');
        //context.globalAlpha = 0.5;
        context.globalCompositeOperation = "destination-over"; //"destination-over"; //"source-over"; //"xor"
        //context.strokeStyle = 'rgba(255,255,255,0)';

        context.beginPath();

        //context.setLineDash([0, 0]);

        context.moveTo(shape_context_arr[1][1], shape_context_arr[1][2]);


        for (i = step; i < shape_context_arr.length; i += step) {
            context.lineTo(shape_context_arr[i][1], shape_context_arr[i][2]);
        }

        context.closePath();
        //context.stroke();

        /*var imageObj = new Image();
        imageObj.src = '/icons/1.png';
        var pattern = context.createPattern(imageObj, 'repeat');
        
        context.fillStyle = pattern;
        context.fill();*/

        context.fillStyle = 'rgba(255,255,255,0.4)';
        context.fill();
    }


   
}


function createEndShapePoint(canvas, layer, shapeArr, exsitPoly, exsitCircle, exsitFill, action, isDraw, funcFlag) {

   
    if (shapeArr[shapeArr.length - 2][0] == "point") {
        shapeArr.pop(); //to fix 
    }

    /*var context = selectionCanvas.getContext('2d');
    context.beginPath();
    context.globalCompositeOperation = "destination-over";
    context.setLineDash([0, 0]);
    context.moveTo(dis_x, dis_y);
    context.lineTo(shape_context_arr[0][1], shape_context_arr[0][2]);
    context.lineWidth = 1;
    context.strokeStyle = 'blue';
    context.stroke();*/ 
    //var active_layer = ($("#list_of_thematicMaps").select2('data')[0].targetLayer != null) ? $("#list_of_thematicMaps").select2('data')[0].targetLayer : global_target_Layer;
    //var active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]; 
    var strokeStyle = (action == "Add") ? '#0000ff' : '#ff0000'; 

    shapeArr.push(["line", dis_x, dis_y, shapeArr[0][1], shapeArr[0][2], strokeStyle, layer]);
    //shape_context_arr.push(["line", dis_x, dis_y, shape_context_arr[0][1], shape_context_arr[0][2]]);
    var context = canvas.getContext('2d');
    context.clearRect(0, 0, canvas.width, canvas.height);

    /*
     if (isDraw) {


        exsitPoly = exsitPoly.concat(shapeArr);

    } 
    

    redraw_shape(canvas, exsitPoly.concat(exsitCircle));

    //redraw_shape(shape_context_arr);

    if (shapeArr.length > 5) {

        if (is_draw_slecShape) {

            exsitFill.push(shapeArr.slice());
        }
   
        for (j = 0; j < exsitFill.length; j++) {

            redraw_shape_area(canvas, exsitFill[j], 2);
 
        }

        //reset
        is_click_point = 0;
        is_delete_line = 0;


        var shape_arr = shapeArr.slice();      
        shapeArr.splice(0, shapeArr.length);

        switch (funcFlag) {
            case 1:

                setGeoPolySelection(shape_arr, exsitPoly);
                break;

            case 2:

                exsitPoly[exsitPoly.length - 2][4] = RSSelection.routesLayerName + "_end"; 
                setRSPolySelection(exsitPoly);
                break; 
        }

    }
    */

    //reset
    is_click_point = 0;
    is_delete_line = 0;


    var polygonArr = [];
    for (var i = 0; i < shapeArr.length; i++)
    {

        var point = L.point(shapeArr[i][1], shapeArr[i][2]);
        var latLng = leafletUtil.map.layerPointToLatLng(leafletUtil.map.containerPointToLayerPoint(point)); 
        polygonArr.push(latLng);

    }

    var shape_arr = shapeArr.slice();
    //clean 
    exsitFill.splice(0, exsitFill.length);
    shapeArr.splice(0, shapeArr.length);

    var fillStyle = (action == "Add") ? 'blue' : 'red';
    
    switch (funcFlag) {
        case 1:

            if (isDraw) {

                //var fillStyle = (geoSelectControl.selecting_action == "Add") ? 'blue' : 'red';

                 shapeID = L.polygon(polygonArr, {
                    color: fillStyle,
                    weight: 1,
                    fillColor: 'rgba(255,255,255)',
                     fillOpacity: 0.4,
                     className: "free-drawing"
                }).addTo(leafletUtil.map);

                existing_shape_selection.push([shapeID, shape_arr[0][4]]); // polygon and layer name
            }
            /*else {

                existing_shape_selection.push([null, shape_arr[0][4]]);
            }*/

            //setGeoPolySelection(shape_arr, exsitPoly);

            setGeoPolySelection(shape_arr);
            break;

        case 2:

             shapeID = L.polygon(polygonArr, {
                color: fillStyle,
                weight: 1,
                fillColor: 'rgba(255,255,255)',
                fillOpacity: 0.4
            }).addTo(leafletUtil.map);

            existing_shape_selection.push([shapeID, shape_arr[0][4]]); // polygon and layer name

            //exsitPoly[exsitPoly.length - 2][4] = RSSelection.routesLayerName + "_end";

            setRSPolySelection(shape_arr);

            break;

        case 3:



            shapeID = L.polygon(polygonArr, {
                color: fillStyle,
                weight: 1,
                fillColor: 'rgba(255,255,255)',
                fillOpacity: 0.4
            }).addTo(leafletUtil.map);

            existing_shape_selection.push([shapeID, shape_arr[0][4]]); // polygon and layer name

            //exsitPoly[exsitPoly.length - 2][4] = RSSelection.routesLayerName + "_end";

            setFlowPolySelection(shape_arr, polygonArr);

                  

            break;
    }


}

function deleteShape(event, canvas, shapeArr, exsitPoly, exsitCircle, exsitFill) {
    if (event.button == 2) { //Right mouse button

        if (shapeArr.length > 2) {
            if ((shapeArr[shapeArr.length - 1][0] == "line") && (shapeArr[shapeArr.length - 2][0] == "point")) {

                shapeArr.splice(shapeArr.length - 2, 2);

                
                var context = canvas.getContext('2d');
                context.clearRect(0, 0, canvas.width, canvas.height);


                redraw_shape(canvas, exsitPoly.concat(shapeArr, exsitCircle));
                
                for (j = 0; j < exsitFill.length; j++) {
                    
                    redraw_shape_area(canvas, exsitFill[j], 2);

                }

                if (shapeArr.length > 3) {
                    shapeArr.push(["line", dis_x, dis_y, shapeArr[0][1], shapeArr[0][2]]);

                    redraw_shape_area(canvas, shapeArr, 2);

                    shapeArr.pop();
                }


                is_delete_line = 1;

                dis_x = shapeArr[shapeArr.length - 1][1];
                dis_y = shapeArr[shapeArr.length - 1][2];

            }
        }

        return false;
    }
}

var const_radius = null; //25;
var const_radius_RS = null; //25;
//var radius = 0;


var startCircle = function (evt) {
    var mousePos = getMousePos(evt, selectionCanvas);
    var active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];

    resetCircle(mousePos, selectionCanvas, active_layer, shape_context_arr, exsiting_polygon_arr, exsiting_circle_arr, exsiting_fill_arr, geoSelectControl.selecting_action, const_radius);
};

var startCircle_RS = function (evt) {

    if (RSSelection.circle.countChoices > 0) {

        $("input[name=RScircle_groupLine][value=2]").prop('disabled', true);
        $('input[name=RScircle_groupLine][value=2]').css('cursor', 'not-allowed');

        if ($("input[name=RScircle_groupLine][value=2]").prop('checked')) {

            $("input[name=RScircle_groupLine][value=1]").prop('checked', true);
            RSSelection.circle.groupLine = 1;
        }
    }

    var mousePos = getMousePos(evt, selectionCanvas);
    var active_layer = RSSelection.routesLayerName;

 
    resetCircle(mousePos, selectionCanvas, active_layer, shape_context_arr, exsiting_polygon_arr, exsiting_circle_arr, exsiting_fill_arr, "Add", const_radius_RS);
};


function resetCircle(mousePos, canvas, layer, shapeArr, exsitPoly, exsitCircle, exsitFill, action, radius) {

    dis_x = mousePos.x;
    dis_y = mousePos.y;

    if (radius != null) {
        shapeArr.splice(0, shapeArr.length);

        // Define starting point (pixel coordinates)
        let startPointPixels = { x: dis_x, y: dis_y }; // Example starting point in pixels
        let distanceKm = radius; // Distance in kilometers
        let bearing = 45; // Direction in degrees

        // Convert pixel point to LatLng
        let startLatLng = leafletUtil.map.containerPointToLatLng([startPointPixels.x, startPointPixels.y]);

        // Convert LatLng to Turf.js coordinates ([lng, lat])
        let startPointGeo = [startLatLng.lng, startLatLng.lat];

        // Calculate the new point using Turf.js
        let newPointGeo = turf.destination(startPointGeo, distanceKm, bearing, { units: 'kilometers' });

        // Convert Turf.js coordinates ([lng, lat]) back to LatLng
        let newLatLng = L.latLng(newPointGeo.geometry.coordinates[1], newPointGeo.geometry.coordinates[0]);

        // Convert the new LatLng to pixel coordinates
        let newPointPixels = leafletUtil.map.latLngToContainerPoint(newLatLng);

        /*
        var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK


        coord_center_X = gisdk_response.MinXY[0] + (mousePos.x / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;


        coord_X0 = radius * 1000 + coord_center_X;

        pixel_X = Math.round(((coord_X0 - gisdk_response.MinXY[0]) / (gisdk_response.MapWidth * 1000)) * gisdk_response.ImageWidth);
        */

        //radius = const_radius;
        var context = canvas.getContext('2d');
        context.clearRect(0, 0, canvas.width, canvas.height);
      
        var fillStyle = (action == "Add") ? 'blue' : 'red';
        //shapeArr.push(["circle", dis_x, dis_y, pixel_X, dis_y, fillStyle, layer]);
        shapeArr.push(["circle", dis_x, dis_y, newPointPixels.x, newPointPixels.y, fillStyle, layer]);
        //shape_context_arr.push(["circle", dis_x, dis_y, const_radius]);

        redraw_shape(canvas, exsitCircle.concat(shapeArr, exsitPoly));



        for (j = 0; j < exsitFill.length; j++) {

            redraw_shape_area(canvas, exsitFill[j], 2);

        }

        /*context.beginPath();
        context.arc(dis_x, dis_y, const_radius, 0, Math.PI * 2);
        context.fillStyle = 'rgba(255,255,255,0.5)';
        context.fill();
        context.setLineDash([0, 0]);
        context.lineWidth = 1;
        context.strokeStyle = 'blue';
        context.stroke();*/

    }
    else {
        //radius = 0; 

        is_click_point = 1;
    }

}




var circleMouseMoving = function (evt) {
    var mousePos = getMousePos(evt, selectionCanvas);
    var active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];

    

    drawCircle(mousePos, selectionCanvas, active_layer, shape_context_arr, exsiting_polygon_arr, exsiting_circle_arr, exsiting_fill_arr, geoSelectControl.selecting_action);
};

var circleMouseMoving_RS = function (evt) {
    var mousePos = getMousePos(evt, selectionCanvas);
    var active_layer = RSSelection.routesLayerName;

    drawCircle(mousePos, selectionCanvas, active_layer, shape_context_arr, exsiting_polygon_arr, exsiting_circle_arr, exsiting_fill_arr, "Add");
};

function drawCircle(mousePos, canvas, layer, shapeArr, exsitPoly, exsitCircle, exsitFill, action) {

    /*
    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK

    coord_X = gisdk_response.MinXY[0] + (mousePos.x / gisdk_response.ImageWidth) * gisdk_response.MapWidth * 1000;

    coord_Y = gisdk_response.MinXY[1] - (mousePos.y / gisdk_response.ImageHeight) * gisdk_response.MapHeight * 1000;

    $("#currCoord").text("X: " + coord_X.toFixed() + " Y: " + coord_Y.toFixed());
    */ 

    if (is_click_point) {
        shapeArr.splice(0, shapeArr.length);

        /*var deltaX = dis_x - mousePos.x;
        var deltaY = dis_y - mousePos.y;
        radius = Math.sqrt(deltaX * deltaX + deltaY * deltaY);*/

        var context = canvas.getContext('2d');
        context.clearRect(0, 0, canvas.width, canvas.height);

        //var active_layer = ($("#list_of_thematicMaps").select2('data')[0].targetLayer != null) ? $("#list_of_thematicMaps").select2('data')[0].targetLayer : global_target_Layer;
        //var active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];

        var fillStyle = (action == "Add") ? 'blue' : 'red';

        shapeArr.push(["circle", dis_x, dis_y, mousePos.x, mousePos.y, fillStyle, layer]);
        //shape_context_arr.push(["circle", dis_x, dis_y, radius]);

        redraw_shape(canvas, exsitCircle.concat(shapeArr, exsitPoly));

        for (j = 0; j < exsitFill.length; j++) {

            redraw_shape_area(canvas, exsitFill[j], 2);

        }

        /*context.beginPath();
        context.arc(dis_x, dis_y, radius, 0, Math.PI * 2);
        context.fillStyle = 'rgba(255,255,255,0.5)';
        context.fill();
        context.setLineDash([0, 0]);
        context.lineWidth = 1;
        context.strokeStyle = 'blue';
        context.stroke();*/


    }

}


var endCircle = function (evt) {
    //var mousePos = getMousePos(evt, selectionCanvas);

    //var active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];
    //stopDrawingCircle(selectionCanvas, active_layer, shape_context_arr, exsiting_polygon_arr, geoSelectControl.selecting_action, is_draw_slecShape, 1);
    stopDrawingCircle(selectionCanvas, shape_context_arr, exsiting_polygon_arr, is_draw_slecShape, 1);
};


var endCircle_RS = function (evt) {

    RSSelection.circle.countChoices++;

    //var mousePos = getMousePos(evt, selectionCanvas);

    //var active_layer = RSSelection.routesLayerName;
    //stopDrawingCircle(selectionCanvas, active_layer, shape_context_arr, exsiting_polygon_arr, "Add", true, 2);

  
    stopDrawingCircle(selectionCanvas, shape_context_arr, exsiting_polygon_arr, true, 2);
};

//function stopDrawingCircle(canvas, layer, shapeArr, exsitPoly, action, isDraw, funcFlag) {
function stopDrawingCircle(canvas, shapeArr, exsitPoly, isDraw, funcFlag) {
    is_click_point = 0;


    if (shapeArr.length > 0) {

        //if (shapeArr.length > 0) {
            //deltaX = shapeArr[shapeArr.length - 1][1] - shapeArr[shapeArr.length - 1][3];
            //deltaY = shapeArr[shapeArr.length - 1][2] - shapeArr[shapeArr.length - 1][4];
        //}
        /*else {
          

            deltaX = dis_x - mousePos.x;
            deltaY = dis_y - mousePos.y;


        }*/



        var pointO = L.point(shapeArr[shapeArr.length - 1][1], shapeArr[shapeArr.length - 1][2]);
        var pointD = L.point(shapeArr[shapeArr.length - 1][3], shapeArr[shapeArr.length - 1][4]);

        var latLngO = leafletUtil.map.layerPointToLatLng(leafletUtil.map.containerPointToLayerPoint(pointO)); //leafletUtil.map.unproject(pointO, leafletUtil.map.getZoom()); //leafletUtil.map.layerPointToLatLng(pointO);
        var latLngD = leafletUtil.map.layerPointToLatLng(leafletUtil.map.containerPointToLayerPoint(pointD)); //leafletUtil.map.unproject(pointD, leafletUtil.map.getZoom()); //leafletUtil.map.layerPointToLatLng(pointD);


        var radiusLeafLet = latLngO.distanceTo(latLngD);

        //radius = Math.sqrt(deltaX * deltaX + deltaY * deltaY);


        if (radius > 1) //more than 1 pixel
        {
            //var active_layer = ($("#list_of_thematicMaps").select2('data')[0].targetLayer != null) ? $("#list_of_thematicMaps").select2('data')[0].targetLayer : global_target_Layer;
            //var active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];

           
            /*if (isDraw) {         

                exsiting_circle_arr = exsiting_circle_arr.concat(shapeArr);
            }*/
            //else {
                var context = canvas.getContext('2d');
                context.clearRect(0, 0, canvas.width, canvas.height);

                redraw_shape(canvas, exsiting_circle_arr.concat(exsitPoly));
            //}

            switch (funcFlag) {
                case 1:

                    if (isDraw) {

                        var fillStyle = (geoSelectControl.selecting_action == "Add") ? 'blue' : 'red';

                        var shapeID = L.circle([latLngO.lat, latLngO.lng], {
                            color: fillStyle,
                            weight: 1,
                            fillColor: 'rgba(255,255,255)',
                            fillOpacity: 0.4,
                            radius: radiusLeafLet,
                            className:"free-drawing"
                        }).addTo(leafletUtil.map);


                        existing_shape_selection.push([shapeID, shapeArr[0][6]]); // circle and layer name
                    }   
                    /*else {

                        existing_shape_selection.push([null, shapeArr[0][6]]);

                    }*/

                    shapeArr.splice(0, shapeArr.length);


                    setGeoCircleSelection(); 

                

                    break;

                case 2:

                    var shapeID = L.circle([latLngO.lat, latLngO.lng], {
                        color: 'blue',
                        weight: 1,
                        fillColor: 'rgba(255,255,255)',
                        fillOpacity: 0.4,
                        radius: radiusLeafLet
                    }).addTo(leafletUtil.map);

                    existing_shape_selection.push([shapeID, shapeArr[0][6]]); // circle and layer name

                    shapeArr.splice(0, shapeArr.length);

                    //exsitPoly[exsitPoly.length - 2][4] = RSSelection.routesLayerName + "_end";
                    //setRSSelectionShape(exsitPoly);
                 
                    setRSCircleSelection();

                    break;
            }

        }

    }


}

/*
$.blockUI({
    message: null,
    overlayCSS: { backgroundColor: "white", opacity: 0.4, width: '450px', right: '0px', top: '182px' }
});
*/

MakeGeoSelectResponse = function (response) {

    //caliper.map.hide_progress_bar();
    $.unblockUI();

    //alert(response.SelectionName);
    //alert(response.RecordsFound)


    ///PGL - Hebrew Support
    ///////////////////////////////////////////////////////////////////////
    pgl_json_response = caliper.get_json_string(response);

    //pgl_json_response_windows1255 = windows1255.decode(pgl_json_response);
    pgl_json_response_utf8 = decodeUtf8(pgl_json_response);

    //temp_response = fromJsonString(pgl_json_response_windows1255);
    temp_response = fromJsonString(pgl_json_response_utf8);
    ///////////////////////////////////////////////////////////////////////

    if ((response.RecordsFound != 0) && (response.RecordsFound != null)) {

        //console.log("temp_response.dataFieldstemp_response.dataFields", temp_response.dataFields);

        ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.bootstrapTableIDs[CurrentLayer] = temp_response.dataFields[0]; //ID's array

        //console.log("temp_response.recordScopestemp_response.recordScopestemp_response.recordScopestemp_response.recordScopes", temp_response.recordScopes);
        //console.log("ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.tableValues", ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.tableValues[CurrentLayer]);

        if (dataLayerFiles.hasOwnProperty(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer])) {

            const result = {};
            for (let i = 0; i < temp_response.dataFields[0].length; i++) {
                result[temp_response.dataFields[0][i]] = temp_response.recordScopes[i];
            }
            ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.bootstrapTableScopeIDs[CurrentLayer] = result;

            ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.tableValues[CurrentLayer] = temp_response.dataFields[0].map(key => dataLayerFiles[ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]].records[key]);

        }
        else {
            ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.bootstrapTableScopeIDs[CurrentLayer] = temp_response.recordScopes;
            ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.tableValues[CurrentLayer] = toolkit.pgl_map.generateRecordsBootstrapTable([ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoTable[CurrentLayer].fields], [temp_response.dataFields])[0];

        }

    }
    else
    {

        ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.bootstrapTableIDs[CurrentLayer] = null; //ID's array
        ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.bootstrapTableScopeIDs[CurrentLayer] = null;
        ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.tableValues[CurrentLayer] = null;

        /*
        if ($("#bootstrap-table-warp").is(':visible')) { 

            $("#bootstrap-table-tamplate").bootstrapTable('destroy');
            $("#bootstrap-table-tamplate").html("");
            $("#bootstrap-table-warp").hide();
        }
        */
    }

    /*
    var bootstrapGeoIDs = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.bootstrapTableIDs[CurrentLayer] != null ? ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.bootstrapTableIDs[CurrentLayer] : [];
    var bootstrapFilterIDs = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.bootstrapTableIDs[CurrentLayer] != null ? ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.bootstrapTableIDs[CurrentLayer] : [];
    var bootstrapUnionIDs = _.union(bootstrapGeoIDs, bootstrapFilterIDs);

    var geoDataRecords = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.tableValues[CurrentLayer] != null ? ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.tableValues[CurrentLayer] : [];
    var filterDataRecords = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.tableValues[CurrentLayer] != null ? ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.tableValues[CurrentLayer] : [];


    var dataRecords = toolkit.pgl_map.getBootstrapTableData(bootstrapUnionIDs, geoDataRecords, filterDataRecords);

    toolkit.pgl_map.createBootstrapTable(dataRecords, ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoTable[CurrentLayer].structureFields, 0);
    */ 


    var bootstrapGeoIDs = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.bootstrapTableIDs[CurrentLayer] != null ? ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.bootstrapTableIDs[CurrentLayer] : [];
    var bootstrapFilterIDs = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.bootstrapTableIDs[CurrentLayer] != null ? ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.bootstrapTableIDs[CurrentLayer] : [];


    var geoDataRecords = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.tableValues[CurrentLayer] != null ? ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.tableValues[CurrentLayer] : [];
    var filterDataRecords = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.tableValues[CurrentLayer] != null ? ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.tableValues[CurrentLayer] : [];

    /*
    if ((ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].displayStatus[CurrentLayer] == null) || (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].displayStatus[CurrentLayer] == "all") || (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].displayStatus[CurrentLayer] == "selection")) {

        var bootstrapUnionIDs = _.union(bootstrapGeoIDs, bootstrapFilterIDs);

        if (bootstrapUnionIDs.length > 0) {

            var dataRecords = toolkit.pgl_map.getBootstrapTableData(bootstrapUnionIDs, geoDataRecords, filterDataRecords);

            toolkit.pgl_map.createBootstrapTable(dataRecords, ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoTable[CurrentLayer].structureFields, 0);
        }

    }
    else if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].displayStatus[CurrentLayer] == "geo") {

        toolkit.pgl_map.createBootstrapTable(geoDataRecords, ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoTable[CurrentLayer].structureFields, 1);

    }
    else if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].displayStatus[CurrentLayer] == "filter") {

        toolkit.pgl_map.createBootstrapTable(filterDataRecords, ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoTable[CurrentLayer].structureFields, 2);


    }
    else //Combined
    {
        var bootstrapUnionIDs = _.intersection(bootstrapGeoIDs, bootstrapFilterIDs);

        if (bootstrapUnionIDs.length > 0) {
            var dataRecords = toolkit.pgl_map.getBootstrapTableData(bootstrapUnionIDs, geoDataRecords, filterDataRecords);
            toolkit.pgl_map.createBootstrapTable(dataRecords, ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoTable[CurrentLayer].structureFields, 3);
        }
    }
    */

    var n_set = response.RecordsFound == null ? 0 : response.RecordsFound;

    //Combined
    var bootstrapUnionIDs = _.intersection(bootstrapGeoIDs, bootstrapFilterIDs);

    if (bootstrapUnionIDs.length > 0) {


        if (dataLayerFiles.hasOwnProperty(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer])) {

            var dataRecords = bootstrapUnionIDs.map(key => dataLayerFiles[ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]].records[key]);
        }
        else {
            var dataRecords = toolkit.pgl_map.getBootstrapTableData(bootstrapUnionIDs, geoDataRecords, filterDataRecords);
        }

        toolkit.pgl_map.createBootstrapTable(dataRecords, ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoTable[CurrentLayer].structureFields, 3);
    }
    else if ((n_set > 0) && (filterDataRecords.length == 0)){
       
        toolkit.pgl_map.createBootstrapTable(geoDataRecords, ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoTable[CurrentLayer].structureFields, 3);

    }
    else{
        if ($("#bootstrap-table-warp").is(':visible'))
        {

            $("#bootstrap-table-tamplate").bootstrapTable('destroy');
            $("#bootstrap-table-tamplate").html("");
            $("#bootstrap-table-warp").hide();
            $("#bootstrap-table-warp").css({ "height": "auto" });

            $("#view_toolbox, #mapViewMenu").css({ "bottom": "25px" });
            jQuery("#legend_window").css("top", window.innerHeight - $("#legend_window").height() - 28 - 12); //footer height = 28 // padding-bottom = 12
        }

    }

    //console.log("ApplySelecting_responseApplySelecting_responseApplySelecting_responseApplySelecting_response", response123)

    //var active_layer = ($("#list_of_thematicMaps").select2('data')[0].targetLayer != null) ? $("#list_of_thematicMaps").select2('data')[0].targetLayer : global_target_Layer;

    resetSelectionSurveryList();
    //var n_set = response.RecordsFound == null ? 0 : response.RecordsFound;
    //$("#currentSelectionRecords").children('input').eq(2).next().text(n_set);
    //$("#currentSelectionRecords").children('input').eq(4).next().text(response.n_com_set); 

    $("#currentSelectionRecords").children('span').eq(2).children('span').eq(0).text(n_set);
    $('#sel_click_button0 td:eq(1) span:eq(1)').text("(" + n_set + ")");

    $("#currentSelectionRecords").children('span').eq(4).children('span').eq(0).text(response.n_com_set);
    $('#mainSelectionWindow p:eq(0) span:eq(0)').text("(" + response.n_com_set + ")");
    

    ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].countComSet[CurrentLayer] = response.n_com_set;

    var active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer];

    var index_active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer.indexOf(active_layer);


    //alert(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.recordsFound[index_active_layer]);
    //alert(response.RecordsFound);

    //alert(response.SelectionName);

    

    if ((response.RecordsFound != ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.recordsFound[index_active_layer]) && (response.RecordsFound != null))
    //  if ((response.selCount != ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.recordsFound[index_active_layer]) && (response.selCount != null))
    {
        /*
        if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].displayStatus[CurrentLayer] != null) {
            if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].displayStatus[CurrentLayer] == "filter") {
                ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].displayStatus[CurrentLayer] = "selection";
                $("input[name=displayStatus][value=selection]").prop('checked', true);
            }
            else if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].displayStatus[CurrentLayer] == "Combined") {
                ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].displayStatus[CurrentLayer] = "geo";
                $("input[name=displayStatus][value=geo]").prop('checked', true);
            }
        }
        */
        ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].displayStatus[CurrentLayer] = "Combined";
        $("input[name=displayStatus][value=Combined]").prop('checked', true);


        if (response.RecordsFound == 0) { //This occurs only in "Drop" case. In this case TC server return response.SelectionName = null 
            //      if (response.selCount == 0) { //This occurs only in "Drop" case. In this case TC server return response.SelectionName = null 
            ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.scope[index_active_layer] = null;

            /*$('#SurveyList1').val(0);
            $('#SurveyList1').attr("disabled", true).css({ "cursor": "not-allowed" }); 
            SUR.GeoSet = null;*/
        }
        else {
            ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.active[index_active_layer] = response.SelectionName;  //gisdkSelectionName 
            ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.scope[index_active_layer] = response.selScope;

            /*$("#SurveyList1 option").filter(function () {
                return $(this).text() == "לפי מיקום";
            }).first().attr("value", ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.active[index_active_layer]);*/

            // $('#SurveyList1').attr("disabled", false).css({ "cursor": "pointer" }); 


        }

        //var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
        //set name for current user- internalSelectionName: active_layer + "_geo_sel" + caliper_map_response.UserID

        ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.recordsFound[index_active_layer] = response.RecordsFound;

        //$("#currentSelectionRecords").children('input').eq(2).next().text(response.RecordsFound); 
        //$("#currentSelectionRecords").children('span').eq(2).children('span').eq(0).text(response.RecordsFound);

        //ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.recordsFound[index_active_layer] = response.selCount;

        setSelectionSurveryList();
        setExcelSelectionTypeRadioButtons();
        setCountExcelSelectionButtons();


        //alert(response.RecordsFound); 

        invisible_layers_arr = temp_response.invisibleLayers;
     
        if (is_selc_zoom) {

            /*
            //PGL - Hebrew Support
            ///////////////////////////////////////////////////////////////////////
            pgl_json_response = caliper.get_json_string(response);

            //pgl_json_response_windows1255 = windows1255.decode(pgl_json_response);
            pgl_json_response_utf8 = decodeUtf8(pgl_json_response);

            //response = fromJsonString(pgl_json_response_windows1255);
            response = fromJsonString(pgl_json_response_utf8);
            ///////////////////////////////////////////////////////////////////////
            */

            // store the last gisdk response in a global javascript object   
            if (temp_response) {
                // update contents in gisdk_response
                Utils.setGisdkProperties(temp_response);
                if (temp_response.MapScope && (typeof (temp_response.SkipMapHistory) === 'undefined' || temp_response.SkipMapHistory === null)) caliper.map.addToPreviousMapHistory(temp_response.MapScope);
                Utils.setGisdkProperties({ SkipMapHistory: null });
            }

            leafletUtil.setTranscadScope(temp_response.selScope, "|", true);
        }
        else {

            caliper.map.handler.onCompleteUpdateMap(response); // redraw the map image 

        }

        //caliper.map.handler.onCompleteUpdateMap(response); // redraw the map image 
    }
    else {
        if (!is_selc_zoom) {

            tileLayerCounter--;
            NProgress.done();
            $.unblockUI();
        }

        //tileLayerCounter--;
        //caliper.map.hide_progress_bar(); // stop the progress bar from spinning
        //$.unblockUI();

    }

    //filterSelectControl.index_layer = index_active_layer = CurrentLayer

};

function selectByPoint(evt) {

        toolkit.pgl_map.clickOnMapPos = getMousePos(evt, selectionCanvas);

    //if (global_target_Layer != null) {
        //var active_layer = ($("#list_of_thematicMaps").select2('data')[0].targetLayer != null) ? $("#list_of_thematicMaps").select2('data')[0].targetLayer : global_target_Layer;
        var active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]; 

        var index_active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer.indexOf(active_layer);

        var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK


        var request = caliper.map.getRequest();

        var size = caliper.map.get_size();
        request.ImageWidth = Math.round(size.width);
        request.ImageHeight = Math.round(size.height);

        request.MapScope = (typeof gisdk_response["MapScope"] == "string") ? gisdk_response["MapScope"] : caliper.map.map_scope;

        request.ActiveLayer = active_layer;

        request.Command = "select_by_point";

        request.SelectingAction = geoSelectControl.selecting_action;

        request.SelectionMethod = "Intersecting";

        x = toolkit.pgl_map.clickOnMapPos.x;
        y = toolkit.pgl_map.clickOnMapPos.y;

        request.LassoPoints = (x - 5) + "|" + (y - 5) + "|" + (x + 5) + "|" + (y - 5) + "|" + (x + 5) + "|" + (y + 5) + "|" + (x - 5) + "|" + (y + 5) + "|" + (x - 5) + "|" + (y - 5);  
       
        if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.active[index_active_layer] != null) {

            request.SelectionName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.active[index_active_layer];

        }
        else {

            request.SelectionName = null;
            ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.recordsFound[index_active_layer] = 0;
            ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.scope[index_active_layer] = null; 

        }

        if ((request.SelectionName != null) || (request.SelectingAction != "Drop")) {

            request.CountRecordsFound = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.recordsFound[index_active_layer];

            request.selScope = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.scope[index_active_layer];

            request.RecordsFound = null; //set null if you need selected records every each call 
            //request.MaxSelectRecords = 0 //and so set 0 - without list of selected records id's

            request.OnlyGetValues = true; //returns a datalist and not redraw the map

            request.Factor = 1.3;
            request.offset = 0.0;

            //request.fromSet = "MySet";
            request.stylesets = geoSelectControl.button_properties.stylesets;
            request.setZoom = is_selc_zoom;

            //request.jstru = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].jstru[index_active_layer]; 

            request.UI = toolkit.regions.World.app_name;

            request.FilterSelectName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.preRecordSFound[CurrentLayer] != null ? toolkit.pgl_map.generateSelectionName("GFS", request.ActiveLayer, CurrentApp, CurrentLayer) : null;

            //request.CombinedSelectName = request.FilterSelectName != null ? toolkit.pgl_map.generateSelectionName("COM", request.ActiveLayer, CurrentApp, CurrentLayer) : null;
            request.CombinedSelectName = toolkit.pgl_map.generateSelectionName("COM", request.ActiveLayer, CurrentApp, CurrentLayer);

            request.previousThmapsNames = gisdk_response.ThmapsStatus[ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]].ThmapsNames != null ?
                gisdk_response.ThmapsStatus[ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]].ThmapsNames.slice() : null;

            /* request.previousThmaps = gisdk_response.ThmapsStatus[ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]].Thmaps != null ?
                gisdk_response.ThmapsStatus[ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]].Thmaps.slice() : null; */

            request.dirThmapscfg = gisdk_response.ThmapsStatus[active_layer].dirThmapscfg != null ? gisdk_response.ThmapsStatus[active_layer].dirThmapscfg : null;

            if (is_selc_zoom == false) { is_tc_redraw = true; }

            request.selFields = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoTable[CurrentLayer].fields;
            request.is_crs = leafletUtil.crs;

            caliper.map.RunMacro('SelectClass.MakeGeoSelect', request, "MapService.config", "MapControl", MakeGeoSelectResponse);
        }


    //}
}


function clearSelection() {


    ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.bootstrapTableIDs[CurrentLayer] = null; //ID's array
    ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.bootstrapTableScopeIDs[CurrentLayer] = null;
    ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.tableValues[CurrentLayer] = null;


    /*
    if ($("#bootstrap-table-warp").is(':visible')) {

        $("#bootstrap-table-tamplate").bootstrapTable('destroy');
        $("#bootstrap-table-tamplate").html("");
        $("#bootstrap-table-warp").hide();
        $("#bootstrap-table-warp").css({ "height": "auto" });

        $("#view_toolbox, #mapViewMenu").css({ "bottom": "25px" });
        jQuery("#legend_window").css("top", window.innerHeight - $("#legend_window").height() - 28 - 12); //footer height = 28 // padding-bottom = 12
    }
    */ 

    //var active_layer = ($("#list_of_thematicMaps").select2('data')[0].targetLayer != null) ? $("#list_of_thematicMaps").select2('data')[0].targetLayer : global_target_Layer;
    var active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]; 

    var index_active_layer = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer.indexOf(active_layer);

    pgl.utilities.clearDrawings([active_layer]);  

    if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.active[index_active_layer] != null) {

        var request = caliper.map.getRequest();

        request.SelectingAction = "Clear";
        //request.SelectionMethod = "Intersecting";

        request.ActiveLayer = active_layer;

        request.SelectionName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.active[index_active_layer];


        request.FilterSelectName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.preRecordSFound[CurrentLayer] != null ? toolkit.pgl_map.generateSelectionName("GFS", request.ActiveLayer, CurrentApp, CurrentLayer) : null;

        //request.CombinedSelectName = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.preRecordSFound[CurrentLayer] != null ? toolkit.pgl_map.generateSelectionName("COM", request.ActiveLayer, CurrentApp, CurrentLayer) : null;
        request.CombinedSelectName = toolkit.pgl_map.generateSelectionName("COM", request.ActiveLayer, CurrentApp, CurrentLayer);


        ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.active[index_active_layer] = null; 
        //CurrentLayer == index_active_layer 
        ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.recordsFound[CurrentLayer] = 0;  
       
        //ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].countComSet[CurrentLayer] = 0; 

        /*$("#SurveyList1 option").filter(function () {
            return $(this).text() == "לפי מיקום";
        }).first().attr("value", "");

        $('#SurveyList1').val(0);
        $('#SurveyList1').attr("disabled", true).css({ "cursor": "not-allowed" }); 
        SUR.GeoSet = null;*/  
     
        /*var geoSet_name = $("#SurveyList1 option").filter(function () {
            return $(this).text() == "לפי מיקום";  
        }).first().val();
        if (geoSet_name == "") {

            $('#SurveyList1').val(0);

            $('#SurveyList1').attr("disabled", true).css({ "cursor": "not-allowed" });

        }*/

        resetSelectionSurveryList();
        setSelectionSurveryList();
        setExcelSelectionTypeRadioButtons();
        setCountExcelSelectionButtons();

        //$("#currentSelectionRecords").children('input').eq(2).next().text(0); 
        //$("#currentSelectionRecords").children('input').eq(4).next().text(0); 

        $("#currentSelectionRecords").children('span').eq(2).children('span').eq(0).text(0);
        $('#sel_click_button0 td:eq(1) span:eq(1)').text("(0)");

        //$("#currentSelectionRecords").children('span').eq(4).children('span').eq(0).text(0); 

       
        //ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].geoSet.recordsFound[index_active_layer] = 0;

        /*
        if ((exsiting_circle_arr.length > 0) || (exsiting_polygon_arr.length > 0))
        {
            //dis_x = 0;
            //dis_y = 0;
            exsiting_circle_arr.splice(0, exsiting_circle_arr.length);
            //is_click_point = 0;
            //is_delete_line = 0;
            
            exsiting_polygon_arr.splice(0, exsiting_polygon_arr.length);
            exsiting_fill_arr.splice(0, exsiting_fill_arr.length);

            //clear context on canvas
            var context = selectionCanvas.getContext('2d');
            context.clearRect(0, 0, selectionCanvas.width, selectionCanvas.height);
        }*/ 

        //request.UI = null;
        request.UI = toolkit.regions.World.app_name;

        //request.jstru = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].jstru[index_active_layer]; 


        request.MapScope = leafletUtil.calculateTranscadScope();

        request.crs = leafletUtil.crs;

        is_tc_redraw = true;

        caliper.map.RunMacro('SelectClass.ClearSelectionTools', request, "MapService.config", "MapControl", ClearSelectionToolsResponse);

        

        //caliper.map.RunMacro("SelectionTools.ApplySelecting", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);
    }
}

ClearSelectionToolsResponse = function (response) {


    //alert(response.n_com_set); 

    ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].countComSet[CurrentLayer] = response.n_com_set; 

    $("#currentSelectionRecords").children('span').eq(4).children('span').eq(0).text(response.n_com_set);
    $('#mainSelectionWindow p:eq(0) span:eq(0)').text("(" + response.n_com_set + ")");

    if (response.n_com_set > 0) {

        var filterDataRecords = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].filterSet.tableValues[CurrentLayer];
        toolkit.pgl_map.createBootstrapTable(filterDataRecords, ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].infoTable[CurrentLayer].structureFields, 3);
    }
    else
    {
        if ($("#bootstrap-table-warp").is(':visible')) {

            $("#bootstrap-table-tamplate").bootstrapTable('destroy');
            $("#bootstrap-table-tamplate").html("");
            $("#bootstrap-table-warp").hide();
            $("#bootstrap-table-warp").css({ "height": "auto" });

            $("#view_toolbox, #mapViewMenu").css({ "bottom": "25px" });
            jQuery("#legend_window").css("top", window.innerHeight - $("#legend_window").height() - 28 - 12); //footer height = 28 // padding-bottom = 12
        }

    }

    ///PGL - Hebrew Support
    ///////////////////////////////////////////////////////////////////////
    pgl_json_response = caliper.get_json_string(response);

    //pgl_json_response_windows1255 = windows1255.decode(pgl_json_response);
    pgl_json_response_utf8 = decodeUtf8(pgl_json_response);

    //temp_response = fromJsonString(pgl_json_response_windows1255);
    temp_response = fromJsonString(pgl_json_response_utf8);
    ///////////////////////////////////////////////////////////////////////

    invisible_layers_arr = temp_response.invisibleLayers;

    caliper.map.handler.onCompleteUpdateMap(response);
};

pgl.utilities.clearAllDrawings = function () {

    /*
    exsiting_circle_arr.splice(0, exsiting_circle_arr.length);

    exsiting_polygon_arr.splice(0, exsiting_polygon_arr.length);
    exsiting_fill_arr.splice(0, exsiting_fill_arr.length);

    //clear context on canvas
    var context = selectionCanvas.getContext('2d');
    context.clearRect(0, 0, selectionCanvas.width, selectionCanvas.height);
    */


    $.each(existing_shape_selection, function (i, elem) {

        leafletUtil.map.removeLayer(elem[0]);
    });

    existing_shape_selection = [];


};

pgl.utilities.clearDrawings = function (layer_arr)
{
    /*exsiting_circle_arr.splice(0, exsiting_circle_arr.length);

    exsiting_polygon_arr.splice(0, exsiting_polygon_arr.length);
    exsiting_fill_arr.splice(0, exsiting_fill_arr.length);

    //clear context on canvas
    var context = selectionCanvas.getContext('2d');
    context.clearRect(0, 0, selectionCanvas.width, selectionCanvas.height);*/ 



    /*
    //clear context on canvas
    var context = selectionCanvas.getContext('2d');
    context.clearRect(0, 0, selectionCanvas.width, selectionCanvas.height);

    for (k = 0; k < layer_arr.length; k++) {
        clean_index = [];
        for (i = 0; i < exsiting_polygon_arr.length; i++) {

            index = exsiting_polygon_arr[i].indexOf(layer_arr[k]);
            if (index != -1) {
                clean_index.push(i);
            }

        }

        j = 0;
        for (i = 0; i < clean_index.length; i++) {
            exsiting_polygon_arr.splice(clean_index[i] - j, 1);
            j++;
        }

        clean_index = [];
        for (i = 0; i < exsiting_circle_arr.length; i++) {
            index = exsiting_circle_arr[i].indexOf(layer_arr[k]);
            if (index != -1) {
                clean_index.push(i);
            }

        }

        j = 0;
        for (i = 0; i < clean_index.length; i++) {
            exsiting_circle_arr.splice(clean_index[i] - j, 1);
            j++;
        }

        clean_index = [];
        for (i = 0; i < exsiting_fill_arr.length; i++) {
            index = exsiting_fill_arr[i][0].indexOf(layer_arr[k]);
            if (index != -1) {
                clean_index.push(i);
            }
        }

        j = 0;
        for (i = 0; i < clean_index.length; i++) {
            exsiting_fill_arr.splice(clean_index[i] - j, 1);
            j++;
        }

    }

    for (j = 0; j < exsiting_fill_arr.length; j++) {

        redraw_shape_area(selectionCanvas, exsiting_fill_arr[j], 2);

    }

    redraw_shape(selectionCanvas, exsiting_circle_arr.concat(exsiting_polygon_arr));

     */

    for (var k = 0; k < layer_arr.length; k++) {
        clean_index = [];
        for (var i = 0; i < existing_shape_selection.length; i++) {

            index = existing_shape_selection[i].indexOf(layer_arr[k]);
            if (index != -1) {
                leafletUtil.map.removeLayer(existing_shape_selection[i][0]);
                clean_index.push(i);
            }

        }

        var j = 0;
        for (var i = 0; i < clean_index.length; i++) {
            existing_shape_selection.splice(clean_index[i] - j, 1);
            j++;
        }
    }

};


pgl.utilities.hideDrawings = function (layer_arr) {

    hidden_shape_selection = hidden_shape_selection.concat(layer_arr);

    for (var i = 0; i < existing_shape_selection.length; i++) {

        index = layer_arr.indexOf(existing_shape_selection[i][1]);   

        if (index != -1) {
            leafletUtil.map.removeLayer(existing_shape_selection[i][0]);

        }
    }

};


pgl.utilities.redrawDrawings = function () {

    $.each(existing_shape_selection, function (i, elem) {

        leafletUtil.map.removeLayer(elem[0]);
    });

    $.each(existing_shape_selection, function (i, elem) {

        if (hidden_shape_selection.indexOf(elem[1]) == -1) {

            elem[0].addTo(leafletUtil.map);
        }
    });

};

pgl.utilities.showDrawings = function (layer_arr) {

    var to_redraw = false;

    for (var i = 0; i < layer_arr.length; i++) {

        index = hidden_shape_selection.indexOf(layer_arr[i]);

        if (index != -1) {

            hidden_shape_selection.splice(index, 1);

            to_redraw = to_redraw == false ? true : to_redraw;

        }
    }

    if (to_redraw) {
        pgl.utilities.redrawDrawings();
    }

};



/*pgl.utilities.clearAndSetPreviousDrawings = function ()
{

    //ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].previousDrawings.polygon[CurrentLayer] = [];
    //ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].previousDrawings.circle[CurrentLayer] = [];
    //ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].previousDrawings.fill[CurrentLayer] = []; 

    for (i = 0; i < exsiting_polygon_arr.length; i++) {

        index = exsiting_polygon_arr[i].indexOf(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]);
        if (index != -1) {
            ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].previousDrawings.polygon[CurrentLayer].push(exsiting_polygon_arr[i]); 
        }

    }

    for (i = 0; i < exsiting_circle_arr.length; i++) {
        index = exsiting_circle_arr[i].indexOf(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]);
        if (index != -1) {
            ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].previousDrawings.circle[CurrentLayer].push(exsiting_circle_arr[i]);
        }

    }

    for (i = 0; i < exsiting_fill_arr.length; i++) {
        index = exsiting_fill_arr[i][0].indexOf(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]);
        if (index != -1) {
            ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].previousDrawings.fill[CurrentLayer].push(exsiting_fill_arr[i]); 
        }
    }

    pgl.utilities.clearDrawings([ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[CurrentLayer]]); 

}*/
function SetLabelOnOrOff(Id, ImgBackground, layerName) {

   
    //alert(ImgBackground == 'url("/icons/label1.gif")');
    //alert(document.getElementById(Id).style.background);
    //document.getElementById(Id).style.background = 'url(/icons/label2.gif)';

    if (ImgBackground == 'url("/icons/label1.gif")') {

        document.getElementById(Id).style.background = 'url(/icons/label2.gif)';
    }
    else {

        document.getElementById(Id).style.background = 'url(/icons/label1.gif)';
    }

    //var request = caliper.map.getArguments();
    //var application_data = {};
    //application_data.UI = "caliper\\applications\\PH.dbd";

    var request = caliper.map.getRequest();
    request.UI = toolkit.regions.World.app_name;

    /*var size = caliper.map.get_size();
    request.ImageWidth = Math.round(size.width);
    request.ImageHeight = Math.round(size.height);*/


    request.layerName = layerName;

    request.ButtonClick = (document.getElementById(Id).style.background == 'url("/icons/label2.gif")') ? "On" : "Off";//variable = (condition) ? true-value : false-value;

    //alert(request.ButtonClick);
    //caliper.map.showProgressbar(50000);
    //caliper.mapService.DoMethod("PGLClass.SetLabelOnOrOff", request, application_data, "PHControl", SetLabelOnOrOffResponse);


    caliper.map.RunMacro('BasicClass.SetLabelOnOrOff', request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);


}

function ChooseLayerLabel(node)
{
  
    $('#refresh_header_layers_window').css("display", "none");
    $("#back_header_layers_window").css("display", "inline-block");
    $("#tree_container").css("display", "none");

    $('#label_container').css("display", "block");
    $('#label_' + $(node).data('id_parent')).css("display", "block");

    $("#span_layers_window").text(" כיתוב - " + $(node).data('text_parent'));
 

}

function showLabelLayerMenu(node , e) {

    e.stopPropagation();

    $("#slide_menus_panel > div").css({ "display": "none" });

    $("#label_layer_menu").css({ "display": "block" });

    $("#label_layer_text").text($(node).data('layer_name'));
    
    $("#label_layer_menu #label_layer_container > div").css({ "display": "none" });

    $('#label_layer_' + $(node).data('layer_id')).show();


}

function encodeHTML(s) {
    return s.split('&').join('&amp;').split('<').join('&lt;').split('"').join('&quot;').split("'").join('&#39;');
}

function ToggleLayerLabel(label) {

    var request = caliper.map.getRequest();
    request.UI = toolkit.regions.World.app_name;

    request.layerName = $(label).data('layer_name');
    request.lyrid = dict.dictionary[request.layerName].lyrid;
    request.labelnum = $(label).data('label-index');
    request.labelname = $(label).data('label-name');

    //console.log("layerName", request.layerName);
    //console.log("lyrid ", request.lyrid);
    //console.log("labelnum", request.labelnum);
    //console.log("labelname", request.labelname);

    request.UI = toolkit.regions.World.app_name;

    request.MapScope = leafletUtil.calculateTranscadScope();

    request.crs = leafletUtil.crs;

    is_tc_redraw = true;

    caliper.map.RunMacro('BasicClass.togglelabel', request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap); // , 'transparent'

}

function SetLayerLabel(label)
{
    layerSource = $(label).data('source') == null ? 1 : $(label).data('source');

    if (layerSource == 1) {

        var request = caliper.map.getRequest();
        request.UI = toolkit.regions.World.app_name;

        request.layerName = $(label).data('layer'); //.replace(/_/g, " ");
        request.lyrid = dict.dictionary[request.layerName].lyrid;
        request.labelnum = dict.dictionary[request.layerName].labelactive = $(label).data('index');
        request.labelname = $(label).val();

        request.MapScope = leafletUtil.calculateTranscadScope();

        request.crs = leafletUtil.crs;

        is_tc_redraw = true;

        /*
        let $elem = $("input[name=radio_" + request.layerName + "][value=" + request.labelname + "]");
        if ($elem.length) {
            $elem.prop('checked', true);
        }
        */
        //$("input[name=radio_" + request.layerName.replace(/ /g, '_') + "][value=" + request.labelname + "]").prop('checked', true);

        $("input[name=radio_" + request.lyrid + "label_control][value=" + request.labelname + "]").prop('checked', true);

        $("input[name=radio_" + request.lyrid + "][value=" + request.labelname + "]").prop('checked', true);

        caliper.map.RunMacro('BasicClass.addlabel', request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap); // , 'transparent'
    }
    else {

        dict.dictionary[$(label).data('layer')].labelactive = $(label).data('index');

        setPostgresVectorTileLabel(dict.dictionary[$(label).data('layer')].lyrid, $(label).val());
    }
}

function RemoveLayerLabel(layerName, layerSource = 1) {

    //alert(layerName);

    if (layerSource == 1) {

        var request = caliper.map.getRequest();
        request.UI = toolkit.regions.World.app_name;

        request.layerName = layerName;
        dict.dictionary[request.layerName].labelactive = 0;

        request.MapScope = leafletUtil.calculateTranscadScope();

        request.crs = leafletUtil.crs;

        is_tc_redraw = true;

        /*
        let $elem = $("input[name=radio_" + layerName + "][value=none]"); 
        if ($elem.length) {
            $elem.prop('checked', true);
        }
        */

        //$("input[name=radio_" + layerName.replace(/ /g, '_') + "][value=none]").prop('checked', true);

        $("input[name=radio_" + dict.dictionary[layerName].lyrid + "label_control][value=none]").prop('checked', true);

        $("input[name=radio_" + dict.dictionary[layerName].lyrid + "][value=none]").prop('checked', true);


        caliper.map.RunMacro('BasicClass.removelabel', request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap); // , 'transparent'
    }
    else {

        dict.dictionary[layerName].labelactive = 0;
        setPostgresVectorTileLabel(dict.dictionary[layerName].lyrid, null);
 
    }

}

function showDownloadLayerMenu(node, e) {

    e.stopPropagation();

    $("#slide_menus_panel > div").css({ "display": "none" });

    $("input[name=downloadTypeFiles][value=shape]").prop('checked', true);

    $("#download_layer_menu").css({ "display": "block" });

    $("#download_layer_text").text($(node).data('layer_name'));

    $("input[name=downloadTypeFiles]").data('layer_id', $(node).data('layer_id'));

    // Hide parent of all elements with name="downloadTypeFiles"
    $('#download_layer_window').find('[name="downloadTypeFiles"]').each(function () {

        // Hide its parent <label> with class="radio-label"
        $(this).closest('label.radio-label').css('display', 'none');
    });

    //Then show parent of existing elements in downloadLayerFiles
    $.each(downloadLayerFiles[$(node).data('layer_id')], function (key, value) {

        $('#download_layer_window').find('[name="downloadTypeFiles"][value="' + key + '"]').closest('label.radio-label').css('display', 'block');

    });

    $("input[name=downloadTypeFiles][value=" + Object.keys(downloadLayerFiles[$(node).data('layer_id')])[0] + "]").prop('checked', true);



}

function downloadLayerTypeFiles() {


    let $checked = $('input[name=downloadTypeFiles]:checked');
    let layer_id = $checked.data('layer_id');
    let file_name = downloadLayerFiles[layer_id][$checked.val()];

    var link = document.createElement('a');
    link.setAttribute('href', "/TiltanFiles/Download/" + layer_id + "/" + file_name);
    link.setAttribute('target', "_self");  // _self //_blank
    link.click();
}

function SetScopeLayer(layerName, layerSource = 1 ,e) {

    e.stopPropagation();

    //alert(layerName);

    if (layerSource === 1) {
        var request = caliper.map.getRequest();
        request.UI = toolkit.regions.World.app_name;

        request.Command = "redraw";
        var size = caliper.map.get_size();
        request.ImageWidth = Math.round(size.width);
        request.ImageHeight = Math.round(size.height);

        request.layerName = layerName;

        caliper.map.RunMacro('BasicClass.zoomExtents', request, "MapService.config", "MapControl", zoomExtentsResponse);
    }
    else //layerSource = 2
    {
        SetPostgresScopeLayer(layerName);
    }
}

zoomExtentsResponse = function (response) {


    /*
    var curr_scope = response.MapScope.split(" ");
    max_ortho_scope = caliper.map_settings.max_Ortho_scope.split(" ");

    if ((curr_scope[2] >= max_ortho_scope[2]) || (curr_scope[3] >= max_ortho_scope[3])) {
        $(".imgView.orthoView").css({ opacity: 0.4, cursor: "not-allowed" });
    }
    else {

        $(".imgView.orthoView").css({ opacity: 1, cursor: "pointer" });
    }

    caliper.map.handler.onCompleteUpdateMap(response); // redraw the map image 
    */

    //alert(response.MapScope);
    var mapScope = response.MapScope.split(" ");
    mapScopeCenter = L.latLng(Number(mapScope[1]), Number(mapScope[0]));

    eastBounds = mapScopeCenter.toBounds(Number(mapScope[2]) * 1000);
    northBounds = mapScopeCenter.toBounds(Number(mapScope[3]) * 1000);

    leafletUtil.map.fitBounds(eastBounds.extend(northBounds));
};



/*
 * lvl_arr = [index0, index1, index2, index3]
 *
 * index0 = CurrentClass
 * index1 = CurrentApp
 * index2 = CurrentGroup
 * index3 = index of app button
 * 
 */

setMenuLevel = function (lvl_arr, e) {

    e.stopPropagation();

    //console.log("ClassesObjArrClassesObjArr---------------------------", ClassesObjArr);
   
    if ((CurrentClass != lvl_arr[0]) || (CurrentApp != lvl_arr[1]) || (CurrentGroup != lvl_arr[2])) {

        if ($("#apps_button").hasClass("selected-multi-button-header") == false) {

            $("#apps_button").click();

        }

        $('.selected-multi-app-buttons').parent().css("background-color", "#35a7dc");
        $('.selected-multi-app-buttons').removeClass('selected-multi-app-buttons');


        CurrentClass = lvl_arr[0];

        CurrentApp = lvl_arr[1];
        ClassesObjArr[CurrentClass].activeApp = lvl_arr[1];

        $("#class_apps" + CurrentClass).addClass('selected-multi-app-buttons');
        $("#class_apps" + CurrentClass).parent().css("background-color", "#fff");

        CurrentGroup = lvl_arr[2];

        setAppsClass(true);

        //$("#list_of_apps").select2("val", CurrentApp);
        //$("#list_of_apps").val(CurrentApp).trigger("change");

        $('#group_apps_button' + CurrentGroup + ' .multi-group-apps-buttons').click();

        CurrentLayer = null;

        if (ClassesObjArr[lvl_arr[0]].AppsObjArr[lvl_arr[1]].GroupsObjArr[lvl_arr[2]].appButtons.length == 1) {

            $('#container-button-types-slider_tr').css("display", "none");
        }

        if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].appButtons[lvl_arr[3]].helpVideo != null) {

            $("#video_help > span").eq(1).text(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].appButtons[lvl_arr[3]].helpVideo[0]);

            $("#video_help > a").first().attr("href", ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].appButtons[lvl_arr[3]].helpVideo[1]);

            $("#video_help").show();//.find("td").show(); 


        }
        else {

            $("#video_help").hide();

        }

        setAutoscaleObjAppButton(lvl_arr[3]);
        setMethodologyLinkAppButton(lvl_arr[3]);

    }
    else {

        if ($("#apps_button").hasClass("selected-multi-button-header") == false) {

            $("#apps_button").click();

        }

    }

    div_id = ClassesObjArr[lvl_arr[0]].AppsObjArr[lvl_arr[1]].GroupsObjArr[lvl_arr[2]].appButtons[lvl_arr[3]].id;

    if ($("#" + div_id).parent().is("#DisplayMap")) {
        func_name = ClassesObjArr[lvl_arr[0]].AppsObjArr[lvl_arr[1]].GroupsObjArr[lvl_arr[2]].appButtons[lvl_arr[3]].onclick;

        window[func_name]($("#container_app_click_button" + lvl_arr[3]), lvl_arr[3]);
    }


}; 

//child_type = 2
setLayerMenu = function (layer_name, e) {

    e.stopPropagation();

    resetAppButtons();

    //console.log("lyr_indexer----------------------------------", LayerIndexer[layer_name][0]);

    if (LayerIndexer.hasOwnProperty(layer_name)) {

        index_layer = LayerIndexer[layer_name][0];

        if ($("#apps_button").hasClass("selected-multi-button-header") == false) {



            if (is_treeIterators == true) {

                if ($("#tree_layer_slider_table #container-button-types-slider_tr").length > 0) {

                    $("#container-button-types-slider_tr, #container-button-types-slider_content").insertAfter("#layers_list_tr");

                }

                CurrentClass = treeTempClass;
                CurrentApp = treeTempApp;
                CurrentGroup = treeTempGroup;
                CurrentLayer = treeTempLayer;

                is_treeIterators = false;
            }

            $("#apps_button").click();           
        }

        // caliper_map_response is a global variable that stores the last valid response from the GISDK
        if ((caliper_map_response.LayerStatus[layer_name].Show == "Off") || (LayerIndexer[layer_name].run_startmacro == false)) {

            $.blockUI({
                message: null,
                overlayCSS: { backgroundColor: "white", opacity: 0.4, width: '450px', right: '0px', top: '182px' }
            });



            $('.selected-multi-app-buttons').parent().css("background-color", "#35a7dc");
            $('.selected-multi-app-buttons').removeClass('selected-multi-app-buttons');


            CurrentClass = index_layer.class;

            CurrentApp = index_layer.app;

            $("#class_apps" + CurrentClass).addClass('selected-multi-app-buttons');
            $("#class_apps" + CurrentClass).parent().css("background-color", "#fff");

            CurrentGroup = index_layer.group;

            ClassesObjArr[CurrentClass].activeApp = CurrentApp; 
            setAppsClass(false);

            if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].startfunction != null) {
                ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].startfunction = null;
            }
            $('#group_apps_button' + CurrentGroup + ' .multi-group-apps-buttons').click();


            setSelectedLayer(index_layer.pos, 2);


            /*
            let name = ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[index_layer.pos];

            // caliper_map_response is a global variable that stores the last valid response from the GISDK
            if (caliper_map_response.LayerStatus[name].Show == "Off") {
 
                setLayersApp(null, index_layer.pos, true);
 
            }
            */


        }

        else if ((CurrentClass == index_layer.class) && (CurrentApp == index_layer.app) && (CurrentGroup == index_layer.group) && (CurrentLayer == index_layer.pos)) {

            /*
            if ($("#class_apps" + CurrentClass).data("lvl2")) {

                $("#apps_list_tr").css("display", "table-row");


            }
            else {

                $("#apps_list_tr").css("display", "none");

            }


            if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer.length > 1) {

                $("#list_of_layers").prop("disabled", false);
                jQuery("#layers_list_tr").css("display", "table-row");

            }
            else {

                $("#list_of_layers").prop("disabled", true);
                jQuery("#layers_list_tr").css("display", "none");


            }

            if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetAutoscaleObj[CurrentLayer] != null) {


                $("#autoscale_layer_message > span").first().text(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetAutoscaleObj[CurrentLayer].text);

                $("#autoscale_layer_message > span").eq(2).data("step", ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetAutoscaleObj[CurrentLayer].step);
                $("#autoscale_layer_message").show();//.find("td").show(); 

            }

            if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetVideo[CurrentLayer] != null) {


                $("#video_help > span").eq(1).text(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetVideo[CurrentLayer][0]);

                $("#video_help > a").first().attr("href", ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetVideo[CurrentLayer][1]);

                $("#video_help").show();//.find("td").show(); 



            }

            if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetMethodology[CurrentLayer] != null) {

                $("#methodology_link a").first().attr("href", ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetMethodology[CurrentLayer]);

                $("#methodology_link").show();

            }

            $("#apps_window").css({ 'max-height': window.innerHeight - 28 - $("#header_panel").outerHeight(true) - $("#tree_layer_panel").outerHeight(true) - $("#footer_panel").outerHeight(true) });
            */

            setSelectedLayer(index_layer.pos, 1);


        }
        else  // (caliper_map_response.LayerStatus[layer_name].Show == "On") && (LayerIndexer[layer_name].run_startmacro == true))
        {

            $('.selected-multi-app-buttons').parent().css("background-color", "#35a7dc");
            $('.selected-multi-app-buttons').removeClass('selected-multi-app-buttons');


            CurrentClass = index_layer.class;

            CurrentApp = index_layer.app;


            $("#class_apps" + CurrentClass).addClass('selected-multi-app-buttons');
            $("#class_apps" + CurrentClass).parent().css("background-color", "#fff");

            ClassesObjArr[CurrentClass].activeApp = CurrentApp; 
            CurrentGroup = index_layer.group;

            setAppsClass(false);


            if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].startfunction != null) {
                ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].startfunction = null;
            }
            $('#group_apps_button' + CurrentGroup + ' .multi-group-apps-buttons').click();

        }
    }

};

//child_type = 3
setSelfLayerMenu = function (layer_name, e) {

    e.stopPropagation();

    resetAppButtons();

    //console.log("lyr_indexer----------------------------------", LayerIndexer[layer_name][0]);

    if (LayerIndexer.hasOwnProperty(layer_name)) {

        index_layer = LayerIndexer[layer_name][0];

        if (is_treeIterators == false) {

            is_treeIterators = true;

            treeTempClass = CurrentClass;
            treeTempApp = CurrentApp;
            treeTempGroup = CurrentGroup;
            treeTempLayer = CurrentLayer;
        }


        CurrentClass = index_layer.class;

        CurrentApp = index_layer.app;

        CurrentGroup = index_layer.group;



        $("#slide_menus_panel > div").css({ "display": "none" });

        $("#tree_layer_slider").css({ "display": "block" });

        $("#tree_layer_slider_app").show();


        $("#tree_layer_slider_app").data('layer', layer_name);


        $("#tree_layer_slider_text").text(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[index_layer.pos]);

        if ($("#tree_layer_slider_table #container-button-types-slider_tr").length == 0) {

            $("#container-button-types-slider_tr, #container-button-types-slider_content").appendTo("#tree_layer_slider_table");

        }

        $("#slide_menus_panel > #footer_panel").css({ "display": "block" });

        //reset slider and then show it 

        // caliper_map_response is a global variable that stores the last valid response from the GISDK
        if (caliper_map_response.LayerStatus[layer_name].Show == "On") {

            CurrentLayer = index_layer.pos;

            /*
            ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].activeTarget = CurrentLayer;
            SetAppButtons();
            SetTargetButtons();

            createLayerOffButton();

            if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetAutoscaleObj[CurrentLayer] != null) {


                $("#autoscale_layer_message > span").first().text(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetAutoscaleObj[CurrentLayer].text);

                $("#autoscale_layer_message > span").eq(2).data("step", ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetAutoscaleObj[CurrentLayer].step);
                $("#autoscale_layer_message").show();//.find("td").show(); 

            }

            if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetVideo[CurrentLayer] != null) {


                $("#video_help > span").eq(1).text(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetVideo[CurrentLayer][0]);

                $("#video_help > a").first().attr("href", ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetVideo[CurrentLayer][1]);

                $("#video_help").show();//.find("td").show(); 



            }

            if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetMethodology[CurrentLayer] != null) {

                $("#methodology_link a").first().attr("href", ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetMethodology[CurrentLayer]);

                $("#methodology_link").show();

            }
            */
            setSelectedLayer(index_layer.pos, 1);


            $("#tree_layer_slider_window").css({ 'max-height': window.innerHeight - 28 - $("#header_panel").outerHeight(true) - $("#tree_layer_panel").outerHeight(true) - $("#footer_panel").outerHeight(true) });



        }
        else {


            $.blockUI({
                message: null,
                overlayCSS: { backgroundColor: "white", opacity: 0.4, width: '450px', right: '0px', top: '182px' }
            });


            setSelectedLayer(index_layer.pos, 3);
        }

    }



};


setTreeMenu = function (layer_name, e) {

    e.stopPropagation();

    //console.log("lyr_indexer----------------------------------", treeIndexer[layer_name]);

    index_layer = treeIndexer[layer_name];

    if (treeIndexer.hasOwnProperty(layer_name))
    {

        if (is_treeIterators == false) {

            is_treeIterators = true;

            treeTempClass = CurrentClass;
            treeTempApp = CurrentApp;
            treeTempGroup = CurrentGroup;
            treeTempLayer = CurrentLayer;
        }

        CurrentClass = index_layer.class;

        CurrentApp = index_layer.app;

        CurrentGroup = index_layer.group;



        $("#slide_menus_panel > div").css({ "display": "none" });

        $("#tree_layer_slider").css({ "display": "block" });

        $("#tree_layer_slider_app").hide();

        $("#tree_layer_slider_text").text(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetLayer[index_layer.pos]);

        if ($("#tree_layer_slider_table #container-button-types-slider_tr").length == 0) {

            $("#container-button-types-slider_tr, #container-button-types-slider_content").appendTo("#tree_layer_slider_table");

        }

        $("#slide_menus_panel > #footer_panel").css({ "display": "block" });

        //reset slider and then show it 

        // caliper_map_response is a global variable that stores the last valid response from the GISDK
        if (caliper_map_response.LayerStatus[layer_name].Show == "On") {

            CurrentLayer = index_layer.pos;

            /*
            ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].activeTarget = CurrentLayer;
            SetAppButtons();
            SetTargetButtons();

            createLayerOffButton();

            if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetAutoscaleObj[CurrentLayer] != null) {


                $("#autoscale_layer_message > span").first().text(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetAutoscaleObj[CurrentLayer].text);

                $("#autoscale_layer_message > span").eq(2).data("step", ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetAutoscaleObj[CurrentLayer].step);
                $("#autoscale_layer_message").show();//.find("td").show(); 

            }

            if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetVideo[CurrentLayer] != null) {


                $("#video_help > span").eq(1).text(ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetVideo[CurrentLayer][0]);

                $("#video_help > a").first().attr("href", ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetVideo[CurrentLayer][1]);

                $("#video_help").show();//.find("td").show(); 



            }

            if (ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetMethodology[CurrentLayer] != null) {

                $("#methodology_link a").first().attr("href", ClassesObjArr[CurrentClass].AppsObjArr[CurrentApp].GroupsObjArr[CurrentGroup].targetMethodology[CurrentLayer]);

                $("#methodology_link").show();

            }
            */ 


            setSelectedLayer(index_layer.pos, 1);



            $("#tree_layer_slider_window").css({ 'max-height': window.innerHeight - 28 - $("#header_panel").outerHeight(true) - $("#tree_layer_panel").outerHeight(true) - $("#footer_panel").outerHeight(true) });



        }
        else {

            
            $.blockUI({
                message: null,
                overlayCSS: { backgroundColor: "white", opacity: 0.4, width: '450px', right: '0px', top: '182px' }
            });
            

            


            setSelectedLayer(index_layer.pos, 3);
        }

    }


};


function cleanPlaceholder(obj) {

    if ($(obj).length > 0) {
        $(obj).remove();  
    }
}

closeAllParentButtonToolBox = function () {

    $('#measure_menu').css({ 'display': 'none' });

    // meanwhile only one parent button ....
};

function toggleNextControl(obj) {
    $nextControl = $(obj).closest("tr").next().find("td");

    if ($nextControl.is(':hidden')) {

        $nextControl.fadeIn(500);

        //$nextControl.css({ 'display': 'table-cell' });
    }
    else // $nextControl.is(':visible')
    {
        $nextControl.fadeOut(500);
        //$nextControl.css({ 'display': 'none' });

    }


};

/*function getDataUri(url, callback) {
    var image = new Image();

    image.onload = function () {
        var canvas = document.createElement('canvas');
        canvas.width = this.naturalWidth; // or 'width' if you want a special/scaled size
        canvas.height = this.naturalHeight; // or 'height' if you want a special/scaled size

        canvas.getContext('2d').drawImage(this, 0, 0);

        // Get raw image data
        callback(canvas.toDataURL('image/png').replace(/^data:image\/(png|jpg);base64,/, ''));

        // ... or get as Data URI
        callback(canvas.toDataURL('image/png'));
    };

    image.src = url;
}

getDataUri('/logo.png', function (dataUri) {
    // Do whatever you'd like with the Data URI!
});*/

/*function getBase64Image(img) {
    // Create an empty canvas element
    var canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;

    // Copy the image contents to the canvas
    var ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);

    // Get the data-URL formatted image
    // Firefox supports PNG and JPEG. You could check img.src to
    // guess the original format, but be aware the using "image/jpg"
    // will re-encode the image.
    var dataURL = canvas.toDataURL("image/png");

    return dataURL.replace(/^data:image\/(png|jpg);base64,/, "");
}*/ 


function setStyleChoice() {
    $('.select2-selection__choice').css({ "background-color": "#4a89dc", "color": "white", "border": "none", "font-size": "12px" });

    $('.select2-selection__choice__remove').css({ "color": "white" }).hover(
        function () {
            //$this = $(this);
            $(this).css("color", "#001566");

            //var parentTag = $(this).parent().get(0).tagName;
            //alert(parentTag); 

            $(this).parent().css({ "color": "#001566" });

        },
        function () {

            $(this).css({ "color": "white" });
            $(this).parent().css({ "color": "white" });


        });


}

String.prototype.padToStart = function padStart(targetLength, padString) {
    targetLength = targetLength >> 0; //truncate if number or convert non-number to 0;
    padString = String((typeof padString !== 'undefined' ? padString : ' '));
    if (this.length > targetLength) {
        return String(this);
    }
    else {
        targetLength = targetLength - this.length;
        if (targetLength > padString.length) {
            padString += padString.repeat(targetLength / padString.length); //append to original to ensure we are longer than needed
        }
        return padString.slice(0, targetLength) + String(this);
    }
};

function decimalFloatBT(value) {

    if (value != null) {
        
        return Number(value).toFixed(1);
    }
   
}

function titleFooterFormatterBT() {
    return 'סה"כ';
}

function sumFooterFormatterBT(data) {
    var field = this.field;
    return data.map(function (row) {
        return +row[field];
    }).reduce(function (sum, i) {
        return sum + i;
    }, 0).toFixed(1);
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////
//to create an arrow link object
function Link(x1, y1, x2, y2) {
    this.x1 = x1;
    this.y1 = y1;
    this.x2 = x2;
    this.y2 = y2;
}

Link.prototype.drawWithArrowheads = function (ctx, color) {

    // arbitrary styling
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 5;


    // draw the line
    ctx.beginPath();
    ctx.moveTo(this.x1, this.y1);
    ctx.lineTo(this.x2, this.y2);
    ctx.stroke();

    // draw the starting arrowhead
    var startRadians=Math.atan((this.y2-this.y1)/(this.x2-this.x1));
    startRadians+=((this.x2>this.x1)?-90:90)*Math.PI/180;
    this.drawArrowhead(ctx,this.x1,this.y1,startRadians);
    // draw the ending arrowhead
    var endRadians = Math.atan((this.y2 - this.y1) / (this.x2 - this.x1));
    endRadians += ((this.x2 > this.x1) ? 90 : -90) * Math.PI / 180;
    this.drawArrowhead(ctx, this.x2, this.y2, endRadians);

};

Link.prototype.drawWithoutArrowheads = function (ctx, color) {

    // arbitrary styling
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 5;


    // draw the line
    ctx.beginPath();
    ctx.moveTo(this.x1, this.y1);
    ctx.lineTo(this.x2, this.y2);
    ctx.stroke();



};

Link.prototype.drawWithEndingArrowhead = function (ctx, color) {

    // arbitrary styling
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 5;

    // draw the line
    ctx.beginPath();
    ctx.moveTo(this.x1, this.y1);
    ctx.lineTo(this.x2, this.y2);
    ctx.stroke();


    // draw the ending arrowhead
    var endRadians = Math.atan((this.y2 - this.y1) / (this.x2 - this.x1));
    endRadians += ((this.x2 > this.x1) ? 90 : -90) * Math.PI / 180;

    this.drawArrowhead(ctx, this.x2, this.y2, endRadians);

};

Link.prototype.drawArrowhead = function (ctx, x, y, radians) {
    ctx.save();
    ctx.beginPath();

    ctx.translate(x, y);
    ctx.rotate(radians);

    ctx.moveTo(0, 0);
    ctx.lineTo(5, 10);
    ctx.lineTo(-5, 10);
    ctx.closePath();
    ctx.restore();
    ctx.fill();
    ctx.stroke();
};
///////////////////////////////////////////////////////////////////////////////////////////////////////////////

///////////////////////////////////////////////////////////////////////////////////////////////////////////////
//pgl.utilities.func_name = function (parm1){};

function setGeoAreaLayer(layerID, layerName) // layerID isn't null becuase if it's null there is defualt value of slsect2 
{

    /*
    temp = caliper.gisdk.ButtonController.getButton("gisdk_area_geoSelect_button");
    temp.Enable();
    */
    temp = caliper.gisdk.ButtonController.getButton("gisdk_pan_button");
    temp.mouseDown();

    /*
    temp = caliper.gisdk.ButtonController.getButton("gisdk_RS_area_geoSelect_button");
    temp.Enable();
    */


    /*
    layer_name = $(this).select2('data')[0].text;
    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
    var current_status = gisdk_response.LayerStatus[layer_name];

    var img_src = current_status.Show == "On" ? "/icons/layer_off.png" : "/icons/layer_on.png";

    $("#area_layer_show").data("disable", false).css({ "cursor": "pointer" }).attr({ "src": img_src });


    var img_title = current_status.Show == "On" ? "כיבוי" : "הדלקה";
    jQuery("#area_layer_show").qtip('destroy');
    jQuery("#area_layer_show").qtip({
        style: { name: 'light', 'white-space': 'nowrap', 'width': 'auto' }, content: img_title, show: 'mouseover', hide: 'mouseout'
    });
 
    layer_id = $(this).find(":selected").val();
    $('#tree_container').jstree('disable_node', layer_id);
    $('#tree_container').jstree('disable_node', $('#tree_container').jstree('get_parent', layer_id));
    */


    //var is_previousAreaLayerWithoutApp = false;


    if (areaLayerWithoutApp != null) {

        //is_previousAreaLayerWithoutApp = true;

        onlyMark = true;
        $('#tree_container').jstree('uncheck_node', areaLayerWithoutApp.id);

        /*$('#tree_container').jstree('enable_node', areaLayerWithoutApp.id);
        $('#tree_container').jstree('enable_node', $('#tree_container').jstree('get_parent', areaLayerWithoutApp.id));*/
        $('#tree_container').jstree('enable_checkbox', areaLayerWithoutApp.id);
        $('#tree_container').jstree('enable_checkbox', $('#tree_container').jstree('get_parent', areaLayerWithoutApp.id));

        //onlyMark = false; //set force false because tree events work only if have change bettwen check to uncheck

        /*
        //caliper_map_response is a global variable that stores the last valid response from the GISDK
        toolkit.pgl_map.set_layer_status([areaLayerWithoutApp.name], "off", caliper_map_response.LayerStatus);
        */
        
       
        
        toolkit.pgl_map.layer_status[areaLayerWithoutApp.name].Show = "off";
        removePostgresVectorTileLayer(
            String(areaLayerWithoutApp.id),
        );

        areaLayerWithoutApp = null;
    }




    layer_id = (layerName == null) ? $(this).find(":selected").val() : layerID;
    //layer_id = $(this).find(":selected").val();

    onlyMark = true;
    $('#tree_container').jstree('check_node', layer_id);
    /*$('#tree_container').jstree('disable_node', layer_id);
    $('#tree_container').jstree('disable_node', $('#tree_container').jstree('get_parent', layer_id));*/
    $('#tree_container').jstree('disable_checkbox', layer_id);
    $('#tree_container').jstree('disable_checkbox', $('#tree_container').jstree('get_parent', layer_id));
    onlyMark = false; //set force false because tree events work only if have change bettwen check to uncheck 

    ////subtitle = $(this).select2('data')[0].subtitle;
    ////$("#area_layerOption_title").text(subtitle);

    layer_name = (layerName == null) ? $(this).select2('data')[0].text : layerName;
    //layer_name = $(this).select2('data')[0].text;

    if (toolkit.pgl_map.layer_status[layer_name].Show == "off") {

        areaLayerWithoutApp = { "id": layer_id, "name": layer_name };

        toolkit.pgl_map.layer_status[layer_name].Show = "on";     

        loadPostgresVectorTileLayer(
            String(layer_id),
            ["id"],
            null,
            null,
            "geometry"
        );

        //loadPostgresLayerByName(layer_name); 

    }


    /*
    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
    var current_status = gisdk_response.LayerStatus[layer_name];
    if (current_status.Show != "On") {

        areaLayerWithoutApp = { "id": layer_id, "name": layer_name };

        current_status.Show = "On";
    }

    if ((areaLayerWithoutApp != null) || (is_previousAreaLayerWithoutApp)) {

        var request = caliper.map.getRequest();
        request.Command = "redraw";
        var size = caliper.map.get_size();
        request.ImageWidth = Math.round(size.width);
        request.ImageHeight = Math.round(size.height);// - $("#header_table").height();

        //var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
        //request.MapScope = (typeof gisdk_response["MapScope"] == "string") ? gisdk_response["MapScope"] : caliper.map.map_scope;

        request.UI = toolkit.regions.World.app_name;


        request.MapScope = leafletUtil.calculateTranscadScope();

        is_tc_redraw = true;

        if (leafletUtil.crs == null) {

            caliper.map.RunMacro("BasicClass.RedrawSessionWSG", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);

        }
        else //leafletUtil.crs = crsITM
        {
            caliper.map.RunMacro("BasicClass.RedrawSessionITM", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);
        }

        //caliper.map.RunMacro("BasicClass.RedrawSession", request, "MapService.config", "MapControl", caliper.map.redrawMap_Response);

     
    }
    */ 


}
var unselecting_geoAreaLayer_flag = 0;

function openGeoAreaLayer() {

    if (unselecting_geoAreaLayer_flag) {

        $(this).select2("close");
        unselecting_geoAreaLayer_flag = 0;
    }

}

function unselectingGeoAreaLayer() {

    unselecting_geoAreaLayer_flag = 1;

    /*
    temp = caliper.gisdk.ButtonController.getButton("gisdk_area_geoSelect_button");
    temp.Disable();
    */
    temp = caliper.gisdk.ButtonController.getButton("gisdk_pan_button");
    temp.mouseDown();

    /*
    temp = caliper.gisdk.ButtonController.getButton("gisdk_RS_area_geoSelect_button");
    temp.Disable();
    */

    var currTool = caliper.gisdk.ButtonController.currentTool;
    var commandButton = currTool.button.attr("gisdk_command");
    if (commandButton == "selection_by_point") {
        temp = caliper.gisdk.ButtonController.getButton("gisdk_pan_button");
        temp.mouseDown();
    }


    if (areaLayerWithoutApp != null) {

        onlyMark = true;
        $('#tree_container').jstree('uncheck_node', areaLayerWithoutApp.id);

        /*$('#tree_container').jstree('enable_node', areaLayerWithoutApp.id);
        $('#tree_container').jstree('enable_node', $('#tree_container').jstree('get_parent', areaLayerWithoutApp.id));*/ 
        $('#tree_container').jstree('enable_checkbox', areaLayerWithoutApp.id);
        $('#tree_container').jstree('enable_checkbox', $('#tree_container').jstree('get_parent', areaLayerWithoutApp.id));

        //onlyMark = false; //set force false because tree events work only if have change bettwen check to uncheck


        /*
        //caliper_map_response is a global variable that stores the last valid response from the GISDK
        toolkit.pgl_map.set_layer_status([areaLayerWithoutApp.name], "off", caliper_map_response.LayerStatus);
        */

        toolkit.pgl_map.layer_status[areaLayerWithoutApp.name].Show = "off"; 
        removePostgresVectorTileLayer(
            String(areaLayerWithoutApp.id),
        );

        areaLayerWithoutApp = null;
    }

    //removeClassFromCanvasSelections('canvas_geoSelArea' + $(this).find(':selected').val());

    /*
    var request = caliper.map.getRequest();
    request.Command = "redraw";
    var size = caliper.map.get_size();
    var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK
    request.ImageWidth = Math.round(size.width);
    request.ImageHeight = Math.round(size.height);// - $("#header_table").height();
    request.MapScope = (typeof gisdk_response["MapScope"] == "string") ? gisdk_response["MapScope"] : caliper.map.map_scope;

    request.UI = toolkit.regions.World.app_name;

    request.MapScope = leafletUtil.calculateTranscadScope();

    is_tc_redraw = true;

    if (leafletUtil.crs == null) {

        caliper.map.RunMacro("BasicClass.RedrawSessionWSG", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);

    }
    else //leafletUtil.crs = crsITM
    {
        caliper.map.RunMacro("BasicClass.RedrawSessionITM", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);
    }

    //caliper.map.RunMacro("BasicClass.RedrawSession", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);
    */
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////


function ChangeImageButton(B, X) {
    document.getElementById(B).style.background = X;
}


//get a key in object by its value
function getKeyByValue(object, value) {
    return Object.keys(object).find(key => object[key] === value);
}


jQuery(function ($) {
    $.fn.hScrollWheel = function (amount) {
        amount = amount || 120;

        $(this).bind("DOMMouseScroll mousewheel", function (event) {
            var oEvent = event.originalEvent,
                direction = oEvent.detail ? oEvent.detail * -amount : oEvent.wheelDelta,
                position = $(this).scrollLeft();
            position += direction > 0 ? -amount : amount;
            $(this).scrollLeft(position);
            //$(this).animate({ scrollLeft: position }, 150);
            event.preventDefault();
        });
    };

    $.fn.hScrollPress = function (area, amount) {

        let interval;
        let is_interval = 0;

        $(this).on('mousedown', ({ target }) => {
            const type = $(target).attr('id');

            interval = setInterval(() => {
                var position = $('#' + area).scrollLeft();
                position = type.indexOf('left') != -1 ? position - amount : position + amount;
                //$('#' + area).scrollLeft(position);
                $('#' + area).animate({ scrollLeft: position }, 200);
                is_interval = 1;
            }, 200);
        });

        $(this).on('mouseup', ({ target }) => {

            if (!is_interval) {
                const type = $(target).attr('id');
                var position = $('#' + area).scrollLeft();
                position = type.indexOf('left') != -1 ? position - amount : position + amount;
                //$('#' + area).scrollLeft(position);
                $('#' + area).animate({ scrollLeft: position }, 200);
            }
            is_interval = 0;
            clearInterval(interval);

        });


    };

});


// Defines the custom implementation of the built-in slider widget.
$.widget("app.slider", $.ui.slider, {
    options: {
        ticks: false
    },

    _create: function () {
        this._super();

        if (!this.options.ticks || this.options.step < 1) {
            return;
        }

        const min = this.options.min;
        const max = this.options.max;
        const background = this.element.css("border-color");
        const labeledTicks = this.options.labeledTicks; 

        if (!Array.isArray(labeledTicks)) {
            return;
        }

        labeledTicks.forEach(val => {
            if (val >= min && val <= max) {

                let transform = "translateX(-50%)";
                let left = ((val - min) / (max - min) * 100).toFixed(2) + "%";   

                if (left === "100.00%") { transform = "translateX(-80%)"; left = "99.50%"; }
                //if (left === "0.00%") { transform = "translateX(-30%)"; }
                
                $("<div/>").addClass("ui-slider-tick")
                    .appendTo(this.element)
                    .css({
                        position: "absolute",
                        left: left,
                        background: background,
                        width: "2px",
                        height: "8px",
                        top: "100%",
                        marginTop: "-4px"
                    });

                $("<div/>").addClass("ui-slider-tick-label")
                    .text(val)
                    .appendTo(this.element)
                    .css({
                        position: "absolute",
                        left: left,
                        //top: "120%",
                        transform: transform,
                        fontSize: "10px",
                        color: "#3E3E3E",
                        marginTop: "8px"


                    });
            }
        });
    }
});

/*
// Defines the custom implementation of the built-in slider widget.
$.widget("app.slider", $.ui.slider, {

    // The new "ticks" option defaults to false.
    options: {
        ticks: false
    },

    // Called when the slider is instantiated.
    _create: function () {

        // Call the orginal constructor, creating the slider normally.
        this._super();

        // If the "ticks" option is false or the "step" option is
        // less than 5, there's nothing to do.
        if (!this.options.ticks || this.options.step < 5) {
            return;
        }

        // Setup some variables for rendering the tick marks below the slider.
        var cnt = this.options.min + this.options.step,
            background = this.element.css("border-color"),
            left;

        while (cnt < this.options.max) {

            // Compute the "left" CSS property for the next tick mark.
            left = (cnt / this.options.max * 100).toFixed(2) + "%";

            // Creates the tick div, and adds it to the element. It adds the
            // "ui-slider-tick" class, which has common properties for each tick.
            // It also applies the computed CSS properties, "left" and "background".
            $("<div/>").addClass("ui-slider-tick")
                .appendTo(this.element)
                .css({ left: left, background: background });

            cnt += this.options.step;

        }

    }

});
*/

function decodeUtf8(utf8String) {

    const utf8Bytes = new Uint8Array(utf8String.split('').map(char => char.charCodeAt(0)));
    const decoder = new TextDecoder('utf-8');
    return decoder.decode(utf8Bytes);
}

function encodeUtf8(string) {
    const encoder = new TextEncoder('utf-8');
    const encodedText = encoder.encode(string);
    const encodedString = Array.from(encodedText).map(byte => String.fromCharCode(byte)).join('');

    return encodedString;
}


function testTextEncoder() {
    s = "שלום"
    console.log(s);
    const encoder = new TextEncoder();
    const view = encoder.encode(s);
    console.log(view); // Uint8Array(3) [226, 130, 172]
}



if ($.fn.bootstrapTable && $.fn.bootstrapTable.locales) {
    $.fn.bootstrapTable.locales['he-IL'] = {
        formatLoadingMessage: function () {
            return 'טוען, נא להמתין...';
        },
        formatRecordsPerPage: function (pageNumber) {
            return `${pageNumber} שורות בעמוד`;
        },
        formatShowingRows: function (pageFrom, pageTo, totalRows) {
            return `מציג שורות ${pageFrom} עד ${pageTo} מתוך ${totalRows}`;
        },
        formatSearch: function () {
            return 'חיפוש';
        },
        formatNoMatches: function () {
            return 'לא נמצאו תוצאות';
        },
        formatPaginationSwitch: function () {
            return 'הצג/הסתר דפדוף';
        },
        formatRefresh: function () {
            return 'רענן';
        },
        formatToggle: function () {
            return 'החלף תצוגה';
        },
        formatColumns: function () {
            return 'עמודות';
        }
    };

    // Apply Hebrew translation as default locale
    $.extend($.fn.bootstrapTable.defaults, $.fn.bootstrapTable.locales['he-IL']);
}

/* ===== postgresLabelCollision (labels without overlaps), added 2026-09-25 ===== */
/*
 * postgresLabelCollision.js
 *
 * Label placement without overlaps for all Postgres vector tile layers
 * (loadPostgresVectorTileLayer / setPostgresVectorTileLabel in App.aspx).
 *
 * What it changes:
 *   - The "postgres_labels" layer is taken out of every vector tile before
 *     VectorGrid renders it, so labels are no longer one SVG <image> per point.
 *   - All labels of all visible layers are drawn on ONE canvas above the map.
 *   - Labels are placed one by one (most important first); a label whose box
 *     hits an already placed label is skipped. Density adapts to the zoom by
 *     itself: tens of labels for the whole country, hundreds for a city.
 *   - One label per object (label_feature_id), no duplicates on tile borders.
 *   - labelNuniqness = "True" in the style JSON -> same text only once on screen.
 *
 * Styling is read from the same style JSON with the page's own helpers
 * (font, color, halo, frame, alignment, rotation, limit), so labels look the same.
 *
 * Order of importance (first placed wins):
 *   1. labelNpriority from the style JSON (higher first)
 *   2. layer position (higher first)
 *   3. size of the object on the map (larger polygon first)
 *   4. shorter text first
 *
 * Installation: load this file anywhere on App.aspx (it waits for the page code
 * and for Leaflet.VectorGrid by itself). Nothing else has to change.
 *
 * Options (optional, set BEFORE this file is loaded):
 *   window.postgresLabelCollisionOptions = {
 *     enabled: true,        // false = old behaviour (SVG labels in tiles)
 *     gap: 2,               // minimal free space between labels, px
 *     maxLabels: 1500,      // safety cap of labels drawn at once
 *     paneZIndex: 450       // above vector layers, below popups
 *   };
 *
 * Debug in the browser console: postgresLabelCollision.stats()
 */
(function () {
    "use strict";

    var userOptions = window.postgresLabelCollisionOptions || {};

    if (userOptions.enabled === false) {
        return;
    }

    var OPTIONS = {
        gap: isFinite(userOptions.gap) ? Number(userOptions.gap) : 2,
        maxLabels: isFinite(userOptions.maxLabels) ? Number(userOptions.maxLabels) : 1500,
        paneZIndex: isFinite(userOptions.paneZIndex) ? Number(userOptions.paneZIndex) : 450,
        cellSize: 64
    };

    var PANE_NAME = "postgresLabelCollisionPane";
    var HEBREW_OR_ARABIC = /[\u0590-\u05FF\u0600-\u06FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;

    var state = {
        installed: false,
        vectorGridPatched: false,
        canvasLayer: null,
        frameRequested: false,
        lastDrawTime: 0,
        throttleTimer: null,
        measureContext: null,
        measureCache: Object.create(null),
        lastStats: null
    };

    /* ---------- access to globals of the page (var or let/const) ---------- */

    function getGlobal(name) {
        if (Object.prototype.hasOwnProperty.call(window, name)) {
            return window[name];
        }

        try {
            // Indirect eval also sees top-level let/const of classic scripts.
            return (0, eval)("typeof " + name + " !== 'undefined' ? " + name + " : undefined");
        } catch (error) {
            return undefined;
        }
    }

    function getLabelLayerName() {
        return getGlobal("postgresMvtLabelLayerName") || "postgres_labels";
    }

    function getDataLayerName() {
        return getGlobal("postgresMvtLayerName") || "postgres_data";
    }

    function getLayers() {
        return getGlobal("postgresVectorTileLayers") || {};
    }

    function getMap() {
        return window.leafletUtil && window.leafletUtil.map ? window.leafletUtil.map : null;
    }

    function findLayerName(grid) {
        if (grid._postgresLabelLayerName !== undefined) {
            return grid._postgresLabelLayerName;
        }

        var layers = getLayers();
        var names = Object.keys(layers);

        for (var index = 0; index < names.length; index++) {
            if (layers[names[index]] === grid) {
                grid._postgresLabelLayerName = names[index];
                return names[index];
            }
        }

        return null;
    }

    /* ---------- capture of label points from the vector tiles ---------- */

    function getFeatureBoxArea(feature, pxPerExtent) {
        var rings = feature.geometry || [];
        var minX = Infinity;
        var minY = Infinity;
        var maxX = -Infinity;
        var maxY = -Infinity;

        for (var ringIndex = 0; ringIndex < rings.length; ringIndex++) {
            var ring = rings[ringIndex] || [];

            for (var pointIndex = 0; pointIndex < ring.length; pointIndex++) {
                var point = ring[pointIndex];

                if (point.x < minX) minX = point.x;
                if (point.y < minY) minY = point.y;
                if (point.x > maxX) maxX = point.x;
                if (point.y > maxY) maxY = point.y;
            }
        }

        if (minX === Infinity) {
            return 0;
        }

        return (maxX - minX) * pxPerExtent * (maxY - minY) * pxPerExtent;
    }

    function captureTile(grid, coords, vectorTile) {
        var map = grid._map || getMap();

        if (!map) {
            return;
        }

        var labelLayer = vectorTile.layers[getLabelLayerName()];
        var dataLayer = vectorTile.layers[getDataLayerName()];
        var tileSize = grid.getTileSize();
        var crs = map.options.crs;
        var zoomScale = crs.scale(coords.z);
        var key = grid._tileCoordsToKey(coords);

        if (!grid._postgresLabelSizes) {
            grid._postgresLabelSizes = Object.create(null);
        }

        /*
         * Size of every object in this tile, normalised to zoom 0,
         * used to place labels of large objects first.
         */
        if (dataLayer && dataLayer.features && dataLayer.features.length) {
            var dataPxPerExtent = tileSize.x / dataLayer.extent;

            for (var dataIndex = 0; dataIndex < dataLayer.features.length; dataIndex++) {
                var dataFeature = dataLayer.features[dataIndex];
                var dataId = dataFeature.properties ? dataFeature.properties.id : null;

                if (dataId === null || dataId === undefined) {
                    continue;
                }

                var size = getFeatureBoxArea(dataFeature, dataPxPerExtent) / (zoomScale * zoomScale);
                var sizeKey = String(dataId);

                if (!(grid._postgresLabelSizes[sizeKey] >= size)) {
                    grid._postgresLabelSizes[sizeKey] = size;
                }
            }
        }

        var entries = [];

        if (labelLayer && labelLayer.features) {
            var pxPerExtent = tileSize.x / labelLayer.extent;

            for (var index = 0; index < labelLayer.features.length; index++) {
                var feature = labelLayer.features[index];
                var properties = feature.properties || {};
                var point = feature.geometry && feature.geometry[0] && feature.geometry[0][0];

                if (!point || properties.label_feature_id === null || properties.label_feature_id === undefined) {
                    continue;
                }

                entries.push({
                    id: String(properties.label_feature_id),
                    properties: properties,
                    // global pixel coordinates at zoom coords.z
                    x: coords.x * tileSize.x + point.x * pxPerExtent,
                    y: coords.y * tileSize.y + point.y * pxPerExtent,
                    z: coords.z,
                    // point lies inside the tile itself, not in the tile buffer
                    inside: point.x >= 0 && point.y >= 0 && point.x < labelLayer.extent && point.y < labelLayer.extent
                });
            }
        }

        if (!grid._postgresLabelTiles) {
            grid._postgresLabelTiles = Object.create(null);
        }

        grid._postgresLabelTiles[key] = entries;

        if (!grid._postgresLabelHooked) {
            grid._postgresLabelHooked = true;

            grid.on("tileunload", function (event) {
                if (grid._postgresLabelTiles) {
                    delete grid._postgresLabelTiles[grid._tileCoordsToKey(event.coords)];
                }
            });

            grid.on("load remove add", scheduleRedraw);
        }

        scheduleRedraw();
    }

    function patchVectorGrid() {
        if (state.vectorGridPatched || !window.L || !L.VectorGrid || !L.VectorGrid.Protobuf) {
            return state.vectorGridPatched;
        }

        var prototype = L.VectorGrid.Protobuf.prototype;
        var originalGetVectorTilePromise = prototype._getVectorTilePromise;

        prototype._getVectorTilePromise = function (coords) {
            var grid = this;

            return originalGetVectorTilePromise.apply(this, arguments).then(function (vectorTile) {
                try {
                    var layerName = findLayerName(grid);
                    var labelLayerName = getLabelLayerName();

                    if (layerName !== null && vectorTile && vectorTile.layers && vectorTile.layers[labelLayerName]) {
                        captureTile(grid, coords, vectorTile);

                        // VectorGrid will not create SVG images for labels any more.
                        delete vectorTile.layers[labelLayerName];
                    }
                } catch (error) {
                    console.error("postgresLabelCollision:", error);
                }

                return vectorTile;
            });
        };

        state.vectorGridPatched = true;

        return true;
    }

    /* ---------- label style from the style JSON ---------- */

    function callPage(name, args, fallback) {
        var fn = getGlobal(name);

        if (typeof fn === "function") {
            return fn.apply(null, args);
        }

        return fallback;
    }

    function getStyleValue(styleDefinition, labelCount, labelIndex, suffix) {
        return callPage("getPostgresLabelStyleValue", [styleDefinition, labelCount, labelIndex, suffix], null);
    }

    function isTrue(value) {
        if (typeof value === "boolean") {
            return value;
        }

        return String(value).trim().toLowerCase() === "true";
    }

    function buildLabelStyle(styleDefinition, labelCount, labelIndex) {
        var font = callPage(
            "parsePostgresLabelFont",
            [getStyleValue(styleDefinition, labelCount, labelIndex, "font")],
            {
                family: "Arial",
                size: 11,
                weight: "normal",
                style: "normal"
            }
        );

        var haloValue = getStyleValue(styleDefinition, labelCount, labelIndex, "halo");
        var hasHalo = haloValue !== null && haloValue !== undefined && String(haloValue).trim() !== "";
        var frameBorder = Number(getStyleValue(styleDefinition, labelCount, labelIndex, "frameborder"));
        var priority = Number(getStyleValue(styleDefinition, labelCount, labelIndex, "priority"));
        var limit = Number(getStyleValue(styleDefinition, labelCount, labelIndex, "limit"));
        var position = Number(styleDefinition && styleDefinition.position);

        return {
            font: font,
            cssFont: font.style + " " + font.weight + " " + font.size + 'px "' + font.family + '"',
            color: callPage(
                "resolvePostgresLabelColor",
                [getStyleValue(styleDefinition, labelCount, labelIndex, "color"), "#000000"],
                "#000000"
            ),
            alignment: getStyleValue(styleDefinition, labelCount, labelIndex, "alignment") || "C",
            rotation: callPage(
                "parsePostgresLabelRotation",
                [getStyleValue(styleDefinition, labelCount, labelIndex, "rotation")],
                0
            ),
            haloColor: hasHalo
                ? callPage("resolvePostgresLabelColor", [haloValue, "rgba(255,255,255,1)"], "rgba(255,255,255,1)")
                : null,
            haloWidth: hasHalo ? 3 : 0,
            hasFrame: isTrue(getStyleValue(styleDefinition, labelCount, labelIndex, "frame")),
            frameFill: callPage(
                "resolvePostgresLabelColor",
                [getStyleValue(styleDefinition, labelCount, labelIndex, "framefillcolor"), "rgba(255,255,255,0.85)"],
                "rgba(255,255,255,0.85)"
            ),
            frameWidth: callPage(
                "parsePostgresLabelNumber",
                [getStyleValue(styleDefinition, labelCount, labelIndex, "framewidth"), 1, 0],
                1
            ),
            frameBorder: frameBorder !== 1,
            unique:
                isTrue(getStyleValue(styleDefinition, labelCount, labelIndex, "uniqness")) ||
                isTrue(getStyleValue(styleDefinition, labelCount, labelIndex, "uniqueness")),
            priority: isFinite(priority) ? priority : 0,
            limit: isFinite(limit) && limit > 0 ? limit : 0,
            layerPosition: isFinite(position) ? position : 0
        };
    }

    function measureText(text, labelStyle) {
        var cacheKey = labelStyle.cssFont + "|" + text;

        if (state.measureCache[cacheKey] !== undefined) {
            return state.measureCache[cacheKey];
        }

        if (!state.measureContext) {
            state.measureContext = document.createElement("canvas").getContext("2d");
        }

        var width;

        if (state.measureContext) {
            state.measureContext.font = labelStyle.cssFont;
            width = state.measureContext.measureText(text).width;
        } else {
            width = text.length * labelStyle.font.size * 0.65;
        }

        state.measureCache[cacheKey] = width;

        return width;
    }

    /* ---------- collision index ---------- */

    function CollisionGrid(cellSize) {
        this.cellSize = cellSize;
        this.cells = Object.create(null);
    }

    CollisionGrid.prototype.forCells = function (box, callback) {
        var size = this.cellSize;
        var x0 = Math.floor(box.x0 / size);
        var y0 = Math.floor(box.y0 / size);
        var x1 = Math.floor(box.x1 / size);
        var y1 = Math.floor(box.y1 / size);

        for (var x = x0; x <= x1; x++) {
            for (var y = y0; y <= y1; y++) {
                if (callback(x + ":" + y) === false) {
                    return false;
                }
            }
        }

        return true;
    };

    CollisionGrid.prototype.hits = function (box) {
        var cells = this.cells;

        return (
            this.forCells(box, function (cellKey) {
                var list = cells[cellKey];

                if (!list) {
                    return true;
                }

                for (var index = 0; index < list.length; index++) {
                    var other = list[index];

                    if (box.x0 < other.x1 && box.x1 > other.x0 && box.y0 < other.y1 && box.y1 > other.y0) {
                        return false;
                    }
                }

                return true;
            }) === false
        );
    };

    CollisionGrid.prototype.insert = function (box) {
        var cells = this.cells;

        this.forCells(box, function (cellKey) {
            (cells[cellKey] || (cells[cellKey] = [])).push(box);
        });
    };

    /* ---------- placement ---------- */

    function isGridVisible(map, grid) {
        if (!map.hasLayer(grid)) {
            return false;
        }

        var container = grid.getContainer ? grid.getContainer() : null;

        return !(container && container.style.display === "none");
    }

    function getAnchor(alignment, width, height) {
        switch (String(alignment).trim().toUpperCase()) {
            case "W":
                return [width, height / 2];
            case "E":
                return [0, height / 2];
            case "N":
                return [width / 2, height];
            case "S":
                return [width / 2, 0];
            default:
                return [width / 2, height / 2];
        }
    }

    function collectCandidates(map) {
        var layers = getLayers();
        var activeIndexes = getGlobal("postgresActiveLabelIndexes") || {};
        var labelFieldsByLayer = getGlobal("postgresVectorTileLabelFields") || {};
        var crs = map.options.crs;
        var zoom = map.getZoom();
        var currentScale = crs.scale(zoom);
        var pixelOrigin = map.getPixelOrigin();
        var panePosition = map._getMapPanePos();
        var mapSize = map.getSize();
        var margin = 400;
        var candidates = [];

        Object.keys(layers).forEach(function (layerName) {
            var grid = layers[layerName];

            if (!grid || !grid._postgresLabelTiles || !isGridVisible(map, grid)) {
                return;
            }

            var labelCount = (labelFieldsByLayer[layerName] || []).length;
            var activeIndex = Number(activeIndexes[layerName]) || 0;

            if (activeIndex < 1 || activeIndex > labelCount) {
                return;
            }

            var labelStyle = buildLabelStyle(grid.postgresStyleDefinition || {}, labelCount, activeIndex);
            var propertyName = "label_text_" + activeIndex;
            var sizes = grid._postgresLabelSizes || {};
            var byId = Object.create(null);

            Object.keys(grid._postgresLabelTiles).forEach(function (tileKey) {
                var entries = grid._postgresLabelTiles[tileKey];

                for (var index = 0; index < entries.length; index++) {
                    var entry = entries[index];
                    var previous = byId[entry.id];

                    // one label per object; prefer a point from the current zoom
                    // that lies inside its own tile (not in the tile buffer)
                    if (
                        !previous ||
                        (previous.z !== zoom && entry.z === zoom) ||
                        (previous.z === entry.z && !previous.inside && entry.inside)
                    ) {
                        byId[entry.id] = entry;
                    }
                }
            });

            Object.keys(byId).forEach(function (id) {
                var entry = byId[id];
                var value = entry.properties[propertyName];

                if (value === null || value === undefined) {
                    return;
                }

                var text = String(value).trim();

                if (!text) {
                    return;
                }

                if (labelStyle.limit && text.length > labelStyle.limit) {
                    text = text.substring(0, labelStyle.limit);
                }

                var factor = currentScale / crs.scale(entry.z);
                var x = entry.x * factor - pixelOrigin.x + panePosition.x;
                var y = entry.y * factor - pixelOrigin.y + panePosition.y;

                if (x < -margin || y < -margin || x > mapSize.x + margin || y > mapSize.y + margin) {
                    return;
                }

                candidates.push({
                    layerName: layerName,
                    style: labelStyle,
                    text: text,
                    x: x,
                    y: y,
                    size: sizes[id] || 0,
                    id: id
                });
            });
        });

        candidates.sort(function (a, b) {
            return (
                b.style.priority - a.style.priority ||
                b.style.layerPosition - a.style.layerPosition ||
                b.size - a.size ||
                a.text.length - b.text.length ||
                (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
            );
        });

        return candidates;
    }

    function placeLabels(map, candidates) {
        var mapSize = map.getSize();
        var grid = new CollisionGrid(OPTIONS.cellSize);
        var usedTexts = Object.create(null);
        var placed = [];
        var gap = OPTIONS.gap;

        for (var index = 0; index < candidates.length && placed.length < OPTIONS.maxLabels; index++) {
            var candidate = candidates[index];
            var style = candidate.style;
            var uniqueKey = candidate.layerName + "|" + candidate.text;

            if (style.unique && usedTexts[uniqueKey]) {
                continue;
            }

            var padding = 2 + style.haloWidth / 2 + (style.hasFrame ? 2 + style.frameWidth : 0);
            var width = measureText(candidate.text, style) + padding * 2;
            var height = style.font.size * 1.2 + padding * 2;
            var anchor = getAnchor(style.alignment, width, height);

            // centre of the label box
            var centerX = candidate.x - anchor[0] + width / 2;
            var centerY = candidate.y - anchor[1] + height / 2;

            var halfWidth = width / 2;
            var halfHeight = height / 2;

            if (style.rotation) {
                var angle = (style.rotation * Math.PI) / 180;
                var cos = Math.abs(Math.cos(angle));
                var sin = Math.abs(Math.sin(angle));
                var rotatedHalfWidth = halfWidth * cos + halfHeight * sin;

                halfHeight = halfWidth * sin + halfHeight * cos;
                halfWidth = rotatedHalfWidth;
            }

            var box = {
                x0: centerX - halfWidth - gap / 2,
                y0: centerY - halfHeight - gap / 2,
                x1: centerX + halfWidth + gap / 2,
                y1: centerY + halfHeight + gap / 2
            };

            // completely outside the screen
            if (box.x1 < 0 || box.y1 < 0 || box.x0 > mapSize.x || box.y0 > mapSize.y) {
                continue;
            }

            if (grid.hits(box)) {
                continue;
            }

            grid.insert(box);

            if (style.unique) {
                usedTexts[uniqueKey] = true;
            }

            placed.push({
                candidate: candidate,
                centerX: centerX,
                centerY: centerY,
                width: width,
                height: height
            });
        }

        return placed;
    }

    /* ---------- canvas layer ---------- */

    var LabelCanvasLayer = null;

    function getLabelCanvasLayerClass() {
        if (LabelCanvasLayer) {
            return LabelCanvasLayer;
        }

        LabelCanvasLayer = L.Layer.extend({
            onAdd: function (map) {
                var pane = map.getPane(PANE_NAME) || map.createPane(PANE_NAME);

                pane.style.zIndex = OPTIONS.paneZIndex;
                pane.style.pointerEvents = "none";

                this._canvas = L.DomUtil.create("canvas", "postgres-label-collision-canvas", pane);
                this._canvas.style.pointerEvents = "none";
                this._canvas.style.position = "absolute";

                map.on("moveend zoomend resize viewreset layeradd layerremove", scheduleRedraw);
                map.on("zoomstart", this._hide, this);
            },

            onRemove: function (map) {
                map.off("moveend zoomend resize viewreset layeradd layerremove", scheduleRedraw);
                map.off("zoomstart", this._hide, this);
                L.DomUtil.remove(this._canvas);
                this._canvas = null;
            },

            _hide: function () {
                if (this._canvas) {
                    this._canvas.style.visibility = "hidden";
                }
            },

            draw: function (placed) {
                var map = this._map;
                var canvas = this._canvas;

                if (!map || !canvas) {
                    return;
                }

                var size = map.getSize();
                var ratio = window.devicePixelRatio || 1;

                L.DomUtil.setPosition(canvas, map.containerPointToLayerPoint([0, 0]));

                if (canvas.width !== Math.round(size.x * ratio) || canvas.height !== Math.round(size.y * ratio)) {
                    canvas.width = Math.round(size.x * ratio);
                    canvas.height = Math.round(size.y * ratio);
                    canvas.style.width = size.x + "px";
                    canvas.style.height = size.y + "px";
                }

                var context = canvas.getContext("2d");

                context.setTransform(ratio, 0, 0, ratio, 0, 0);
                context.clearRect(0, 0, size.x, size.y);

                for (var index = 0; index < placed.length; index++) {
                    drawLabel(context, placed[index]);
                }

                canvas.style.visibility = "visible";
            }
        });

        return LabelCanvasLayer;
    }

    function drawLabel(context, item) {
        var candidate = item.candidate;
        var style = candidate.style;

        context.save();
        context.translate(item.centerX, item.centerY);

        if (style.rotation) {
            context.rotate((style.rotation * Math.PI) / 180);
        }

        if (style.hasFrame) {
            var frameX = -item.width / 2;
            var frameY = -item.height / 2;

            context.fillStyle = style.frameFill;
            context.fillRect(frameX, frameY, item.width, item.height);

            if (style.frameBorder && style.frameWidth > 0) {
                context.lineWidth = style.frameWidth;
                context.strokeStyle = "rgba(0,0,0,1)";
                context.strokeRect(frameX, frameY, item.width, item.height);
            }
        }

        context.font = style.cssFont;
        context.textAlign = "center";
        context.textBaseline = "middle";

        try {
            context.direction = HEBREW_OR_ARABIC.test(candidate.text) ? "rtl" : "ltr";
        } catch (error) {
            // older browsers: direction is detected from the text
        }

        if (style.haloColor) {
            context.lineJoin = "round";
            context.lineWidth = style.haloWidth;
            context.strokeStyle = style.haloColor;
            context.strokeText(candidate.text, 0, 0);
        }

        context.fillStyle = style.color;
        context.fillText(candidate.text, 0, 0);

        context.restore();
    }

    /* ---------- redraw scheduling ---------- */

    function redraw() {
        var map = getMap();

        if (!map) {
            return;
        }

        if (!state.canvasLayer) {
            state.canvasLayer = new (getLabelCanvasLayerClass())();
        }

        if (!map.hasLayer(state.canvasLayer)) {
            state.canvasLayer.addTo(map);
        }

        var started = performance.now();
        var candidates = collectCandidates(map);
        var placed = placeLabels(map, candidates);

        state.canvasLayer.draw(placed);

        state.lastDrawTime = performance.now();
        state.lastStats = {
            candidates: candidates.length,
            drawn: placed.length,
            milliseconds: Math.round((state.lastDrawTime - started) * 10) / 10,
            zoom: map.getZoom()
        };
    }

    function scheduleRedraw() {
        if (state.frameRequested) {
            return;
        }

        // while tiles keep arriving, redraw at most every 150 ms
        var wait = Math.max(0, 150 - (performance.now() - state.lastDrawTime));

        state.frameRequested = true;

        state.throttleTimer = setTimeout(function () {
            requestAnimationFrame(function () {
                state.frameRequested = false;

                try {
                    redraw();
                } catch (error) {
                    console.error("postgresLabelCollision:", error);
                }
            });
        }, wait);
    }

    /* ---------- hooks into the page functions ---------- */

    function wrapPageFunction(name, after) {
        var original = window[name];

        if (typeof original !== "function" || original._postgresLabelCollisionWrapped) {
            return;
        }

        var wrapped = function () {
            var result = original.apply(this, arguments);

            after(result, arguments);

            return result;
        };

        wrapped._postgresLabelCollisionWrapped = true;
        window[name] = wrapped;
    }

    function labelRefreshReplacement(layerName) {
        var layers = getLayers();

        scheduleRedraw();

        return !!(layers[layerName] && layers[layerName]._vectorTiles);
    }

    labelRefreshReplacement._postgresLabelCollisionWrapped = true;

    /*
     * Idempotent: safe to call again if the page defines its functions
     * in several <script> blocks or redefines them later.
     */
    function applyHooks() {
        /*
         * Switching the label field (setPostgresVectorTileLabel) and the
         * existing-layer path of loadPostgresVectorTileLayer call this.
         * Labels are not inside the tiles any more, so we just redraw.
         */
        if (
            typeof window.refreshPostgresVectorTileLabels === "function" &&
            !window.refreshPostgresVectorTileLabels._postgresLabelCollisionWrapped
        ) {
            window.refreshPostgresVectorTileLabels = labelRefreshReplacement;
        }

        [
            "loadPostgresVectorTileLayer",
            "setPostgresVectorTileLabel",
            "hidePostgresVectorTileLayer",
            "showPostgresVectorTileLayer",
            "removePostgresVectorTileLayer",
            "destroyPostgresVectorTileLayer",
            "removeAllPostgresVectorTileLayers"
        ].forEach(function (name) {
            wrapPageFunction(name, function (result) {
                if (result && typeof result.then === "function") {
                    result.then(scheduleRedraw, scheduleRedraw);
                } else {
                    scheduleRedraw();
                }
            });
        });
    }

    function hasOldSvgLabels(grid) {
        var labelLayerName = getLabelLayerName();
        var tiles = grid._vectorTiles || {};
        var tileKeys = Object.keys(tiles);

        for (var tileIndex = 0; tileIndex < tileKeys.length; tileIndex++) {
            var features = (tiles[tileKeys[tileIndex]] || {})._features || {};
            var featureIds = Object.keys(features);

            for (var featureIndex = 0; featureIndex < featureIds.length; featureIndex++) {
                var entries = features[featureIds[featureIndex]];

                entries = Array.isArray(entries) ? entries : [entries];

                for (var entryIndex = 0; entryIndex < entries.length; entryIndex++) {
                    if (entries[entryIndex] && entries[entryIndex].layerName === labelLayerName) {
                        return true;
                    }
                }
            }
        }

        return false;
    }

    function install() {
        if (state.installed) {
            applyHooks();
            return true;
        }

        if (!patchVectorGrid() || typeof window.refreshPostgresVectorTileLabels !== "function") {
            return false;
        }

        applyHooks();

        /*
         * Layers whose tiles were rendered before VectorGrid was patched
         * still contain SVG labels: reload those layers once through the new path.
         */
        var layers = getLayers();

        Object.keys(layers).forEach(function (layerName) {
            var grid = layers[layerName];

            if (grid && grid._map && typeof grid.redraw === "function" && hasOldSvgLabels(grid)) {
                grid.redraw();
            }
        });

        state.installed = true;

        scheduleRedraw();

        return true;
    }

    window.postgresLabelCollision = {
        options: OPTIONS,
        redraw: scheduleRedraw,
        stats: function () {
            return state.lastStats;
        },
        isInstalled: function () {
            return state.installed;
        }
    };

    // Patch VectorGrid as early as possible (before the first tile is requested),
    // then wait for the page code.
    if (!patchVectorGrid()) {
        var patchAttempts = 0;

        var patchTimer = setInterval(function () {
            patchAttempts++;

            if (patchVectorGrid() || patchAttempts > 1000) {
                clearInterval(patchTimer);
            }
        }, 10);
    }

    document.addEventListener("DOMContentLoaded", install);
    window.addEventListener("load", install);

    if (!install()) {
        var attempts = 0;

        var timer = setInterval(function () {
            attempts++;

            if (install() || attempts > 600) {
                clearInterval(timer);
            }
        }, 100);
    }
})();
