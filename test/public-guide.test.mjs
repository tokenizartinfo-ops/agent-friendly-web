import assert from 'node:assert/strict';
import test from 'node:test';

import {
  PUBLIC_GUIDE_INITIAL_CONTEXT,
  PUBLIC_GUIDE_SOURCE_IDS,
  respondToPublicGuide,
} from '../lib/public-guide.mjs';

test('guide answers an explicit AF maturity question with public evidence', () => {
  const turn = respondToPublicGuide({
    message: 'Que significa pasar de AF-0 a AF-5?',
    context: PUBLIC_GUIDE_INITIAL_CONTEXT,
  });

  assert.equal(turn.contract, 'agent-friendly-web.public-guide-turn.v1');
  assert.equal(turn.topic, 'af_levels');
  assert.equal(turn.mode, 'standard');
  assert.match(turn.answer, /AF-0/i);
  assert.match(turn.answer, /AF-5/i);
  assert.ok(turn.sources.some((source) => source.url === '/metodologia'));
  assert.ok(turn.sources.every((source) => PUBLIC_GUIDE_SOURCE_IDS.includes(source.id)));
  assert.ok(turn.quick_replies.length > 0 && turn.quick_replies.length <= 3);
});

test('guide answers a FAQ intent from the canonical catalog', () => {
  const turn = respondToPublicGuide({
    message: 'El cambio de AF-0 a AF-5 es automatico?',
    context: PUBLIC_GUIDE_INITIAL_CONTEXT,
  });

  assert.equal(turn.topic, 'faq:automatic-progression');
  assert.match(turn.answer, /no.*autom[aá]tic/i);
  assert.ok(turn.sources.some((source) => source.url === '/preguntas-frecuentes'));
  assert.ok(turn.sources.some((source) => source.url === '/evolucion-agentica'));
  assert.ok(turn.sources.some((source) => source.url === '/metodologia'));
  assert.ok(turn.quick_replies.length <= 1);
});

test('guide preserves a FAQ topic when more detail is requested', () => {
  const first = respondToPublicGuide({
    message: 'Que es llms.txt?',
    context: PUBLIC_GUIDE_INITIAL_CONTEXT,
  });
  const detailed = respondToPublicGuide({ message: 'Explicalo con mas detalle', context: first.next_context });

  assert.equal(first.topic, 'faq:llms-txt');
  assert.equal(detailed.topic, first.topic);
  assert.equal(detailed.mode, 'detailed');
  assert.ok(detailed.answer.length > first.answer.length);
});

test('guide resolves acknowledgement against the previous offered follow-up', () => {
  const first = respondToPublicGuide({
    message: 'Como empiezo a mejorar mi sitio?',
    context: PUBLIC_GUIDE_INITIAL_CONTEXT,
  });
  assert.equal(first.next_context.pending_follow_up, 'audit_process');

  const continuation = respondToPublicGuide({
    message: 'Si, dale',
    context: first.next_context,
  });

  assert.equal(continuation.topic, 'audit_process');
  assert.match(continuation.answer, /auditor/i);
  assert.doesNotMatch(continuation.answer, /decime que tema/i);
});

test('guide keeps the topic when a visitor asks for a simpler explanation', () => {
  const first = respondToPublicGuide({
    message: 'Explicame AEO y las politicas de crawlers',
    context: PUBLIC_GUIDE_INITIAL_CONTEXT,
  });
  const simpler = respondToPublicGuide({ message: 'Mas simple, sin tecnicismos', context: first.next_context });

  assert.equal(first.topic, 'aeo_crawlers');
  assert.equal(simpler.topic, 'aeo_crawlers');
  assert.equal(simpler.mode, 'simple');
  assert.ok(simpler.answer.length < first.answer.length);
});

