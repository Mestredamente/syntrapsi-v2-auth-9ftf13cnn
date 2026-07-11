migrate(
  (app) => {
    const clients = app.findCollectionByNameOrId('clients')
    const collection = new Collection({
      name: 'sessions',
      type: 'base',
      listRule: "@request.auth.id != '' && owner = @request.auth.id",
      viewRule: "@request.auth.id != '' && owner = @request.auth.id",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != '' && owner = @request.auth.id",
      deleteRule: "@request.auth.id != '' && owner = @request.auth.id",
      fields: [
        {
          name: 'client',
          type: 'relation',
          required: true,
          collectionId: clients.id,
          cascadeDelete: true,
          maxSelect: 1,
        },
        { name: 'date', type: 'date', required: true },
        { name: 'duration', type: 'number', min: 1, max: 1440 },
        { name: 'notes', type: 'text' },
        { name: 'summary_vector', type: 'vector', dimensions: 1536 },
        {
          name: 'status',
          type: 'select',
          values: ['scheduled', 'completed', 'cancelled'],
          required: true,
          maxSelect: 1,
        },
        {
          name: 'owner',
          type: 'relation',
          required: true,
          collectionId: '_pb_users_auth_',
          cascadeDelete: true,
          maxSelect: 1,
        },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE INDEX idx_sessions_owner ON sessions (owner)',
        'CREATE INDEX idx_sessions_client ON sessions (client)',
        'CREATE INDEX idx_sessions_date ON sessions (date)',
      ],
    })
    app.save(collection)
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('sessions')
    app.delete(collection)
  },
)
