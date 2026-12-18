# SGBrake

> Audit AWS security groups, Terraform, and CloudFormation in CI for open firewall ports.

**Live Browser Tool, Rule Docs & Hosted Team Workspaces:** [https://sgbrake.borean.dev](https://sgbrake.borean.dev)

## Quick Start (CLI)

```bash
bun run src/cli.ts --help
```

## GitHub Action

```yaml
- uses: borean-dev/sgbrake@v1
```

## Model Context Protocol (MCP) Server

Run natively over stdio under Node (`node` via the `.mcpb` Desktop Extension in Releases) or `bun run src/mcp.ts`:

- `audit_security_groups`
- `harden_security_group`

## Zero Dependencies

Pure TypeScript engine and MCP stdio server — zero runtime npm dependencies.

## License

MIT — © 2026 [Borea](https://borean.dev)
