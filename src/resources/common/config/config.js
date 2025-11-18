const configgg = {
    HEREPlatform:{
        credentials : {
            apikey: 'JRfBr8R0vp4q7NJXV8UOxW6MD1EShYivvHNijFGe5l8',
        },
        endpoints:{
            geocoding_gs7: 'https://geocode.search.hereapi.com/v1/geocode',
            reversegeocoding_gs7: 'https://revgeocode.search.hereapi.com/v1/revgeocode',
            routing_v8: 'https://router.hereapi.com/v8/routes',
            discover_gs7: 'https://discover.search.hereapi.com/v1/discover',
            traffic_incidents_v7: 'https://data.traffic.hereapi.com/v7/incidents',
            map_image_v3: 'https://maps.hereapi.com/mia/v3/base/mc',
            publictransit_routes_v8: 'https://transit.router.hereapi.com/v8/routes',

        }
    },
    GoogleMapsPlatform: {
         credentials : {
            apikey: null,
        },
        endpoints:{
            endpoint_001: null
        }
    }
}

export {configgg}