var toolkit = toolkit || {};

toolkit.places = {};
toolkit.places.start = function() {
    caliper.tables.get_csv_table(toolkit.data.places_data_source,function(data) { return toolkit.places.fill_list_of_places(data); });
};
/**
 * Fill the options in the #list_of_places HTML select element
 * @param {Object} data: { Columns: [ "ID" , "StdName" , "Scope"] , Rows: [ {ID: , StdName: , Scope }, ... , {ID: , StdName: , Scope: } ]}
 */
toolkit.places.fill_list_of_places = function(data) { // Input data: 
    if ((typeof data != "object") || (! jQuery.isArray(data["Rows"])) || ( ! jQuery.isArray(data["Columns"]))) {
        return alert_event("toolkit.places.fill_list_of_places input data is not an object with Rows and Columns properties.");
    }    
    var rows = data.Rows;
    if ((rows.length<1) || (typeof rows[0] != "object")) {
        return alert_event("toolkit.places.fill_list_of_places input data.Rows[0] is not an object");
    }
    if ((typeof rows[0].StdName != "string") || (typeof rows[0].Scope != "string")) {
        return alert_event("toolkit.places.fill_list_of_places input data.Rows[0] is missing the fields StdName or Scope");
    }

    toolkit.places.place_table = rows;

    //var select_element = jQuery("#list_of_places");
    var placesArr = new Array();

    for (var r = 0; r < rows.length; r++) {
        var place = rows[r];

        //select_element.append('<option value=' + String(place.Scope) + '>' + String(place.StdName) + '</option>');
        placesArr.push(place);
    }

    data = $.map(placesArr, function (item, i) {
        return { id: String(item.Scope), text: String(item.StdName) };
    }); 

    var places_options = {
        data: data,
        allowClear: true,
        placeholder: 'дцв ажеш',
        containerCss: {width:'250px',height:'35px','margin-bottom':'0px'},
        dropdownCss: { width: '250px', 'text-align': 'right' }
            
   };
   //jQuery("#list_of_places").select2(places_options).on('change',toolkit.places.display_place);
   //jQuery("#list_of_places").select2("val",null);
};

//var Markers;

//toolkit.places.readjson = function () {
toolkit.places.set_list = function () {

    /**/
    $.ajax({
        url: relative_url + 'application/mrkrs.json',
        dataType: 'json',
        //cache: false, 

        success: function (data) {
        /**/
            //markers = data.Markers;
            markers = data.Markers;
            arr_of_children = new Array();
            for (i = 0; i < markers.Names.length; i++)
            {
                MarkersNames = $.map(markers.Names[i], function (name, j) {
                    return { id: markers.Scopes[i][j], text: name, search: markers.List[i] + "-" + name};
                });

                arr_of_children[i] = MarkersNames;

            }
       
            MarkersList = $.map(markers.List, function (name, i) {
                return { id: 'optgroup'+i, text: name, search:name, children: arr_of_children[i] };
            });

            MarkersList.unshift({ id: -1, text: '', search: '' });
 

            $.fn.select2.amd.require(['select2/compat/matcher'], function (oldMatcher) {
                $("#list_of_places").select2(
                    {
                        theme: "dark-adminlte",
                        width: "180px",
                        placeholder: {
                            id: "-1",
                            text: 'הצג אזור'

                        },
                        //allowClear: true,
                        dir: "rtl",
                        data: MarkersList,
                        matcher: oldMatcher(matchStart),
                        templateResult: function (item) {
                            // No need to template the searching text
                            if (item.loading) {
                                return item.text;
                            }

                            var term = query.term || '';
                            var $result = markMatch(item.text, term);

                            return $result;
                        },
                        language: {
                            searching: function (params) {
                                // Intercept the query as it is happening
                                query = params;
                            }
                        }

                    }).on('select2:select', toolkit.places.display_place);//.on('select2:open', toolkit.places.open);.on('select2:close', toolkit.places.close); 
            });          
        /**/
        },
        error: function (data) {
            console.log("ERRORr:", data);
        }
    });
    /**/
    
}


/**
 * Reload this document and display a particular location
 * @param map_scope
 */
