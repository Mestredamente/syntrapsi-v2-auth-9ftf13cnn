migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('_pb_users_auth_')
    if (!users.fields.getByName('bio')) {
      users.fields.add(new TextField({ name: 'bio' }))
      app.save(users)
    }
  },
  (app) => {
    const users = app.findCollectionByNameOrId('_pb_users_auth_')
    if (users.fields.getByName('bio')) {
      users.fields.removeByName('bio')
      app.save(users)
    }
  },
)
