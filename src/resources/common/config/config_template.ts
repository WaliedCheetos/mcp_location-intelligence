const configgg = {
    HEREPlatform:{
        credentials : {
            apikey: '***',
        },
        endpoints:{
            geocoding_gs7: 'https://.search.hereapi.com/v1/geocode',
            reversegeocoding_gs7: 'https://revgeocode.search.hereapi.com/v1/revgeocode',
            routing_v8: 'https://router.hereapi.com/v8/routes',
            discover_gs7: 'https://discover.search.hereapi.com/v1/discover',
            traffic_incidents_v7: 'https://data.traffic.hereapi.com/v7/incidents',
            raster_tiles_v3: 'https://maps.hereapi.com/mia/v3/base/mc',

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