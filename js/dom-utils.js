/* dom-utils.js
	Utility functions for common DOM operations
	Replaces jQuery functionality with vanilla JavaScript
*/

// Utility object for common DOM operations
var DOMUtils = {
    
    // Get element by ID
    get: function(id) {
        return document.getElementById(id);
    },
    
    // Get elements by class name
    getByClass: function(className) {
        return document.getElementsByClassName(className);
    },
    
    // Get elements by selector
    query: function(selector) {
        return document.querySelector(selector);
    },
    
    // Get all elements by selector
    queryAll: function(selector) {
        return document.querySelectorAll(selector);
    },
    
    // Show element
    show: function(element) {
        if (typeof element === 'string') {
            element = this.get(element);
        }
        if (element) {
            element.style.display = 'block';
        }
    },
    
    // Hide element
    hide: function(element) {
        if (typeof element === 'string') {
            element = this.get(element);
        }
        if (element) {
            element.style.display = 'none';
        }
    },
    
    // Toggle element visibility
    toggle: function(element) {
        if (typeof element === 'string') {
            element = this.get(element);
        }
        if (element) {
            element.style.display = element.style.display === 'none' ? 'block' : 'none';
        }
    },
    
    // Add class to element
    addClass: function(element, className) {
        if (typeof element === 'string') {
            element = this.get(element);
        }
        if (element) {
            element.classList.add(className);
        }
    },
    
    // Remove class from element
    removeClass: function(element, className) {
        if (typeof element === 'string') {
            element = this.get(element);
        }
        if (element) {
            element.classList.remove(className);
        }
    },
    
    // Toggle class on element
    toggleClass: function(element, className) {
        if (typeof element === 'string') {
            element = this.get(element);
        }
        if (element) {
            element.classList.toggle(className);
        }
    },
    
    // Set element content
    html: function(element, content) {
        if (typeof element === 'string') {
            element = this.get(element);
        }
        if (element) {
            element.innerHTML = content;
        }
    },
    
    // Get element content
    getHtml: function(element) {
        if (typeof element === 'string') {
            element = this.get(element);
        }
        if (element) {
            return element.innerHTML;
        }
        return '';
    },
    
    // Set element value
    val: function(element, value) {
        if (typeof element === 'string') {
            element = this.get(element);
        }
        if (element) {
            if (value !== undefined) {
                element.value = value;
            } else {
                return element.value;
            }
        }
    },
    
    // Set element text content
    text: function(element, content) {
        if (typeof element === 'string') {
            element = this.get(element);
        }
        if (element) {
            if (content !== undefined) {
                element.textContent = content;
            } else {
                return element.textContent;
            }
        }
    },
    
    // Add event listener
    on: function(element, event, handler) {
        if (typeof element === 'string') {
            element = this.get(element);
        }
        if (element) {
            element.addEventListener(event, handler);
        }
    },
    
    // Remove event listener
    off: function(element, event, handler) {
        if (typeof element === 'string') {
            element = this.get(element);
        }
        if (element) {
            element.removeEventListener(event, handler);
        }
    },
    
    // Set CSS style
    css: function(element, property, value) {
        if (typeof element === 'string') {
            element = this.get(element);
        }
        if (element) {
            if (typeof property === 'object') {
                // Set multiple properties
                for (var prop in property) {
                    element.style[prop] = property[prop];
                }
            } else {
                element.style[property] = value;
            }
        }
    },
    
    // Get CSS style
    getCss: function(element, property) {
        if (typeof element === 'string') {
            element = this.get(element);
        }
        if (element) {
            return window.getComputedStyle(element)[property];
        }
    },
    
    // Create element
    create: function(tagName, attributes, content) {
        var element = document.createElement(tagName);
        
        if (attributes) {
            for (var attr in attributes) {
                if (attr === 'className') {
                    element.className = attributes[attr];
                } else if (attr === 'innerHTML') {
                    element.innerHTML = attributes[attr];
                } else {
                    element.setAttribute(attr, attributes[attr]);
                }
            }
        }
        
        if (content) {
            element.innerHTML = content;
        }
        
        return element;
    },
    
    // Append child
    append: function(parent, child) {
        if (typeof parent === 'string') {
            parent = this.get(parent);
        }
        if (parent && child) {
            parent.appendChild(child);
        }
    },
    
    // Remove element
    remove: function(element) {
        if (typeof element === 'string') {
            element = this.get(element);
        }
        if (element && element.parentNode) {
            element.parentNode.removeChild(element);
        }
    },
    
    // Check if element exists
    exists: function(element) {
        if (typeof element === 'string') {
            element = this.get(element);
        }
        return element !== null;
    }
};

