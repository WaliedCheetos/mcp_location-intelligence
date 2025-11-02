# mcp_location-intelligence
Home to WaliedCheetos MCP servers for location-intelligence

This project provides a Model Context Protocol (MCP) compliant server that exposes functionalities from various location intelligence map data and services providers such as HERE Platform, Google Maps Platform, Mapbox, and OSM as tools for LLMs.

## vision

Allow LLMs to be location intelligent and reasonate responses by interacting with geospatial context and location intelligence services such as direct and reverse geocoding, discover places, directions/routing, etc. through the standardized MCP interface.


## Development
For easier debugging, it is recommended to use the [MCP inspector tool](https://github.com/modelcontextprotocol/inspector). It starts a local webserver. One can easily check if each tool call returns the expected result given the input parameters. For this project, one can run the following command to start the MCP inspector tool:
```bash
cd mcp_location-intelligence
npm run build && npx @modelcontextprotocol/inspector node build/index.js

#if you have set any environment variables then the the command would like the following
npm run build && npx @modelcontextprotocol/inspector npx @modelcontextprotocol/inspector -e HERE_MAPS_API_KEY=*** node build/index.js
```