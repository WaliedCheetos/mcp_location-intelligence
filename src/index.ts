#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import fetch from "node-fetch";
import { configgg } from "./resources/common/config/config.js";
import {
    Tool,
    CallToolRequestSchema,
    ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { number } from "zod/v4";
import { text } from "stream/consumers";



//#region app level config

const _appConfig = {
    HEREPlatform: {
        credentials: {
            apikey: configgg.HEREPlatform.credentials.apikey,
        },
        endpoints: {
            geocoding_gs7: configgg.HEREPlatform.endpoints.geocoding_gs7,
            reversegeocoding_gs7: configgg.HEREPlatform.endpoints.reversegeocoding_gs7,
            routing_v8: configgg.HEREPlatform.endpoints.routing_v8,
            discover_gs7: configgg.HEREPlatform.endpoints.discover_gs7,
            traffic_incidents_v7: configgg.HEREPlatform.endpoints.traffic_incidents_v7,
            map_image_v3: configgg.HEREPlatform.endpoints.map_image_v3,
            publictransit_routes_v8: configgg.HEREPlatform.endpoints.publictransit_routes_v8,
        }
    }
}

//#endregion

//#region general helper functions

//#endregion


//#region HERE Platform https://platform.here.com/

//#region Response interfaces

interface here_GeocodeResponse {
    items: Array<{
        title: string;
        id: string;
        position: {
            lat: number;
            lng: number;
        };
        address: {
            label: string;
        };
    }>;
}

interface here_ReverseGeocodeResponse {
    items: Array<{
        title: string;
        id: string;
        resultType?: string;
        position: {
            lat: number;
            lng: number;
        };
        address: {
            label: string;
        };
    }>;
}

interface here_ReverseGeocodeWithSpeedLimitResponse {
    items: Array<{
        title: string;
        id: string;
        resultType?: string;
        position: {
            lat: number;
            lng: number;
        };
        address: {
            label: string;
        };
        navigationAttributes: {
            speedLimits: Array<{
                maxSpeed: number;
                direction: string;
                speedUnit: string;
                source: string;
            }>
        }
    }>;
}

interface here_ABRoutingResponse {
    routes: Array<{
        sections: Array<{
            summary: {
                duration: number;
                length: number;
            };
            actions: Array<{
                instruction: string;
            }>;
            polyline: string;
        }>;
    }>;
}

interface here_PTRoutingResponse {
    routes: Array<{
        sections: Array<{
            id: string;
            type: string;
            travelSummary: {
                duration: number;
                length: number;
            };
            departure: {
                time: Date;
                place: {
                    name: string;
                    type: string;
                    location: {
                        lat: number;
                        lng: number;
                    };
                    id: string;
                    code: string;
                };
            };
            arrival: {
                time: Date;
                place: {
                    name: string;
                    type: string;
                    location: {
                        lat: number;
                        lng: number;
                    };
                    id: string;
                    code: string;
                };
            };
            transport: {
                mode: string;
                name: string;
                category: string;
                color: string;
                textColor: string;
                headsign: string;
                shortName: string;
            };
            intermediateStops: Array<{
                departure: {
                    time: Date,
                    place: {
                        name: string;
                        type: string;
                        location: {
                            lat: number;
                            lng: number;
                        },
                        id: string;
                        code: string;
                    }
                }
            }>;
            agency: {
                id: string;
                name: string;
                website: string;
            };
        }>;
    }>;
}

interface here_DiscoverPlacesResponse {
    items: Array<{
        title: string;
        address: {
            label: string;
        };
        position: {
            lat: number;
            lng: number;
        };
        categories?: Array<{
            name: string;
        }>;
    }>;
}

interface here_TrafficIncidentsResponse {
    sourceUpdated: string;
    results: Array<{
        location: {
            length: number;
        };
        incidentDetails: {
            description: string;
            startTime: string;
            endTime: string;
            criticality: string;
            type: string;
        };
    }>;
}

//#endregion

//#region mcp server tools

// Tool definitions

const here_GEOCODE_TOOL: Tool = {
    name: "here_platform_geocode",
    description: "Convert a free text address into coordinates via HERE Platform direct geocoding service",
    inputSchema: {
        type: "object",
        properties: {
            address: {
                type: "string",
                description: "The free text address to geocode",
            },
        },
        required: ["address"],
    },
};

const here_REVERSE_GEOCODE_TOOL: Tool = {
    name: "here_platform_reverse_geocode",
    description: "Convert coordinates into an address via HERE Platform reverse geocoding service",
    inputSchema: {
        type: "object",
        properties: {
            latitude: {
                type: "number",
                description: "Latitude coordinate",
            },
            longitude: {
                type: "number",
                description: "Longitude coordinate",
            },
        },
        required: ["latitude", "longitude"],
    },
};

const here_REVERSE_GEOCODE_WITH_SPEEDLIMIT_TOOL: Tool = {
    name: "here_platform_reverse_geocode_with_speed_limit",
    description: "Convert a given GPS observation coordinates, and bearing values into a street address, and speed limit via HERE Platform reverse geocoding service",
    inputSchema: {
        type: "object",
        properties: {
            latitude: {
                type: "number",
                description: "Latitude coordinate",
            },
            longitude: {
                type: "number",
                description: "Longitude coordinate",
            },
            bearing: {
                type: "number",
                description: "bearing value",
            },
        },
        required: ["latitude", "longitude", "bearing"],
    },
};

const here_AB_ROUTING_TOOL: Tool = {
    name: "here_platform_ab_routing",
    description: "Get routes information between two points via HERE Platform AB Routing service",
    inputSchema: {
        type: "object",
        properties: {
            origin: {
                type: "string",
                description: "Starting point coordinates in 'latitude,longitude' format",
            },
            destination: {
                type: "string",
                description: "Ending point coordinates in 'latitude,longitude' format",
            },
            transportMode: {
                type: "string",
                description: "Mode of transport (car, pedestrian, bicycle, etc.)",
                enum: ["car", "pedestrian", "bicycle", "truck", "scooter", "bus", "taxi"],
            },
        },
        required: ["origin", "destination", "transportMode"],
    },
};

const here_PT_ROUTING_TOOL: Tool = {
    name: "here_platform_pt_routing",
    description: "Get public transit routes based on WGS-84 compliant start and end points, including requesting public transit routes making use of all available transit types in a given city or metropolitan area via HERE Platform Public Transit service",
    inputSchema: {
        type: "object",
        properties: {
            origin: {
                type: "string",
                description: "Starting point coordinates in 'latitude,longitude' format",
            },
            destination: {
                type: "string",
                description: "Ending point coordinates in 'latitude,longitude' format",
            },
            // alternatives:{
            //     type:number,
            //     desciption: "Number of alternative routes to return aside from the optimal route. By default, alternatives=0 is assumed and only one optimal route is returned. In cases where also a pedestrian route is available it will be also returned. This may lead to two routes being returned in total (one transit route and one pedestrian route) even though only one is expected when alternatives=0 is given.",
            // },
            // departureTime: {
            //     type: "string",
            //     description: "Specifies the time of departure as defined by either date-time or full-date T partial-time in RFC 3339",
            // },
            // arrivalTime: {
            //     type: "string",
            //     description: "Specifies the time of arrival as defined by either date-time or full-date T partial-time in RFC 3339",
            // },
            // modes: {
            //     type: "string",
            //     description: "Transit mode filter used to determine which modes of transit to include in the response. By default, all supported transit modes are permitted.",
            //     enum: ["highSpeedTrain", "intercityTrain", "interRegionalTrain", "regionalTrain", "cityTrain", "bus", "ferry", "subway", "lightRail", "privateBus", "inclined", "aerial", "busRapid", "monorail", "flight"],
            // },
        },
        required: ["origin", "destination"],
    },
};

const here_DISCOVER_PLACES_TOOL: Tool = {
    name: "here_platform_discover_places",
    description: "discover places (e.g., EV CHARING STATIONS, BUS STATIONS, ...ETC.) around a location via HERE Platform discover endpoint",
    inputSchema: {
        type: "object",
        properties: {
            latitude: {
                type: "number",
                description: "Latitude of a location",
            },
            longitude: {
                type: "number",
                description: "Longitude of a location",
            },
            query: {
                type: "string",
                description: "Search query (e.g., 'ev charging stations', 'bus stops')",
            }
        },
        required: ["latitude", "longitude", "query"],
    },
};

const here_TRAFFIC_INCIDENTS_TOOL: Tool = {
    name: "here_platform_traffic_incidents",
    description: "Retrieve traffic incidents within a buffer around a location via HERE Platform real-time traffic service",
    inputSchema: {
        type: "object",
        properties: {
            center: {
                type: "string",
                description: "center coordinates in 'latitude,longitude' format",
            },
            radius: {
                type: "number",
                description: "radius in meters, default is 1 km = 1000 m",
            },
        },
        required: ["center", "radius"],
    },
};

const here_MAP_IMAGE_TOOL: Tool = {
    name: "here_platform_map_image",
    description: "Display a static map image around the given location coordinates at a given zoom level with a given style such as day, night, ...etc. via HERE Map Image v3 API",
    inputSchema: {
        type: "object",
        properties: {
            center: {
                type: "string",
                description: "center coordinates in 'latitude,longitude' format",
            },
            zoomLevel: {
                type: "number",
                description: "zoom level ranges from 0(global level) to 20(most zoomed-in level). default is 14",
            },
            style: {
                type: "string",
                description: "style of the map, default is 'explore.day'. 'day' is the light scheme, while " +
                    "'night' is the dark scheme. The 'lite' variant educes emphasis on intricate road details " +
                    "making it easier to overlay additional information or custom layers onto the map. The " +
                    "'logistics' variant is optimized for logistics and transportation applications. The 'topo' " +
                    "variant is optimized for topographic maps, which are useful for displaying elevation data " +
                    "and other topographic features. The 'satellite.day' is a style displying satellite imagery" +
                    " without labels",
                enum: [
                    "explore.day",
                    "explore.night",
                    "explore.satellite.day",
                    "lite.day",
                    "lite.night",
                    "lite.satellite.day",
                    "logistics.day",
                    "logistics.night",
                    "logistics.satellite.day",
                    "satellite.day",
                    "topo.day",
                    "topo.night"],
            }
        },
        required: ["center", "zoomLevel", "style"],
    },
};

const LOCATION_INTELLIGENCE_TOOLS = [
    here_GEOCODE_TOOL,
    here_REVERSE_GEOCODE_TOOL,
    here_REVERSE_GEOCODE_WITH_SPEEDLIMIT_TOOL,
    here_AB_ROUTING_TOOL,
    here_PT_ROUTING_TOOL,
    here_DISCOVER_PLACES_TOOL,
    here_TRAFFIC_INCIDENTS_TOOL,
    here_MAP_IMAGE_TOOL,
] as const;

//#endregion

//#region mcp service handlers

async function here_handleGeocode(address: string) {
    const url = new URL(_appConfig.HEREPlatform.endpoints.geocoding_gs7);
    url.searchParams.append("q", address);
    url.searchParams.append("apiKey", _appConfig.HEREPlatform.credentials.apikey);

    const response = await fetch(url.toString());
    const data = (await response.json()) as here_GeocodeResponse;

    if (!data.items || data.items.length === 0) {
        return {
            content: [
                {
                    type: "text",
                    text: `HERE Platform Geocoding failed: No results found`,
                },
            ],
            isError: true,
        };
    }

    return {
        content: [
            {
                type: "text",
                text: JSON.stringify(
                    {
                        location: data.items[0].position,
                        address: data.items[0].address.label,
                        id: data.items[0].id,
                    },
                    null,
                    2
                ),
            },
        ],
        isError: false,
    };
}

async function here_handleReverseGeocode(latitude: number, longitude: number) {
    const url = new URL(_appConfig.HEREPlatform.endpoints.reversegeocoding_gs7);
    url.searchParams.append("at", `${latitude},${longitude}`);
    url.searchParams.append("apiKey", _appConfig.HEREPlatform.credentials.apikey);

    const response = await fetch(url.toString());
    const data = (await response.json()) as here_ReverseGeocodeResponse;

    if (!data.items || data.items.length === 0) {
        return {
            content: [
                {
                    type: "text",
                    text: `HERE Platform Reverse Geocoding failed: No results found`,
                },
            ],
            isError: true,
        };
    }

    return {
        content: [
            {
                type: "text",
                text: JSON.stringify(
                    {
                        address: data.items[0].address.label,
                        position: data.items[0].position,
                        id: data.items[0].id,
                        type: data.items[0].resultType,
                    },
                    null,
                    2
                ),
            },
        ],
        isError: false,
    };
}

async function here_handleReverseGeocodeWithSpeedLimit(latitude: number, longitude: number, bearing: number) {
    const url = new URL(_appConfig.HEREPlatform.endpoints.reversegeocoding_gs7);
    url.searchParams.append("at", `${latitude},${longitude}`);
    url.searchParams.append("bearing", `${bearing}`);
    url.searchParams.append("showNavAttributes", `speedLimits`);
    url.searchParams.append("with", `unnamedStreets`);
    url.searchParams.append("apiKey", _appConfig.HEREPlatform.credentials.apikey);

    const response = await fetch(url.toString());
    const data = (await response.json()) as here_ReverseGeocodeWithSpeedLimitResponse;

    if (!data.items || data.items.length === 0) {
        return {
            content: [
                {
                    type: "text",
                    text: `HERE Platform Reverse Geocoding failed: No results found`,
                },
            ],
            isError: true,
        };
    }
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify(
                    {
                        address: data.items[0].address.label,
                        position: data.items[0].position,
                        id: data.items[0].id,
                        type: data.items[0].resultType,
                        // speedlimit: `${data.items[0].navigationAttributes.speedLimits[0].maxSpeed} ${data.items[0].navigationAttributes.speedLimits[0].speedUnit} in the ${data.items[0].navigationAttributes.speedLimits[0].direction} direction`
                        speedlimit: data.items[0].navigationAttributes.speedLimits.map((item: any) => ({
                            speed: item.maxSpeed,
                            direction: item.direction,
                            unit: item.speedUnit,
                            source: item.speedUnit,
                        })),
                    },
                    null,
                    2
                ),
            },
        ],
        isError: false,
    };
}

