// pglstrt.js
// check params options, log & status system, initialize some variables


var pgl_savetime;

var flag_alert= 0;
var flag_statusWindow = 0;
var flag_control = 0;

var lay_url = null;
var data_url = { route: null, phstop: null }; 

var set_leaflet_view = false;
var callback_func_leaflet_view= null;

//var distance_canvas = null;
//var selection_canvas = null;

var themeCanvas = null;
var measuringCanvas = null; 
var selectionCanvas = null;

var is_queryString = false;

// Check params -------------------------------

checkQueryString = function (url) {


    /*
    flag_alert = parseInt(url.param("alert"));

    flag_statusWindow = parseInt(url.param("statusWindow"));

    flag_control = parseInt(url.param("control"));
    */

    //const compressedFromUrl = new URLSearchParams(url).get("data");

    //if (compressedFromUrl !== null) {

        /*
        const decompressed = LZString.decompressFromEncodedURIComponent(compressedFromUrl);
        const parsedParams = JSON.parse(decompressed);
        */

        //var is_view_change = false;



        const params = new URLSearchParams(url);

        const c = params.get("c");
        const z = params.get("z");
        const b = params.get("b");
        const l = params.get("l");
        const d = params.get("d");

        const cleanUrl = window.location.origin + window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);



        //if (url.param("c") != null) {   // c = center map
        //if (parsedParams.c != null) {   // c = center map
        if (c) { 

            is_queryString = true; 

            let center = c.split(",");
            let centerLatLng = L.latLng(Number(center[0]), Number(center[1]));

            let maxBounds = L.latLngBounds(leafletITM_Obj.maxBounds);

            if (maxBounds.contains(centerLatLng)) {
                leaflet_view.center = [Number(center[0]), Number(center[1])];
            }

            //is_view_change = true;

            //leafletUtil.map.panTo(L.latLng(Number(center[1]) / 1000000, Number(center[0]) / 1000000));

            //let zoom = parseInt(url.param("z"));
            //leaflet_view.zoom = zoom;
            //leafletUtil.map.setView(L.latLng(Number(center[1]) / 1000000, Number(center[0]) / 1000000), zoom);

        }
        if (z) {  // zoom level

            is_queryString = true;  

            //let zoom = parseInt(url.param("z"));
            const zoom = parseInt(z);

            if ((zoom >= leafletITM_Obj.minZoom) && (zoom <= leafletITM_Obj.maxZoom)) {
                leaflet_view.zoom = zoom;
            }


            //is_view_change = true;

            //leafletUtil.map.setZoom(zoom);
        }
        if (b) {  // background map

            is_queryString = true; 

            const background_index = parseInt(b);

            if ((background_index >= 0) && (background_index <= 4)) {
                leafletUtil.background_index = background_index;

                $img_obj = $("#mapViewMenu table tbody").children(":eq(1)").children(":eq(" + background_index + ")").children(":eq(0)");
                if (!$img_obj.hasClass("imgView_disable")) {

                    $(".imgView").css("border-style", "none");
                    $img_obj.css("border-style", "solid");
                }
            }


            //is_view_change = true;

            //leafletUtil.map.setZoom(zoom);
        }


        if (l) { // load layers

            is_queryString = true; 

            //lay_url = l.split(',');

            /*
            lay_url = l.split(',').map(item => {
                const [idPart, mapPart] = item.split('_');
                const id = parseInt(idPart.replace('*', ''));
                const map = mapPart
                    ? mapPart.split('|').map(m => `Theme${id}_${m}`)
                    : null;
                return { id, map };
            });
            */ 


            lay_url = l.split(',').map(item => {
                const [idPart, mapPart, labelPart] = item.split('_');

                //const id = parseInt(idPart.replace('*', ''));
                const id = parseInt(idPart);

                const map = mapPart && mapPart !== '*'
                    ? mapPart.split('|').map(m => `Theme${id}_${m}`)
                    : null;

                const label = labelPart && labelPart !== '*'
                    ? parseInt(labelPart)
                    : '*';

                return { id, map, label };
            });

        }

    //https://dev.pgl.co.il/?d=r[Route_ID=9141,420]
    //https://dev.pgl.co.il/?d=r[Alt_num=19794,9834]

    //https://dev.pgl.co.il/?d=s[ID_Seker=10021]

        if (d) {

            is_queryString = true; 

            // Extract all groups like r[...] or s[...]
            const dGroups = d.match(/[a-z]+\[?[^\]]*\]?/gi) || [];
            const dParsed = {};

            dGroups.forEach(group => {
                const match = group.match(/^([a-z]+)\[(.+)\]$/i);
                if (match) {
                    const key = match[1].toLowerCase(); // 'r' or 's'
                    const rawValues = match[2].trim();  // e.g., Route_ID=25958,21385

                    // Detect prefix before '='
                    const prefixMatch = rawValues.match(/^([^=]+)=/);
                    const prefix = prefixMatch ? prefixMatch[1].toUpperCase() : null;

                    // Extract everything after '='
                    const afterEqual = rawValues.includes("=") ? rawValues.split("=")[1] : "";
                    const values = afterEqual.split(",").map(v => v.trim()).filter(v => v !== "");

                    if (prefix && values.length > 0) {
                        // Build query string
                        const formattedValues = values.map(val =>
                            key === 's' ? `${prefix}='${val}'` : `${prefix}=${val}`
                        );

                        // Convert values: route -> numbers, phstop -> strings
                        const parsedValues = key === 'r'
                            ? values.map(v => parseInt(v))
                            : values.map(v => v);

                        dParsed[key] = {
                            query: formattedValues.join("|"),
                            field: prefix,
                            values: parsedValues
                        };

                        dParsed[key].layer = key === 'r' ? "קווים" : "תחנות אוטובוס";

                    } else {
                        dParsed[key] = null;
                    }
                }
            });

            data_url = {
                route: dParsed.r || null,
                phstop: dParsed.s || null
            };



            //console.log("data_url----------------------------", data_url);

        }
        
        /*
        if (url.param("app") != null) {   // to do : load application
    
    
    
        }
        */

    //}

    //return is_view_change;
}; 


