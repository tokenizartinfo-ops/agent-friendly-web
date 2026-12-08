import assert from "node:assert/strict";
import { createServer } from "node:http";
import { Readable } from "node:stream";
import test from "node:test";

import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";

import {
  MCP_RESOURCE_URIS,
  MCP_TOOL_NAMES,
} from "../lib/public-mcp.mjs";
import {
  PublicMcpHttpError,
  prepareBoundedPublicMcpRequest,
  sanitizePublicMcpResponse,
} from "../lib/public-mcp-http.mjs";
import { createPublicMcpHttpHandler } from "../lib/public-mcp-server.mjs";

const NOW = "2026-08-28T20:00:00.000Z";

function profile(slug, version) {
  return {
    contract: "agentfriendly.public-profile.v1",
    slug,
    version: version ?? 1,
    publishedAt: NOW,
    canonicalUrl: `https://agentfriendlyweb.dev/registry/${slug}`,
    organization: "Tokenizart",
    canonicalOrigin: "https://tokenizart.com",
    siteType: "Ecosistema de trazabilidad",
    sectors: ["Arte"],
    audiences: ["Owners"],
    languages: ["es"],
    publicSources: [{ title: "Sitio", url: "https://tokenizart.com", state: "observed", observedAt: NOW }],
    declaredCapabilities: ["Trazabilidad publica"],
    observedResources: [{ type: "robots", url: "https://tokenizart.com/robots.txt", state: "observed", observedAt: NOW }],
    verification: { status: "verified", hostname: "tokenizart.com", method: "dns_txt", verifiedAt: NOW, verifiedUntil: "2026-11-26T20:00:00.000Z" },
    readiness: { level: "AF-3 herramientas", score: 70, state: "observed", observedAt: NOW },
    limits: ["Solo informacion publica."],
    historyUrl: `https://agentfriendlyweb.dev/registry/${slug}`,
  };
}

function dependencies() {
  return {
    now: () => NOW,
    getPublishedProfile: async (slug, version) => profile(slug, version),
    runPublicAudit: async () => ({
      target: "https://example.com",
      checkedAt: NOW,
      readiness: { score: 42, level: "AF-2 legible" },
      probes: [],
      limits: ["Solo evidencia publica."],
    }),
    verifyRemoteOkf: async () => ({ valid: true, release: "v0.2", files_verified: 11, writes: false }),
  };
}

function sendNodeResponse(response, output) {
  output.statusCode = response.status;
  for (const [key, value] of response.headers) output.setHeader(key, value);
  return response.arrayBuffer().then((body) => output.end(Buffer.from(body)));
}

