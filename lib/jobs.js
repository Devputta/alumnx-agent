import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

// Only the two search tools are ever called. post_job is never used.
export async function searchJobs(searches) {
  const client = new Client({ name: 'alumnx-agent', version: '1.0.0' });
  await client.connect(new StreamableHTTPClientTransport(new URL(process.env.ALUMNX_MCP_URL)));
  try {
    const results = [];
    for (const { name, args } of searches) {
      const r = await client.callTool({ name, arguments: args });
      results.push((r.content || []).map((c) => c.text || '').join('\n').slice(0, 12000));
    }
    return results.join('\n\n');
  } finally {
    await client.close();
  }
}
