import { buildScanActionPlan, prepareAnswerCheck } from "./scan-action-plan.mjs";

const messages = {
  es: {
    scope: "Solo portada y recursos públicos predefinidos. No se analiza la ruta indicada en particular ni se ejecuta JavaScript.",
    gap: "No detectar una señal no confirma su ausencia. No se guardan datos ni se hacen cambios.",
    check: "Verificar el acceso",
    instruction: "Comprobá que la dirección y los recursos públicos respondan antes de decidir qué modificar.",
  },
  en: {
    scope: "Only the homepage and fixed public resources are checked. No targeted deep-page inspection or JavaScript execution.",
    gap: "An undetected signal may still exist. Nothing is saved or changed.",
    check: "Verify access",
    instruction: "Check that the address and public resources respond before deciding what to change.",
  },
  pt: {
    scope: "Somente a página inicial e recursos públicos predefinidos. Não há análise específica do caminho informado nem execução de JavaScript.",
    gap: "Um sinal não detectado ainda pode existir. Nada é salvo ou alterado.",
    check: "Verificar o acesso",
    instruction: "Confira se o endereço e os recursos públicos respondem antes de decidir o que alterar.",
  },
};

// A failed probe can produce false in the raw detector. Keep it distinct from
// a checked negative. For a positive, one readable source suffices.
const paths = {
  robots: ["robots"],
  sitemap: ["sitemap", "wp-sitemap"],
  directAnswers: ["home"],
  structuredData: ["home"],
  llms: ["llms", "llms-full"],
  markdown: ["home", "markdown"],
  ownership: ["home"],
  sources: ["home"],
};

export function buildPublicAuditBrief(report, locale) {
  const copy = messages[locale];
  const probes = new Map(report.probes.map(probe => [probe.id, probe]));
  function readable(id) {
    const probe = probes.get(id);
    return probe?.status === 200 && probe.bytes > 0 && (id !== "home" ||
      /^(text\/html|application\/xhtml\+xml)(?:\s*;|$)/i.test(probe.contentType));
  }
  function supports(signal, id) {
    const probe = probes.get(id);
    if (!readable(id) || !probe.detected) return false;
    const mime = probe.contentType.split(";", 1)[0].trim().toLowerCase();
    // The raw detector also accepts a link on the homepage. A mention alone
    // cannot substantiate a readable Markdown response in this brief.
    if (signal === "markdown") return id === "markdown" && mime === "text/markdown";
    if (signal === "sitemap") return ["application/xml", "text/xml", "text/plain"].includes(mime);
    if (signal === "robots") return mime === "text/plain";
    if (signal === "llms") return ["text/plain", "text/markdown"].includes(mime);
    return id === "home";
  }
  const checked = id => readable(id) || (id !== "home" && [404, 410].includes(probes.get(id)?.status));
  const evidence = {};
  for (const [signal, ids] of Object.entries(paths)) {
    if (report.evidence[signal] === true && ids.some(id => supports(signal, id))) evidence[signal] = true;
    if (report.evidence[signal] === false && ids.every(checked)) evidence[signal] = false;
  }
  const plan = buildScanActionPlan({ ...report, evidence }, locale);
  const signals = Object.fromEntries(plan.actions.flatMap(action =>
    action.signals.map(signal => [signal.id, signal.state])));
  const answer = prepareAnswerCheck(plan);
  const primary = plan.actions.find(action => action.state !== "detected");
  let nextStep;
  if (!readable("home") || primary?.state === "unverified") {
    const signal = readable("home") ? primary.signals.find(s => s.state === "unverified").id : "directAnswers";
    nextStep = { id: "verify_access", signal, title: copy.check, instruction: copy.instruction };
  } else if (answer) {
    nextStep = { id: "check_answer", signal: "directAnswers", title: answer.title, instruction: answer.steps.join(" ") };
  } else {
    const signal = primary.signals.find(s => s.state === "not_detected").id;
    nextStep = { id: primary.id, signal, title: primary.title, instruction: primary.self };
  }
  // Never echo raw paths, headers, link contents, arbitrary signals or AF labels.
  const http = Object.fromEntries([...new Set(Object.values(paths).flat())].map(id =>
    [id, probes.get(id)?.status || null]));
  const { basis, verifiedActions, notTested, summary } = report.scoreScope;
  const brief = {
    target: plan.target, checkedAt: plan.checkedAt, locale,
    scope: "homepage_and_fixed_public_probes", requestedPathTargeted: false,
    basis, verifiedActions, notTested, publicationAuthorized: false,
    http, signals, nextStep,
  };
  return { brief, limits: [copy.scope, summary[locale], copy.gap] };
}