async function startHttpServer(overrides = {}) {
  const handler = createPublicMcpHttpHandler({ ...dependencies(), ...overrides }, ["127.0.0.1", "localhost"]);
  const server = createServer(async (input, output) => {
    try {
      const address = server.address();
      const url = `http://127.0.0.1:${address.port}${input.url}`;
      if (input.method !== "POST") {
        await sendNodeResponse(new Response("Method Not Allowed", { status: 405, headers: { Allow: "POST" } }), output);
        return;
      }
      const request = new Request(url, {
        method: "POST",
        headers: input.headers,
        body: Readable.toWeb(input),
        duplex: "half",
      });
      const bounded = await prepareBoundedPublicMcpRequest(request);
      const response = await sanitizePublicMcpResponse(await handler.fetch(bounded));
      await sendNodeResponse(response, output);
    } catch (error) {
      const status = error instanceof PublicMcpHttpError ? error.status : 400;
      const code = error instanceof PublicMcpHttpError ? error.code : "invalid_request";
      await sendNodeResponse(Response.json({ error: { code, message: "Invalid MCP request." } }, { status }), output);
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  return {
    endpoint: new URL(`http://127.0.0.1:${address.port}/mcp`),
    close: () => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())),
  };
}

async function withHttpClient(mode, run, overrides, legacyRevision) {
  const runtime = await startHttpServer(overrides);
  const client = new Client(
    { name: `afw-http-${typeof mode === "string" ? mode : "pinned"}`, version: "1.0.0" },
    { capabilities: {}, versionNegotiation: { mode } },
  );
  try {
    // The SDK only pins modern revisions. Let it validate an actual legacy
    // response after requesting the exact revision advertised by the AFW card.
    const transport = new StreamableHTTPClientTransport(runtime.endpoint, {
      fetch: (url, init) => {
        if (legacyRevision && typeof init?.body === "string") {
          const rpc = JSON.parse(init.body);
          if (rpc.method === "initialize") {
            rpc.params.protocolVersion = legacyRevision;
            return fetch(url, { ...init, body: JSON.stringify(rpc) });
          }
        }
        return fetch(url, init);
      },
    });
    await client.connect(transport);
    await run(client, runtime.endpoint);
  } finally {
    await client.close().catch(() => undefined);
    await runtime.close();
  }
}

test("real HTTP client negotiates MCP 2026-07-28 and exercises the bounded surface", async () => {
  await withHttpClient({ pin: "2026-07-28" }, async (client, endpoint) => {
    assert.equal(client.getProtocolEra(), "modern");
    assert.equal(client.getNegotiatedProtocolVersion(), "2026-07-28");
    assert.deepEqual((await client.listTools()).tools.map((item) => item.name).sort(), [...MCP_TOOL_NAMES].sort());
    assert.deepEqual((await client.listResources()).resources.map((item) => item.uri).sort(), [...MCP_RESOURCE_URIS].sort());
    assert.equal((await client.callTool({ name: "get_afw_methodology", arguments: { section: "levels" } })).structuredContent.result.levels.length, 6);
    assert.equal((await client.readResource({ uri: "afw://capabilities/v1" })).contents[0].uri, "afw://capabilities/v1");

    const secret = "sk-secret-value-1234567890";
    await assert.rejects(
      client.callTool({ name: `unknown-${secret}`, arguments: {} }),
      (error) => !error.message.includes(secret),
    );
    await assert.rejects(
      client.readResource({ uri: `afw://private/${secret}` }),
      (error) => !error.message.includes(secret),
    );

    assert.equal((await fetch(endpoint, { method: "GET" })).status, 405);
    assert.equal((await fetch(endpoint, { method: "POST", headers: { "content-type": "text/plain" }, body: "{}" })).status, 415);
    assert.ok((await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: "{invalid" })).status >= 400);
    assert.equal((await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pad: "x".repeat(33 * 1024) }) })).status, 413);
  });
});

test("real HTTP client preserves stateless legacy compatibility", async () => {
  await withHttpClient("legacy", async (client) => {
    assert.equal(client.getProtocolEra(), "legacy");
    assert.match(client.getNegotiatedProtocolVersion(), /^2025-/);
    assert.deepEqual((await client.listTools()).tools.map((item) => item.name).sort(), [...MCP_TOOL_NAMES].sort());
  });
});

const guideIndexUri = "afw://guides/v1";
const expectedToolNames = [
  "audit_public_site",
  "get_afw_methodology",
  "get_public_registry_profile",
  "verify_public_okf_release",
];

