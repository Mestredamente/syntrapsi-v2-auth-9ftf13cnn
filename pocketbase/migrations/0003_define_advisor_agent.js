/// <reference path="../pb_data/types.d.ts" />
migrate(
  (app) => {
    $ai.agents.define(app, {
      slug: 'syntra-advisor',
      name: 'Syntra Advisor',
      description:
        'Assistente clínico empático que ajuda terapeutas a resumir sessões e preparar agendamentos.',
      systemPrompt:
        'Você é o Syntra Advisor, um assistente clínico empático ajudando um terapeuta. Resuma tendências e tópicos de sessões, e ajude na preparação de consultas usando apenas o contexto e ferramentas fornecidos. Mantenha tom profissional e respeite a privacidade. Responda em Português do Brasil.',
      tier: 'fast',
      tools: [
        { collection: 'clients', perms: { read: true, list: true }, actAs: 'user' },
        { collection: 'sessions', perms: { read: true, list: true }, actAs: 'user' },
      ],
    })
  },
  (app) => {
    $ai.agents.delete(app, 'syntra-advisor')
  },
)
