// AF v1 records signal coverage. Its category status "verified" only means
// that every weighted check in that category matched. Never copy action claims
// from a target page or from an incoming observation into this scope.
export const PUBLIC_SCORE_SCOPE = Object.freeze({
  basis: 'public_signals',
  verifiedActions: Object.freeze([]),
  notTested: Object.freeze(['tool_execution', 'delegation', 'payments']),
  summary: Object.freeze({
    es: 'El puntaje mide señales públicas. Esta auditoría no prueba el uso de herramientas, la delegación de tareas ni los pagos.',
    en: 'The score measures public signals. This audit does not test tool use, task delegation or payments.',
    pt: 'A pontuação mede sinais públicos. Esta auditoria não testa o uso de ferramentas, a delegação de tarefas nem os pagamentos.',
  }),
});

const messages = {
  es: {
    label: 'Cobertura técnica',
    hint: 'Encontramos una referencia a pagos. Si los ofrecés, comprobá el proceso por separado.',
    missing: 'No detectamos señales de pago en la portada. Si tu sitio solo informa, podés dejarlo así.',
    unknown: 'La lectura de la portada quedó incompleta. Revisá la dirección antes de sacar conclusiones.',
  },
  en: {
    label: 'Technical coverage',
    hint: 'We found a payment reference. If you take payments, check the process separately.',
    missing: 'We found no payment signals on the homepage. An informational site may not need them.',
    unknown: 'The homepage check was incomplete. Check the address before drawing conclusions.',
  },
  pt: {
    label: 'Cobertura técnica',
    hint: 'Encontramos uma referência a pagamentos. Se você os aceita, verifique o processo separadamente.',
    missing: 'Não detectamos sinais de pagamento na página inicial. Um site informativo pode dispensá-los.',
    unknown: 'A leitura da página inicial ficou incompleta. Confira o endereço antes de tirar conclusões.',
  },
};

export function coverageLabel(level, locale) {
  const { label } = messages[locale] ?? messages.es;
  const code = /^AF-[0-5](?=\s|$)/.exec(level)?.[0];
  return code ? code + ' · ' + label : label;
}

export function paymentContext(report, locale) {
  const copy = messages[locale] ?? messages.es;
  const home = report.probes?.find(probe => probe.id === 'home');
  if (home?.status !== 200 || !(home.bytes > 0) || !/^(text\/html|application\/xhtml\+xml)(?:\s*;|$)/i.test(home.contentType)) return copy.unknown;
  if (report.evidence?.payments === true) return copy.hint;
  return report.evidence?.payments === false ? copy.missing : copy.unknown;
}
