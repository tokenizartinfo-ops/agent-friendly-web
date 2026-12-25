import assert from "node:assert/strict";
import test from "node:test";

import {
  MCP_RESOURCE_URIS,
  MCP_TOOL_NAMES,
  PUBLIC_MCP_RESULT_CONTRACT,
  PublicMcpError,
  executePublicMcpTool,
  readPublicMcpResource,
} from "../lib/public-mcp.mjs";

import { PUBLIC_AUDIT_PROBES } from "../lib/public-audit.mjs";
import { buildScanActionPlan, prepareAnswerCheck } from "../lib/scan-action-plan.mjs";

const NOW = "2026-08-28T15:00:00.000Z";

test("public MCP catalogs are deterministic and bounded", () => {
  assert.deepEqual(MCP_TOOL_NAMES, [
    "audit_public_site",
    "get_afw_methodology",
    "get_public_registry_profile",
    "verify_public_okf_release",
  ]);
  assert.deepEqual(MCP_RESOURCE_URIS, [
    "afw://capabilities/v1",
    "afw://methodology/v1",
    "afw://okf/v0.2",
    "afw://readiness/v1",
  ]);
});

test("methodology tool returns a stable public read-only envelope", async () => {
  const response = await executePublicMcpTool(
    "get_afw_methodology",
    { section: "levels" },
    { now: () => NOW },
  );

  assert.equal(response.contract, PUBLIC_MCP_RESULT_CONTRACT);
  assert.equal(response.tool, "get_afw_methodology");
  assert.equal(response.status, "ok");
  assert.equal(response.generated_at, NOW);
  assert.equal(response.input.section, "levels");
  assert.equal(response.result.methodology, "Gabriel Mucchiut Agent Friendly Web Method v1");
  assert.equal(response.result.levels.length, 6);
  assert.equal(response.result.levels[0].id, "AF-0");
  assert.equal(response.result.levels[5].id, "AF-5");
  assert.ok(response.blocked_actions.includes("publish"));
  assert.ok(response.sources.every((source) => source.url.startsWith("https://agentfriendlyweb.dev/")));
});

test("audit tool delegates once to the existing protected public auditor", async () => {
  let calls = 0;
  const response = await executePublicMcpTool(
    "audit_public_site",
    { url: "https://example.com/path" },
    {
      now: () => NOW,
      runPublicAudit: async (url) => {
        calls += 1;
        assert.equal(url, "https://example.com/path");
        return {
          target: "https://example.com",
          checkedAt: NOW,
          evidence: { robots: true },
          readiness: { score: 9, level: "AF-0 invisible" },
          probes: [{
            id: "robots",
            status: 200,
            bytes: 20,
            detected: true,
            link: "x".repeat(1_200),
            body: "private response body",
            headers: { authorization: "Bearer private-value" },
          }],
          limits: ["Solo evidencia publica."],
          internalDebug: { token: "private-value" },
        };
      },
    },
  );

  assert.equal(calls, 1);
  assert.equal(response.result.report.target, "https://example.com");
  assert.equal(response.result.report.probes.length, 1);
  assert.equal(response.result.report.probes[0].link.length, 1_000);
  assert.equal(JSON.stringify(response).includes("body"), false);
  assert.equal(JSON.stringify(response).includes("private-value"), false);
  assert.equal(Object.hasOwn(response.result.report, "internalDebug"), false);
});

