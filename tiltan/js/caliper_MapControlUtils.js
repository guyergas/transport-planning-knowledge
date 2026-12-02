//////////////////////////////////////////////////////////////
//
// Utils contains a collection of graphical tool objects and generic utility function.
//
// Utils.selectionToolContainer: 
//   A container object that handles the creating, updating, utilizing and destroying of selecting/zooming tools, including Mark, Circle, Lasso 
//   and Rect. Each of the tools has constructor, update, toString and destroy functions.
//
//////////////////////////////////////////////////////////////


if (typeof(Utils) === "undefined"){
    var Utils = {};
    
    if (typeof (caliper) === 'undefined') 
        var caliper = {};
        
    var _currentContext = this;
    var MAP_WIDTH, MAP_HEIGHT, SNAPDIST;    //map image dimention
    var surface;                            //surface object (created by dojox.gfx.createSurface()) on witch map image and graphical tools are displayed
    var MARK_X_OFFSET = 8;
    var MIN_RECT_THRESHOLD = 5;             //if a rect is small than this number, treat it as a point
    
    if ((typeof dojo === "object") && (typeof this_browser.Color === "object")) {
        var COLOR_BLUE      = new this_browser.Color("#0000be");        //dark blue
        var COLOR_GREEN     = new this_browser.Color("#00be00");        //dark green
        var COLOR_RED       = new this_browser.Color("#ff0000");        //bright red
        var COLOR_WHITE     = new this_browser.Color("#ffffff");        //white 
        var COLOR_ORANGE    = new this_browser.Color("#ff9f40");        //orange
        var MEASURE_COLOR   = new this_browser.Color("#0000be");        //dark blue
    }
    
    var TOOLBOXHEIGHTFUNCTIONSUFFIX = "getControlPaneHeight"; //height retrival function name suffix, i.e. caliper.map.getControlPaneHeight
    var LEFTDOCKINGSTRIPE = 15;
    var DOCKINGTOLERANCE  = 8;
    var ControlFunctionLookup = {  //lookup table between control name and control name space
        "ControlNames":["MapControl", "ChooseMapControl", "LayerControl", "SelectControl", "LocateControl"],
        "ToolCodes":   ["map",        "chooseMap",        "layers",       "select",        "locate"]
        };

    // position information of docked toolbox panes 
    var dockedToolboxPanes = new Array();   //Array of IDs of docked toolboxes, in the order of their positions
    var dockedToolboxPanePositions = {};    //Array of y positions of docked toolboxes
    var minIconPanes = new Array();         //Array of minimize icons of closed toolboxes
    
    Utils.version = function(){
        return "1.6.0.0";
        }
        
    Utils.init = function (args) {
        MAP_WIDTH = args.map_width;
        MAP_HEIGHT = args.map_height;
        surface = args.surface;
        };


    Utils.selectionToolContainer = function (args) {
    
        SNAPDIST     = args.snapDist;

        this.shapeTypes = "Mark Lasso Circle Rect";

        this.Marks   = new Array();
        this.Lassos  = new Array();
        this.Circles = new Array();
        this.Rects   = new Array();
        
        this.lassoSegments = null;  //poly-lines of a un-finished lasso: when user is clicking on the map to
                                    //construct a lasso
                                    
        this.rect = null;
        this.mark = null;
        this.circle = null;
        this.radius = null;
        this.lasso = null;

    };

    Utils.isCanvasBased = false;
    Utils.isFF35 = 0;
    
    jQuery(document).ready( function() {
        if (typeof dojo === "object") {
        Utils.isCanvasBased = (typeof (this_browser.isSafari) != 'undefined' && this_browser.isSafari >= 4) ||
                           (typeof (this_browser.isFF) != 'undefined' && this_browser.isFF >= 3.5);
        Utils.isFF35 = typeof (this_browser.isFF) != 'undefined' && this_browser.isFF >= 3.5;
        }
    });
    

    ////////////////////////////////////
    //
    // mark object
    //
    ////////////////////////////////////
    Utils.selectionToolContainer.Mark = function(args) {
        this.body = args.Body;
        };

    Utils.selectionToolContainer.Mark.prototype.show = function() {
        if (this.body) this.body.moveToFront();
        };
        
    Utils.selectionToolContainer.Mark.prototype.update = function(args) {
        if (args.x === null || args.y === null ) return;
        if (this.body === null) return;
        
        this.body.removeShape();
        this.body = null;

        var mark_obj = create_mark_obj(surface, args);
        if (mark_obj != null) {
            this.body = mark_obj;
            }
        };

    Utils.selectionToolContainer.Mark.prototype.complete = function(args) {
        if (typeof this.body === 'undefined' || this.body === null) return;
        
        if (typeof args === 'undefined') args = {};
        if (typeof args.color === 'undefined') args.color = COLOR_BLUE;
        if (typeof args.weight === 'undefined') args.weight = 2; 
        
        this.body.setStroke({color: args.color, width: args.weight});
        };
        

    Utils.selectionToolContainer.Mark.prototype.toString = function() {
        if (this.body)
            return (this.body.getShape().points[0].x + MARK_X_OFFSET) + "|" + this.body.getShape().points[0].y;
        return "";
        };

    Utils.selectionToolContainer.Mark.prototype.destroy = function() {
        if (this.body) {
            this.body.removeShape();
            this.body = null;
            }
        };

    ////////////////////////////////////
    //
    // lasso object
    //
    ////////////////////////////////////
    Utils.selectionToolContainer.Lasso = function(args) {
        this.body = args.Body;
        this.rubberBand = args.Lasso;
        };

    Utils.selectionToolContainer.Lasso.prototype.show = function() {
        if (this.body) this.body.moveToFront();
        };
        

    //add a node of coordinate x,y
    Utils.selectionToolContainer.Lasso.prototype.addNode = function(args) {
        var clickx = args.x;
        var clicky = args.y;
        var i;
        
        if (clickx === null || clicky === null) return;

        var lasso_nodes = this.body.getShape().points;
        var node_length = lasso_nodes.length;

        if (node_length >=3) {
            //snap to the starting point
            if (Math.abs(lasso_nodes[0].x - clickx) < SNAPDIST)
                clickx = lasso_nodes[0].x;

            if (Math.abs(lasso_nodes[0].y - clicky) < SNAPDIST)
                clicky = lasso_nodes[0].y;
            }

        if (node_length > 0) //at least 2 points: p0 & p1
            {
            //don't record cuplicated point
            if (lasso_nodes[node_length-1].x != clickx ||
                lasso_nodes[node_length-1].y != clicky)
                lasso_nodes[node_length] = {x:clickx,y:clicky};

            }
        else
            lasso_nodes[node_length] = {x:clickx,y:clicky};

        //get updated node length
        node_length = lasso_nodes.length;
        var lasso_length = 0; //total length of lasso segments in pixels
        
        for (i=0; i < node_length-1; i++) {
            lasso_length += Math.sqrt((lasso_nodes[i].x - lasso_nodes[i+1].x) * (lasso_nodes[i].x - lasso_nodes[i+1].x) 
                                     +(lasso_nodes[i].y - lasso_nodes[i+1].y) * (lasso_nodes[i].y - lasso_nodes[i+1].y));
            }
            
        this.body.setShape(lasso_nodes);
        
        return lasso_length;
        };

    //show last segment in rubber shape
    Utils.selectionToolContainer.Lasso.prototype.update = function(args) {
        var cursorx = args.x;
        var cursory = args.y;

        if (cursorx === null || cursory === null) return;

        var lasso_nodes = this.body.getShape().points;
        var node_length = lasso_nodes.length;

        if (node_length >=3)
            {
            //snap to the starting point
            if (Math.abs(lasso_nodes[0].x - cursorx) < SNAPDIST)
                cursorx = lasso_nodes[0].x;

            if (Math.abs(lasso_nodes[0].y - cursory) < SNAPDIST)
                cursory = lasso_nodes[0].y;
            }


        if (node_length > 0) 
            this.rubberBand.setShape({x1:lasso_nodes[node_length-1].x, y1:lasso_nodes[node_length-1].y,x2:cursorx, y2:cursory});

        };

    Utils.selectionToolContainer.Lasso.prototype.complete = function(args) {
        if (typeof args === 'undefined') args = {};
        
        var autoClose = args.autoClose;
        var snapDist  = args.snapDist;
        
        var lasso_nodes = this.body.getShape().points;
        var node_length = lasso_nodes.length;

        if (node_length < 3) return;
        
        if (typeof autoClose === 'undefined') autoClose = true;
        if (typeof snapDist === 'undefined') snapDist = 5; //pixels
        
        //snap to the starting point
        //if the temp lasso has at least 4 points, and the last point is close enough to the first, then snap them together
        if (node_length > 3 &&
            Math.abs(lasso_nodes[node_length-1].x - lasso_nodes[0].x) < snapDist &&
            Math.abs(lasso_nodes[node_length-1].y - lasso_nodes[0].y) < snapDist)
            lasso_nodes[node_length-1] = lasso_nodes[0]; 
        //else if lasso should be closed, add a cloned point of the first
        else if (autoClose) 
            lasso_nodes[node_length] = lasso_nodes[0]; 

        this.body.setShape(lasso_nodes);
        this.body.setStroke({color: args.color, width: args.weight});
        
        this.rubberBand.removeShape();
        };

    Utils.selectionToolContainer.Lasso.prototype.isClosed = function(args) {
        var nodes = this.body.getShape().points; 
        var n_nodes = nodes.length;
        if (n_nodes <= 2) return false;

        if (nodes[0].x === nodes[n_nodes-1].x && nodes[0].y === nodes[n_nodes-1].y) return true;

        return false;
        };

    Utils.selectionToolContainer.Lasso.prototype.toString = function() {
        var j, lasso_string="";

        var nodes = this.body.getShape().points; 

        for (j=0; j< nodes.length; j++)
            {
            if (j ==0) lasso_string = lasso_string + nodes[j].x + "|" + nodes[j].y;
            else lasso_string = lasso_string + "|" + nodes[j].x + "|" + nodes[j].y;
            } 

        return lasso_string;
        };

    Utils.selectionToolContainer.Lasso.prototype.destroy = function() {

        if (this.body) {
            this.body.removeShape();
            this.body = null;
            }

        if (this.rubberBand) {
            this.rubberBand.removeShape();
            this.rubberBand = null;
            }
            
        this.lasso = null;
        };

    ////////////////////////////////////
    //
    // circle object
    //
    ////////////////////////////////////
    Utils.selectionToolContainer.Circle = function(args) {
        this.circle = args.Body;
        this.radius = args.Radius;

        this.color = MEASURE_COLOR;
        this.width = 2;
        this.max_radius = args.max_radius;

        var target_radius = parseFloat(args.target_radius); //in miles

        if (target_radius > 0) { //set circle radius to target length
            var max_radius = this.max_radius / MAP_WIDTH * args.map_width; //max radius in miles

            if (target_radius > max_radius) 
                target_radius = Math.round(max_radius * 100) / 100 ;

            var radius_pix  = Math.round(target_radius  / args.map_width * MAP_WIDTH);   // radius in pixel

            this.circle.setShape({r:radius_pix});
            this.radius.setShape({x2:this.radius.shape.x1 + radius_pix});

            }

        this.limit_left_x   = 0;
        this.limit_right_x  = MAP_WIDTH;
        this.limit_top_y    = 0;
        this.limit_bottom_y = MAP_HEIGHT;

        };

    Utils.selectionToolContainer.Circle.prototype.show = function() {
        if (this.circle) this.circle.moveToFront();
        if (this.radius) this.radius.moveToFront();
        };
        

    Utils.selectionToolContainer.Circle.prototype.update = function(args) {
        if (args.r === null ) return;
        if (args.unit === null) args.unit = "pixel";
        
        var r1 = args.r;
        var rmin1, rmin2;
        
        if (args.unit === "map_unit" && args.mapScope != null) { //needs to convert from map unit to pixel
            var scopeParts = args.mapScope.split(" ");
            if (scopeParts.length === 5) 
                r1 = Math.round(r1 * MAP_WIDTH / scopeParts[2]);
            }
            
        //limit radius of circle to be within the map image
        rmin1 = Math.min(this.radius.shape.x1, this.radius.shape.y1); 
        rmin2 = Math.min(MAP_WIDTH - this.radius.shape.x1, MAP_HEIGHT - this.radius.shape.y1);
        rmin1 = Math.min(rmin1, rmin2);
        r1 = Math.min(r1, rmin1);
        
        
        if (r1 >= this.max_radius)
            r1 = this.max_radius;

        var x = this.radius.shape.x1;
        var y = this.radius.shape.y1;

        this.circle.setShape({r:r1});
        this.radius.setShape({x1:x, y1:y, x2:x+r1, y2:y});
        
        if (args.unit === "map_unit" && args.mapScope != null) { 
            var scopeParts = args.mapScope.split(" ");
            
            if (scopeParts.length === 5) 
                return Math.round(r1 * scopeParts[2] / MAP_WIDTH * 100) / 100;
            return null;
            }
        return r1;
        };

    Utils.selectionToolContainer.Circle.prototype.complete = function(args) {
        if (typeof this.circle === 'undefined' || this.circle === null) return;
        
        if (typeof args === 'undefined') args = {};
        if (typeof args.color === 'undefined') args.color = COLOR_BLUE;
        if (typeof args.weight === 'undefined') args.weight = 2; 
        
        this.circle.setStroke({color: args.color, width: args.weight});
        };
        
    Utils.selectionToolContainer.Circle.prototype.select = function(args) {
        if (args.x === null || args.y === null ) return;

        var isSelected = false;
        var x = this.radius.shape.x1;
        var y = this.radius.shape.y1;
        var r = this.circle.shape.r ;
        
        //selecting method: 'center' or 'inside'
        // center: user must click on or within the snap distance of the center of the circle to select
        // inside: user can click on any point within the circle to select
        if (args.method === 'inside')
            isSelected = ((x - args.x) * (x - args.x) + (y - args.y) * (y - args.y) <= r * r);
        else
            isSelected = (Math.abs(x - args.x) <= SNAPDIST && Math.abs(y - args.y) <= SNAPDIST);

        if (isSelected) {
            isSelected = true;
            var tmp = this.circle.getStroke();

            this.color = tmp.color;
            this.width = tmp.width;

            this.move_orig_x = this.radius.shape.x1;
            this.move_orig_y = this.radius.shape.y1; 
            this.limit_left_x   = this.circle.shape.r ;
            this.limit_right_x  = MAP_WIDTH -  this.limit_left_x;
            this.limit_top_y    = this.limit_left_x;
            this.limit_bottom_y = MAP_HEIGHT - this.limit_top_y;

            this.circle.setStroke({color: COLOR_BLUE, width:2});
            }

        return  isSelected;
        };
                             

    Utils.selectionToolContainer.Circle.prototype.move = function(args) {

        if (args.dx === null || args.dy === null ) return;

        var r = this.circle.shape.r ;

        circle_new_x = this.move_orig_x + args.dx;
        circle_new_y = this.move_orig_y + args.dy;


        if (circle_new_x > this.limit_left_x && circle_new_x < this.limit_right_x 
            && circle_new_y > this.limit_top_y && circle_new_y < this.limit_bottom_y
            ) 
            //move applies only when use clicks on within the rectangle
            {
            
            this.circle.setTransform({dx: circle_new_x, dy: circle_new_y});
            this.radius.setShape({x1:circle_new_x,y1:circle_new_y,x2:circle_new_x+r,y2:circle_new_y});
            }
        };

    //return circle radius value in miles
    Utils.selectionToolContainer.Circle.prototype.getRadius = function(args) {
        if (args.map_width === null  ) return;

        return(Math.round(this.circle.shape.r / MAP_WIDTH * args.map_width * 100)/100); //max radius in miles

        };

    //set circle radius to certain length in miles
    Utils.selectionToolContainer.Circle.prototype.setRadius = function(args) {

        if (args.radius === null || args.map_width === null  ) return;

        var r = this.circle.shape.r ;
        var target_width = args.radius; //in miles

        var max_r_pix_1 = this.radius.shape.x1; //left
        var max_r_pix_2 = this.radius.shape.y1; //top
        var max_r_pix_3 = MAP_WIDTH -1 - max_r_pix_1; //right
        var max_r_pix_4 = MAP_HEIGHT -1 - max_r_pix_2; //bottom
        
        var max_radius_pix = Math.min(max_r_pix_1, max_r_pix_2);
        max_radius_pix = Math.min(max_radius_pix,max_r_pix_3);
        max_radius_pix = Math.min(max_radius_pix,max_r_pix_4);
        
        var max_radius = max_radius_pix / MAP_WIDTH * args.map_width; //max radius in miles

        if (target_width > max_radius) 
            target_width = Math.round(max_radius * 100) / 100 ;

        var radius_pix  = Math.round(target_width  / args.map_width * MAP_WIDTH);   // radius in pixel

        this.circle.setShape({r:radius_pix});
        this.radius.setShape({x2:this.radius.shape.x1 + radius_pix});

        return target_width;
        };



    Utils.selectionToolContainer.Circle.prototype.deactivate = function() {
        this.circle.setStroke({color: this.color, width:this.width});
        }

    Utils.selectionToolContainer.Circle.prototype.toString = function() {
        return parseInt(this.radius.shape.x1) + "|" + parseInt(this.radius.shape.y1) + "|" 	+ parseInt(this.radius.shape.x2) + "|" + parseInt(this.radius.shape.y2) ;
        }

    Utils.selectionToolContainer.Circle.prototype.destroy = function() {
        if (this.circle) {
            this.circle.removeShape();
            this.circle = null;
            }

        if (this.radius) {
            this.radius.removeShape();
            this.radius = null;
            }
        };


    ////////////////////////////////////
    //
    // rect object
    //
    ////////////////////////////////////
    Utils.selectionToolContainer.Rect = function(args) {
        this.rect = args.Body;

        this.rect_shreshold = args.rect_shreshold; //the rect is treated as a point if width or height is less than this value
        this.x0 = this.rect.shape.points[0].x;
        this.y0 = this.rect.shape.points[0].y;
        this.color = MEASURE_COLOR;
        this.width = 2;
        };

    Utils.selectionToolContainer.Rect.prototype.show = function() {
        if (this.rect) this.rect.moveToFront();
        };
        
    Utils.selectionToolContainer.Rect.prototype.update = function(args) {
        var x1 = args.x, y1 = args.y;
        var x0 = this.x0, y0 = this.y0;

        if (x1 === null || y1 === null) return;

        this.rect.setShape([{x: x0, y: y0}, {x: x0, y: y1}, {x: x1, y: y1}, {x: x1, y: y0}, {x: x0, y: y0}]);			
        };

    Utils.selectionToolContainer.Rect.prototype.select = function(args) {
        if (args.x === null || args.y === null ) return;

        var isSelected = false;
        var i;
        var x, y;
        var nodes = this.rect.shape.points;

        for (i=0; i<nodes.length-1; i++) {    //last node is the same as the first
            x = nodes[i].x;
            y = nodes[i].y;

            if (Math.abs(x - args.x) <= SNAPDIST && Math.abs(y - args.y) <= SNAPDIST) {
                isSelected = true;
                var tmp = this.rect.getStroke();

                this.color = tmp.color;
                this.width = tmp.width;

                this.move_orig_nodes = this.rect.shape.points;
                this.move_orig_x = this.rect.shape.points[0].x;
                this.move_orig_y = this.rect.shape.points[0].y;
                this.rwidth      = this.rect.shape.points[2].x - this.rect.shape.points[0].x;
                this.rheight     = this.rect.shape.points[2].y - this.rect.shape.points[0].y;
                 
                this.rect.setStroke({color: COLOR_BLUE, width:2});
                }
            }

        return  isSelected;
        };
                             

    Utils.selectionToolContainer.Rect.prototype.move = function(args) {

        if (args.dx === null || args.dy === null ) return;

        var i;
        var nodes = this.rect.shape.points;

        var move_x = this.move_orig_x + args.dx;
        var move_y = this.move_orig_y + args.dy;


        if (move_x > 0 && move_x + this.rwidth < MAP_WIDTH
            && move_y > 0 && move_y + this.rheight < MAP_HEIGHT) {
            for (i=0; i<nodes.length; i++) {
                nodes[i].x = this.move_orig_nodes[i].x + args.dx;
                nodes[i].y = this.move_orig_nodes[i].y + args.dy;
                }
            this.rect.setShape(nodes);
            }
        };

    Utils.selectionToolContainer.Rect.prototype.regulate = function() {
        
        if (this.rect === null) return this;
        if (typeof this.rect != "object") return this;
        if (this.rect.shape === null) return this;
        if (typeof this.rect.shape != "object") return this;
        
    // rect nodes are supposed to be located at
    //  0,4     3
    //
    //
    //  1       2
    //
        var x0 = this.rect.shape.points[0].x;
        var y0 = this.rect.shape.points[0].y;
        var x2 = this.rect.shape.points[2].x;
        var y2 = this.rect.shape.points[2].y;

        var orig_x = Math.min(x0,x2);
        var orig_y = Math.min(y0,y2);
        var corner_x = Math.max(x0,x2);
        var corner_y = Math.max(y0,y2);

        var width = corner_x - orig_x;
        var height = corner_y - orig_y;

        //just a simple click without draging
        if (width <= this.rect_shreshold)
            width = 0;
        if (height <= this.rect_shreshold)
            height = 0;

        this.rect.removeShape();
        this.rect = null;
        this.rect = surface.createPolyline([{x: orig_x, y: orig_y}, {x: orig_x, y: corner_y}, {x: corner_x, y: corner_y}, {x: corner_x, y: orig_y}, {x: orig_x, y: orig_y}])
                            .setStroke({color: "black"});
        return this;
        };

    Utils.selectionToolContainer.Rect.prototype.deactivate = function() {
        this.rect.setStroke({color: this.color, width:this.width});
        }

    Utils.selectionToolContainer.Rect.prototype.toString = function() {
        this.regulate();

        if (this.rect === null) return null;
        if (typeof this.rect != "object") return null;
        if (this.rect.shape === null) return null;
        if (typeof this.rect.shape != "object") return null;
        
        var x0 = this.rect.shape.points[0].x;
        var y0 = this.rect.shape.points[0].y;
        var x2 = this.rect.shape.points[2].x;
        var y2 = this.rect.shape.points[2].y;
        var dx = parseInt(x2 - x0);
        var dy = parseInt(y2 - y0);
        
        if (dx < MIN_RECT_THRESHOLD && dy < MIN_RECT_THRESHOLD)
            return parseInt(x0) + "|" + parseInt(y0) + "|0|0";
                
        //UL_x|UL_y|width|height	
        return parseInt(x0) + "|" + parseInt(y0) + "|" + parseInt(x2 - x0) + "|" + parseInt(y2 - y0);
        };

    Utils.selectionToolContainer.Rect.prototype.destroy = function() {
        if (this.rect) {
            this.rect.removeShape();
            this.rect = null;
            }

        };




    ////////////////////////////////////
    //
    // selectionToolContainer functions
    //
    ////////////////////////////////////

    Utils.selectionToolContainer.prototype.createLasso = function (args) {
                                        
        if (surface) {

            if (typeof args.lassoColor === 'undefined') args.lassoColor = COLOR_BLUE;
            if (typeof args.lassoWeight === 'undefined') args.lassoWeight = 1
            
            if (typeof args.tailColor === 'undefined') args.tailColor = COLOR_BLUE;
            if (typeof args.tailWeight === 'undefined') args.tailWeight = 1

            var tempLassoBody = surface.createPolyline(null)
                .setStroke({color:[255, 25, 55, 1.0], width:1} );

            tempLassoBody.setStroke({color: args.lassoColor, width: args.lassoWeight});       
/*            tempLassoBody.setFill([255, 25, 55, 0.3]);       */

            var lasso_nodes =  tempLassoBody.getShape().points;
            lasso_nodes[0] = {x:args.x, y:args.y};
            tempLassoBody.setShape(lasso_nodes);

            var tempLassoTail = surface.createLine({x1: args.x, y1: args.y, x2: args.x, y2: args.y})
                .setStroke({color:args.tailColor, width: args.tailWeight} );
            
            args = {
                "Body": tempLassoBody,
                "Lasso": tempLassoTail}

            this.lassoSegments = new Utils.selectionToolContainer.Lasso(args);
            this.lasso = null;
            //return this.LassoSegments;
            }

        return null;
    };

    Utils.selectionToolContainer.prototype.createMark = function (args) {
                                        
        if (surface) {
            var mark_obj = create_mark_obj(surface, args);
            if (mark_obj != null) {
                this.mark =  new Utils.selectionToolContainer.Mark({"Body":mark_obj});
                }
            }

        return null;
    };


    Utils.selectionToolContainer.prototype.createCircle = function (args) {
                                        
        if (surface) {

            var circle_obj = surface.createCircle({r: 1})
                    .setStroke({color:[0, 0, 0, 1.0], width:1} );
            circle_obj.setTransform({dx: 1, dy: 1});
            circle_obj.setShape({r:1});

            var circle_radius_obj = surface.createLine({x1: 0, y1: 0, x2: 0, y2: 0})
                    .setStroke({color:[255, 25, 55, 1.0], width:1} );

            circle_obj.setShape({r:1});
            circle_obj.setTransform({dx: args.x, dy: args.y});

            circle_radius_obj.setShape({x1:args.x,y1:args.y,x2:args.x,y2:args.y});

            args = {
                "Body": circle_obj,
                "Radius": circle_radius_obj,
                "max_radius": args.max_radius,
                "map_width": args.map_width,
                "target_radius": args.target_radius}
            this.circle = new Utils.selectionToolContainer.Circle(args);

            }

        return null;
    };


    Utils.selectionToolContainer.prototype.createRect = function (args) {
                                        
        if (surface) {
            var x0 = args.x, y0 = args.y;
            if (x0 === null || y0 === null) return null;

            var rect_obj = surface.createPolyline([{x: 1, y: 1}, {x: 1, y: 1}, {x: 1, y: 1}, {x: 1, y: 1}, {x: 1, y: 1}])
                            .setStroke({color: "black"});
            rect_obj.setShape([{x: x0, y: y0}, {x: x0, y: y0}, {x: x0, y: y0}, {x: x0, y: y0}, {x: x0, y: y0}]);			

//            return (new Utils.selectionToolContainer.Rect({"Body": rect_obj, rect_shreshold: args.rect_shreshold}));

            this.rect = new Utils.selectionToolContainer.Rect({"Body": rect_obj, rect_shreshold: args.rect_shreshold});
            this.rect.show();
            }

        return null;
    };

    Utils.selectionToolContainer.prototype.completeLasso = function(lasso_item, args) {

        if (lasso_item === null ) return null;
    
        if (typeof (args) != 'object') args={};
        if (typeof args.color === 'undefined') args.color = COLOR_BLUE;
        if (typeof args.weight === 'undefined') args.weight = 2
  
        lasso_item.complete(args);
        this.lasso = lasso_item;
        };


    //add tool object to container 
    Utils.selectionToolContainer.prototype.addLasso = function(lasso_item, args) {

        if (lasso_item === null ) return null;
    
        if (typeof (args) != 'object') args={};
        if (typeof args.color === 'undefined') args.color = COLOR_BLUE;
        if (typeof args.weight === 'undefined') args.weight = 2
  
        lasso_item.complete(args);
        this.lasso = lasso_item;
          
        var npoints = this.Lassos.length;
        this.Lassos[npoints] = lasso_item;
        this.lassoSegments = null;
        };

    Utils.selectionToolContainer.prototype.addMark = function(mark_item, args) {

        if (mark_item === null ) return null;
    
        if (typeof (args) != 'object' || args === null) args = {};
    
        //mark_item.body.setStroke({color: args.color, width: args.weight})

        if (!args.info_tool) {
            var npoints = this.Marks.length;
            this.Marks[npoints] = mark_item;
            }
        };

    Utils.selectionToolContainer.prototype.addCircle = function(circle_item, args) {

        if (circle_item === null ) return null;
    
        if (typeof (args) != 'object') return null;
        
        if (circle_item.circle.shape.r < 1) return;
            
        circle_item.circle.setStroke({color: args.circle_color, width: args.circle_weight})

        var npoints = this.Circles.length;
        this.Circles[npoints] = circle_item;
        };


    Utils.selectionToolContainer.prototype.addRect = function(rect_item, args) {

        if (rect_item === null ) return null;
    
        if (typeof (args) != 'object') return null;
     
        rect_item = rect_item.regulate();

        rect_item.rect.setStroke({color: args.color, width: args.weight})

        var npoints = this.Rects.length;
        this.Rects[npoints] = rect_item;
        };


    Utils.selectionToolContainer.prototype.addRect = function( args) {

        if (typeof (args) != 'object') return null;
        rect_item = this.rect;
        rect_item = rect_item.regulate();

        rect_item.rect.setStroke({color: args.color, width: args.weight})

        var npoints = this.Rects.length;
        this.Rects[npoints] = rect_item;
        this.rect = null;
        };




    Utils.selectionToolContainer.prototype.selectCircle = function(args) {
        var i;
        var circle_obj;

        if (typeof (args) != 'object') return null;
    
        var npoints = this.Circles.length;
        if (npoints === 0) return null;

        if (args.method === null) args.method = 'center';

        for (i=0; i< npoints; i++) {
            circle_obj = this.Circles[i];
            if (circle_obj.select({x:args.x, y:args.y, method:args.method})) return circle_obj;
            }

        return null;
        };

    Utils.selectionToolContainer.prototype.selectRect = function(args) {
        var i;
        var circle_obj;

        if (typeof (args) != 'object') return null;
    
        var npoints = this.Rects.length;
        if (npoints === 0) return null;

        for (i=0; i< npoints; i++) {
            rect_obj = this.Rects[i];
            if (rect_obj.select({x:args.x, y:args.y})) return rect_obj;
            }

        return null;
        };

    Utils.selectionToolContainer.prototype.existsMark = function() {
        if (typeof(this.mark) === 'undefined') return false;
        if (this.mark && this.mark.body) return true;
        if (this.Marks.length > 0) return true;
        return false;
        };

    Utils.selectionToolContainer.prototype.existsRect = function() {
        if (typeof(this.rect) === 'undefined') return false;
        if (this.rect) return true;
        if (this.Rects.length > 0) return true;
        return false;
        };

    Utils.selectionToolContainer.prototype.existsCircle = function() {
        if (typeof(this.circle) === 'undefined') return false;
        if (this.circle && this.radius) return true;
        if (this.Circles.length > 0) return true;
        return false;
        };

    Utils.selectionToolContainer.prototype.isEmpty = function(tool_type) {

        var nmarks = this.Marks.length;
        var nlassos = this.Lassos.length;
        var ncircles = this.Circles.length;
        var nrects = this.Rects.length;

        switch (tool_type) 
            {
            case 'Mark':
                if (nmarks > 0) return false;
                break;

            case 'Lasso':
                if (nlassos > 0) return false;
                if (this.lassoSegments) return false;
                break;
            
            case 'Circle':
                if (ncircles > 0) return false;
                break;
            
            case 'Rect':
                if (nrects > 0) return false;
                break;

            default: //the container is not empty if any of the tool objects is present
                if (nmarks + nlassos + ncircles + nrects > 0) return false;
            }

        return true;
        };


    Utils.selectionToolContainer.prototype.clearAll = function() {
        var  obj;

        while (this.Marks.length > 0) {
            obj = this.Marks.pop();
            if (obj) {
                obj.destroy();
                obj = null;
                }
            }
        if (this.mark) {
            this.mark.destroy();
            this.mark = null;
            }
            
        while (this.Lassos.length > 0) {
            obj = this.Lassos.pop();
            if (obj) {
                obj.destroy();
                obj = null;
                }
            }
        if (this.lassoSegments) {
            this.lassoSegments.destroy();
            this.lassoSegments = null;
            }

        if (this.lasso) {
            this.lasso.destroy();
            this.lasso = null;
            }

        while (this.Circles.length > 0) {
            obj = this.Circles.pop();
            if (obj) {
                obj.destroy();
                obj = null;
                }
            }
        if (this.circle) {
            this.circle.destroy();
            this.circle = null;
            }
            
        while (this.Rects.length > 0) {
            obj = this.Rects.pop();
            if (obj) {
                obj.destroy();
                obj = null;
                }
            }
        };

    // within one lasso the coordinates are separate by one vertical bar |
    // two or more lassos are separate by the @ sign.
    // x and y coordinates and radiuses are separate by vertical bar |
    Utils.selectionToolContainer.prototype.generateSelectingString = function() {
        var i, obj, obj_arr;
        var selectingString = "";
        var delimiter = "@";

        if (this.Marks.length > 0) {obj_arr = this.Marks; delimiter="|";}
        else if (this.Lassos.length > 0) obj_arr = this.Lassos;
        else if (this.lasso) obj_arr = new Array(this.lasso);
        else if (this.Circles.length > 0) obj_arr = this.Circles;
        else if (this.circle) obj_arr = new Array(this.circle);
        else if (this.Rects.length > 0) obj_arr = this.Rects;
        else return "";

        for (i=0; i< obj_arr.length; i++) {
            obj = obj_arr[i];
            if (obj) {
                if (i ==0) selectingString = selectingString + obj.toString();
                else selectingString = selectingString + delimiter + obj.toString();
                }
            }

        
        return selectingString;

        };

    Utils.selectionToolContainer.prototype.show = function() {
        var i, obj, obj_arr;

        if (this.Marks.length > 0) obj_arr = this.Marks; 
        else if (this.Lassos.length > 0) obj_arr = this.Lassos;
        else if (this.lasso) obj_arr = new Array(this.lasso);
        else if (this.Circles.length > 0) obj_arr = this.Circles;
        else if (this.circle) obj_arr = new Array(this.circle);
        else if (this.Rects.length > 0) obj_arr = this.Rects;

        if (!obj_arr) return;
        
        for (i=0; i< obj_arr.length; i++) {
            obj = obj_arr[i];
            if (obj) obj.show();
            }
        };



    //private functions  
    var create_mark_obj = function(surface, args) {
        var mark_obj = null;
        var npoints = 0;
    
        click_x = args.x;
        click_y = args.y;

        if (typeof(click_x) === 'undefined' || typeof(click_y) === 'undefined')
            return null;

        if (typeof(click_x) === 'string') 
            click_x = parseInt(click_x);
        if (typeof(click_y) === 'string') 
            click_y = parseInt(click_y);
                                                  
        var x0 = click_x;
        var xm5 = click_x - 5 < 0 ? 0 : click_x - 5;
        var xm8 = click_x - 8 < 0 ? 0 : click_x - 8;
        var xp5 = click_x + 5 > MAP_WIDTH ? MAP_WIDTH : click_x + 5;
        var xp8 = click_x + 8 > MAP_WIDTH ? MAP_WIDTH : click_x + 8;

        var y0 = click_y;
        var ym5 = click_y - 5 < 0 ? 0 : click_y - 5;
        var ym8 = click_y - 8 < 0 ? 0 : click_y - 8;
        var yp5 = click_y + 5 > MAP_HEIGHT ? MAP_HEIGHT : click_y + 5;
        var yp8 = click_y + 8 > MAP_HEIGHT ? MAP_HEIGHT : click_y + 8;
                        
        if (surface) {
            mark_obj = surface.createPolyline([{x: xm8, y: y0}, {x: xp8, y: y0}, {x: x0, y: y0}, {x: x0, y: ym8},{x: x0, y: yp8},{x: x0, y: yp5},
                                            {x: xm5, y: y0},{x: x0, y: ym5},{x: xp5, y: y0},{x: x0, y: yp5}])

              .setStroke({color: COLOR_BLUE});
        
            return mark_obj;
            }
    
        return null;
    };









    var create_lasso_obj = function (surface, args) {
        var lasso_obj = null;
        var nlassos = 0;

        if (surface) {
            lasso_obj = surface.createPolyline(null)
                .setFill([0, 0, 0, 0.01]);

            lasso_obj.setStroke({color: args.color, width: args.weight});       

            if (typeof(args.shapeCoords) != 'undefined' && args.shapeCoords.length > 1)
                lasso_obj.setShape(args.shapeCoords);

            return lasso_obj ;
            }

        return null;
    };


//////////////////////////////////
//
//Javascript generic utililies
//
//////////////////////////////////

    Utils.isIE = function () {
        var brw = navigator.userAgent;
        return(brw.indexOf("MSIE") >=0);
    };

    Utils.arrayToObj = function (in_arr) {
        var out_obj = new Array();
        var i;
        
        if ( typeof(in_arr) != 'object' || in_arr === null) return null;
        
        if (in_arr.length % 2 != 0) return null;
        
        for (i=0;i<in_arr.length; i += 2) 
            {
            out_obj[in_arr[i]] = in_arr[i+1];
            }
            
        return out_obj;
        };

    Utils.getTopPosition = function  (iElement) {
        var oNode = iElement;
        var iTop = 0;
     
        if (typeof(iElement) != "object") return 0;

        while(iElement.tagName != "BODY") {
            iTop += iElement.offsetTop;
            iElement = iElement.offsetParent;
            }

        return iTop;
    };


    Utils.getElementPosition = function (el) {
        var offsetTrail = el;     
        var offsetLeft = 0;
        var offsetTop = 0;

        if (typeof(el) != "object") return {left:offsetLeft, top:offsetTop};

        while (offsetTrail) {
            offsetLeft += offsetTrail.offsetLeft;
            offsetTop += offsetTrail.offsetTop;
            offsetTrail = offsetTrail.offsetParent;
        };

        if (navigator.userAgent.indexOf("Mac") != -1 && 
            typeof document.body.leftMargin != "undefined") {
            offsetLeft += document.body.leftMargin;
            offsetTop += document.body.topMargin;
        }
        return {left:offsetLeft, top:offsetTop};
    };


    Utils.getElementsByClassName = function (classname, node) {
        if(!node) node = document.getElementsByTagName("body")[0];
        var a = [];
        var re = new RegExp('\\b' + classname + '\\b');
        var els = node.getElementsByTagName("*");
        for(var i=0,j=els.length; i<j; i++)
        if(re.test(els[i].className))a.push(els[i]);
        return a;
    };


    Utils.startToolboxDragging = function(item_id) {
        var thisBox = jQuery("#"+item_id);
        
        if (typeof(thisBox[0]) === 'undefined') return;
        
        var NORMAL_Z = 170;
        var ACTIVE_Z = 300;
        
        jQuery('.floating_window').each( function() { 
            
            if (thisBox[0].id === jQuery(this)[0].id)
                jQuery(this).css("z-index", ACTIVE_Z);
            else
                jQuery(this).css("z-index", NORMAL_Z);
            }); 
        };
    
    /**
    * Store properties (key-value pairs) returned from GISDK. Properties include: MapFile, MapLayerStatus, LayerStatus, ActiveLayerSets, etc.
    **/

    Utils.setGisdkProperties = function(args) {
        for (var item in args) {
            caliper_map_response[item] = args[item];
            }      
        };
    
    Utils.getGisdkProperties = function(item) {
        
        if ((typeof caliper_map_response != "object") || (caliper_map_response == null)) return null;

        var cloneObj= {}, i;
        
        if (typeof(item) === "undefined" || item === null) {
            //make a clone of caliper_map_response so that it won't be modified outside
            for (i in caliper_map_response) {
                cloneObj[i] = caliper_map_response[i];
                }
            return cloneObj;
            }
            
        return caliper_map_response[item];
        };
    
    Utils.trimMapFile = function(mapFile) {
        if (mapFile === null) return null;
       
        while (mapFile.indexOf("/") >= 0)
            mapFile = mapFile.replace("/", "\\");
        
        //regulate mapFile path to be in "Data\\path...\\mapfile.map" format
        if (mapFile.substr(0,1) != "\\")
            mapFile = "\\" + mapFile;
        
        else if (mapFile.substr(0,5).toUpperCase() !=  "\\"+MAP_CONFIG_FOLDER)
            mapFile =  "\\"+MAP_CONFIG_FOLDER + mapFile;
            
        return mapFile;    
        };
        
    //check if the new selected map file is from the same folder as
    //the current map file. If not, map scope will be read from map
    //file instead of keeping the current one.
    Utils.isMapFromOtherFolder = function(currentMapFile, newMapFile) {
        if (currentMapFile === null || newMapFile === null) return false;

        currentMapFile = Utils.trimMapFile(currentMapFile);
        newMapFile = Utils.trimMapFile(newMapFile);
        
        var currentMapParts = currentMapFile.split("\\");
        var newMapParts = newMapFile.split("\\");
        
        if (currentMapParts.length != newMapParts.length) return true;
        
        for (var i=0; i< currentMapParts.length -1; i++) {
            if (currentMapParts[i].toUpperCase() != newMapParts[i].toUpperCase()) 
                return true;
            }
            
        return false;
        };
        
    /*
    Webmonkey GET Parsing Module
    Language: JavaScript 1.0
    The parsing of GET queries is fundamental
    to the basic functionality of HTTP/1.0.
    This module parses GET with JavaScript 1.0.
    Source: Webmonkey Code Library
    (http://www.hotwired.com/webmonkey/javascript/code_library/)
    Author: Patrick Corcoran
    Author Email: patrick@taylor.org
    */        
    Utils.createRequestObject = function() {

      FORM_DATA = new Object();
        // The Object ("Array") where our data will be stored.
      separator = ',';
        // The token used to separate data from multi-select inputs
      query = '' + document.location.search;
      qu = query;
        // Get the current URL so we can parse out the data.
        // Adding a null-string '' forces an implicit type cast
        // from property to string, for NS2 compatibility.
      query = query.substring((query.indexOf('?')) + 1);
        // Keep everything after the question mark '?'.
      if (query.length < 1) { return null; }  // Perhaps we got some bad data?
      keypairs = new Object();
      numKP = 1;
        // Local vars used to store and keep track of name/value pairs
        // as we parse them back into a usable form.
      while (query.indexOf('&') > -1) {
        keypairs[numKP] = query.substring(0,query.indexOf('&'));
        query = query.substring((query.indexOf('&')) + 1);
        numKP++;
          // Split the query string at each '&', storing the left-hand side
          // of the split in a new keypairs[] holder, and chopping the query
          // so that it gets the value of the right-hand string.
      }
      keypairs[numKP] = query;
        // Store what's left in the query string as the final keypairs[] data.<
      for (i in keypairs) {
        keyName = keypairs[i].substring(0,keypairs[i].indexOf('='));
          // Left of '=' is name.
        keyValue = keypairs[i].substring((keypairs[i].indexOf('=')) + 1);
          // Right of '=' is value.
        while (keyValue.indexOf('+') > -1) {
          keyValue = keyValue.substring(0,keyValue.indexOf('+')) + ' ' + keyValue.substring(keyValue.indexOf('+') + 1);
            // Replace each '+' in data string with a space.
        }
       
        keyValue = keyValue.replace(/\//g,"\\");
        keyValue = unescape(keyValue);
          // Unescape non-alphanumerics
        if (FORM_DATA[keyName]) {
          FORM_DATA[keyName] = FORM_DATA[keyName] + separator + keyValue;
            // Object already exists, it is probably a multi-select input,
            // and we need to generate a separator-delimited string
            // by appending to what we already have stored.
        } else {
          FORM_DATA[keyName] = keyValue;
            // Normal case: name gets value.
        }
      }
      return FORM_DATA;
    };        
        
    Utils.getBrowserSize = function() {
        var bwidth, bheight, scrOfX = 0, scrOfY = 0;
        
        if( typeof( window.innerWidth ) === 'number' ) {
            //Non-IE
            bwidth = window.innerWidth;
            bheight = window.innerHeight;
        } else if( document.documentElement && ( document.documentElement.clientWidth || document.documentElement.clientHeight ) ) {
            //IE 6+ in 'standards compliant mode'
            bwidth = document.documentElement.clientWidth;
            bheight = document.documentElement.clientHeight;
        } else if( document.body && ( document.body.clientWidth || document.body.clientHeight ) ) {
            //IE 4 compatible
            bwidth = document.body.clientWidth;
            bheight = document.body.clientHeight;
        }

        if( typeof( window.pageYOffset ) === 'number' ) {
            //Netscape compliant
            scrOfY = window.pageYOffset;
            scrOfX = window.pageXOffset;
        } else if( document.body && ( document.body.scrollLeft || document.body.scrollTop ) ) {
            //DOM compliant
            scrOfY = document.body.scrollTop;
            scrOfX = document.body.scrollLeft;
        } else if( document.documentElement && ( document.documentElement.scrollLeft || document.documentElement.scrollTop ) ) {
            //IE6 standards compliant mode
            scrOfY = document.documentElement.scrollTop;
            scrOfX = document.documentElement.scrollLeft;
        }

        return ({width:bwidth+scrOfX, height:bheight+scrOfY});
        };
        
    /*
    QuirksMode.org is the personal site of Peter-Paul Koch, freelance web developer and 
    JavaScript guru in Amsterdam, the Netherlands.
    
    QuirksMode.org is a free website that gives browser compatibility information and 
    rather a lot of copy-pastable scripts. I will not charge you for the use of this 
    website in any way; no fees, no advertisements, no hidden costs.
    */
    Utils.BrowserDetect = {
        init: function () {
            this.browser = this.searchString(this.dataBrowser) || "An unknown browser";
            this.version = this.searchVersion(navigator.userAgent)
                || this.searchVersion(navigator.appVersion)
                || "an unknown version";
            this.OS = this.searchString(this.dataOS) || "an unknown OS";
        },
        searchString: function (data) {
            for (var i=0;i<data.length;i++)	{
                var dataString = data[i].string;
                var dataProp = data[i].prop;
                this.versionSearchString = data[i].versionSearch || data[i].identity;
                if (dataString) {
                    if (dataString.indexOf(data[i].subString) != -1)
                        return data[i].identity;
                }
                else if (dataProp)
                    return data[i].identity;
            }
        },
        searchVersion: function (dataString) {
            var index = dataString.indexOf(this.versionSearchString);
            if (index === -1) return;
            return parseFloat(dataString.substring(index+this.versionSearchString.length+1));
        },
        dataBrowser: [
            { 	string: navigator.userAgent,
                subString: "OmniWeb",
                versionSearch: "OmniWeb/",
                identity: "OmniWeb"
            },
            {
                string: navigator.vendor,
                subString: "Apple",
                identity: "Safari"
            },
            {
                prop: window.opera,
                identity: "Opera"
            },
            {
                string: navigator.vendor,
                subString: "iCab",
                identity: "iCab"
            },
            {
                string: navigator.vendor,
                subString: "KDE",
                identity: "Konqueror"
            },
            {
                string: navigator.userAgent,
                subString: "Firefox",
                identity: "Firefox"
            },
            {
                string: navigator.vendor,
                subString: "Camino",
                identity: "Camino"
            },
            {		// for newer Netscapes (6+)
                string: navigator.userAgent,
                subString: "Netscape",
                identity: "Netscape"
            },
            {
                string: navigator.userAgent,
                subString: "MSIE",
                identity: "Explorer",
                versionSearch: "MSIE"
            },
            {
                string: navigator.userAgent,
                subString: "Gecko",
                identity: "Mozilla",
                versionSearch: "rv"
            },
            { 		// for older Netscapes (4-)
                string: navigator.userAgent,
                subString: "Mozilla",
                identity: "Netscape",
                versionSearch: "Mozilla"
            }
        ],
        dataOS : [
            {
                string: navigator.platform,
                subString: "Win",
                identity: "Windows"
            },
            {
                string: navigator.platform,
                subString: "Mac",
                identity: "Mac"
            },
            {
                string: navigator.platform,
                subString: "Linux",
                identity: "Linux"
            }
        ]

    };

    Utils.BrowserDetect.init();    
        
    [].indexOf || (Array.prototype.indexOf = function(v,n){
      n = (n==null)?0:n; var m = this.length;
      for(var i = n; i < m; i++)
        if(this[i] === v)
           return i;
      return -1;
    });

    String.prototype.Trim = function () {
        return eval("ret = this.replace(/^\s*/, \"\").replace(/^" + String.fromCharCode(160) + "*/,\"\").replace(/\s*$/, \"\").replace(/" + String.fromCharCode(160) + "*$/,\"\");");
        }
  
  
    /**
    * get the top position in a page that a toolbox can be placed.
    **/
    Utils.getPageTopPosition = function() {
        if (typeof(caliper.header) === 'undefined') //no header control in web page
            return 2;
            
        return (caliper.header.getControlPaneHeight());
        };
     
    Utils.dockToolbox = function(toolboxName, dockingPosition) {
        var toolboxPosition;

        if (toolboxName) {
            toolboxPosition = dockedToolboxPanes.indexOf(toolboxName);
            if (toolboxPosition < 0 && typeof(dockingPosition) === 'undefined') toolboxPosition = dockedToolboxPanes.length;
            
            if (typeof(dockingPosition) === 'undefined' || dockingPosition === null || dockingPosition < 0)
                //insert the toolbox code (from which a position function can be constructed) into dockedToolboxPanes array 
                dockedToolboxPanes.splice(toolboxPosition, 0, toolboxName);
            else {
                //move the toolbox code in dockedToolboxPanes from original position to docking position
                dockedToolboxPanes.splice(dockingPosition, 0, toolboxName);
                
                if (toolboxPosition > -1 && toolboxPosition > dockingPosition) 
                    toolboxPosition += 1;

                if (toolboxPosition >= 0) dockedToolboxPanes.splice(toolboxPosition, 1);
                }
            
            }
        };   
        
    Utils.checkDocking = function (args) {
        
        var left = args.left, top = args.top, controlName = args.ControlName;
        var i, toolHeightFunction, toolPosition = Utils.getPageTopPosition();
        var position, toolCode;
        
        for (i=-1; i<dockedToolboxPanes.length; i++) {
            try {
                if (i >= 0) {
                    position = ControlFunctionLookup.ControlNames.indexOf(dockedToolboxPanes[i]);
                    if (position < 0) continue;
                    toolCode = ControlFunctionLookup.ToolCodes[position];

                    toolHeightFunction = eval("caliper." + toolCode + "." + TOOLBOXHEIGHTFUNCTIONSUFFIX);
                    if (toolHeightFunction)
                       toolPosition = toolPosition + toolHeightFunction.apply(this);
                    }
                       
                if (left <= LEFTDOCKINGSTRIPE && top > toolPosition - DOCKINGTOLERANCE && top < toolPosition + DOCKINGTOLERANCE) {
                    //this toolbox is about to dock behind the i-th item in dockedToolboxPanes
                    Utils.dockToolbox(controlName, i+1);
                    dockedToolboxPanePositions = {}; //clear old position table
                    jQuery("div.listener").trigger("MSG_updateToolboxPosition");
                    return true;
                    }    
                
                } catch (err) {
                   return false;
                }
            }
        
        undock_toolbox(controlName);
        return false;
        };

    Utils.isDocked = function (toolboxName) {
        var position = dockedToolboxPanes.indexOf(toolboxName);
        return position < 0 ? false: true;
            
        };

    undock_toolbox = function(toolboxName) {
        var toolboxPosition;

        if (toolboxName) {
            toolboxPosition = dockedToolboxPanes.indexOf(toolboxName);
            if (toolboxPosition < 0) return;
            
            dockedToolboxPanes.splice(toolboxPosition, 1);
            dockedToolboxPanePositions = {}; //clear old position table
            jQuery("div.listener").trigger("MSG_updateToolboxPosition");
            }
        };   

    
    /**
    * get y position of a control pane
    * control positions are calculated according to the order they are placed in dockedToolboxPanes
    **/
    Utils.getControlPosition = function(controlName) {
        var height = Utils.getPageTopPosition();
        var i, toolCode, control_name, toolHeightFunction, top;
        var toolHeight=0;
        var position;
        
        position = ControlFunctionLookup.ControlNames.indexOf(controlName);
        if (position < 0) return;

        for (i=0; i<dockedToolboxPanes.length; i++) {
            control_name = dockedToolboxPanes[i];
            position = ControlFunctionLookup.ControlNames.indexOf(control_name);
            if (position < 0) continue;
            
            toolCode = ControlFunctionLookup.ToolCodes[position];
            toolHeightFunction = eval("caliper." + toolCode + "." + TOOLBOXHEIGHTFUNCTIONSUFFIX);
            if (toolHeightFunction) {
                toolHeight = toolHeightFunction.apply(this);
                eval("dockedToolboxPanePositions." + control_name + " = height;");
                height += toolHeight;
                }
            }

        var position = eval("dockedToolboxPanePositions." + controlName);
        return position;
        };
            
    /**
    * Hide toolbox and display the minimize icon at the bottom of browser
    *  
    * Parameters
    *  toolboxID:   ID of the toolbox you want to hide
    *  iconPath:    Path to the minimize icon image, i.e. graphics/iconSelect.png
    *  iconPrompt:  Balloon help prompt of the icon image
    *  onMinimizeFunction:  Additional function to call when the toolbox is turning into minimized. Optional.
    *  onIconClickFunction: Additional function to call when the icon is clicked and the toolbox is turning into normal. Optional.
    *  
    * Ruturn
    *  True if runs successfully, false otherwise.
    **/
    Utils.hideToolbox = function(args) {
        var toolboxID = args.toolboxID;
        var minIcon = args.iconPath;
        var iconPrompt = args.iconPrompt;
        var callbackFunction = args.onMinimizeFunction;
        var onIconClickFunction = args.onIconClickFunction;
        var testObj,i;
        var iconIndex = -1;
        var toolboxObj,iconObj;
        
        if (typeof(toolboxID) === 'undefined' || toolboxID === null || typeof(minIcon) === 'undefined' || minIcon === null)
            return false;
        
        for (i = 0; i < minIconPanes.length; i++) {
            testObj = minIconPanes[i];
            if (testObj.toolboxID === toolboxID)
                iconIndex = i;
            }
        
        if (iconIndex < 0) {
            minIconPanes.push(args);
            iconIndex = minIconPanes.length;
            }
        else iconIndex += 1;
        
        toolboxObj = jQuery("#"+toolboxID);
        if (toolboxObj[0])  toolboxObj.css("visibility", "hidden"); 
        
        iconObj = jQuery("#MinIconContainer #icon" + iconIndex);
        if (iconObj[0]) {
            iconObj.html("<img src='"+minIcon+"' title='"+iconPrompt+"' onclick=Utils.showToolbox('"+toolboxID+"')>");
            iconObj.css("visibility", "visible");
            }
        
        if (typeof(callbackFunction) != 'undefined' && callbackFunction != null) {
             try {
                 callbackFunction.apply(this);
                } catch (err) {return false;}
            }

        jQuery("div.listener").trigger("MSG_updateToolboxPosition");
        
        return true;
        };


    /**
    * Show toolbox and remove its minimize icon 
    **/
    Utils.showToolbox = function(toolboxID) {
        var testObj,i;
        var iconIndex = -1;
        var toolboxObj,iconObj;
        var onIconClickFunction;
        
        if (typeof(toolboxID) === 'undefined' || toolboxID === null)
            return false;
        
        for (i = 0; i < minIconPanes.length; i++) {
            testObj = minIconPanes[i];
            if (testObj.toolboxID === toolboxID) {
                iconIndex = i;
                break;
                }
            }
        
        if (iconIndex >= 0) {
            onIconClickFunction = testObj.onIconClickFunction;
            iconIndex += 1;
            
            iconObj = jQuery("#MinIconContainer #icon" + iconIndex);
            if (iconObj[0]) {
                iconObj.html("");
                iconObj.css("visibility", "hidden");
                }
            }
            
        toolboxObj = jQuery("#"+toolboxID);
        if (toolboxObj[0])  toolboxObj.css("visibility", "visible"); 
        
        
        if (typeof(onIconClickFunction) != 'undefined' && onIconClickFunction != null) {
             try {
                 onIconClickFunction.apply(this);
                } catch (err) {return false;}
            }
        
        jQuery("div.listener").trigger("MSG_updateToolboxPosition");
        
        return true;
        };

    Utils.addJavascript = function(jsname) {
        var th = document.getElementsByTagName('HEAD')[0];
        var s = document.createElement('script');
        s.setAttribute('type','text/javascript');
        s.setAttribute('src',jsname);
        th.appendChild(s);
        };

};
    
