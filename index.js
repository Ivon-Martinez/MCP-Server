#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  {
    name: "simple-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "echo",
        description: "Echoes back the input text",
        inputSchema: {
          type: "object",
          properties: {
            text: {
              type: "string",
              description: "Text to echo back",
            },
          },
          required: ["text"],
        },
      },
      {
        name: "add",
        description: "Adds two numbers together",
        inputSchema: {
          type: "object",
          properties: {
            a: {
              type: "number",
              description: "First number",
            },
            b: {
              type: "number",
              description: "Second number",
            },
          },
          required: ["a", "b"],
        },
      },
      {
        name: "subtract",
        description: "Subtracts the second number from the first",
        inputSchema: {
          type: "object",
          properties: {
            c: {
              type: "number",
              description: "First number",
            },
            d: {
              type: "number",
              description: "Second number",
            },
          },
          required: ["c", "d"],
        },
      },
    ],
  };
});


// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "echo") {
    return {
      content: [
        {
          type: "text",
          text: request.params.arguments.text,
        },
      ],
    };
  }

  if (request.params.name === "add") {
    const sum = request.params.arguments.a + request.params.arguments.b;
    return {
      content: [
        {
          type: "text",
          text: `${request.params.arguments.a} + ${request.params.arguments.b} = ${sum}`,
        },
      ],
    };
  }

    if (request.params.name === "subtract") {
    const difference = request.params.arguments.c - request.params.arguments.d;
    return {
      content: [
        {
          type: "text",
          text: `${request.params.arguments.c} - ${request.params.arguments.d} = ${difference}`,
        },
      ],
    };
  }

  throw new Error(`Unknown tool: ${request.params.name}`);
});


// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Simple MCP server running on stdio");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});