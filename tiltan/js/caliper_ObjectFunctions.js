/**
 * Shallow copy of all the properties from parent object to a child object,
 * Or Extend a function object with all the mixin methods of the child object.
 * @param parent Object
 * @param child Object
 * @param options
 * @return child Object
 */
extend = function(parent,child,options) {
    // Functions, see: http://javascriptweblog.wordpress.com/2011/05/31/a-fresh-look-at-javascript-mixins/
    if (_.isFunction(child) && _.isFunction(parent)) {
        if (typeof child["class_name"] == "string") {
            parent["class_name"] = (typeof parent["class_name"] == "string") ? parent["class_name"] + "," + child["class_name"] : child["class_name"];
        }
        return child.call(parent.prototype,options);
    }
    if (_.isFunction(child) && _.isObject(parent)) {
        return child.call(parent,options);
    }
    // Object literals
    if (! typeof parent == "object") return child;
    if (! typeof child == "object") return parent;
    for (prop in parent) {
        if (parent.hasOwnProperty(prop)) {
            if (typeof child[prop] == "undefined") {
                child[prop] = parent[prop];
            } else if ((typeof parent[prop] == "object") && (typeof child[prop] == "object")) {
                child[prop] = extend(parent[prop],child[prop]);
            }
        }
    }
    return child;
}
var Base_Class = function(name) {
    this.counter = 0;
    this.name = name;
    this.log = function(message,data) {
        console.log("my name: " + this.name + ", message: " + message,data);
    };
    return this;
}
Base_Class.static_counter = 0;
Base_Class.class_name = "Base_Class";
var With_Events = function(options) {
    this.tokens = {};
    this.unsubscribe = function(message) {
        if (typeof message == "string") {
            // Unsubsribe from this message
            if (this.tokens[message]) {
                PubSub.unsubscribe(this.tokens[message]);
            }
        } else {
            // Remove all event subscriptions
            for (var name in this.tokens) {
                if (this.tokens.hasOwnProperty(name)) {
                    PubSub.unsubscribe(this.tokens[name]);
                }
            }
            this.tokens = {};
        }
        return this;
    };
    this.publish = function(message,data) {
        PubSub.publish(message,data);
        return this;
    };
    this.subscribe = function(message,handler) {
        if ((typeof message == "string") && (_.isFunction(handler))) {
            this.unsubscribe(message);
            this.tokens[message] = PubSub.subscribe(message,handler);
            return this;
        }
    };
    return this;
};
With_Events.class_name = "With_Events";
extend(Base_Class,With_Events);