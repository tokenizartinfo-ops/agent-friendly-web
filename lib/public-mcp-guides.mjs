export const MCP_GUIDE_INDEX_URI = "afw://guides/v1";
export const MCP_GUIDE_CONTRACT = "agent-friendly-web.mcp-guide.v1";
export const MCP_GUIDE_SCHEMA = "https://agentfriendlyweb.dev/schemas/mcp-guide.v1.json";
export const MCP_GUIDE_TEXT_BYTE_LIMIT = Object.freeze({ index: 1200, guide: 2500, detail: 2500 });

const auditUri = MCP_GUIDE_INDEX_URI + "/audit-site";
const createUri = MCP_GUIDE_INDEX_URI + "/create-site";
const verifyUri = MCP_GUIDE_INDEX_URI + "/verify-evidence";
const foundationUri = createUri + "/af1-af2";

const goals = [
  { id: "audit-site", title: "Probar un sitio existente", uri: auditUri },
  { id: "create-site", title: "Preparar AF-1 y AF-2 desde cero", uri: createUri },
  { id: "verify-evidence", title: "Verificar evidencia publicada", uri: verifyUri },
];

const siteAudit = {
  kind: "tool",
  when: "Tenés una URL pública HTTP(S) confirmada.",
  name: "audit_public_site",
  arguments: {},
  inputs: [{ name: "url", type: "string", required: true }],
};

const guides = new Map([
  [MCP_GUIDE_INDEX_URI, {
    title: "Empezar con AFW",
    description: "Elegí un objetivo y leé solo la guía correspondiente.",
    sources: ["methodology"],
    data: {
      kind: "index",
      schema: MCP_GUIDE_SCHEMA,
      next_step: "Elegí un objetivo y pedí su URI con resources/read.",
      goals,
    },
  }],
  [auditUri, {
    title: goals[0].title,
    description: "Primera lectura pública y criterio para revisar la evidencia.",
    sources: ["audit", "methodology"],
    data: {
      kind: "guide",
      goal: goals[0].id,
      next_step: "Confirmá la dirección pública que querés evaluar.",
      steps: [
        siteAudit,
        { kind: "review", instruction: "Revisá la fecha, las señales observadas y los límites. Elegí una mejora comprobable para volver a medir." },
        { kind: "resource", when: "Si necesitás entender la escala o las categorías del informe.", uri: "afw://methodology/v1" },
      ],
    },
  }],
  [createUri, {
    title: goals[1].title,
    description: "Contenido inicial, descubrimiento y revisión del titular.",
    sources: ["methodology"],
    data: {
      kind: "guide",
      goal: goals[1].id,
      next_step: "Anotá qué ofrecés, a quién ayudás y qué fuente lo respalda. Dejá lo que falte como pendiente.",
      steps: [
        { kind: "resource", when: "Para definir las primeras páginas y la evidencia que vas a comprobar.", uri: foundationUri },
        {
          kind: "tool",
          when: "Si querés entender los niveles de AFW.",
          name: "get_afw_methodology",
          arguments: { section: "levels" },
          inputs: [],
        },
        {
          kind: "consent_gate",
          when: "Antes de consultar un expediente privado o publicar en nombre del titular.",
          requires: ["Identidad verificada", "Permiso y consentimiento para el propósito actual", "Aprobación de publicación si corresponde"],
        },
        { ...siteAudit, when: "Cuando el sitio tenga una URL pública confirmada." },
      ],
    },
  }],
  [verifyUri, {
    title: goals[2].title,
    description: "Integridad de OKF o evidencia de un perfil publicado.",
    sources: ["okf", "registry"],
    data: {
      kind: "guide",
      goal: goals[2].id,
      next_step: "Elegí si vas a revisar la release OKF de AFW o un perfil público del Registry.",
      steps: [
        { kind: "resource", when: "Si vas a revisar la release OKF de AFW.", uri: "afw://okf/v0.2" },
        {
          kind: "tool",
          when: "Para verificar los archivos de la release publicada OKF v0.2 de AFW.",
          name: "verify_public_okf_release",
          arguments: { release: "v0.2" },
          inputs: [],
        },
        {
          kind: "tool",
          when: "Si tenés el identificador (slug) de un perfil ya publicado y, si aplica, su versión.",
          name: "get_public_registry_profile",
          arguments: {},
          inputs: [
            { name: "slug", type: "string", required: true },
            { name: "version", type: "integer", required: false },
          ],
        },
        { kind: "review", instruction: "Separá integridad de archivos, declaraciones del titular y observaciones fechadas. Cada una respalda una afirmación distinta." },
      ],
    },
  }],
  [foundationUri, {
    title: "Lista de preparación AF-1 y AF-2",
    description: "Qué preparar y cómo reconocer evidencia pública cuando exista.",
    sources: ["methodology"],
    data: {
      kind: "detail",
      goal: goals[1].id,
      checklist: [
        {
          stage: "AF-1",
          prepare: "Armá páginas públicas con rutas claras y planificá sitemap y política de rastreo.",
          verify: "Con el dominio publicado, comprobá las rutas, el sitemap y la política que el sitio devuelve.",
        },
        {
          stage: "AF-2",
          prepare: "Escribí respuestas claras con fuentes, fechas y un responsable. Identificá los datos declarados por el titular.",
          verify: "Comprobá que cada respuesta publicada sea legible, vigente y tenga respaldo. Registrá los datos que siguen pendientes.",
        },
      ],
    },
  }],
]);

export const MCP_GUIDE_RESOURCE_URIS = Object.freeze([...guides.keys()]);

export function getPublicMcpGuide(uri) {
  return guides.get(uri);
}