for (const [version, mode] of [["2026-07-28", { pin: "2026-07-28" }], ["2025-06-18", "legacy"]]) {
  test("progressive resources use the public HTTP handler on " + version, async () => {
    const calls = [];
    const overrides = {
      runPublicAudit: async (url) => {
        calls.push(["audit", url]);
        return dependencies().runPublicAudit();
      },
      verifyRemoteOkf: async (options) => {
        calls.push(["okf", options.origin, options.release]);
        return dependencies().verifyRemoteOkf();
      },
      getPublishedProfile: async (slug, profileVersion) => {
        calls.push(["registry", slug, profileVersion]);
        return profile(slug, profileVersion);
      },
    };

    await withHttpClient(mode, async (client) => {
      assert.equal(client.getNegotiatedProtocolVersion(), version);
      const capabilities = client.getServerCapabilities();
      assert.equal(Object.hasOwn(capabilities.extensions ?? {}, "io.modelcontextprotocol/skills"), false);
      const toolsBefore = (await client.listTools()).tools;
      const resourcesBefore = (await client.listResources()).resources;
      assert.deepEqual(toolsBefore.map(({ name }) => name), expectedToolNames);
      assert.ok(toolsBefore.every(({ annotations }) => annotations.readOnlyHint && !annotations.destructiveHint));
      assert.ok(resourcesBefore.some(({ uri }) => uri === guideIndexUri));

      async function readGuide(uri, bytes = 2500) {
        const response = await client.readResource({ uri });
        assert.equal(response.contents.length, 1);
        const [item] = response.contents;
        assert.equal(item.uri, uri);
        assert.equal(item.mimeType, "application/json");
        assert.ok(Buffer.byteLength(item.text, "utf8") <= bytes);
        const envelope = JSON.parse(item.text);
        assert.equal(envelope.contract, "agent-friendly-web.mcp-resource.v1");
        assert.equal(envelope.data.contract, "agent-friendly-web.mcp-guide.v1");
        assert.doesNotMatch(item.text, /https?:\/\/[^"\s]*\/(?:api|expediente|interno|private)(?:[/"?#]|$)|(?:token|password|secret)[_-]?value/i);
        return envelope.data;
      }

      const index = await readGuide(guideIndexUri, 1200);
      assert.equal(index.kind, "index");
      assert.deepEqual(index.goals.map(({ id }) => id), ["audit-site", "create-site", "verify-evidence"]);
      assert.ok(index.goals.every(({ uri }) => resourcesBefore.some((resource) => resource.uri === uri)));
      assert.ok(index.goals.every((goal) => !Object.hasOwn(goal, "steps")));

      const audit = await readGuide(index.goals[0].uri);
      const auditStep = audit.steps.find(({ kind }) => kind === "tool");
      assert.deepEqual(auditStep.inputs.map(({ name, type, required }) => [name, type, required]), [["url", "string", true]]);
      assert.equal(auditStep.name, "audit_public_site");

      const create = await readGuide(index.goals[1].uri);
      const creationDetail = await readGuide(create.steps.find(({ kind }) => kind === "resource").uri);
      assert.deepEqual(creationDetail.checklist.map(({ stage }) => stage), ["AF-1", "AF-2"]);
      assert.ok(create.steps.some(({ kind }) => kind === "consent_gate"));
      const methodology = create.steps.find(({ name }) => name === "get_afw_methodology");
      assert.deepEqual(methodology.arguments, { section: "levels" });

      const verify = await readGuide(index.goals[2].uri);
      const okfResourceUri = verify.steps.find(({ kind }) => kind === "resource").uri;
      const okfResource = await client.readResource({ uri: okfResourceUri });
      assert.equal(JSON.parse(okfResource.contents[0].text).data.release, "v0.2");
      const okf = verify.steps.find(({ name }) => name === "verify_public_okf_release");
      assert.deepEqual(okf.arguments, { release: "v0.2" });
      const registry = verify.steps.find(({ name }) => name === "get_public_registry_profile");
      assert.deepEqual(registry.inputs.map(({ name, type, required }) => [name, type, required]), [
        ["slug", "string", true], ["version", "integer", false],
      ]);
      assert.deepEqual(calls, []);

      async function callStep(step, inputs = {}) {
        const result = await client.callTool({ name: step.name, arguments: { ...step.arguments, ...inputs } });
        assert.equal(result.isError, undefined);
        return result.structuredContent.result;
      }
      assert.equal((await callStep(auditStep, { url: "https://example.com" })).report.target, "https://example.com");
      assert.equal((await callStep(methodology)).levels.length, 6);
      assert.equal((await callStep(okf)).verification.valid, true);
      assert.equal((await callStep(registry, { slug: "tokenizart", version: 3 })).profile.version, 3);
      assert.deepEqual(calls, [
        ["audit", "https://example.com"],
        ["okf", "https://agentfriendlyweb.dev", "v0.2"],
        ["registry", "tokenizart", 3],
      ]);

      for (const uri of [
        guideIndexUri + "/fixture-private-label",
        guideIndexUri + "?label=fixture-private-label",
        guideIndexUri + "/create-site#fixture-private-label",
      ]) {
        await assert.rejects(
          client.readResource({ uri }),
          (error) => error.code === -32602 && (mode === "legacy"
            ? !error.data?.uri || error.data.uri === uri
            : !error.message.includes("fixture-private-label")),
        );
      }
      assert.deepEqual((await client.listTools()).tools, toolsBefore);
      assert.deepEqual((await client.listResources()).resources, resourcesBefore);
    }, overrides, mode === "legacy" ? version : undefined);
  });
}

test("public MCP fails closed when a guide response exceeds its UTF-8 byte budget", async () => {
  await withHttpClient({ pin: "2026-07-28" }, async (client) => {
    assert.ok((await client.listResources()).resources.some(({ uri }) => uri === guideIndexUri));
    await assert.rejects(
      client.readResource({ uri: guideIndexUri }),
      (error) => !error.message.includes("fixture-overflow"),
    );
  }, { now: () => "fixture-overflow" + "ñ".repeat(1800) });
});
