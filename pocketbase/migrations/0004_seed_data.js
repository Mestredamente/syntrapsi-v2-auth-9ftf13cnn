migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('_pb_users_auth_')
    let ownerId = ''
    try {
      const record = app.findAuthRecordByEmail('_pb_users_auth_', 'mestredamente1@gmail.com')
      ownerId = record.id
    } catch (_) {
      const record = new Record(users)
      record.setEmail('mestredamente1@gmail.com')
      record.setPassword('Skip@Pass')
      record.setVerified(true)
      record.set('name', 'Admin Terapeuta')
      app.save(record)
      ownerId = record.id
    }

    const clients = app.findCollectionByNameOrId('clients')
    let clientId = ''
    try {
      const record = app.findFirstRecordByData('clients', 'email', 'carlos@example.com')
      clientId = record.id
    } catch (_) {
      const record = new Record(clients)
      record.set('name', 'Carlos Silva')
      record.set('email', 'carlos@example.com')
      record.set('phone', '11999999999')
      record.set('notes', 'Paciente relata estresse no trabalho e dificuldade de sono.')
      record.set('owner', ownerId)
      app.save(record)
      clientId = record.id
    }

    const sessions = app.findCollectionByNameOrId('sessions')
    try {
      app.findFirstRecordByData('sessions', 'client', clientId)
    } catch (_) {
      const record = new Record(sessions)
      record.set('client', clientId)
      const d = new Date()
      d.setHours(10, 0, 0, 0)
      record.set('date', d.toISOString().replace('T', ' ').substring(0, 19) + 'Z')
      record.set('duration', 50)
      record.set(
        'notes',
        'Sessão produtiva. Discutimos ansiedade e equilíbrio entre vida profissional e pessoal. Recomendada técnica de respiração.',
      )
      record.set('status', 'completed')
      record.set('owner', ownerId)
      app.save(record)
    }
  },
  (app) => {
    // Irrevertible safely without knowing exact IDs created, left blank for simplicity.
  },
)
