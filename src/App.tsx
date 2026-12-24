import { useEffect, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react'
import { getCurrentUser, login, logout, type User } from './auth'
import { homeFor, pagesFor, routeFor, type Page, type Role } from './routes'
import './App.css'

function navigate(path: string, replace = false) {
  if (window.location.pathname !== path) window.history[replace ? 'replaceState' : 'pushState']({}, '', path)
  window.dispatchEvent(new Event('app:navigate'))
}

function usePathname() {
  const [path, setPath] = useState(window.location.pathname)
  useEffect(() => {
    const update = () => setPath(window.location.pathname)
    window.addEventListener('popstate', update)
    window.addEventListener('app:navigate', update)
    return () => { window.removeEventListener('popstate', update); window.removeEventListener('app:navigate', update) }
  }, [])
  return path
}

function AppLink({ to, children, className = '', current = false }: { to: string; children: ReactNode; className?: string; current?: boolean }) {
  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(to)
  }
  return <a href={to} onClick={onClick} className={className} aria-current={current ? 'page' : undefined}>{children}</a>
}

const roleLabel: Record<Role, string> = { ADMIN: 'Administrador', OWNER: 'Proprietário', EMPLOYEE: 'Colaborador' }

function Brand() {
  return <div className="brand" aria-label="NaMesa"><span className="brand-mark">n<span>.</span></span><span className="brand-word">na<span>mesa</span></span></div>
}

function LoginPage({ onLogin }: { onLogin: (user: User) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try { onLogin(await login(email.trim(), password)) }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível entrar. Tente novamente.') }
    finally { setBusy(false) }
  }

  return <div className="login-layout">
    <section className="login-story" aria-label="Apresentação NaMesa"><div className="login-story-top"><Brand /><span className="story-tag">GESTÃO QUE ACONTECE À MESA</span></div><div className="story-content"><span className="eyebrow"><i /> PAINEL NA MESA</span><h1>Seu negócio em ordem.<br /><em>Seu tempo de volta.</em></h1><p>Uma operação mais clara para quem administra, cuida do restaurante e faz o atendimento acontecer.</p></div><div className="story-bottom"><span>01 / 03</span><span>Feito para a rotina real do restaurante</span></div><div className="story-orbit orbit-one" aria-hidden="true" /><div className="story-orbit orbit-two" aria-hidden="true" /></section>
    <main className="login-main"><div className="login-mobile-brand"><Brand /></div><div className="login-card"><span className="section-label">ACESSO À PLATAFORMA</span><h2>Bom ter você<br />de volta.</h2><p className="login-subtitle">Entre com as credenciais da sua conta NaMesa.</p><form onSubmit={submit}><label htmlFor="email">E-mail</label><input id="email" type="email" autoComplete="username" placeholder="voce@restaurante.com.br" value={email} onChange={event => setEmail(event.target.value)} required /><label htmlFor="password">Senha</label><div className="password-wrap"><input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Digite sua senha" value={password} onChange={event => setPassword(event.target.value)} required /><button type="button" className="show-password" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>{showPassword ? 'Ocultar' : 'Mostrar'}</button></div>{error && <div className="form-error" role="alert">{error}</div>}<button className="button primary login-submit" type="submit" disabled={busy || !email.trim() || !password}>{busy ? 'Entrando…' : 'Entrar no painel'}<span aria-hidden="true">→</span></button></form><div className="login-foot"><span className="status-dot" /> Acesso de ADMIN, OWNER e EMPLOYEE em um só lugar.</div></div><div className="login-copyright">© 2026 NaMesa <span>·</span> Simples de usar. Bom de trabalhar.</div></main>
  </div>
}

