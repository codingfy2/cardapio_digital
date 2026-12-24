export type Role = 'ADMIN' | 'OWNER' | 'EMPLOYEE'

export type Page = {
  path: string
  label: string
  title: string
  description: string
  icon: string
  roles: readonly Role[]
}

// Uma única fonte de verdade para menu, URL e autorização no cliente.
export const pages: readonly Page[] = [
  { path: '/admin', label: 'Visão geral', title: 'Visão geral da plataforma', description: 'Acompanhe os espaços e usuários do ecossistema NaMesa.', icon: '◫', roles: ['ADMIN'] },
  { path: '/admin/users', label: 'Usuários', title: 'Gestão de usuários', description: 'Organize os acessos e acompanhe os perfis cadastrados.', icon: '♙', roles: ['ADMIN'] },
  { path: '/admin/settings', label: 'Configurações', title: 'Configurações da plataforma', description: 'Ajuste as preferências gerais da operação.', icon: '⚙', roles: ['ADMIN'] },
  { path: '/owner', label: 'Visão geral', title: 'Seu restaurante, de perto', description: 'Tudo o que importa para acompanhar sua operação em um só lugar.', icon: '◫', roles: ['OWNER'] },
  { path: '/owner/menu', label: 'Cardápio', title: 'Seu cardápio', description: 'Prepare a experiência que seus clientes encontram à mesa.', icon: '▤', roles: ['OWNER'] },
  { path: '/owner/orders', label: 'Pedidos', title: 'Pedidos do restaurante', description: 'Acompanhe o movimento da casa com clareza.', icon: '▣', roles: ['OWNER'] },
  { path: '/owner/team', label: 'Equipe', title: 'Sua equipe', description: 'Cuide de quem faz o atendimento acontecer.', icon: '♙', roles: ['OWNER'] },
  { path: '/owner/settings', label: 'Configurações', title: 'Configurações da casa', description: 'Organize as informações do seu restaurante.', icon: '⚙', roles: ['OWNER'] },
  { path: '/employee', label: 'Pedidos', title: 'Pedidos em andamento', description: 'Tenha o trabalho do salão à mão, com foco no que precisa de atenção.', icon: '▣', roles: ['EMPLOYEE'] },
  { path: '/employee/menu', label: 'Cardápio', title: 'Consulte o cardápio', description: 'Encontre as informações que ajudam no atendimento.', icon: '▤', roles: ['EMPLOYEE'] },
]

export const pagesFor = (role: Role) => pages.filter(page => page.roles.includes(role))
export const routeFor = (path: string) => pages.find(page => page.path === path)
export const homeFor = (role: Role) => ({ ADMIN: '/admin', OWNER: '/owner', EMPLOYEE: '/employee' })[role]
