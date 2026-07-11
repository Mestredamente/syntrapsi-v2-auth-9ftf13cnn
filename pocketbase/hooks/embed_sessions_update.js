onRecordAfterUpdateSuccess((e) => {
  const notesChanged = e.record.getString('notes') !== e.record.original().getString('notes')
  if (!notesChanged) return e.next()

  const text = e.record.getString('notes').trim()
  try {
    const record = $app.findRecordById('sessions', e.record.id)
    if (!text) {
      // Clear embedding if notes were removed
      record.set('summary_vector', null)
      $app.save(record)
      return e.next()
    }
    const res = $ai.embed({ input: text })
    record.set('summary_vector', res.data[0].embedding)
    $app.save(record)
  } catch (err) {
    $app
      .logger()
      .error('embedding failed for session update', 'id', e.record.id, 'error', err.message)
  }
  return e.next()
}, 'sessions')