test("registry tool returns only an already-published canonical profile", async () => {
  const profile = {
    contract: "agentfriendly.public-profile.v1",
    slug: "tokenizart",
    version: 1,
    publishedAt: NOW,
    canonicalUrl: "https://agentfriendlyweb.dev/registry/tokenizart",
    organization: "Tokenizart",
    canonicalOrigin: "https://tokenizart.com",
    siteType: "Ecosistema de trazabilidad",
    sectors: ["Arte"],
    audiences: ["Owners"],
    languages: ["es"],
    publicSources: [{ title: "Sitio", url: "https://tokenizart.com", state: "observed", observedAt: NOW }],
    declaredCapabilities: ["Trazabilidad publica"],
    observedResources: [{ type: "robots", url: "https://tokenizart.com/robots.txt", state: "observed", observedAt: NOW }],
    verification: { status: "verified", hostname: "tokenizart.com", method: "dns_txt", verifiedAt: NOW, verifiedUntil: "2026-11-26T15:00:00.000Z" },
    readiness: { level: "AF-3 herramientas", score: 70, state: "observed", observedAt: NOW },
    limits: ["Solo informacion publica."],
    historyUrl: "https://agentfriendlyweb.dev/registry/tokenizart",
    privateOwnerEmail: "owner@example.com",
  };
  const response = await executePublicMcpTool(
    "get_public_registry_profile",
    { slug: "Tokenizart", version: 1 },
    {
      now: () => NOW,
      getPublishedProfile: async (slug, version) => {
        assert.equal(slug, "tokenizart");
        assert.equal(version, 1);
        return profile;
      },
    },
  );

  assert.equal(response.result.profile.contract, profile.contract);
  assert.equal(response.result.profile.organization, profile.organization);
  assert.equal(response.result.profile.slug, profile.slug);
  assert.equal(Object.hasOwn(response.result.profile, "privateOwnerEmail"), false);
  assert.equal(response.result.profile.assertions.organization.state, "owner_declared");
  assert.deepEqual(response.input, { slug: "tokenizart", version: 1 });
  assert.match(response.limits.join(" "), /perfiles ya publicados/i);
});

test("OKF tool verifies only the canonical allowlisted release in memory", async () => {
  let calls = 0;
  const response = await executePublicMcpTool(
    "verify_public_okf_release",
    { release: "v0.2" },
    {
      now: () => NOW,
      verifyRemoteOkf: async (options) => {
        calls += 1;
        assert.deepEqual(options, {
          origin: "https://agentfriendlyweb.dev",
          release: "v0.2",
          dryRun: false,
        });
        return { valid: true, release: "2026-08-27", files_verified: 11, writes: false };
      },
    },
  );

  assert.equal(calls, 1);
  assert.equal(response.result.verification.valid, true);
  assert.equal(response.result.verification.writes, false);
});

test("domain adapters fail closed on unapproved inputs without echoing secrets", async () => {
  await assert.rejects(
    executePublicMcpTool("get_afw_methodology", { section: "private" }),
    (error) => error instanceof PublicMcpError && error.code === "invalid_section",
  );
  await assert.rejects(
    executePublicMcpTool("get_public_registry_profile", { slug: "../private" }),
    (error) => error instanceof PublicMcpError && error.code === "invalid_slug",
  );
  await assert.rejects(
    executePublicMcpTool("get_public_registry_profile", { slug: "tokenizart", version: 0 }),
    (error) => error instanceof PublicMcpError && error.code === "invalid_version",
  );
  await assert.rejects(
    executePublicMcpTool("verify_public_okf_release", { release: "v9.9" }),
    (error) => error instanceof PublicMcpError && error.code === "unsupported_release",
  );
  await assert.rejects(
    executePublicMcpTool("unknown", { token: "sk-secret-value" }),
    (error) =>
      error instanceof PublicMcpError
      && error.code === "unsupported_tool"
      && !error.message.includes("sk-secret-value"),
  );
});

test("resources expose only public versioned knowledge", async () => {
  for (const uri of MCP_RESOURCE_URIS) {
    const resource = await readPublicMcpResource(uri, { now: () => NOW });
    assert.equal(resource.contract, "agent-friendly-web.mcp-resource.v1");
    assert.equal(resource.uri, uri);
    assert.equal(resource.generated_at, NOW);
    assert.equal(JSON.stringify(resource).includes("project_id"), false);
    assert.equal(JSON.stringify(resource).includes("owner_email"), false);
    assert.equal(JSON.stringify(resource).includes("sk-secret-value"), false);
  }

  await assert.rejects(
    readPublicMcpResource("afw://private/project"),
    (error) => error instanceof PublicMcpError && error.code === "resource_not_found",
  );
});