async function here_handleABRouting(origin: string, destination: string, transportMode: string) {
    const url = new URL(_appConfig.HEREPlatform.endpoints.routing_v8);
    url.searchParams.append("origin", origin);
    url.searchParams.append("destination", destination);
    url.searchParams.append("transportMode", transportMode);
    url.searchParams.append("return", "summary,polyline,actions,instructions");
    url.searchParams.append("apiKey", _appConfig.HEREPlatform.credentials.apikey);

    const response = await fetch(url.toString());
    const data = await response.json() as here_ABRoutingResponse;

    if (!data.routes || data.routes.length === 0) {
        return {
            content: [
                {
                    type: "text",
                    text: `HERE Platform Routing failed: No routes found`,
                },
            ],
            isError: true,
        };
    }

    const route = data.routes[0];
    //   const polyline = decode(route.sections[0].polyline).polyline;
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify(
                    {
                        summary: route.sections[0].summary,
                        // polyline: polyline.map((point) => [
                        //   parseFloat(point[0].toFixed(5)),
                        //   parseFloat(point[1].toFixed(5)),
                        // ]),
                        actions: route.sections[0].actions,
                    },
                    null,
                    0
                ),
            },
        ],
        isError: false,
    };
}

async function here_handlePTRouting(origin: string, destination: string) {
    const url = new URL(_appConfig.HEREPlatform.endpoints.publictransit_routes_v8);
    url.searchParams.append("origin", origin);
    url.searchParams.append("destination", destination);
    url.searchParams.append("return", "intermediate,fares,bookingLinks,travelSummary,incidents");
    url.searchParams.append("apiKey", _appConfig.HEREPlatform.credentials.apikey);

    const response = await fetch(url.toString());
    const data = await response.json() as here_PTRoutingResponse;

    if (!data.routes || data.routes.length === 0) {
        return {
            content: [
                {
                    type: "text",
                    text: `HERE Platform Public Transit Routing failed: No public transit routes found`,
                },
            ],
            isError: true,
        };
    }

    // const route = data.routes[0];
    // const polyline = decode(route.sections[0].polyline).polyline;


    return {
        content: [{
            type: "text",
            text: JSON.stringify({
                routes: data.routes.map((route) => ({
                    section: route.sections.map((section) => ({
                        id: section.id,
                        type: section.type,
                        travelSummary: {
                            duration: section.travelSummary.duration,
                            length: section.travelSummary.length
                        },
                        departure: {
                            time: section.departure.time,
                            place: {
                                name: section.departure.place?.name,
                                type: section.departure.place.type,
                                location: {
                                    lat: section.departure.place.location.lat,
                                    lng: section.departure.place.location.lng
                                },
                                id: section.departure.place?.id,
                                code: section.departure.place?.code
                            }
                        },
                        arrival: {
                            time: section.departure.time,
                            place: {
                                name: section.arrival.place?.name,
                                type: section.arrival.place.type,
                                location: {
                                    lat: section.departure.place.location.lat,
                                    lng: section.departure.place.location.lng
                                },
                                id: section.departure.place?.id,
                                code: section.departure.place?.code
                            }
                        },
                        transport: {
                            mode: section.transport.mode,
                            name: section.transport?.name,
                            category: section.transport?.category,
                            color: section.transport?.color,
                            textColor: section.transport?.textColor,
                            headsign: section.transport?.headsign,
                            shortName: section.transport?.shortName
                        },
                        intermediateStops: section?.intermediateStops?.map((intermediateStop) => ({
                            departure: {
                                time: intermediateStop.departure.time,
                                place: {
                                    name: intermediateStop.departure.place.name,
                                    type: intermediateStop.departure.place.type,
                                    location: {
                                        lat: intermediateStop.departure.place.location.lat,
                                        lng: intermediateStop.departure.place.location.lng
                                    },
                                    id: intermediateStop.departure.place.id,
                                    code: intermediateStop.departure.place.code
                                }
                            }
                        })),
                        agency: {
                            id: section?.agency?.id,
                            name: section?.agency?.name,
                            website: section?.agency?.website
                        }
                    }))
                }))
            }, null, 2)
        }],
        isError: false
    };
    
}

