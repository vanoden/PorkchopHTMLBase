/* monitor.js
	JavaScript representation of Boston Metrics
	Web Portal Data Logger Objects.
	Copyright Boston Metrics, Inc. 2017
*/
var apiError = '';

var Item = {
    id: null,
    code: '',
    name: '',
    description: '',
    type: '',
    status: '',
    metadata: {}
};

var Organization = {
    id: null,
    name: '',
    status: ''
};

var CollectionMetadata = {
	name: '',
	commodity: ''
};

var Dashboard = {
	error: undefined,
	code: undefined,
	name: undefined,
	status: undefined,
	template: undefined,
	type: undefined,
	geocoder: undefined,
	map: undefined,
	searchBox: undefined,
	csrfToken: undefined,
	init(code) {
		if (typeof(code) != 'undefined') this.code = code;
	},
	getToken() {
		var resultXML = apiRequest('/_monitor/api','method=csrfToken');
		if (apiError.length) {
			this.error = "API Error: "+apiError;
			return;
		}
		var resultObj = XMLParse.xmlElem2Obj(resultXML);
		if (resultObj.success) {
			var token = resultObj.token;
			console.log("Token: "+token);
			this.csrfToken = token;
		}
	},
	get(param) {
		// Get Info from API
		var resultXML;
		// Get Info from API
		console.log(typeof(param));
		if (typeof(param) == 'number') {
			resultXML = apiRequest('/_monitor/api','method=getDashboard&id='+param);
		}
		else {
			resultXML = apiRequest('/_monitor/api','method=getDashboard&name='+param);
		}
        if (apiError.length) {
            this.error = "API Error: "+apiError;
            return;
        }

		// Parse Response
        var resultObj = XMLParse.xmlElem2Obj(resultXML);
        if (resultObj.success) {
			dashboardObj = resultObj.dashboard;
			if (!dashboardObj) {
				this.error = "Dashboard not found";
				return null;
			}
			this.code = dashboardObj.code;
			this.name = dashboardObj.name;
			this.status = dashboardObj.status;
			this.template = dashboardObj.template;
			this.type = dashboardObj.type;
			return true;
        }
        else {
            this.error = "Error from api: ".resultObj.error;
    	    return false;
        }
	},
	getAllMetadata() {
		// Get Info from API
        var resultXML = apiRequest('/_monitor/api','method=getDashboardAllMetadata&name='+this.name);
        if (apiError.length) {
            this.error = "API Error: "+apiError;
            return;
        }

		// Parse Response
        var resultObj = XMLParse.xmlElem2Obj(resultXML);
        if (resultObj.success) {
			return XMLParse.xml2ObjArray(resultXML,'metadata');
        }
        else {
            this.error = "Error from api: ".resultObj.error;
    	    return false;
        }
	},
	getMetadata(key) {
		// Get Info from API
        var resultXML = apiRequest('/_monitor/api','method=getDashboardMetadata&name='+this.name+'&key='+key);
        if (apiError.length) {
            this.error = "API Error: "+apiError;
            return;
        }

		// Parse Response
        var resultObj = XMLParse.xmlElem2Obj(resultXML);
        if (resultObj.success) {
			return resultObj.metadata;
        }
        else {
            this.error = "Error from api: ".resultObj.error;
    	    return false;
        }
	}
}