//var browser_startZoom_and_startSize = true;

//PGL -check browser zoom  
/*/jQuery(document).ready(function () {
   
    if (Math.floor(detectZoom.zoom()/0.05)*0.05 != 1)
    {
        browser_startZoom_and_startSize = false;
        caliper.map.hide_progress_bar(); 
        $.blockUI({
            message: "<br>נא שנה תצוגת מסך בדפדפן ל-100%<br>&nbsp;",
            css: {top: '50%' },
            overlayCSS: { backgroundColor: 'white', opacity: 0.4 }
        });

  
    }
    else if (Math.round(jQuery(window).width()) < 1024 || Math.round(jQuery(window).height()) < 600)
    {
        browser_startZoom_and_startSize = false;
        caliper.map.hide_progress_bar();
        $.blockUI({
            message: "<br>נא הגדל מסך<br>&nbsp;",
            css: { top: '50%' },
            overlayCSS: { backgroundColor: 'white', opacity: 0.4 }
        });


    }
   
});*/ 


pgl_alert = function (flag, mesggage) {
    if (flag)
        alert(mesggage);
}

/*
var StatusMessage = 'welcome :)';

function AddStatus(message, flag) {
    var d = new Date();
    var time = d.getHours() + ":" + d.getMinutes() + ":" + d.getSeconds();

    var elapsedtime = (d.getTime() - pgl_savetime.getTime()) / 1000;

    StatusMessage = StatusMessage + "<br>" + time + ": " + message + " - " + elapsedtime;
    if (flag) {
       
        ShowStatusWindow();
    }
}

function ClearStatus() {
    StatusMessage = '';
}
*/


// log & status  -----------------------------------------------

function addStatusMessage(message) {

    if (flag_statusWindow) {
        var old_message = jQuery("#status_message").html();
        jQuery("#status_message").html(message + "\r\n" + old_message);
    }
};

