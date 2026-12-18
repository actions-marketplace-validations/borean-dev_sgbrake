#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { audit, formats, harden, render, severities, type Format, type Severity } from './engine/index.ts';
import { serveMcp } from './mcp.ts';

const usage = `sgbrake check <file|-> [--format ${formats.join('|')}] [--fail-on ${severities.join('|')}|none]
sgbrake mcp`;

async function main([command, ...args]: string[]) {
  if (command === 'mcp' && !args.length) return serveMcp();
  if (command === '--help' || command === '-h') { console.log(usage); return; }
  if (command !== 'check') throw new Error(usage);
  let format: Format = 'text';
  let threshold: Severity | 'none' = 'none';
  let file: string | undefined;
  let positional = false;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (!positional && arg === '--') positional = true;
    else if (!positional && arg === '--format') format = args[++i] as Format;
    else if (!positional && arg === '--fail-on') threshold = args[++i] as Severity | 'none';
    else if (file || (!positional && arg.startsWith('-') && arg !== '-')) throw new Error(usage);
    else file = arg;
  }
  if (!file || !formats.includes(format) || !(threshold === 'none' || severities.includes(threshold))) throw new Error(usage);
  const input = readFileSync(file === '-' ? 0 : file, 'utf8');
  const report = audit(input);
  console.log(format === 'hardened' ? harden(input) : render(report, format, file));
  if (threshold !== 'none' && report.findings.some(f => severities.indexOf(f.severity) >= severities.indexOf(threshold))) {
    process.exitCode = 1;
  }
}

try { await main(process.argv.slice(2)); }
catch (error) {
  console.error('sgbrake:', (error as Error).message.replace(/[\r\n]/g, ' '));
  process.exitCode = 2;
}
