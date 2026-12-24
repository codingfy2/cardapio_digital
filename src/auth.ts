import type { Role } from './routes'

export type User = {
  id: string
  email: string
  name: string
  status: 'ACTIVE' | 'INACTIVE'
  accessProfile: Role
}

const API = '/api/v1'

function isUser(value: unknown): value is User {
  if (!value || typeof value !== 'object') return false
  const user = value as Partial<User>
  return typeof user.id === 'string' && typeof user.email === 'string' && typeof user.name === 'string'
    && user.status === 'ACTIVE' && ['ADMIN', 'OWNER', 'EMPLOYEE'].includes(user.accessProfile ?? '')
}

export async function getCurrentUser(): Promise<User | null> {
  let response: Response
  try { response = await fetch(`${API}/auth/me`, { credentials: 'include' }) }
  catch { return null }
  if (response.status === 401 || response.status === 404 || response.status >= 500) return null
  if (!response.ok) throw new Error('Falha ao consultar a sessão')
  const data: unknown = await response.json()
  if (!isUser(data)) throw new Error('Resposta de usuário inválida')
  return data
}

export async function login(email: string, password: string): Promise<User> {
  let response: Response
  try {
    response = await fetch(`${API}/auth/login`, {
      method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
  } catch {
    throw new Error('Não foi possível conectar à API. Verifique se ela está em execução.')
  }
  if (response.status === 401) throw new Error('E-mail ou senha incorretos.')
  if (response.status === 403) throw new Error('Esta conta não pode acessar o painel.')
  if (!response.ok) throw new Error('Não foi possível entrar. Tente novamente.')
  try {
    const user = await getCurrentUser()
    if (user) return user
  } catch {
    throw new Error('Login aceito, mas a API ainda não disponibiliza o perfil da sessão em GET /api/v1/auth/me.')
  }
  throw new Error('Login aceito, mas a API ainda não disponibiliza o perfil da sessão em GET /api/v1/auth/me.')
}

export async function logout(): Promise<void> {
  const csrfResponse = await fetch(`${API}/auth/csrf`, { credentials: 'include' })
  if (!csrfResponse.ok) throw new Error('Falha ao encerrar a sessão')
  const { token } = await csrfResponse.json() as { token: string }
  const response = await fetch(`${API}/auth/logout`, { method: 'POST', credentials: 'include', headers: { 'X-XSRF-TOKEN': token } })
  if (!response.ok) throw new Error('Falha ao encerrar a sessão')
}
