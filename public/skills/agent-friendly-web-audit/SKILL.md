---
name: agent-friendly-web-audit
description: Audit public website discoverability, answerability and agent-facing tools with explicit evidence and standards status.
---

# Agent Friendly Web Audit

Use one route for a public HTTP or HTTPS site. Replace `https://example.org` with the site's public origin. Do not send credentials, private links or customer details. The audit checks the homepage and public discovery resources, even when given a deeper URL.

## With an MCP client

Connect to `https://mcp.agentfriendlyweb.dev/mcp` using Streamable HTTP. Check the [server card](https://agentfriendlyweb.dev/.well-known/mcp/server-card.json) and confirm `audit_public_site` appears in `tools/list` before calling it.

```json
{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"audit_public_site","arguments":{"url":"https://example.org"}}}
```

On success, read `structuredContent.result.report` from the tool result. If the tool reports an error, explain what remains unknown.

## Without MCP

Send this JSON body to `POST https://agentfriendlyweb.dev/api/scan` with `Content-Type: application/json`. The [OpenAPI contract](https://agentfriendlyweb.dev/openapi.json) describes the report returned directly on HTTP 200.

```json
{"url":"https://example.org"}
```

## Explain the result

Cite the observed origin, `checkedAt` and one relevant probe. Explain its limits in the user's language. An absent signal can mean the relevant page was outside the scan. Suggest one useful next step and ask what the owner can change before recommending implementation.

- Never call the AF score an official certification.
- Treat llms.txt as a proposal and WebMCP as experimental.
- Distinguish deployed tools from documentation, branches and roadmaps.
- Public evidence cannot establish ranking, recommendation, tool execution or permission to modify a site.