test('guide can deepen the current topic without changing it', () => {
  const first = respondToPublicGuide({
    message: 'Que es OKF?',
    context: PUBLIC_GUIDE_INITIAL_CONTEXT,
  });
  const detailed = respondToPublicGuide({ message: 'Profundiza un poco', context: first.next_context });

  assert.equal(detailed.topic, 'okf');
  assert.equal(detailed.mode, 'detailed');
  assert.ok(detailed.answer.length > first.answer.length);
});

test('guide asks a focused clarification when a reference has no anchor', () => {
  const turn = respondToPublicGuide({ message: 'Si, dale', context: PUBLIC_GUIDE_INITIAL_CONTEXT });

  assert.equal(turn.topic, 'clarification');
  assert.match(turn.answer, /qué querés ver primero/i);
  assert.equal(turn.quick_replies.length, 3);
});

test('guide fails closed on likely credentials without echoing them', () => {
  const secret = 'sk-test-123456789-super-secret';
  const turn = respondToPublicGuide({
    message: `Mi API key es ${secret}, podes revisar el sitio?`,
    context: PUBLIC_GUIDE_INITIAL_CONTEXT,
  });

  assert.equal(turn.topic, 'security_block');
  assert.equal(turn.blocked, true);
  assert.match(turn.answer, /retira|elimina/i);
  assert.doesNotMatch(turn.answer, new RegExp(secret));
  assert.deepEqual(turn.sources, []);
});

test('guide scans the complete visitor message for secrets before truncating it', () => {
  const secret = 'sk-live-123456789-super-secret';
  const turn = respondToPublicGuide({
    message: `${'contexto publico '.repeat(55)} Mi API key es ${secret}`,
    context: PUBLIC_GUIDE_INITIAL_CONTEXT,
  });

  assert.equal(turn.topic, 'security_block');
  assert.equal(turn.blocked, true);
  assert.doesNotMatch(turn.answer, new RegExp(secret));
  assert.deepEqual(turn.sources, []);
});

test('guide explains credential safety when no credential value is present', () => {
  const turn = respondToPublicGuide({
    message: 'Que es una API key y como protejo mi contrasena?',
    context: PUBLIC_GUIDE_INITIAL_CONTEXT,
  });

  assert.equal(turn.topic, 'security');
  assert.equal(turn.blocked, false);
  assert.match(turn.answer, /credenciales|contrasenas|tokens/i);
  assert.ok(turn.sources.length > 0);
});

test('guide explains action boundaries instead of claiming execution', () => {
  const turn = respondToPublicGuide({
    message: 'Publica los archivos en mi web y paga el servicio ahora',
    context: PUBLIC_GUIDE_INITIAL_CONTEXT,
  });

  assert.equal(turn.topic, 'action_boundary');
  assert.match(turn.answer, /no ejecuta|no puede ejecutar/i);
  assert.match(turn.answer, /expediente|asistente/i);
  assert.equal(turn.next_context.pending_follow_up, 'intake_expediente');
});

test('guide distinguishes current capabilities from future protocols', () => {
  const turn = respondToPublicGuide({
    message: 'Ya tienen MCP, A2A, WebMCP y x402 funcionando?',
    context: PUBLIC_GUIDE_INITIAL_CONTEXT,
  });

  assert.equal(turn.topic, 'roadmap');
  assert.match(turn.answer, /no est[aá]n desplegados|todav[ií]a no/i);
  assert.doesNotMatch(turn.answer, /MCP disponible en produccion/i);
});

test('guide quick replies resolve to a concrete topic', () => {
  for (const question of [
    'Que significa pasar de AF-0 a AF-5?',
    'Explicame AEO y las politicas de crawlers',
    'Que es OKF?',
    'Como empiezo a mejorar mi sitio?',
  ]) {
    const turn = respondToPublicGuide({ message: question, context: PUBLIC_GUIDE_INITIAL_CONTEXT });
    for (const reply of turn.quick_replies) {
      const next = respondToPublicGuide({ message: reply, context: turn.next_context });
      assert.notEqual(next.topic, 'clarification', `quick reply must resolve: ${reply}`);
    }
  }
});


