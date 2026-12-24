import { knownGoalCodes } from './copilot-goal-contract.mjs';

// Fixed copy only. No narrative, account data or evidence is interpolated here.
const prompts = {
  goals: [
    '¿Qué querés que alguien pueda hacer en tu web? Si dudás, empezá por explicar lo que ofrecés. Después podemos sumar otras opciones.',
    'What should someone be able to do on your site? If you are unsure, start by explaining your offer. We can add more later.',
    'O que você quer que alguém consiga fazer no site? Na dúvida, comece explicando o que oferece. Depois podemos incluir outras opções.',
  ],
  organization: [
    '¿Con qué nombre te conocen? Puede ser tu nombre, tu marca o el de tu proyecto.',
    'What name do people know you by? It can be your name, your brand or your project.',
    'Por qual nome as pessoas conhecem você? Pode ser seu nome, sua marca ou seu projeto.',
  ],
  website: [
    '¿Ya tenés una web pública? Pegá su dirección. Si solo usás redes, elegí «Dejarlo para después» y seguimos.',
    'Already have a public site? Paste its address. If you only use social media, choose “Leave this for later” to keep going.',
    'Já tem um site público? Cole o endereço. Se usa apenas redes sociais, escolha “Deixar para depois” para continuar.',
  ],
  audience: [
    '¿A quién querés ayudar primero? Pensá en una persona que te consulta y en lo que necesita, sin incluir datos personales.',
    'Who do you want to help first? Think about a typical customer and what they need. Leave out personal details.',
    'Quem você quer ajudar primeiro? Pense em quem costuma procurar você e no que precisa, sem incluir dados pessoais.',
  ],
  languages: [
    '¿En qué idiomas podés atender consultas hoy? Empecemos por los que ya usás con tus clientes.',
    'Which languages can you answer questions in today? Start with the ones you already use with customers.',
    'Em quais idiomas você atende hoje? Comece pelos que já usa com clientes.',
  ],
  cms: [
    '¿Qué usás para editar la web? Puede ser WordPress u otra herramienta. Si todavía no elegiste una, dejalo para después.',
    'What do you use to edit the site? It might be WordPress or another tool. You can skip this if you have not chosen one yet.',
    'O que você usa para editar o site? Pode ser WordPress ou outra ferramenta. Se ainda não escolheu, deixe para depois.',
  ],
  hosting: [
    '¿Qué empresa mantiene tu web en línea? Con el nombre alcanza. Si no lo sabés, podemos seguir.',
    'Which company keeps your website online? The name is enough. You can skip this if you are unsure.',
    'Qual empresa mantém seu site no ar? Basta o nome. Se não souber, podemos continuar.',
  ],
  contentSources: [
    '¿Dónde está la información más actual sobre lo que ofrecés? Elegí las fuentes que vos podés confirmar.',
    'Where do you keep the latest information about your offer? Choose the sources you can confirm.',
    'Onde estão as informações mais recentes sobre o que você oferece? Escolha as fontes que pode confirmar.',
  ],
  control: [
    '¿Quién podría hacer cambios en la web? Alcanza con elegir la opción más cercana. Nunca compartas claves.',
    'Who could make changes to your site? Choose the closest option. Never share passwords.',
    'Quem poderia alterar o site? Escolha a opção mais próxima. Nunca compartilhe senhas.',
  ],
};

const scope = {
  discovery: ['Primero revisemos que tu nombre y tu página oficial coincidan.', 'First, let’s check your name against your official page.', 'Primeiro, vamos conferir seu nome na página oficial.'],
  content: ['Te propongo comparar lo que ofrecés con tus condiciones vigentes y marcar cualquier diferencia.', 'Let’s compare your offer with your current terms and flag any differences.', 'Vamos comparar sua oferta com as condições atuais e marcar as diferenças.'],
  tools: ['Para responder consultas, elijamos una fuente vigente y qué datos se pueden mostrar. Si falta evidencia, dejemos la respuesta pendiente.', 'For questions, choose a current source and decide which details can be shown. Leave unsupported answers pending.', 'Para consultas, escolha uma fonte atual e quais dados podem ser exibidos. Deixe pendentes as respostas sem respaldo.'],
  actions: ['Antes de habilitar una acción, definamos quién la aprueba y cómo cancelar o corregir un pedido. Este borrador no ejecuta acciones.', 'Before enabling an action, decide who approves it and how to cancel or correct a request. This draft runs no actions.', 'Antes de habilitar uma ação, defina quem a aprova e como cancelar ou corrigir um pedido. Este rascunho não executa ações.'],
  payments: ['Antes de ofrecer pagos, revisemos importe, moneda, devoluciones y quién confirma cada cobro. Este borrador no autoriza pagos.', 'Before offering payments, check the amount, currency, refunds and who confirms each charge. This draft authorizes no payments.', 'Antes de oferecer pagamentos, confira valor, moeda, reembolsos e quem confirma cada cobrança. Este rascunho não autoriza pagamentos.'],
  pending: ['Podés retomar el objetivo cuando quieras. Así podemos elegir qué conviene preparar.', 'Return to your goal when you are ready so we can decide what to prepare.', 'Retome o objetivo quando quiser para decidirmos o que preparar.'],
};

/** Return a single cue for the declared goal with the greatest need for oversight. */
export function copilotCue(kind, field, goals, locale) {
  const index = locale === 'en' ? 1 : locale === 'pt' ? 2 : 0;
  if (kind === 'ask' && Object.hasOwn(prompts, field)) return prompts[field][index];
  if (kind !== 'summary') return '';
  const known = knownGoalCodes(goals);
  const focus = ['payments', 'actions', 'tools', 'content', 'discovery'].find(goal => known.includes(goal));
  return scope[focus ?? 'pending'][index];
}