async function here_handleDiscoverPlaces(latitude: number, longitude: number, query: string) {
    const url = new URL(_appConfig.HEREPlatform.endpoints.discover_gs7);
    url.searchParams.append("at", `${latitude},${longitude}`);
    url.searchParams.append("q", query);
    url.searchParams.append("apiKey", _appConfig.HEREPlatform.credentials.apikey);

    const response = await fetch(url.toString());
    const data = await response.json() as here_DiscoverPlacesResponse;

    if (!data.items || data.items.length === 0) {
        return {
            content: [
                {
                    type: "text",
                    text: `HERE Platform discover places endpoint failed: no places found for query: ${query}`,
                },
            ],
            isError: true,
        };
    }

    return {
        content: [
            {
                type: "text",
                text: JSON.stringify(
                    data.items.map((item: any) => ({
                        name: item.title,
                        address: item.address.label,
                        position: item.position,
                        category: item.categories?.[0]?.name || "Unknown",
                    })),
                    null,
                    2
                ),
            },
        ],
        isError: false,
    };
}

async function here_handleTrafficIncidents(center: string, radius: number) {
    const url = new URL(_appConfig.HEREPlatform.endpoints.traffic_incidents_v7);
    url.searchParams.append("in", "circle:" + center + ";r=" + radius);
    url.searchParams.append("locationReferencing", "none");
    url.searchParams.append("apiKey", _appConfig.HEREPlatform.credentials.apikey);

    const response = await fetch(url.toString());
    const data = await response.json() as here_TrafficIncidentsResponse;

    if (!data.results || data.results.length === 0) {
        return {
            content: [
                {
                    type: "text",
                    text: `HERE Platform traffic incidents endpoint failed: no incidents found in the radius of ${radius} meters around ${center}`,
                },
            ],
            isError: true,
        };
    }

    return {
        content: [
            {
                type: "text",
                text: JSON.stringify(
                    data.results.slice(0, 10).map((result: any) => ({
                        description: result.incidentDetails.description,
                        startTime: result.incidentDetails.startTime,
                        endTime: result.incidentDetails.endTime,
                        type: result.incidentDetails.type,
                        criticality: result.incidentDetails.criticality,
                    })),
                    null,
                    0
                ),
            },
        ],
        isError: false,
    };

    // Debugging raw response
    /*
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(await response.json(), null, 2),
        },
      ],
      isError: false,
    };
    */
}

