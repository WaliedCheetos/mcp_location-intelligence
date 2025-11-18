# MCP_Location-Intelligence - WaliedCheetos ! 🙃

## mcp_location-intelligence
Home to WaliedCheetos MCP servers for location-intelligence

This project provides a Model Context Protocol (MCP) compliant server that exposes functionalities from various location intelligence map data and services providers such as HERE Platform, Google Maps Platform, Mapbox, and OSM as tools for LLMs.

## vision

Allow LLMs to be location intelligent and reasonate responses by interacting with geospatial context and location intelligence services such as direct and reverse geocoding, discover places, directions/routing, etc. through the standardized MCP interface.

## Supported MCP Tools (so far, this list should be growing)

- HERE Platform services:

1.  **Geocoding:**
    *   **MCP Tool:** `here_platform_geocode`
    *   **Description:** Process a given free text address into coordinates via HERE Platform direct geocoding service",
    *   **Reference:** [Geocoding & Search API v7](https://www.here.com/docs/category/geocoding-search-v7)
    *   **Input:** 
        * `address` (string)
    *   **Output:** JSON with `location` (lat/lng coordinates), `address` (formatted address), and `id`

2.  **Reverse Geocoding:**
    *   **MCP Tool:** `here_platform_reverse_geocode`
    *   **Description:** Process a given pair of coordinates into an address via HERE Platform reverse geocoding service
    *   **Reference:** [Geocoding & Search API v7](https://www.here.com/docs/category/geocoding-search-v7)
    *   **Input:** 
        * `latitude` (number)
        * `longitude` (number)
    *   **Output:** JSON with `address` (formatted address), `type` (reverse geocoding result type), `position` (lat/lng coordinates), and `id`

3.  **Reverse Geocoding With Speed Limit:**
    *   **MCP Tool:** `here_platform_reverse_geocode_with_speed_limit`
    *   **Description:** Process a given GPS observation coordinates, and bearing values into a street address, and speed limit via HERE Platform reverse geocoding service
    *   **Reference:** [Geocoding & Search API v7](https://www.here.com/docs/category/geocoding-search-v7)
    *   **Input:** 
        * `latitude` (number)
        * `longitude` (number)
        * `bearing` (number)
    *   **Output:** JSON with `address` (formatted address), `type` (reverse geocoding result type; likely to be a street), `speed limit` (speed limit at the reported location), `position` (lat/lng coordinates), and `id`

4.  **AB Routing:**
    *   **MCP Tool:** `here_platform_ab_routing`
    *   **Description:** Get routes information between two points via HERE Platform AB Routing service
    *   **HERE API:** [Routing API v8](https://www.here.com/docs/category/routing-api-v8)
    *   **Input:** 
        * `origin` (string in 'latitude,longitude' format)
        * `destination` (string in 'latitude,longitude' format)
        * `transportMode` (string: "car", "pedestrian", "bicycle", "truck", "scooter", "bus", "taxi")
    *   **Output:** JSON with `summary` (duration and length), `polyline` (route coordinates), and `actions` (navigation instructions)

5.  **Public Transit Routing:**
    *   **MCP Tool:** `here_platform_pt_routing`
    *   **Description:** Get public transit routes information between two points via HERE Platform Public Trabsit Routing service
    *   **HERE API:** [Public Transit Routing API v8](https://www.here.com/docs/category/public-transit-api)
    *   **Input:** 
        * `origin` (string in 'latitude,longitude' format)
        * `destination` (string in 'latitude,longitude' format)
    *   **Output:** JSON with `summary` (duration and length), `polyline` (route coordinates), and `actions` (navigation instructions)

6.  **Discover Places:**
    *   **MCP Tool:** `here_platform_discover_places`
    *   **Description:** Discover places (e.g., EV CHARING STATIONS, BUS STATIONS, ...ETC.) around a location via HERE Platform discover endpoint
    *   **Reference:** [Geocoding & Search API v7](https://www.here.com/docs/category/geocoding-search-v7)
    *   **Input:** 
        * `latitude` (number)
        * `longitude` (number)
        * `query` (string, e.g., "ev charging stations", "bus stations")
    *   **Output:** List of places, each with `name`, `address`, `position` (lat/lng coordinates), and `category`

7.  **Traffic Incindents:**
    *   **MCP Tool:** `here_platform_traffic_incidents`
    *   **Description:** Retrieve traffic incidents within a buffer around a location via HERE Platform real-time traffic service
    *   **HERE API:** [Traffic API v7](https://www.here.com/docs/category/traffic-api-v7)
    *   **Input:**
        * `center` (string in 'latitude,longitude' format)
        * `radius` (number in meters)
    *   **Output:** List of incidents with `description`, `startTime`, `endTime`, `type`, and `criticality`

8.  **Map Images:**
    *   **MCP Tool:** `here_platform_map_image`
    *   **Description:** Display a static map image around the given location coordinates at a given zoom level with a given style such as day, night, ...etc. via HERE Map Image v3 API
    *   **HERE API:** [Map Image API v3](https://www.here.com/docs/category/map-image-api-v3)
    *   **Input:**
        * `center` (string in 'latitude,longitude' format)
        * `zoomLevel` (number, zoom level ranges from 0(global level) to 20(most zoomed-in level). default is 14.)
        * `style` (string: "explore.day", "explore.night", "explore.satellite.day", "lite.day", "lite.night", "lite.satellite.day", "logistics.day", "logistics.night", "logistics.satellite.day", "satellite.day", "topo.day", "topo.night")
    *   **Output:** A rendered map image


## Get things rolling

Clone the repository to run the MCP server locally.

I assume that you already have node.js installed and in case not, please follow the pre-req step below

* Pre-req

1. Install Node.js and npm
Follow the instructions on [Node.js website](https://nodejs.org/en/download) to install the latest version of Node.js and npm.

2. Sign-up to your HERE Platform https://platform.here.com/, create an app, and generate API Key 

* Run the repo

1. Clone the repository
```bash
git clone https://github.com/WaliedCheetos/mcp_location-intelligence.git
```

2. Install dependencies
```bash
cd mcp_location-intelligence
npm install
```

3. Build the project
```bash
cd mcp_location-intelligence
npm run build
```

3. Run the MCP server
```bash

#if you have not set any environment variables in you server logic then the the command would look like the following
npx .

#if you have set any environment variables in you server logic (const env_var_name = process.env.ENV_VAR_NAME;) then the the command would look like the following
ENV_VAR_NAME=*** npx .
```


It is worth to note that `npx .` command will anyway invoke the "npm run build" command, which builds the MCP server project, and then start the server. It should print the following message:
```
location intelligence MCP Server running on stdio
```
This means the MCP server is running and ready to accept MCP requests. 
In order to stop the server you can use "Ctrl-C" from the very same terminal where you started it. Normally, we configure the MCP server in a client application, such as Claude. The client will start the server automatically after proper configuration.


## Development
For easier debugging, it is recommended to use the [MCP inspector tool](https://github.com/modelcontextprotocol/inspector). It starts a local webserver. One can easily check if each tool call returns the expected result given the input parameters. For this project, one can run the following command to start the MCP inspector tool:
```bash
cd mcp_location-intelligence

#if you have not set any environment variables in you server logic then the the command would look like the following
npm run build && npx @modelcontextprotocol/inspector node build/index.js

#if you have set any environment variables in you server logic (const env_var_name = process.env.ENV_VAR_NAME;) then the the command would look like the following
npm run build && npx @modelcontextprotocol/inspector npx @modelcontextprotocol/inspector -e ENV_VAR_NAME=*** node build/index.js
```

## MCP client configuration

1. Add the MCP server configuration to the MCP client, 

I will use Calude desktop (https://www.claude.com/download) as an example here, while there are plenty of similar tools out there that you are free to use such as and not limited to on eof my favs is AnythingLLM desktop (https://anythingllm.com/desktop)

   "Settings"->"Developer"->"Edit Config"
   ```json
   {
     "mcpServers": {
     "location-intelligence": {
       "command": "npx",
       "args": [
         "-y",
         "/<You local checkout directory of this project>"
       ],
       "env": {
         "ENV_VAR_NAME": "<YOUR_ENV_VAR_VALUE>"
       }
     }
    }
   }
   ```
configuration example for this particular project

   {
     "mcpServers": {
     "location-intelligence": {
       "command": "npx",
       "args": [
         "-y",
         "/PATH/mcp_location-intelligence/"
       ]
     }
    }
   }

2. Re-launch Claude desktop and you should now be able to see the services configured already