// AJAX utility functions
var AJAXUtils = {
    
    // GET request
    get: function(url, callback, errorCallback) {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', url, true);
        xhr.onreadystatechange = function() {
            if (xhr.readyState === 4) {
                if (xhr.status === 200) {
                    if (callback) callback(xhr.responseText, xhr);
                } else {
                    if (errorCallback) errorCallback(xhr.status, xhr);
                }
            }
        };
        xhr.send();
    },
    
    // POST request
    post: function(url, data, callback, errorCallback) {
        var xhr = new XMLHttpRequest();
        xhr.open('POST', url, true);
        xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
        xhr.onreadystatechange = function() {
            if (xhr.readyState === 4) {
                if (xhr.status === 200) {
                    if (callback) callback(xhr.responseText, xhr);
                } else {
                    if (errorCallback) errorCallback(xhr.status, xhr);
                }
            }
        };
        xhr.send(data);
    },
    
    // POST with JSON
    postJSON: function(url, data, callback, errorCallback) {
        var xhr = new XMLHttpRequest();
        xhr.open('POST', url, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.onreadystatechange = function() {
            if (xhr.readyState === 4) {
                if (xhr.status === 200) {
                    if (callback) callback(xhr.responseText, xhr);
                } else {
                    if (errorCallback) errorCallback(xhr.status, xhr);
                }
            }
        };
        xhr.send(JSON.stringify(data));
    }
};

// Form utility functions
var FormUtils = {
    
    // Serialize form data
    serialize: function(form) {
        if (typeof form === 'string') {
            form = DOMUtils.get(form);
        }
        if (!form) return '';
        
        var formData = new FormData(form);
        var params = [];
        
        for (var pair of formData.entries()) {
            params.push(encodeURIComponent(pair[0]) + '=' + encodeURIComponent(pair[1]));
        }
        
        return params.join('&');
    },
    
    // Get form data as object
    getData: function(form) {
        if (typeof form === 'string') {
            form = DOMUtils.get(form);
        }
        if (!form) return {};
        
        var formData = new FormData(form);
        var data = {};
        
        for (var pair of formData.entries()) {
            data[pair[0]] = pair[1];
        }
        
        return data;
    },
    
    // Reset form
    reset: function(form) {
        if (typeof form === 'string') {
            form = DOMUtils.get(form);
        }
        if (form) {
            form.reset();
        }
    },
    
    // Submit form
    submit: function(form) {
        if (typeof form === 'string') {
            form = DOMUtils.get(form);
        }
        if (form) {
            form.submit();
        }
    }
};

// Date utility functions
var DateUtils = {
    
    // Format date for HTML date input
    formatForInput: function(date) {
        if (!date) date = new Date();
        return date.toISOString().split('T')[0];
    },
    
    // Get today's date formatted for HTML date input
    today: function() {
        return this.formatForInput(new Date());
    },
    
    // Set max date to today
    setMaxToday: function(element) {
        if (typeof element === 'string') {
            element = DOMUtils.get(element);
        }
        if (element) {
            element.type = 'date';
            element.max = this.today();
        }
    }
};

// Animation utility functions
var AnimationUtils = {
    
    // Fade in
    fadeIn: function(element, duration, callback) {
        if (typeof element === 'string') {
            element = DOMUtils.get(element);
        }
        if (!element) return;
        
        element.style.opacity = '0';
        element.style.display = 'block';
        
        var start = performance.now();
        
        function animate(time) {
            var elapsed = time - start;
            var progress = Math.min(elapsed / duration, 1);
            
            element.style.opacity = progress;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else if (callback) {
                callback();
            }
        }
        
        requestAnimationFrame(animate);
    },
    
    // Fade out
    fadeOut: function(element, duration, callback) {
        if (typeof element === 'string') {
            element = DOMUtils.get(element);
        }
        if (!element) return;
        
        var start = performance.now();
        var startOpacity = parseFloat(element.style.opacity) || 1;
        
        function animate(time) {
            var elapsed = time - start;
            var progress = Math.min(elapsed / duration, 1);
            
            element.style.opacity = startOpacity * (1 - progress);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                element.style.display = 'none';
                if (callback) callback();
            }
        }
        
        requestAnimationFrame(animate);
    }
};

// Export utilities for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        DOMUtils: DOMUtils,
        AJAXUtils: AJAXUtils,
        FormUtils: FormUtils,
        DateUtils: DateUtils,
        AnimationUtils: AnimationUtils
    };
}
