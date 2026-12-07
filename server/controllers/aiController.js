import { GoogleGenAI, mcpToTool } from "@google/genai";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fileURLToPath } from "node:url";

let mcpClient = null;
let connecting = null;

// Starts the MCP server once and reuses it for every request
const getMcpClient = async () => {
  if (mcpClient) return mcpClient;
  if (connecting) return connecting;

  connecting = (async () => {
    const transport = new StdioClientTransport({
      command: process.execPath, // the same node that runs your app
      args: [fileURLToPath(new URL("../mcp/mcp_server.js", import.meta.url))],
    });
    const client = new Client({ name: "inventory-backend", version: "1.0.0" });
    await client.connect(transport);
    mcpClient = client;
    return client;
  })();

  try {
    return await connecting;
  } finally {
    connecting = null;
  }
};

export const chatWithInventoryAI = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: "Message is required" });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const client = await getMcpClient();

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL,
      contents: message,
      config: {
        systemInstruction: `You are the assistant of an Inventory Management System.
Today's date is ${new Date().toISOString().slice(0, 10)}.
Always call the tools to get stock, product, customer, order and stock-movement data.
Never guess or invent numbers. If the tools return nothing, say the data is not available.

Answer style rules:
- Give only the answer the user asked for. Keep it short and simple.
- Do NOT explain rules or thresholds (for example never write "quantity below 10").
- Do NOT add a heading or an intro sentence like "Here are the low stock products".
- For product lists, show one product per line as: Name (Code) - Qty: number.
- Do not use markdown symbols like ** or #.
- For product lists, write them on a single line separated by commas, as: Name (Code) - Qty: number
- Never use line breaks or new lines in the answer.
- Reply in the same language the user used.`,
        tools: [mcpToTool(client)],
      },
    });

    res.status(200).json({ reply: response.text });
  } catch (error) {
    console.error("AI chat error:", error);
    mcpClient = null; // reconnect on next request
    res.status(500).json({ message: "AI request failed", error: error.message });
  }
};