migrate(
  (app) => {
    const clientsCollectionId = app.findCollectionByNameOrId('clients').id
    const collection = new Collection({
      name: 'sessions',
      type: 'base',
      listRule: "@request.auth.id != '' && user_id = @request.auth.id",
      viewRule: "@request.auth.id != '' && user_id = @request.auth.id",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != '' && user_id = @request.auth.id",
      deleteRule: "@request.auth.id != '' && user_id = @request.auth.id",
      fields: [
        {
          name: 'user_id',
          type: 'relation',
          required: true,
          collectionId: '_pb_users_auth_',
          cascadeDelete: true,
          maxSelect: 1,
        },
        {
          name: 'client_id',
          type: 'relation',
          required: true,
          collectionId: clientsCollectionId,
          cascadeDelete: true,
          maxSelect: 1,
        },
        { name: 'title', type: 'text', required: true, min: 1, max: 200 },
        { name: 'date', type: 'date', required: true },
        { name: 'duration', type: 'number', onlyInt: true, min: 0, max: 480 },
        {
          name: 'status',
          type: 'select',
          values: ['scheduled', 'completed', 'cancelled'],
          maxSelect: 1,
        },
        { name: 'notes', type: 'text' },
        { name: 'embedding', type: 'vector', dimensions: 1536, distance: 'cosine' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE INDEX idx_sessions_user_id ON sessions (user_id)',
        'CREATE INDEX idx_sessions_client_id ON sessions (client_id)',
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
