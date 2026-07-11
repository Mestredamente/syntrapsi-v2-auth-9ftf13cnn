import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getClient, updateClient, deleteClient, Client } from '@/services/clients'
import { getSessions, Session } from '@/services/sessions'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/hooks/use-toast'
import { ArrowLeft, Mail, Phone, Calendar as CalIcon, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export default function ClientProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [client, setClient] = useState<Client | null>(null)
  const [sessions, setSessions] = useState<Session[]>([])
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (id) {
      getClient(id)
        .then((c) => {
          setClient(c)
          setNotes(c.notes || '')
        })
        .catch(() => navigate('/clients'))
      getSessions(`client='${id}'`)
        .then(setSessions)
        .catch(() => {})
    }
  }, [id, navigate])

  const saveNotes = async () => {
    if (!client) return
    try {
      await updateClient(client.id, { notes })
      toast({ title: 'Anotações gerais salvas.' })
    } catch {
      toast({ title: 'Erro ao salvar', variant: 'destructive' })
    }
  }

  const handleDelete = async () => {
    if (!client || !confirm('Deseja excluir este paciente e todas as sessões?')) return
    try {
      await deleteClient(client.id)
      navigate('/clients')
      toast({ title: 'Paciente removido.' })
    } catch {
      toast({ title: 'Erro ao remover', variant: 'destructive' })
    }
  }

  if (!client) return null

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        onClick={() => navigate('/clients')}
        className="-ml-4 text-muted-foreground"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
      </Button>

      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          <h2 className="text-3xl font-bold">{client.name}</h2>
          <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
            {client.email && (
              <span className="flex items-center">
                <Mail className="w-4 h-4 mr-1" /> {client.email}
              </span>
            )}
            {client.phone && (
              <span className="flex items-center">
                <Phone className="w-4 h-4 mr-1" /> {client.phone}
              </span>
            )}
          </div>
        </div>
        <Button variant="destructive" size="sm" onClick={handleDelete}>
          <Trash2 className="w-4 h-4 mr-2" /> Excluir
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Anotações Gerais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              className="min-h-[200px]"
              placeholder="Anotações do perfil do paciente..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <Button onClick={saveNotes}>Salvar Anotações</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Histórico de Sessões</CardTitle>
          </CardHeader>
          <CardContent>
            {sessions.length === 0 ? (
              <p className="text-muted-foreground">Nenhuma sessão registrada.</p>
            ) : (
              <div className="space-y-4">
                {sessions.map((s) => (
                  <div key={s.id} className="border-b pb-4 last:border-0 last:pb-0">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium flex items-center">
                        <CalIcon className="w-4 h-4 mr-2 text-primary" />
                        {format(new Date(s.date), "dd 'de' MMMM, yyyy - HH:mm", { locale: ptBR })}
                      </span>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${s.status === 'completed' ? 'bg-secondary/20 text-secondary' : 'bg-muted text-muted-foreground'}`}
                      >
                        {s.status === 'completed'
                          ? 'Concluída'
                          : s.status === 'scheduled'
                            ? 'Agendada'
                            : 'Cancelada'}
                      </span>
                    </div>
                    {s.notes ? (
                      <p className="text-sm text-muted-foreground line-clamp-2">{s.notes}</p>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">Sem evolução.</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