function ShowStatusWindow() {
    //jQuery("#status_message").html(StatusMessage);

    jQuery("#status_window").show()

        //PGL
        .offset({ "top": jQuery(window).height() - jQuery("#status_window").height() - 100, "left": 0 })
        //.offset({ "top": jQuery(window).height() / 2 - jQuery("#status_message").height() / 2, "left": jQuery(window).width() / 2 - jQuery("#status_message").width() / 2 })

        //.animate({ opacity: 0.80 }, 100)
         .animate({ opacity: 0.95 }, 100)

    //.draggable({handle:'.title_bar',containment: '#map_container'});
    // .draggable({ handle: '.title_bar', containment: '#map_container' });
    .draggable({
        handle: '.title_bar', scroll: false,
        containment: [0, jQuery("#header_table").height() - 13, window.innerWidth - $("#status_window").outerWidth(), window.innerHeight - $("#status_window").height()]
    });
    //$("#layers_window").offset().top = 79 = bottom header   

}

function addZero(x, n) {
    while (x.toString().length < n) {
        x = "0" + x;
    }
    return x;
}

function createTimestamp(d) {

    if (d == null) {
         d = new Date();
    }
   
    let h = addZero(d.getHours(), 2);
    let m = addZero(d.getMinutes(), 2);
    let s = addZero(d.getSeconds(), 2);
    let ms = addZero(d.getMilliseconds(), 3);
    let time = h + ":" + m + ":" + s + ":" + ms;

    return time; 
}                        

function differenceDatesBySeconds(oatime1, oatime2) {

    //let secondBetweenTwoDate = Math.abs((oatime1 - oatime2) / 1000);
    let secondBetweenTwoDate = (oatime1 - oatime2) / 1000;
    //secondBetweenTwoDate = secondBetweenTwoDate < 0 ? 0 : secondBetweenTwoDate;
    return secondBetweenTwoDate * 8.64e7;

}


function printtimedif(oatime1, oatime2, total) {

    x = differenceDatesBySeconds(oatime1, oatime2);
    //return x.toFixed(3) + " (" + (x / total * 100).toFixed(1) + "%)";
    //return Math.floor(x * 1000) / 10000 + " (" + Math.floor((x / total * 100) * 10) / 10 + "%)"; 


    return x + " (" + x / total * 100 + "%)";


}

function dateToOADate(date) {
    var temp = new Date(date);
    // Set temp to start of day and get whole days between dates,
    var days = Math.round((temp.setHours(0, 0, 0, 0) - new Date(1899, 11, 30)) / 8.64e7);
    // Get decimal part of day, OADate always assumes 24 hours in day
    var partDay = (Math.abs((date - temp) % 8.64e7) / 8.64e7).toFixed(10);
    return days + partDay.substr(1);
}


// log& status system
var t1 = t4 = t5 = t6 = t7 = null;





function savestatustime(label) {
    t = new Date();
    write_log(label + createTimestamp(t));
    return [dateToOADate(t), createTimestamp(t)];
}
//$('#responseTimeTextArea').append("leaflet imageOverlay start  -----------t5----------- " + createTimestamp() + "\r\n");


