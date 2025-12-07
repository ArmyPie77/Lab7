// declare the map variable here to give it a global scope
let myMap;
let currentMapId = null;

// we might as well declare our baselayer(s) here too
const CartoDB_Positron = L.tileLayer(
	'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', 
	{
		attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
	}
);

// additional basemap without API key
const OpenTopoMap = L.tileLayer(
	'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
	{
		maxZoom: 17,
		attribution: 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)'
	}
);

//add the basemap style(s) to a JS object, to which you could also add other baselayers. This object is loaded as a basemap selector as seen further down
let baseLayers = {
	"CartoDB": CartoDB_Positron,
	"OpenTopoMap": OpenTopoMap
	//,...
};

function fetchData(url){
    // load the data asynchronously and add it to the map
    fetch(url)
        .then(function(response){
            return response.json();
        })
        .then(function(json){
            // create a Leaflet GeoJSON layer using the fetched json and add it to the map object
            L.geoJson(json, {style: styleAll, pointToLayer: generateCircles, onEachFeature: addPopups}).addTo(myMap);
        })
};

function generateCircles(feature, latlng) {
	return L.circleMarker(latlng);
}

function styleAll(feature, latlng) {
	// console.log(feature.properties.stat_ID);
	
	var styles = {dashArray:null, dashOffset:null, lineJoin:null, lineCap:null, stroke:true, color:'#333', opacity:0.9, weight:1.5, fillColor:'#fff', fillOpacity:0.6, radius:8 };

	if (feature.geometry.type == "Point") {
		if (currentMapId === "mapb") {
			// megacities: size by population, warm color
			const pop = feature.properties && Number(feature.properties.Population);
			const scaled = pop ? Math.min(20, Math.max(8, pop / 2000000)) : 10;
			styles.fillColor = 'tomato';
			styles.fillOpacity = 0.7;
			styles.radius = scaled;
		} else {
			// train stations default
			styles.fillColor = '#f4d35e';
			styles.fillOpacity = 0.6;
			styles.radius = 9;
			// if a postal code exists, highlight it in cyan
			if (feature.properties && feature.properties.postal_code) {
				styles.fillColor = 'cyan';
			}
		}
	}
	
	return styles;
}

function addPopups(feature, layer) {
	// console.log(feature);
	// console.log(layer);
	// console.log(layer._radius);
	// console.log(layer.options.fill);
	// console.log(layer.getLatLng());
	let content;
	if (currentMapId === "mapb") {
		const city = feature.properties.City || "Unnamed city";
		const pop = feature.properties.Population ? `Population: ${feature.properties.Population}` : "";
		content = `<strong>${city}</strong><br>${pop}`;
	} else {
		const name = feature.properties.stat_name || "No name";
		const code = feature.properties.postal_code ? `Postal code: ${feature.properties.postal_code}` : "";
		content = `<strong>${name}</strong><br>${code}`;
	}
	layer.bindPopup(content);
}

function initialize(){
    loadMap();
};

function loadMap(mapid){
	console.log(mapid);
	// remove any existing map before creating a new one
	try {
		myMap.remove();
	} catch(e) {
		console.log(e);
		console.log("no map to delete");
	} finally {
		let mapOptions;
		let dataUrl;

		if (mapid === "mapa") {
			mapOptions = {
				center: [46.58, -78.19],
				zoom: 5,
				maxZoom: 18,
				minZoom: 3,
				layers: CartoDB_Positron
			};
			dataUrl = "https://raw.githubusercontent.com/brubcam/GEOG-464_Lab-7/refs/heads/main/DATA/train-stations.geojson";
		} else if (mapid === "mapb") {
			mapOptions = {
				center: [20, 0],
				zoom: 2,
				maxZoom: 10,
				minZoom: 1,
				layers: CartoDB_Positron
			};
			dataUrl = "https://raw.githubusercontent.com/brubcam/GEOG-464_Lab-7/refs/heads/main/DATA/megacities.geojson";
		} else {
			console.log("No map selected");
			return;
		}
		currentMapId = mapid;

		//now reassign the map variable by actually making it a useful object, this will load your leaflet map
		myMap = L.map('mapdiv', mapOptions);

		//declare basemap selector widget
		let lcontrol = L.control.layers(baseLayers);
		//add the widget to the map
		lcontrol.addTo(myMap);

		// fetch and add the sample data for this map
		fetchData(dataUrl);
	}
};

// window.onload = initialize();

// attach dropdown handler via JS instead of inline HTML
document.addEventListener('DOMContentLoaded', function() {
	const dropdown = document.getElementById('mapdropdown');
	if (dropdown) {
		dropdown.addEventListener('change', function(event) {
			loadMap(event.target.value);
		});
	}
});
