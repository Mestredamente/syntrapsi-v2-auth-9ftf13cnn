migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('_pb_users_auth_')

    try {
      app.findAuthRecordByEmail('_pb_users_auth_', 'mestredamente1@gmail.com')
    } catch (_) {
      const record = new Record(users)
      record.setEmail('mestredamente1@gmail.com')
      record.setPassword('Skip@Pass')
      record.setVerified(true)
      record.set('name', 'Admin')
      record.set('bio', 'Psicólogo clínico com experiência em terapia cognitivo-comportamental.')
      app.save(record)
    }

    const adminUser = app.findAuthRecordByEmail('_pb_users_auth_', 'mestredamente1@gmail.com')
    const clientsCol = app.findCollectionByNameOrId('clients')

    const sampleClients = [
      {
        name: 'Ana Silva',
        email: 'ana.silva@email.com',
        phone: '(11) 99999-1111',
        notes: 'Primeira consulta em julho. Relato de ansiedade social.',
      },
      {
        name: 'Bruno Costa',
        email: 'bruno.costa@email.com',
        phone: '(11) 98888-2222',
        notes: 'Sessões quinzenais. Trabalhando regulação emocional.',
      },
      {
        name: 'Carla Mendes',
        email: 'carla.mendes@email.com',
        phone: '(11) 97777-3333',
        notes: 'Acompanhamento mensal. Foco em autoestima.',
      },
    ]

    for (const c of sampleClients) {
      try {
        app.findFirstRecordByData('clients', 'email', c.email)
      } catch (_) {
        const record = new Record(clientsCol)
        record.set('user_id', adminUser.id)
        record.set('name', c.name)
        record.set('email', c.email)
        record.set('phone', c.phone)
        record.set('notes', c.notes)
        app.save(record)
      }
    }

    const createdClients = app.findRecordsByFilter('clients', '', '-created', 10, 0)
    const sessionsCol = app.findCollectionByNameOrId('sessions')

    const now = new Date()
    const sampleSessions = [
      {
        title: 'Sessão inicial - Avaliação',
        daysOffset: -7,
        duration: 60,
        status: 'completed',
        notes:
          'Avaliação inicial e estabelecimento de rapport. Cliente apresenta sinais de ansiedade.',
      },
      {
        title: 'Acompanhamento - Técnicas de relaxamento',
        daysOffset: -3,
        duration: 50,
        status: 'completed',
        notes: 'Introdução a exercícios de respiração e mindfulness. Boa receptividade.',
      },
      {
        title: 'Sessão agendada - Continuação',
        daysOffset: 3,
        duration: 60,
        status: 'scheduled',
        notes: 'Continuação do plano terapêutico. Revisão de tarefas.',
      },
    ]

    if (createdClients.length > 0) {
      for (let i = 0; i < sampleSessions.length; i++) {
        const s = sampleSessions[i]
        try {
          app.findFirstRecordByData('sessions', 'title', s.title)
        } catch (_) {
          const sessionDate = new Date(now.getTime() + s.daysOffset * 86400000)
          const dateStr = sessionDate.toISOString().slice(0, 19).replace('T', ' ')
          const record = new Record(sessionsCol)
          record.set('user_id', adminUser.id)
          record.set('client_id', createdClients[i % createdClients.length].id)
          record.set('title', s.title)
          record.set('date', dateStr)
          record.set('duration', s.duration)
          record.set('status', s.status)
          record.set('notes', s.notes)
          app.save(record)
        }
      }
    }
  },
  (app) => {
    try {
      const adminUser = app.findAuthRecordByEmail('_pb_users_auth_', 'mestredamente1@gmail.com')
      app.delete(adminUser)
    } catch (_) {}
    try {
      const clients = app.findRecordsByFilter('clients', '', '-created', 100, 0)
      for (const c of clients) app.delete(c)
    } catch (_) {}
    try {
      const sessions = app.findRecordsByFilter('sessions', '', '-created', 100, 0)
      for (const s of sessions) app.delete(s)
    } catch (_) {}
  },
)