function briefFixture() {
  return {
    target: "https://example.com",
    checkedAt: NOW,
    evidence: {
      robots: true, sitemap: true, directAnswers: true, structuredData: false,
      llms: true, markdown: true, ownership: true, sources: true,
      mcp: true, payments: true, arbitrarySignal: true,
    },
    readiness: { score: 95, level: "AF-5 transaccional" },
    probes: PUBLIC_AUDIT_PROBES.map(({ id, path }) => ({
      id, path, status: 200, bytes: 352,
      contentType: id === "home" ? "text/html; charset=utf-8" : id === "markdown" ? "text/markdown" : "text/plain",
      detected: true,
    })),
    limits: ["Public signals only."],
  };
}

test("brief audit reuses one observation, keeps the default and limits escaped data", async (t) => {
  const url = "https://example.com/products/fixture-private-path?ref=fixture-private-query#fixture-private-fragment";
  const observation = briefFixture();
  let calls = 0;
  const run = (options = {}) => executePublicMcpTool("audit_public_site", { url, ...options }, {
    now: () => NOW, runPublicAudit: async (input) => {
      assert.equal(input, url);
      calls += 1;
      return observation;
    },
  });
  const full = await run();
  assert.deepEqual(await run({ detail: "full" }), full);
  assert.deepEqual(full.input, { url });
  assert.equal(full.result.report.probes.length, PUBLIC_AUDIT_PROBES.length);
  const fullBytes = Buffer.byteLength(JSON.stringify(full));
  for (const locale of ["es", "en", "pt"]) {
    const before = calls;
    const response = await run({ detail: "brief", locale });
    assert.equal(calls, before + 1);
    assert.deepEqual(response.input, { url: observation.target, detail: "brief", locale });
    const { brief } = response.result;
    assert.equal(brief.target, observation.target);
    assert.equal(brief.checkedAt, NOW);
    assert.equal(brief.scope, "homepage_and_fixed_public_probes");
    assert.equal(brief.requestedPathTargeted, false);
    assert.equal(brief.publicationAuthorized, false);
    assert.deepEqual(brief.verifiedActions, []);
    assert.deepEqual(brief.notTested, full.result.report.scoreScope.notTested);
    assert.deepEqual(response.blocked_actions, full.blocked_actions);
    assert.equal(brief.signals.structuredData, "not_detected");
    assert.equal(brief.signals.robots, "detected");
    assert.equal(brief.http.home, 200);
    assert.equal(brief.nextStep.id, "answers");
    assert.equal(brief.nextStep.instruction, buildScanActionPlan(observation, locale).actions[1].self);
    assert.match(response.limits.join(" "), { es: /portada/, en: /homepage/, pt: /página inicial/ }[locale]);
    const json = JSON.stringify(response);
    assert.doesNotMatch(json, /fixture-private-|arbitrarySignal|AF-5|transaccional/);
    const briefBytes = Buffer.byteLength(json);
    t.diagnostic(JSON.stringify({ locale, fullBytes, briefBytes }));
    assert.ok(briefBytes * 2 < fullBytes);
  }
  observation.probes[0].link = "fixture-private-unsafe-link";
  observation.limits.push("fixture-private-unsafe-limit");
  const result = await run({ detail: "brief" });
  assert.equal(result.result.brief.locale, "es");
  assert.doesNotMatch(JSON.stringify(result), /fixture-private-/);
});