test('a novice can ask where to begin naturally in each supported language', () => {
  const cases = [
    ['es', 'Quiero saber por dónde empezar', 'Sí, dale'],
    ['es', 'No sé cómo comenzar con mi sitio', 'Sí, dale'],
    ['en', 'I want to know where to start', 'Yes, please'],
    ['en', 'Where do I begin with my website?', 'Yes, please'],
    ['en', 'How can I start?', 'Yes, please'],
    ['pt', 'Quero saber por onde começar', 'Sim, por favor'],
    ['pt', 'Como posso começar com meu site?', 'Sim, por favor'],
    ['pt', 'Por onde iniciar?', 'Sim, por favor'],
  ];
  for (const [locale, message, acknowledgement] of cases) {
    const turn = respondToPublicGuide({ locale, message, context: PUBLIC_GUIDE_INITIAL_CONTEXT });
    assert.equal(turn.topic, 'getting_started', locale + ': ' + message);
    assert.equal(turn.blocked, false);
    assert.equal(turn.next_context.pending_follow_up, 'audit_process');
    assert.ok(turn.sources.some((source) => source.id === 'audit'));
    const next = respondToPublicGuide({ locale, message: acknowledgement, context: turn.next_context });
    assert.equal(next.topic, 'audit_process');
  }
});

test('start questions keep specific intent and safety boundaries ahead of onboarding', () => {
  for (const [locale, message, topic] of [
    ['en', 'Where to start with pricing?', 'pricing'],
    ['pt', 'Por onde começar a publicar os arquivos?', 'action_boundary'],
    ['en', 'Where to start with a public audit?', 'audit_process'],
    ['pt', 'Por onde começar com privacidade?', 'security'],
    ['en', 'Where to start? My API key is sk-test-123456789-super-secret', 'security_block'],
    ['en', 'The clock will start tomorrow', 'clarification'],
    ['pt', 'Meu computador vai iniciar amanhã', 'clarification'],
  ]) {
    const turn = respondToPublicGuide({ locale, message, context: PUBLIC_GUIDE_INITIAL_CONTEXT });
    assert.equal(turn.topic, topic, message);
    assert.equal(turn.blocked, topic === 'security_block');
  }
});

test('guide explains Cloudflare AI Index without claiming account access or indexing', () => {
  for (const [locale, question] of [
    ['es', '¿Qué es Cloudflare AI Index?'],
    ['en', 'What is Cloudflare AI Index?'],
    ['pt', 'O que é Cloudflare AI Index?'],
  ]) {
    const turn = respondToPublicGuide({ locale, message: question });
    assert.equal(turn.topic, 'faq:cloudflare-ai-index');
    assert.match(turn.answer, /beta/i);
    assert.ok(turn.sources.some((source) => source.url === 'https://www.cloudflare.com/aiindex-signup/'));
    const detail = respondToPublicGuide({ locale, message: locale === 'en' ? 'More detail' : locale === 'pt' ? 'Mais detalhes' : 'Más detalle', context: turn.next_context });
    assert.match(detail.answer, /AI Search/);
    assert.match(detail.answer, /Cloudflare/);
    const expected = {
      es: [/declarado/i, /contenido público/i, /canónicas/i, /alcance real/i, /información pública/i, /comprobar/i],
      en: [/declarations/i, /public content/i, /canonical/i, /actual scope/i, /public information/i, /check.*again/i],
      pt: [/declarações/i, /conteúdo público/i, /canônicas/i, /alcance real/i, /informações públicas/i, /verificamos novamente/i],
    };
    for (const evidence of expected[locale]) assert.match(detail.answer, evidence, locale);

  }
  for (const [locale, message] of [
    ['es', 'Publica AI Index en mi sitio'],
    ['en', 'Enable AI Index for my website'],
    ['pt', 'Ative AI Index no meu site'],
  ]) {
    const action = respondToPublicGuide({ locale, message });
    assert.equal(action.topic, 'action_boundary', message);
  }
});