toolkit.places.display_place = function (x, y) { // x - is default select2 parmeter , y- is pgl option parmeter

    /*var $select = $(this);

    alert(map_scope.val);
    if ( map_scope.val.search("ptgroup") == 1 ) {
        map_scope.preventDefault();
        alert("hi");
        $select.select2('close');
    }*/ 
                    
    
    /*if ( map_scope.val.search("ptgroup") == 1 )
    {
       
        jQuery("#list_of_places").select2("val", null);
        $(this).select2('open');

    }
    else
    {
        var request = caliper.map.getRequest();
        request.UI = null;
        request.Command = "redraw";
        var size = caliper.map.get_size();
        request.ImageWidth = Math.round(size.width);
        request.ImageHeight = Math.round(size.height);
        request.MapScope = map_scope.val;


        caliper.map.RunMacro("MapService.RedrawMap", request, "MapService.config", "MapControl", toolkit.places.display_place_response);


    }*/  

    //alert($(this).find(":selected").text());
    //alert($(this).find(":selected").val());


    var mapScope = (y == null) ? $(this).find(":selected").val() : y;

    $("#list_of_places").select2("val", -1);

    leafletUtil.setTranscadScope(mapScope, " ", true);

   



    /*

    //////////////////////////////////////////////////////////////////////////////////////////////////////////
    var request = caliper.map.getRequest();

    request.UI = toolkit.regions.World.app_name;

    request.Command = "redraw";

    request.MapScope = leafletUtil.calculateTranscadScope();

    is_tc_redraw = true;

    if (leafletUtil.crs == null) {

        caliper.map.RunMacro("BasicClass.RedrawSessionWSG", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);

    }
    else //leafletUtil.crs = crsITM
    {
        caliper.map.RunMacro("BasicClass.RedrawSessionITM", request, "MapService.config", "MapControl", caliper.map.handler.onCompleteUpdateMap);
    }
    //////////////////////////////////////////////////////////////////////////////////////////////////////////
     */ 



    /*
    var request = caliper.map.getRequest();

    //request.UI = null;
    request.UI = toolkit.regions.World.app_name;

    request.Command = "redraw";
    var size = caliper.map.get_size();
    request.ImageWidth = Math.round(size.width);
    request.ImageHeight = Math.round(size.height);
    request.MapScope = (y == null) ? $(this).find(":selected").val() : y; 
    
    //caliper.map.RunMacro("MapService.RedrawMap", request, "MapService.config", "MapControl", toolkit.places.display_place_response);
    caliper.map.RunMacro("BasicClass.RedrawSession", request, "MapService.config", "MapControl", toolkit.places.display_place_response);
    */ 
  
    
    /*
    if (typeof map_scope != "string") map_scope = jQuery("#list_of_places").select2("val");
    if ((typeof map_scope != "string") || (map_scope.length<10)) {
        return write_log("toolkit.places.display_place error: missing input parameter map_scope");
    }
    var place_name = jQuery("#list_of_places option:selected").text();
    var url_template = "App.aspx?theme={map_name}&scope={map_sco pe}&time={map_time}&place={place_name}";
    var now = new Date();
    var url = get_html_string(url_template,{
        "{map_time}": String("" + now.getMinutes() + "|" + now.getSeconds() + "|" + now.getMilliseconds()),
        "{map_name}": caliper.map.map_file.replace("\\","|").replace(".map",""),
        "{map_scope}": map_scope,
        "{place_name}": place_name
    });
    write_log("toolkit.places.display_map " + url);
    window.location.href = url;
*/
};

toolkit.places.display_place_response = function (response, scope_result) {

    //alert("new scope"+ response.MapScope);

    
    var curr_scope = response.MapScope.split(" ");

    /*
    max_ortho_scope = caliper.map_settings.max_Ortho_scope.split(" ");

    if ((curr_scope[2] >= max_ortho_scope[2]) || (curr_scope[3] >= max_ortho_scope[3])) {
        $(".imgView.orthoView").css({ opacity: 0.4, cursor: "not-allowed" });
    }
    else {

        $(".imgView.orthoView").css({ opacity: 1, cursor: "pointer" });
    }
    */

    //response.scopeHaschanged = true;
    caliper.map.handler.onCompleteUpdateMap(response); // redraw the map image 

    //jQuery("#list_of_places").select2("val", null);
    $("#list_of_places").select2("val", -1);


    //$(".imgView.orthoView").css({ opacity: 0.4, cursor: "not-allowed" });


    //alert($(this).find(":selected").val());
    //alert(gisdk_response["MapScope"]);
    //alert(caliper.map.map_scope);

   
};

/*
toolkit.places.open = function () {

};

toolkit.places.close = function () {

};
*/ 