test("failed reads stay unverified, even if the scanner returns booleans", async () => {
  const run = async (observation) => (await executePublicMcpTool("audit_public_site", {
    url: observation.target, detail: "brief", locale: "en",
  }, { runPublicAudit: async () => observation })).result.brief;
  for (const override of [{ status: 0 }, { status: 302 }, { status: 403 }, { status: 500 },
    { bytes: 0 }, { contentType: "application/json" }]) {
    const observation = briefFixture();
    Object.assign(observation.probes[0], override);
    const brief = await run(observation);
    assert.equal(brief.signals.directAnswers, "unverified");
    assert.equal(brief.signals.structuredData, "unverified");
    assert.equal(brief.nextStep.id, "verify_access");
  }
  const observation = briefFixture();
  observation.evidence.sitemap = false;
  observation.probes.find((p) => p.id === "sitemap").status = 404;
  const alternative = observation.probes.find((p) => p.id === "wp-sitemap");
  alternative.status = 503;
  assert.equal((await run(observation)).signals.sitemap, "unverified");
  alternative.status = 404;
  assert.equal((await run(observation)).signals.sitemap, "not_detected");
  observation.probes = [];
  assert.equal((await run(observation)).nextStep.id, "verify_access");
});

test("brief suggests an answer check after all basic signals and rejects invalid options before scanning", async () => {
  const observation = briefFixture();
  observation.evidence.structuredData = true;
  let calls = 0;
  const run = options => executePublicMcpTool("audit_public_site", { url: observation.target, ...options },
    { runPublicAudit: async () => { calls++; return observation; } });
  for (const locale of ["es", "en", "pt"]) {
    const { result: { brief } } = await run({ detail: "brief", locale });
    assert.equal(brief.nextStep.id, "check_answer");
    assert.equal(brief.nextStep.title, prepareAnswerCheck(buildScanActionPlan(observation, locale)).title);
  }
  for (const options of [{ detail: "other" }, { detail: null }, { locale: "fr" }, { locale: ["es"] },
    { detail: "brief", locale: null }, { detail: "brief", url: "https://user:password@example.com" }]) {
    await assert.rejects(run(options), PublicMcpError);
  }
  assert.equal(calls, 3);
  observation.target = "https://example.org";
  await assert.rejects(run({ detail: "brief", url: "https://example.com" }), { code: "audit_failed" });
});

test("brief requires supporting resources for positives, not just any reachable sibling", async () => {
  const scan = async (changes) => {
    const fixture = briefFixture();
    for (const [id, patch] of Object.entries(changes)) {
      Object.assign(fixture.probes.find(p => p.id === id), patch);
    }
    return (await executePublicMcpTool("audit_public_site", { url: fixture.target, detail: "brief" },
      { runPublicAudit: async () => fixture })).result.brief;
  };
  for (const status of [403, 404]) {
    const inaccessible = { status, detected: false };
    const html = { contentType: "text/html" };
    const result = await scan({
      home: { ...inaccessible, link: '<https://example.com>; type="text/markdown"' },
      markdown: html, robots: html, sitemap: inaccessible, "wp-sitemap": html,
      llms: html, "llms-full": inaccessible,
    });
    for (const key of ["robots", "sitemap", "markdown", "llms", "sources"]) {
      assert.equal(result.signals[key], "unverified");
    }
    assert.equal(result.nextStep.id, "verify_access");
    assert.equal(result.signals[result.nextStep.signal], "unverified");
    const alt = await scan({ home: inaccessible, sitemap: inaccessible, llms: inaccessible });
    assert.equal(alt.signals.markdown, "detected");
    assert.equal(alt.signals.sitemap, "detected");
    assert.equal(alt.signals.llms, "detected");
    const noBody = await scan({ markdown: inaccessible, "llms-full": inaccessible, llms: inaccessible });
    assert.equal(noBody.signals.markdown, "unverified");
    assert.equal(noBody.signals.llms, "unverified");
  }
  for (const patch of [{ bytes: 0 }, { detected: false }, { contentType: "text/plain" },
    { contentType: "text/markdown-not-a-mime" }]) {
    const result = await scan({ markdown: patch });
    assert.equal(result.signals.markdown, "unverified");
  }
  const result = await scan({ llms: { status: 403 }, "llms-full": { status: 404 } });
  assert.equal(result.nextStep.id, "answers");
  assert.equal(result.nextStep.signal, "structuredData");
  assert.equal(result.signals.llms, "unverified");
});