function PlaceholderPage({ page, role }: { page: Page; role: Role }) {
  const related = pagesFor(role).filter(item => item.path !== page.path).slice(0, 3)
  return <div className="page-content"><div className="page-intro"><span className="eyebrow"><i /> {roleLabel[role].toUpperCase()} / ÁREA DE TRABALHO</span><h1>{page.title}<span>.</span></h1><p>{page.description}</p></div><div className="content-grid"><section className="surface-card main-card"><div className="card-icon" aria-hidden="true">{page.icon}</div><span className="section-label">MÓDULO EM PREPARAÇÃO</span><h2>{page.label}</h2><p>Esta área já está organizada e protegida para o seu perfil. Os dados e ações serão conectados conforme os endpoints da API forem disponibilizados.</p><div className="card-rule" /><span className="card-meta">NA MESA / {roleLabel[role].toUpperCase()}</span></section><section className="surface-card next-card"><span className="section-label">ACESSO RÁPIDO</span><h2>Continue por aqui</h2><div className="quick-links">{related.map(item => <AppLink key={item.path} to={item.path} className="quick-link"><span className="quick-icon" aria-hidden="true">{item.icon}</span><span>{item.label}</span><span className="quick-arrow" aria-hidden="true">↗</span></AppLink>)}</div></section></div></div>
}

function Dashboard({ user, path, onLogout }: { user: User; path: string; onLogout: () => void }) {
  const pages = pagesFor(user.accessProfile)
  const page = routeFor(path)
  if (!page || !page.roles.includes(user.accessProfile)) return null
  return <div className="app-layout"><aside className="app-sidebar"><div className="sidebar-brand"><Brand /><span>PAINEL DE GESTÃO</span></div><div className="sidebar-section-label">ESPAÇO DE TRABALHO</div><nav aria-label="Navegação principal" className="sidebar-nav">{pages.map(item => <AppLink key={item.path} to={item.path} className={`side-link ${path === item.path ? 'active' : ''}`} current={path === item.path}><span className="side-icon" aria-hidden="true">{item.icon}</span><span>{item.label}</span>{path === item.path && <span className="active-mark" aria-hidden="true" />}</AppLink>)}</nav><div className="sidebar-bottom"><div className="sidebar-user"><span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span><span><strong>{user.name}</strong><small>{roleLabel[user.accessProfile]}</small></span></div><button type="button" className="logout-button" onClick={onLogout}>Sair da conta <span aria-hidden="true">↗</span></button></div></aside><div className="app-body"><header className="app-header"><div><span className="header-overline">NA MESA <span>/</span> {roleLabel[user.accessProfile].toUpperCase()}</span><strong>{page.label}</strong></div><span className="header-pill"><span className="status-dot" /> Ambiente de trabalho</span></header><nav className="mobile-nav" aria-label="Navegação principal">{pages.map(item => <AppLink key={item.path} to={item.path} className={path === item.path ? 'active' : ''} current={path === item.path}>{item.label}</AppLink>)}</nav><main><PlaceholderPage page={page} role={user.accessProfile} /></main><footer className="app-footer"><span>NA MESA · GESTÃO</span><span>{user.email}</span></footer></div></div>
}

function App() {
  const path = usePathname()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [sessionError, setSessionError] = useState('')

  useEffect(() => {
    let active = true
    getCurrentUser().then(result => { if (active) setUser(result) }).catch(() => { if (active) setSessionError('Não foi possível verificar sua sessão. Verifique a conexão e recarregue a página.') }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (loading || sessionError) return
    if (!user) { if (path !== '/login') navigate('/login', true) }
    else if (path === '/' || path === '/login' || !routeFor(path)?.roles.includes(user.accessProfile)) navigate(homeFor(user.accessProfile), true)
  }, [loading, path, sessionError, user])

  function onLogin(nextUser: User) { setUser(nextUser); navigate(homeFor(nextUser.accessProfile), true) }
  async function onLogout() {
    try { await logout(); setUser(null); navigate('/login', true) }
    catch { setSessionError('Não foi possível encerrar sua sessão. Verifique a conexão e tente novamente.') }
  }

  if (loading) return <div className="loading-screen"><Brand /><p>Preparando seu espaço…</p></div>
  if (sessionError) return <div className="loading-screen"><Brand /><p role="alert">{sessionError}</p><button className="button primary" onClick={() => window.location.reload()}>Tentar novamente</button></div>
  if (!user) return <LoginPage onLogin={onLogin} />
  if (!routeFor(path)?.roles.includes(user.accessProfile)) return null
  return <Dashboard user={user} path={path} onLogout={onLogout} />
}

export default App
