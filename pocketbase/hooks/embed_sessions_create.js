onRecordAfterCreateSuccess((e) => {
  const text = e.record.getString('notes').trim()
  if (!text) return e.next()
  try {
    const res = $ai.embed({ input: text })
    const record = $app.findRecordById('sessions', e.record.id)
    record.set('summary_vector', res.data[0].embedding)
    $app.save(record)
  } catch (err) {
    $app
      .logger()
      .error('embedding failed for session create', 'id', e.record.id, 'error', err.message)
  }
  return e.next()
}, 'sessions')
