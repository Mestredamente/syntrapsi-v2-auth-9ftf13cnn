import { useEffect, useState } from 'react'
import { getSessions, createSession, updateSession, Session } from '@/services/sessions'
import { getClients, Client } from '@/services/clients'
import { useAuth } from '@/hooks/use-auth'
import { useRealtime } from '@/hooks/use-realtime'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/hooks/use-toast'
import { Calendar as CalIcon, Clock, Plus, Edit2 } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export default function Sessions() {
  const { user } = useAuth()
  const [sessions, setSessions] = useState<Session[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    client: '',
    date: '',
    time: '',
    duration: 50,
    status: 'scheduled',
    notes: '',
  })

  const loadData = async () => {
    try {
      setSessions(await getSessions())
      setClients(await getClients())
    } catch {
      /* intentionally ignored */
    }
  }

  useEffect(() => {
    loadData()
  }, [])
  useRealtime('sessions', loadData)

  const handleOpenNew = () => {
    setEditingId(null)
    setFormData({
      client: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      time: '10:00',
      duration: 50,
      status: 'scheduled',
      notes: '',
    })
    setOpen(true)
  }

  const handleOpenEdit = (s: Session) => {
    const d = new Date(s.date)
    setEditingId(s.id)
    setFormData({
      client: s.client,
      date: format(d, 'yyyy-MM-dd'),
      time: format(d, 'HH:mm'),
      duration: s.duration,
      status: s.status,
      notes: s.notes || '',
    })
    setOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const fullDate = new Date(`${formData.date}T${formData.time}:00`).toISOString()
      const payload = {
        client: formData.client,
        date: fullDate,
        duration: Number(formData.duration),
        status: formData.status as 'scheduled' | 'completed' | 'cancelled',
        notes: formData.notes,
        owner: user.id,
      }

      if (editingId) {
        await updateSession(editingId, payload)
        toast({ title: 'Sessão atualizada' })
      } else {
        await createSession(payload)
        toast({ title: 'Sessão agendada' })
      }
      setOpen(false)
    } catch {
      toast({ title: 'Erro ao salvar sessão', variant: 'destructive' })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold">Sessões</h2>
        <Button onClick={handleOpenNew}>
          <Plus className="w-4 h-4 mr-2" /> Agendar
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Editar Sessão' : 'Agendar Sessão'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label>Paciente</Label>
              <Select
                value={formData.client}
                onValueChange={(v) => setFormData({ ...formData, client: v })}
                required
                disabled={!!editingId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o paciente" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data</Label>
                <Input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Horário</Label>
                <Input
                  type="time"
                  required
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Duração (minutos)</Label>
                <Input
                  type="number"
                  required
                  min={1}
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v) => setFormData({ ...formData, status: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Agendada</SelectItem>
                    <SelectItem value="completed">Concluída</SelectItem>
                    <SelectItem value="cancelled">Cancelada</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Evolução (Notas)</Label>
              <Textarea
                className="h-32"
                placeholder="Anotações da sessão..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>

            <Button type="submit" className="w-full">
              Salvar
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sessions.map((s) => (
          <Card
            key={s.id}
            className="hover:shadow-md transition-shadow relative overflow-hidden group"
          >
            <div
              className={`absolute left-0 top-0 bottom-0 w-1 ${s.status === 'completed' ? 'bg-secondary' : s.status === 'scheduled' ? 'bg-primary' : 'bg-muted-foreground'}`}
            />
            <CardContent className="p-5 pl-6">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-lg line-clamp-1">{s.expand?.client?.name}</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => handleOpenEdit(s)}
                >
                  <Edit2 className="w-3 h-3" />
                </Button>
              </div>
              <div className="space-y-1 text-sm text-muted-foreground mb-3">
                <div className="flex items-center">
                  <CalIcon className="w-4 h-4 mr-2" />{' '}
                  {format(new Date(s.date), 'dd/MM/yyyy', { locale: ptBR })}
                </div>
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-2" /> {format(new Date(s.date), 'HH:mm')} (
                  {s.duration} min)
                </div>
              </div>
              <span
                className={`text-xs px-2 py-1 rounded-full ${s.status === 'completed' ? 'bg-secondary/10 text-secondary' : s.status === 'scheduled' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}
              >
                {s.status === 'completed'
                  ? 'Concluída'
                  : s.status === 'scheduled'
                    ? 'Agendada'
                    : 'Cancelada'}
              </span>
            </CardContent>
          </Card>
        ))}
        {sessions.length === 0 && (
          <div className="col-span-full text-center py-12 text-muted-foreground bg-card border rounded-xl">
            Nenhuma sessão encontrada. Agende uma nova sessão.
          </div>
        )}
      </div>
    </div>
  )
}
