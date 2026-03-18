//------------------------------------------------
// Library of functions for communicating with
// Porkchops REST API
//------------------------------------------------
// Function for Communicating with Framework API
xmlhttp = new XMLHttpRequest();
responseContent = '';

function apiRequest(url,params) {
	if (xmlhttp) {
		xmlhttp.open('POST',url,false);
		xmlhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
		//xmlhttp.setRequestHeader("Content-length", params.length);
		//xmlhttp.setRequestHeader("Connection", "close");
		try {
			xmlhttp.send(params);
		} catch(e) {
			alert("Error communicating with portal: "+e);
		}
		
		// Store original text for debugging
		responseContent = xmlhttp.responseText;

		// Error Handling
		if (xmlhttp.status == "500") {
			// Log error to console instead of showing alert
			console.error("Error returned from server: "+xmlhttp.status+": "+xmlhttp.responseText);
			return false;
		}

		// Useable Response
		if (xmlhttp.responseXML && xmlhttp.responseXML.childNodes && xmlhttp.responseXML.childNodes[0]) {
			// Skip Stylesheet tag if present
			if (xmlhttp.responseXML.childNodes[0].target == 'xml-stylesheet')
				return xmlhttp.responseXML.childNodes[1];
			return xmlhttp.responseXML.childNodes[0];
		}
		else {
			//alert("Invalid response: "+xmlhttp.responseText);
			return false;
		}
	}
	return false;
}

// Untested Function for Communicating with Framework API returning JSON
function apiRequestJSON(url,params) {
	if (xmlhttp) {
		xmlhttp.open('POST',url,false);
		xmlhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
		xmlhttp.setRequestHeader("Content-length", params.length);
		xmlhttp.setRequestHeader("Connection", "close");
		xmlhttp.send(params);
		alert(xmlhttp.responseXML);
		return xmlhttp.responseXML;
	}
	return false;
}

// AJAX Request Factory
function FactoryXMLHttpRequest() {
	if (window.XMLHttpRequest) {
		return new XMLHttpRequest();
	}
	else if (window.ActiveXObject) {
		var msxmls = new Array(
			'Msxml2.XMLHTTP.5.0',
			'Msxml2.XMLHTTP.4.0',
			'Msxml2.XMLHTTP.3.0',
			'Msxml2.XMLHTTP',
			'Microsoft.XMLHTTP');
		for (var i = 0; i< msxmls.length; i++) {
			try {
				return new ActiveXObject(msxmls[i]);
			} catch (e) {}
		}
	}
	throw new Error("Could not instatiate XMLHttpRequest");
}