function ShowTimesStatusMessage() {

    $('#status_message').html('');

    ttotal = differenceDatesBySeconds(t6[0], t1[0]);

    //write_log(" -----------(t6 - t5)----------- " + differenceDatesBySeconds(t6[0], t5[0]));

    addStatusMessage("sent t1: " + t1[1] + " total= " + ttotal.toFixed(3));
    addStatusMessage("received c#: " + caliper_map_response.ctime[1] + " internet (c#-t1): " + printtimedif(caliper_map_response.ctime[0], t1[0], ttotal));
    addStatusMessage("received t2: " + caliper_map_response.t2[1] + " waiting time (t2-c#): " + printtimedif(caliper_map_response.t2[0], caliper_map_response.ctime[0], ttotal));
    addStatusMessage("sent t3: " + caliper_map_response.t3[1] + " tc redraw (t3-t2): " + printtimedif(caliper_map_response.t3[0], caliper_map_response.t2[0], ttotal));
    addStatusMessage("received t4: " + t4[1] + " internet (t4-t3): " + printtimedif(t4[0], caliper_map_response.t3[0], ttotal));
    addStatusMessage("set response t5: " + t5[1] + " update time (t5-t4): " + printtimedif(t5[0], t4[0], ttotal));
    addStatusMessage("finish t6: " + t6[1] + " add ovly (t6-t5): " + printtimedif(t6[0], t5[0], ttotal));

//}

//function ShowTCTimesStatusMessage(response) {

    //console.log("response.t2", response.t2);
    //console.log("response.t3", response.t3);

    /*   write_log("GISDK start -----------t2----------- " + response.t2[1]);
       $('#responseTimeTextArea').append("GISDK start -----------t2----------- " + response.t2[1] + "\r\n");
       write_log(" -----------(t2 - t1)----------- " + (differenceDatesBySeconds(response.t2[0], dateToOADate(t1)) * 8.64e7).toFixed(3));
       $('#responseTimeTextArea').append(" -----------(t2 - t1)----------- " + (differenceDatesBySeconds(response.t2[0], dateToOADate(t1)) * 8.64e7).toFixed(3) + "\r\n");
       write_log("GISDK end -----------t3----------- " + response.t3[1]);
       $('#responseTimeTextArea').append("GISDK end -----------t3----------- " + response.t3[1] + "\r\n");
       write_log(" -----------(t3 - t2)----------- " + (differenceDatesBySeconds(response.t3[0], response.t2[0]) * 8.64e7).toFixed(3));
       $('#responseTimeTextArea').append(" -----------(t3 - t2)----------- " + (differenceDatesBySeconds(response.t3[0], response.t2[0]) * 8.64e7).toFixed(3) + "\r\n");
       write_log("caliper.map.handler.onCompleteUpdateMap -----------t4----------- " + createTimestamp());                                                         
       $('#responseTimeTextArea').append("caliper.map.handler.onCompleteUpdateMap -----------t4----------- " + createTimestamp() + "\r\n");
       write_log(" -----------(t4 - t3)----------- " + (differenceDatesBySeconds(dateToOADate(t4), response.t3[0]) * 8.64e7).toFixed(3));
       $('#responseTimeTextArea').append(" -----------(t4 - t3)----------- " + (differenceDatesBySeconds(dateToOADate(t4), response.t3[0]) * 8.64e7).toFixed(3) + "\r\n");  */


/*    if (response.t3 != null) {
        write_log("GISDK start -----------t2----------- " + response.t2[1]);
        write_log(" -----------(t2 - t1)----------- " + (differenceDatesBySeconds(response.t2[0], dateToOADate(t1)) * 8.64e7).toFixed(3));
        write_log("GISDK end -----------t3----------- " + response.t3[1]);
        write_log(" -----------(t3 - t2)----------- " + (differenceDatesBySeconds(response.t3[0], response.t2[0]) * 8.64e7).toFixed(3));
        write_log("caliper.map.handler.onCompleteUpdateMap -----------t4----------- " + createTimestamp(t4));
        write_log(" -----------(t4 - t3)----------- " + (differenceDatesBySeconds(dateToOADate(t4), response.t3[0]) * 8.64e7).toFixed(3));
    }

*/
    if (caliper_map_response.statusmsg != null) {
        //write_log("GISDK DIR----------------------- " + response.statusmsg);
        //$('#responseTimeTextArea').append("GISDK DIR----------------------- " + response.mymsg + "\r\n");
        addStatusMessage("GISDK message: -------- " + caliper_map_response.statusmsg);
    }

    //var gisdk_response = caliper_map_response; // caliper_map_response is a global variable that stores the last valid response from the GISDK


    addStatusMessage("port: " + caliper_map_response.MapServerUrl + " - userid: " + caliper_map_response.UserID + " - mapname: " + caliper_map_response.MapName);


}

