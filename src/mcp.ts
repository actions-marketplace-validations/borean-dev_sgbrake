import { createInterface } from 'node:readline';
import { audit, harden } from './engine/index.ts';

const inputSchema = { type: 'object', properties: {
  input: { type: 'string', description: 'Terraform HCL, AWS describe-security-groups JSON or CloudFormation template text' },
}, required: ['input'], additionalProperties: false };
const tools = [
  { name: 'audit_security_groups', description: 'Report firewall exposures, locations and fixes without cloud access.', inputSchema },
  { name: 'harden_security_group', description: 'Return a restrictive Terraform or JSON draft. Review removed access before applying.', inputSchema },
];

function respond(line: string) {
  let request;
  try { request = JSON.parse(line); }
  catch { return { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }; }
  const id = request?.id;
  const envelope = { jsonrpc: '2.0', id: id ?? null };
  if (request?.jsonrpc !== '2.0' || typeof request.method !== 'string') {
    return { ...envelope, error: { code: -32600, message: 'Invalid Request' } };
  }
  if (id === undefined) return;
  const { method, params } = request;
  switch (method) {
    case 'initialize': {
      const versions = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
      return { ...envelope, result: {
        protocolVersion: versions.includes(params?.protocolVersion) ? params.protocolVersion : versions[0],
        capabilities: { tools: {} }, serverInfo: { name: 'sgbrake', version: '1.0.0' },
      } };
    }
    case 'ping': return { ...envelope, result: {} };
    case 'tools/list': return { ...envelope, result: { tools } };
    case 'tools/call': {
      const input = params?.arguments?.input;
      if (!tools.some(tool => tool.name === params?.name) || typeof input !== 'string' || Object.keys(params.arguments).length !== 1) {
        return { ...envelope, error: { code: -32602, message: 'Expected a known tool and one input string' } };
      }
      try {
        const text = params.name === 'audit_security_groups' ? JSON.stringify(audit(input)) : harden(input);
        return { ...envelope, result: { content: [{ type: 'text', text }] } };
      } catch (error) {
        return { ...envelope, result: { isError: true, content: [{ type: 'text', text: (error as Error).message }] } };
      }
    }
    default: return { ...envelope, error: { code: -32601, message: 'Method not found' } };
  }
}

export async function serveMcp() {
  const lines = createInterface({ input: process.stdin, crlfDelay: Infinity });
  for await (const line of lines) {
    const response = respond(line);
    if (response) process.stdout.write(JSON.stringify(response) + '\n');
  }
}

if (import.meta.main) await serveMcp();