// XMLParse Class
XMLParse = new function()
{
	// Takes an array of XML items, transforms into an array of JS objects
	// Call it like this: res = XMLParse.xml2ObjArray(xml, 'Item'); 
	this.xml2ObjArray = function(xmlDocElem, tagItemName)
	{
		var self = XMLParse;
		var xmlElemArray = new Array;
		var xmlElemRow;
		var objArray = [];
	
		// Rows returned
		if (xmlDocElem.hasChildNodes())
		{
			xmlElemArray = xmlDocElem.getElementsByTagName(tagItemName);
			xmlElemRow = xmlElemArray[0];
			// Create array of objects and set properties
			for (var j = 0; j < xmlElemArray.length; j++) {
				xmlElemRow = xmlElemArray[j];
				objArray[j] = self.xmlElem2Obj(xmlElemArray[j]);
			}
		}
		return objArray;
	};
		
	// Transforms an XML element into a JS object
	this.xmlElem2Obj = function(xmlElem)
	{
		var self = XMLParse;
		var ret = new Object();
		self.setPropertiesRecursive(ret, xmlElem);
		return ret;
	};

	this.showObject = function(xml) {
		return (new XMLSerializer()).serializeToString(xml);
	}

	this.setPropertiesRecursive = function(obj, node, forceArray)
	{
		var self = XMLParse;
		if (node.childNodes.length > 0)
		{
			for (var i = 0; i < node.childNodes.length; i++)
			{
				if (node.childNodes[i].nodeType == 1 && node.childNodes[i].firstChild)
				{
					// If node has only one child
					// set the obj property to the value of the node
					if ((forceArray != 1) && (node.childNodes[i].childNodes.length == 1))
					{
						obj[node.childNodes[i].tagName] = node.childNodes[i].firstChild.nodeValue;
					}
					// Otherwise this obj property is an array
					// Recurse to set its multiple properties
					else
					{
						obj[node.childNodes[i].tagName] = [];
						// Call recursively -- rinse and repeat
						// ==============
						self.setPropertiesRecursive(obj[node.childNodes[i].tagName], node.childNodes[i]);
					}
				}
			}
		}
	};

	this.cleanXMLObjText = function(xmlObj) {
		var self = XMLParse;
		var cleanObj = xmlObj;
		for (var prop in cleanObj) {
			cleanObj[prop] = cleanText(cleanObj[prop]);
		}
		return cleanObj;
	};

	this.cleanText = function(str) {
		var self = XMLParse;
		var ret = str;
		ret = ret.replace(/\n/g, '');
		ret = ret.replace(/\r/g, '');
		ret = ret.replace(/\'/g, "\\'");
		ret = ret.replace(/\[CDATA\[/g, '');
		ret = ret.replace(/\]]/g, '');
		return ret;
	};

	this.rendered2Source = function(str) {
		var self = XMLParse;
		// =============
		// Convert string of markup into format which will display
		// markup in the browser instead of rendering it
		// =============
		var proc = str;    
		proc = proc.replace(/</g, '&lt;');
		proc = proc.replace(/>/g, '&gt;');
		return '<pre>' + proc + '</pre>';
	};
}
// Close the .constructor loophole
XMLParse.constructor = null;

// sprintf function for JavaScript
function sprintf ()	{
	var i = 0, a, f = arguments[i++], o = [], m, p, c, x;
	while (f) {
		if (m = /^[^\x25]+/.exec(f)) o.push(m[0]);
		else if (m = /^\x25{2}/.exec(f)) o.push('%');
		else if (m = /^\x25(?:(\d+)\$)?(\+)?(0|'[^$])?(-)?(\d+)?(?:\.(\d+))?([b-fosuxX])/.exec(f)) {
			if (((a = arguments[m[1] || i++]) == null) || (a == undefined)) throw("Too few arguments.");
			if (/[^s]/.test(m[7]) && (typeof(a) != 'number'))
				throw("Expecting number but found " + typeof(a));

			switch (m[7]) {
				case 'b': a = a.toString(2); break;
				case 'c': a = String.fromCharCode(a); break;
				case 'd': a = parseInt(a); break;
				case 'e': a = m[6] ? a.toExponential(m[6]) : a.toExponential(); break;
				case 'f': a = m[6] ? parseFloat(a).toFixed(m[6]) : parseFloat(a); break;
				case 'o': a = a.toString(8); break;
				case 's': a = ((a = String(a)) && m[6] ? a.substring(0, m[6]) : a); break;
				case 'u': a = Math.abs(a); break;
				case 'x': a = a.toString(16); break;
				case 'X': a = a.toString(16).toUpperCase(); break;
			}
			a = (/[def]/.test(m[7]) && m[2] && a > 0 ? '+' + a : a);
			c = m[3] ? m[3] == '0' ? '0' : m[3].charAt(1) : ' ';
			x = m[5] - String(a).length;
			p = m[5] ? str_repeat(c, x) : '';
			o.push(m[4] ? a + p : p + a);
		}
		else throw ("Huh ?!");
		f = f.substring(m[0].length);
	}
	return o.join('');
}
// Dependency for sprintf
function str_repeat(i, m) { for (var o = []; m > 0; o[--m] = i); return(o.join('')); }

// Human Readable Dat Format
function humanTime(time) {
	var hours = time / 3600;
	time = time % 3600;
	var minutes = time / 60;
	var seconds = time % 60;
	return sprintf("%02d:%02d:%02d",hours,minutes,seconds);
}