async function here_handleMapImage(center: string, zoomLevel: number, style: string) {
    // Strip spaces inside the lat/lon coordinates
    center = center.replace(/\s+/g, "");
    const url = `${_appConfig.HEREPlatform.endpoints.map_image_v3}/center:${center};zoom=${zoomLevel}/480x370/png8?apikey=${_appConfig.HEREPlatform.credentials.apikey}&style=${style}`;

    // Get the response and encode it as a base64 string
    const response = await fetch(url);
    const imageBuffer = await response.arrayBuffer();
    const base64Image = Buffer.from(imageBuffer).toString("base64");

    return {
        content: [
            {
                type: "image",
                data: base64Image,
                mimeType: "image/png",
            },
        ],
        isError: false,
    };
}

//#endregion

// Server setup
const server = new Server(
    {
        name: "MPCs/mcp_location-intelligence",
        version: "1.0.0",
    },
    {
        capabilities: {
            tools: {},
        },
    }
);

// Set up request handlers
server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: LOCATION_INTELLIGENCE_TOOLS,
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
    try {
        switch (request.params.name) {
            case "here_platform_geocode": {
                const { address } = request.params.arguments as { address: string };
                return await here_handleGeocode(address);
            }

            case "here_platform_reverse_geocode": {
                const { latitude, longitude } = request.params.arguments as {
                    latitude: number;
                    longitude: number;
                };
                return await here_handleReverseGeocode(latitude, longitude);
            }

            case "here_platform_reverse_geocode_with_speed_limit": {
                const { latitude, longitude, bearing } = request.params.arguments as {
                    latitude: number;
                    longitude: number;
                    bearing: number;
                };
                return await here_handleReverseGeocodeWithSpeedLimit(latitude, longitude, bearing);
            }

            case "here_platform_ab_routing": {
                const { origin, destination, transportMode } = request.params.arguments as {
                    origin: string;
                    destination: string;
                    transportMode: string;
                };
                return await here_handleABRouting(origin, destination, transportMode);
            }

            case "here_platform_pt_routing": {
                const { origin, destination } = request.params.arguments as {
                    origin: string;
                    destination: string;
                };
                return await here_handlePTRouting(origin, destination);
            }

            case "here_platform_discover_places": {
                const { latitude, longitude, query } = request.params.arguments as {
                    latitude: number;
                    longitude: number;
                    query: string;
                };
                return await here_handleDiscoverPlaces(latitude, longitude, query);
            }

            case "here_platform_traffic_incidents": {
                const { center, radius } = request.params.arguments as { center: string; radius: number };
                return await here_handleTrafficIncidents(center, radius);
            }

            case "here_platform_map_image": {
                const { center, zoomLevel, style } = request.params.arguments as { center: string; zoomLevel: number; style: string };
                return await here_handleMapImage(center, zoomLevel, style);
            }

            default:
                return {
                    content: [
                        {
                            type: "text",
                            text: `Unknown tool: ${request.params.name}`,
                        },
                    ],
                    isError: true,
                };
        }
    } catch (error) {
        return {
            content: [
                {
                    type: "text",
                    text: `Error: ${error instanceof Error ? error.message : String(error)}`,
                },
            ],
            isError: true,
        };
    }
});

async function runServer() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("location intelligence MCP Server running on stdio");
}

runServer().catch((error) => {
    console.error("Fatal error running server:", error);
    process.exit(1);
});