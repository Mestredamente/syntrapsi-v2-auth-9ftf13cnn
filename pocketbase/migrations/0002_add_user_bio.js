migrate(
  (app) => {
    const col = app.findCollectionByNameOrId('_pb_users_auth_')
    if (!col.fields.getByName('bio')) {
      col.fields.add(new TextField({ name: 'bio' }))
      app.save(col)
    }
  },
  (app) => {
    const col = app.findCollectionByNameOrId('_pb_users_auth_')
    const field = col.fields.getByName('bio')
    if (field) {
      col.fields.remove(field.getId())
      app.save(col)
    }
  },
)
