import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, Calendar, LogOut, Menu, UserCircle } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { AdvisorChat } from './AdvisorChat'

const navLinks = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Clientes', path: '/clients', icon: Users },
  { name: 'Sessões', path: '/sessions', icon: Calendar },
]

export default function Layout() {
  const { user, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleSignOut = () => {
    signOut()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen w-full bg-slate-50 dark:bg-slate-950">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col fixed inset-y-0 left-0 border-r bg-white dark:bg-slate-900 z-40 transition-all duration-200">
        <div className="h-16 flex items-center px-6 border-b">
          <h1 className="text-xl font-bold text-primary">Syntrapsi v2</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navLinks.map((link) => {
            const Icon = link.icon
            const isActive = location.pathname.startsWith(link.path)
            return (
              <Link key={link.path} to={link.path}>
                <span
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-md transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground font-medium'
                      : 'text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-300',
                  )}
                >
                  <Icon className="w-5 h-5" />
                  {link.name}
                </span>
              </Link>
            )
          })}
        </nav>
        <div className="p-4 border-t">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <UserCircle className="w-8 h-8 text-muted-foreground" />
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{user?.name || 'Terapeuta'}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={handleSignOut}
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sair
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:pl-64 min-h-screen pb-16 md:pb-0">
        {/* Mobile Header */}
        <header className="md:hidden h-16 flex items-center justify-between px-4 border-b bg-white dark:bg-slate-900 sticky top-0 z-30">
          <h1 className="text-xl font-bold text-primary">Syntrapsi</h1>
          <Button variant="ghost" size="icon" onClick={handleSignOut}>
            <LogOut className="w-5 h-5 text-destructive" />
          </Button>
        </header>

        {/* Desktop Header */}
        <header className="hidden md:flex h-16 items-center justify-between px-8 border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur sticky top-0 z-30">
          <h2 className="text-lg font-medium text-slate-800 dark:text-slate-200 capitalize">
            {location.pathname.replace('/', '') || 'Dashboard'}
          </h2>
        </header>

        <main className="flex-1 p-4 md:p-8 animate-fade-in-up">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 h-16 border-t bg-white dark:bg-slate-900 flex items-center justify-around z-40 pb-safe">
        {navLinks.map((link) => {
          const Icon = link.icon
          const isActive = location.pathname.startsWith(link.path)
          return (
            <Link
              key={link.path}
              to={link.path}
              className="flex flex-col items-center justify-center w-full h-full"
            >
              <Icon className={cn('w-6 h-6 mb-1', isActive ? 'text-primary' : 'text-slate-400')} />
              <span
                className={cn(
                  'text-[10px]',
                  isActive ? 'text-primary font-medium' : 'text-slate-400',
                )}
              >
                {link.name}
              </span>
            </Link>
          )
        })}
      </nav>

      {/* Floating AI Chat */}
      <AdvisorChat />
    </div>
  )
}