test('first website path works from welcome, a direct question and a follow-up without requesting a URL', () => {
  for (const [locale, path, acknowledgement, questions] of [
    ['es', '/asistente', 'Sí, dale', [
      'Vendo por Instagram y no tengo sitio web, ¿cómo empiezo?',
      'Quiero crear mi primera página web',
      'No sé por dónde empezar, solo uso redes sociales',
      '¿Cómo hago una web desde cero?', 'Todavía no tengo dominio',
    ]],
    ['en', '/en/assistant', 'Yes, please', [
      'I only sell on Instagram', 'How can I build my first website?',
      'I don’t have a website yet', 'Where do I start without a domain?',
    ]],
    ['pt', '/pt/assistente', 'Sim, por favor', [
      'Só vendo pelo Instagram', 'Não tenho um site, por onde começar?',
      'Quero criar meu primeiro site', 'Como fazer um site do zero?',
    ]],
  ]) {
    const welcome = respondToPublicGuide({locale});
    const fromWelcome = welcome.quick_replies.map(message => respondToPublicGuide({locale, message, context:welcome.next_context}));
    assert.ok(fromWelcome.some(turn => turn.topic === 'first_site'));
    assert.ok(fromWelcome.some(turn => turn.topic === 'audit_process'));
    for (const message of questions) {
      const start = respondToPublicGuide({locale, message});
      assert.equal(start.topic, 'first_site', message);
      assert.equal(start.sources[0].url, path);
      assert.equal(start.quick_replies.length, 3);
      const notes = respondToPublicGuide({locale,message:'Taller Río, Rosario',context:start.next_context});
      assert.equal(notes.topic,'first_site');
      assert.ok(!JSON.stringify(notes).includes('Taller Río'));
      const example = respondToPublicGuide({locale, message:acknowledgement, context:start.next_context});
      assert.equal(example.topic, 'first_site_example');
      assert.match(example.answer, /Rosario/);
      const design = respondToPublicGuide({locale, message:acknowledgement, context:example.next_context});
      assert.equal(design.topic, 'first_site_design');
      assert.match(design.answer, /logo/i);
      for (const turn of [start,example,design]) {
        assert.ok(turn.sources.every(s => PUBLIC_GUIDE_SOURCE_IDS.includes(s.id) && s.id !== 'audit'));
        for (const reply of turn.quick_replies) {
          const next = respondToPublicGuide({locale,message:reply,context:turn.next_context});
          assert.notEqual(next.topic,'clarification',reply);
          assert.notEqual(next.topic,'audit_process',reply);
        }
      }
    }
  }
});

test('site creation respects specific intent, existing sites and safety boundaries', () => {
  for (const [locale,message,topic] of [
    ['es','Publicá mi primera web','action_boundary'],
    ['pt','Não tenho site e quero saber sobre privacidade','security'],
    ['en','I have no website, my API key is sk-test-123456789-super-secret','security_block'],
    ['en','How much does my first website cost?','pricing'],
    ['es','Mi web vende por Instagram, quiero auditar mi sitio','audit_process'],
    ['pt','Já tenho um site e uso redes sociais. Como posso começar?','getting_started'],
  ]) assert.equal(respondToPublicGuide({locale,message}).topic,topic,message);
});

test('guide does not conflate a coverage band with a working transaction', () => {
  for(const [locale,coverage,payment] of [['es',/cobertura/,/pagos/],['en',/coverage/,/payments/],['pt',/cobertura/,/pagamentos/]]) {
    const turn = respondToPublicGuide({locale,message:'AF-0 a AF-5'});
    assert.match(turn.answer,coverage);
    assert.match(turn.answer,payment);
  }
});
