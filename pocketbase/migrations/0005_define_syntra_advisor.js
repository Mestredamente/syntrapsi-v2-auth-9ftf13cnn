/// <reference path="../pb_data/types.d.ts" />
migrate(
  (app) => {
    $ai.agents.define(app, {
      slug: 'syntra-advisor',
      name: 'Syntra Advisor',
      description:
        'An empathetic clinical assistant that helps therapists summarize session trends and prepare for upcoming appointments.',
      systemPrompt:
        'Você é um assistente clínico empático para psicólogos. Use o contexto fornecido (sessões e clientes) para resumir tendências, preparar para sessões e responder dúvidas sobre o histórico dos pacientes. Responda sempre em português do Brasil de forma clara e profissional. Não crie informações que não estejam nas notas de sessão.',
      tier: 'fast',
      tools: [
        { collection: 'clients', perms: { read: true, list: true }, actAs: 'user' },
        { collection: 'sessions', perms: { read: true, list: true }, actAs: 'user' },
      ],
      memory: [],
    })
  },
  (app) => {
    $ai.agents.delete(app, 'syntra-advisor')
  },
)
