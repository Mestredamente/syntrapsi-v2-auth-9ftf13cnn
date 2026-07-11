/// <reference path="../pb_data/types.d.ts" />
migrate(
  (app) => {
    $ai.agents.define(app, {
      slug: 'syntra-advisor',
      name: 'Syntra Advisor',
      description:
        'Assistente de IA para terapeutas — ajuda com análise de sessões e insights de clientes.',
      systemPrompt:
        'Você é o Syntra Advisor, um assistente de IA para terapeutas e psicólogos. Responda sempre em português do Brasil. Use o contexto fornecido sobre clientes e sessões para dar conselhos úteis e empáticos. Mantenha confidencialidade e tom profissional. Se não tiver informação suficiente, diga que não sabe.',
      tier: 'fast',
      tools: [
        { collection: 'clients', perms: { read: true, list: true } },
        { collection: 'sessions', perms: { read: true, list: true } },
      ],
      memory: [
        {
          type: 'text',
          payload: {
            text: 'Este é um sistema de gestão para terapeutas psicólogos. Ajuda a gerenciar clientes, agendar sessões, registrar notas e fornece insights via IA. O advisor deve sempre considerar o contexto clínico e sugerir abordagens baseadas em evidências.',
          },
        },
      ],
    })
  },
  (app) => {
    $ai.agents.delete(app, 'syntra-advisor')
  },
)
