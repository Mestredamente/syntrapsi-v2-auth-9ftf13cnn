import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { getClients, type Client } from '@/services/clients'
import { getSessions, type Session } from '@/services/sessions'
import { useRealtime } from '@/hooks/use-realtime'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, Calendar as CalendarIcon, CheckCircle2, TrendingUp, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export default function Index() {
  const { user } = useAuth()
  const [clients, setClients] = useState<Client[]>([])
  const [sessions, setSessions] = useState<Session[]>([])

  const loadData = async () => {
    try {
      const [c, s] = await Promise.all([getClients(), getSessions()])
      setClients(c)
      setSessions(s)
    } catch (e) {
      console.error('Failed to load data', e)
    }
  }

  useEffect(() => {
    loadData()
  }, [])
  useRealtime('clients', loadData)
  useRealtime('sessions', loadData)

  const today = new Date()
  const todaysSessions = sessions.filter(
    (s) => new Date(s.date).toDateString() === today.toDateString(),
  )
  const pendingNotesCount = sessions.filter(
    (s) => s.status === 'completed' && (!s.notes || s.notes.trim() === ''),
  ).length
  const thisMonthCount = sessions.filter(
    (s) =>
      new Date(s.date).getMonth() === today.getMonth() &&
      new Date(s.date).getFullYear() === today.getFullYear(),
  ).length

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Olá, {user?.name?.split(' ')[0] || 'Terapeuta'}!
          </h2>
          <p className="text-muted-foreground">Aqui está o resumo da sua clínica hoje.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button asChild className="flex-1 sm:flex-none">
            <Link to="/clients">
              <Plus className="w-4 h-4 mr-2" /> Novo Cliente
            </Link>
          </Button>
          <Button asChild variant="secondary" className="flex-1 sm:flex-none">
            <Link to="/sessions">
              <CalendarIcon className="w-4 h-4 mr-2" /> Agendar
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Clientes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clients.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sessões no Mês</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{thisMonthCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Anotações Pendentes</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              {pendingNotesCount}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sessões Hoje</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{todaysSessions.length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Agenda de Hoje</CardTitle>
          </CardHeader>
          <CardContent>
            {todaysSessions.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground text-sm">
                Nenhuma sessão agendada para hoje.
              </div>
            ) : (
              <div className="space-y-4">
                {todaysSessions.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between p-3 border rounded-lg bg-slate-50/50 dark:bg-slate-900/50"
                  >
                    <div>
                      <p className="font-medium text-sm">
                        {s.expand?.client?.name || 'Desconhecido'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(s.date), 'HH:mm', { locale: ptBR })} ({s.duration} min)
                      </p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/sessions`}>Ver</Link>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Atividade Recente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {clients.slice(0, 5).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Atualizado em{' '}
                      {format(new Date(c.updated), "dd/MM 'às' HH:mm", { locale: ptBR })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