var Collection = {
	error: '',
	code: '',
	name: '',
	status: '',
	csrfToken: '',
	organization_id: '',
	timestamp_start: 0,
	timestamp_end: 0,
	metadata: Object.create(CollectionMetadata),
	available: false,
	reload: function() {
		this.get(this.code);
	},
	getToken() {
		var resultXML = apiRequest('/_monitor/api','method=csrfToken');
		if (apiError.length) {
			this.error = "API Error: "+apiError;
			return;
		}
		var resultObj = XMLParse.xmlElem2Obj(resultXML);
		if (resultObj.success) {
			var token = resultObj.token;
			console.log("Token: "+token);
			this.csrfToken = token;
		}
	},
    get: function(code) {
		// Get Token if needed
		this.getToken();

		// Get Info from API
        var resultXML = apiRequest('/_monitor/api','method=getCollection&code='+code+'&csrfToken='+this.csrfToken);
        if (apiError.length) {
            this.error = "API Error: "+apiError;
            return;
        }

		// Parse Response
        var resultObj = XMLParse.xmlElem2Obj(resultXML);
        
        if (resultObj.success) {
			collectionObj = resultObj.collection;
			if (!collectionObj) {
				this.error = "Collection not found";
				return null;
			}
			
			this.code = collectionObj.code;
			if (typeof(collectionObj.metadata) != 'undefined') this.name = collectionObj.metadata.name;
			this.status = collectionObj.status;
			this.timestamp_start = collectionObj.timestamp_start;
			this.timestamp_end = collectionObj.timestamp_end;
			this.metadata = collectionObj.metadata;
			this.organization_id = collectionObj.organization_id;
			this.available = true;
			return true;
        }
        else {
            this.error = "Error from api: ".resultObj.error;
    	    return false;
        }
    },
    add: function() {
		// Post Data to API
        var resultXML = apiRequest('/_monitor/api','method=addCollection&status=ACTIVE&csrfToken='+this.csrfToken);
        if (apiError.length) {
            this.error = "API Error: "+apiError;
            return;
        }

		// Parse Response
        var resultObj = XMLParse.xmlElem2Obj(resultXML);
        if (resultObj.success) {
			if (typeof(resultObj.collection) === "undefined") {
				this.error = "No collection returned: "+resultObj.content;
				return;
			}
			this.code = resultObj.collection.code;
			this.status = resultObj.collection.status;
			this.timestamp_start = parseInt(resultObj.collection.timestamp_start);
			this.timestamp_end = parseInt(resultObj.collection.timestamp_end);
			this.available = true;
            return resultObj.collection;
        }
        else {
            this.error = "Error from api: ".resultObj.error;
    	    return;
        }
    },
    update: function() {
		// Post Data to API
        var resultXML = apiRequest('/_monitor/api','method=updateCollection&code='+this.code+'&status='+this.status+'&timestamp_start='+this.timestamp_start+'&timestamp_end='+this.timestamp_end+'&csrfToken='+this.csrfToken);
        if (apiError.length) {
            this.error = "API Error: "+apiError;
            return;
        }

		// Parse Response
        var resultObj = XMLParse.xmlElem2Obj(resultXML);
        if (resultObj.success) {
			return true;
        }
        else {
            this.error = "Error from api: ".resultObj.error;
    	    return false;
        }
    },
	setMetadata: function(key,value) {
		// Post Data to API
        var resultXML = apiRequest('/_monitor/api','method=setCollectionMetadata&code='+this.code+'&key='+key+'&value='+value+'&csrfToken='+this.csrfToken);
        if (apiError.length) {
            this.error = "API Error: "+apiError;
            return;
        }

		// Parse Response
        var resultObj = XMLParse.xmlElem2Obj(resultXML);
        if (resultObj.success) {
			this.metadata[key] = value;
            return true;
        }
        else {
            this.error = "Error from api: ".resultObj.error;
    	    return;
        }
	},
	getMetadata: function(key) {
		// Post Data to API
        var resultXML = apiRequest('/_monitor/api?method=getCollectionMetadata&code='+this.code+'&key='+key,'');
        if (apiError.length) {
            this.error = "API Error: "+apiError;
            return;
        }

		// Parse Response
        var resultObj = XMLParse.xmlElem2Obj(resultXML);
        if (resultObj.success) {
            return resultObj.metadata;
        }
        else {
            this.error = "Error from api: ".resultObj.error;
    	    return;
        }
	},
	addSensor: function(assetCode,sensorCode) {
		// Get Info from API
        var resultXML = apiRequest('/_monitor/api','method=addCollectionSensor&collection_code='+this.code+'&asset_code='+assetCode+'&sensor_code='+sensorCode+'&csrfToken='+this.csrfToken);
        if (apiError.length) {
            this.error = "API Error: "+apiError;
            return;
        }

		// Parse Response
        var resultObj = XMLParse.xmlElem2Obj(resultXML);
        if (resultObj.success) {
            return resultObj.sensor;
        }
        else {
            this.error = "Error from api: ".resultObj.error;
    	    return;
        }
	},
	dropSensor: function(assetCode,sensorCode) {
		// Get Info from API
        var resultXML = apiRequest('/_monitor/api','method=dropCollectionSensor&collection_code='+this.code+'&asset_code='+assetCode+'&sensor_code='+sensorCode+'&csrfToken='+this.csrfToken);
        if (apiError.length) {
            this.error = "API Error: "+apiError;
            return;
        }

		// Parse Response
        var resultObj = XMLParse.xmlElem2Obj(resultXML);
        if (resultObj.success) {
            return true;
        }
        else {
            this.error = "Error from api: ".resultObj.error;
    	    return false;
        }
	},
	getSensors: function() {
		var resultXML = apiRequest('/_monitor/api?method=findCollectionSensors&collection_code='+this.code);
		if (apiError.length) {
            this.error = "API Error: "+apiError;
            return;
        }

		// Parse Response
        var resultObj = XMLParse.xmlElem2Obj(resultXML);
        if (resultObj.success) {
			return XMLParse.xml2ObjArray(resultXML,'sensor');
        }
        else {
            this.error = "Error from api: ".resultObj.error;
    	    return;
        }
	},
	getCT: function(assetCode, sensorCode) {
		console.log('/_spectros/api','method=getCollectionCT&collection_code='+this.code+'&monitor_code='+assetCode+'&sensor_code='+sensorCode);
		var resultXML = apiRequest('/_spectros/api','method=getCollectionCT&collection_code='+this.code+'&monitor_code='+assetCode+'&sensor_code='+sensorCode);
		var resultObj = XMLParse.xmlElem2Obj(resultXML);
		if (resultObj.success) {
			return resultObj.ct;
		}
		else {
			this.error = "Error from api: ".resultObj.error;
			return;
		}
	}
}