function SetTimeStatusObj() {

    timeStatus = {};


    ttotal = differenceDatesBySeconds(t6[0], t1[0]);

    timeStatus.total = ttotal;


    console.log("TASKIR total:", timeStatus.total);

    timeStatus.t1 = t1[1];
    console.log("TASKIR t1:", timeStatus.t1);

    timeStatus.t_server = caliper_map_response.ctime[1];
    console.log("TASKIR t_server:", timeStatus.t_server);

    timeStatus["initial_time"] = printtimedif(caliper_map_response.ctime[0], t1[0], ttotal);  //t_server - t1
    console.log("TASKIR initial_time:", timeStatus["initial_time"]);

    timeStatus.t2 = caliper_map_response.t2[1];
    console.log("TASKIR t2:", timeStatus.t2);

    timeStatus["TC_waiting_time"] = printtimedif(caliper_map_response.t2[0], caliper_map_response.ctime[0], ttotal); //t2 - t_server
    console.log("TASKIR TC_waiting_time:", timeStatus["TC_waiting_time"]);

    timeStatus.t_redraw = caliper_map_response.t_redraw[1];
    console.log("TASKIR t_redraw:", timeStatus.t_redraw);

    timeStatus["TC_working_time"] = printtimedif(caliper_map_response.t_redraw[0], caliper_map_response.t2[0], ttotal); //t_redraw - t2
    console.log("TASKIR TC_working_time:", timeStatus["TC_working_time"]);

    timeStatus.t3 = caliper_map_response.t3[1];
    console.log("TASKIR t3:", timeStatus.t3);

    timeStatus["TC_redraw_time"] = printtimedif(caliper_map_response.t3[0], caliper_map_response.t_redraw[0], ttotal); //t3 - t_redraw
    console.log("TASKIR TC_redraw_time:", timeStatus["TC_redraw_time"]);

    timeStatus.t4 = t4[1];
    console.log("TASKIR t4:", timeStatus.t4);

    timeStatus["response_to_client_time"] = printtimedif(t4[0], caliper_map_response.t3[0], ttotal); //t4 - t3
    console.log("TASKIR response_to_client_time:", timeStatus["response_to_client_time"]);

    timeStatus.t5 = t5[1];
    console.log("TASKIR t5:", timeStatus.t5);

    timeStatus["object_update_time"] = printtimedif(t5[0], t4[0], ttotal); //t5 - t4
    console.log("TASKIR object_update_time:", timeStatus["object_update_time"]);

    //timeStatus.t6 = t6[1];
    //console.log("TASKIR t6:", timeStatus.t6);

    //timeStatus["img_onload_time"] = printtimedif(t6[0], t5[0], ttotal); //t6 - t5
    //console.log("TASKIR img_onload_time:", timeStatus["img_onload_time"]);


    timeStatus.t6 = t7[1];
    console.log("TASKIR t6:", timeStatus.t6);

    timeStatus["leaflet_render_time"] = printtimedif(t7[0], t5[0], ttotal); //t7 - t5
    console.log("TASKIR leaflet_render_time:", timeStatus["leaflet_render_time"]);



    console.log("TASKIR server_session_id:", caliper_map_response.sessionID);
    timeStatus["server_session_id"] = caliper_map_response.sessionID;

    console.log("TASKIR port_num:", caliper_map_response.tc_port);
    timeStatus["port_num"] = caliper_map_response.tc_port;

    console.log("TASKIR func_name:", caliper_map_response.tc_func);
    timeStatus["func_name"] = caliper_map_response.tc_func;

    timeStatus["source_id"] = "test2";
    console.log("TASKIR source_id:", timeStatus["source_id"]);

    /*
    console.log("TASKIR Waiting-Time:", timeStatus["t2 - t_server"]);
    console.log("TASKIR Working-Time:", timeStatus["t3 - t2"]);
    */


    //console.log("TASKIR", timeStatus);


    console.log("TASKIR END");

    //$("#TASKIR").remove();

    //Convert to String 
    var timeStatus_string = JSON.stringify(timeStatus); // store this in the attribute. 

    jQuery('<div/>')
        .attr({
            'id': 'TASKIR',
            'data-timeStatus': timeStatus_string
        })
        .css({
            'display': 'none'
        })
        .appendTo('body');

    console.log("data-timeStatus", JSON.parse($("#TASKIR").attr('data-timeStatus')));


}

// -----------------------------------------------------------------