var Field = {
	error: '',
	collection_code: null,
	key: null,
	value: null,
	csrfToken: null,
	set: function() {
		var resultXML = apiRequest('/_monitor/api?method=setCollectionMetadata&csrfToken='+this.csrfToken+'&code='+this.collection_code+'&key='+this.key+'&value='+this.value,'');
        if (apiError.length) {
            this.error = "API Error: "+apiError;
            return;
        }

		// Parse Response
        var resultObj = XMLParse.xmlElem2Obj(resultXML);
        if (resultObj.success) {
            return true;
        }
        else {
            this.error = "Error from api: ".resultObj.error;
    	    return false;
        }
	},
	get: function() {
		// Get Info from API
        var resultXML = apiRequest('/_monitor/api?method=getCollectionMetadata&code='+this.collection_code+'&key='+this.key,'');
        if (apiError.length) {
            this.error = "API Error: "+apiError;
            return;
        }

		// Parse Response
        var resultObj = XMLParse.xmlElem2Obj(resultXML);
        if (resultObj.success) {
			alert(resultObj.content);
			this.value = resultObj.metadata.value;
            return true;
        }
        else {
            this.error = "Error from api: ".resultObj.error;
    	    return false;
        }
	}
}
var Asset = {
	_endpoint: '/api/monitor',
    error: '',
	code: '',
	name: '',
	product_id: null,
	organization_id: null,
    get(param) {
		// Get Info from API
		console.log("Loading asset '"+param+"'");
		var resultXML;
		if (typeof(param) === 'number') {
			resultXML = apiRequest(this._endpoint,'method=getAsset&id='+param);
		}
		else {
			resultXML = apiRequest(this._endpoint,'method=getAsset&code='+param);
		}
        if (apiError.length) {
            this.error = "API Error: "+apiError;
            return;
        }

		// Parse Response
		console.log("Parsing Asset XML: ");
		console.log(resultXML);
        var resultObj = XMLParse.xmlElem2Obj(resultXML);
        if (resultObj.success == 1) {
			console.log(resultObj);
			this.code = resultObj.asset.code;
			this.name = resultObj.name;
			console.log("Found asset id "+resultObj.asset.code);

			this.product_id = parseInt(resultObj.asset.product_id);
			this.product = Object.create(Item);
			this.product.id = resultObj.asset.product.id;
			this.product.code = resultObj.asset.product.code;
			this.product.name = resultObj.asset.product.name;
			this.product.description = resultObj.asset.product.description;
			this.product.type = resultObj.asset.product.type;
			this.product.status = resultObj.asset.product.status;
			this.product.metadata = resultObj.asset.product.metadata;

			this.organization_id = resultObj.asset.organization_id;
			this.organization = Object.create(Organization);
			this.organization.id = resultObj.asset.organization.id;
			this.organization.name = resultObj.asset.organization.name;
			console.log(this.organization);

            return resultObj.asset;
        }
        else {
			console.log("Error returned");
            this.error = resultObj.error;
			this.code = null;
			this.product = null;
			this.organization_id = null;
			this.name = null;
    	    return;
        }
    },
	sensors() {
		var sensors = new Array();
		var resultXML = apiRequest('/_monitor/api','method=findSensors&asset_code='+this.code);
		if (apiError.length) {
			this.error = "API Error: "+apiError;
			return null;
		}
		console.log('Parsing Sensor XML for asset: '+this.code);
		console.log(resultXML);
		var resultObj = XMLParse.xmlElem2Obj(resultXML);
		if (resultObj.success) {
			listing = XMLParse.xml2ObjArray(resultXML,'sensor');
			for (var i = 0; i < listing.length; i ++) {
				console.log(listing[i]);
				sensor = Object.create(Sensor);
				sensor.id = listing[i].id;
				sensor.code = listing[i].code;
				sensor.assetCode = listing[i].asset.code;
				sensor.name = listing[i].name;
				sensor.type = listing[i].type;
				sensor.model = listing[i].model.code;
				if (typeof(listing[i].value) != 'undefined') {
					sensor.timestamp = listing[i].timestamp;
					sensor.value = listing[i].value;
				}
				sensors.push(sensor);
			}
			return sensors;
		}
		else {
			this.error = "Error from api: ".resultObj.error;
			return null;
		}
	}
}
var AssetList = {
	error: '',
	find: function(orgID) {
		var params = 'method=findAssets';
		if (orgID) params += '&organization_id='+orgID;
		var resultXML = apiRequest('/_monitor/api','method=findAssets&organization_id='+orgID);
		if (apiError.length) {
			this.error = "API Error: "+apiError;
			return null;
		}

		var resultObj = XMLParse.xmlElem2Obj(resultXML);
		if (resultObj.success) {
			return XMLParse.xml2ObjArray(resultXML,'asset');
		}
		else {
			this.error = "Error from api: ".resultObj.error;
			return null;
		}
	}
}
var Sensor = {
	error: '',
	id: '',
	assetCode: '',
	code: '',
	name: '',
	type: '',
	model: '',
	timestamp: '',
	value: '',
	units: '',
	asset: '',
	csrfToken: '',	
	getToken() {
		var resultXML = apiRequest('/_monitor/api','method=csrfToken');
		if (apiError.length) {
			this.error = "API Error: "+apiError;
			return;
		}
		var resultObj = XMLParse.xmlElem2Obj(resultXML);
		if (resultObj.success) {
			var token = resultObj.token;
			console.log("Token: "+token);
			this.csrfToken = token;
		}
	},	
	get: function(assetCode,code) {
		// Get Info from API
        var resultXML = apiRequest('/_monitor/api?method=getSensor&asset_code='+assetCode+'&code='+code,'');
        if (apiError.length) {
            this.error = "API Error: "+apiError;
            return;
        }

		// Parse Response
        var resultObj = XMLParse.xmlElem2Obj(resultXML);
        if (resultObj.success == 1) {
			this.id = resultObj.sensor.id;
			this.assetCode = assetCode;
			this.code = resultObj.sensor.code;
			this.name = resultObj.sensor.name;
			this.type = resultObj.sensor.type;
			this.model = resultObj.sensor.model;
			this.timestamp = resultObj.sensor.timestamp;
			this.value = resultObj.sensor.value;
			this.units = resultObj.sensor.model.units;
            return resultObj.sensor;
        }
        else {
            this.error = "Error from api: ".resultObj.error;
    	    return;
        }
	},
	setName: function(collectionCode,name) {
		
	    var collectionObj = Object.create(Collection);
	    collectionObj.get(collectionCode);
	
		// Get Token if needed
		this.getToken();
	
		var resultXML = apiRequest('/_monitor/api?method=updateCollectionSensor&collection_code='+collectionCode+'&asset_code='+this.assetCode+'&sensor_code='+this.code+'&name='+name+'&csrfToken='+ this.csrfToken+'&organization_id='+collectionObj.organization_id);

		if (apiError.length) {
			this.error = "API Error: "+apiError;
			return false;
		}
		// Parse Response
        var resultObj = XMLParse.xmlElem2Obj(resultXML);
        if (resultObj.success) {
            return true;
        }
        else {
            this.error = "Error from api: ".resultObj.error;
    	    return false;
        }
	}
}
var MessageList = {
	error: '',
	findForCollection: function(collection_code) {
		var uri = '/_monitor/api?method=findMessages&collection_code='+collection_code;
		var resultXML = apiRequest(uri,'');
		if (apiError.length) {
			this.error = "API Error: "+apiError;
			return;
		}

		var resultObj = XMLParse.xmlElem2Obj(resultXML);
		if (resultObj.success) {
			return XMLParse.xml2ObjArray(resultXML,'message');
		}
		else {
			this.error = "Error from api: ".resultObj.error;
			return null;
		}
	}
}
var Message = {
	error: '',
	id: '',
	asset: '',
	sensor: '',
	collection: '',
	level: '',
	date_recorded: '',
	message: ''
}
