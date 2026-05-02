import { NavLink, Outlet, useLocation } from 'react-router-dom'

const nav = [
  {
    section: 'Geral',
    items: [
      { to: '/', label: 'Dashboard', icon: '▦' },
    ],
  },
  {
    section: 'Cadastros',
    items: [
      { to: '/correspondentes', label: 'Correspondentes', icon: '◉' },
      { to: '/clientes', label: 'Clientes', icon: '◈' },
    ],
  },
  {
    section: 'Importação',
    items: [
      { to: '/importar', label: 'Importar Arquivos', icon: '↑' },
    ],
  },
  {
    section: 'Turismo',
    items: [
      { to: '/turismo/operacoes', label: 'Operações', icon: '≡' },
      { to: '/turismo/controle', label: 'Controle Com Tur', icon: '▤' },
    ],
  },
  {
    section: 'Lançamentos',
    items: [
      { to: '/lancamentos', label: 'Lançamentos Manuais', icon: '✎' },
      { to: '/ptax', label: 'PTAX', icon: '$' },
    ],
  },
  {
    section: 'Apuração',
    items: [
      { to: '/comissao-geral', label: 'Comissão Geral', icon: '◧' },
      { to: '/dre', label: 'DRE', icon: '◫' },
      { to: '/demonstrativo', label: 'Demonstrativo PDF', icon: '⬡' },
    ],
  },
]

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/correspondentes': 'Correspondentes',
  '/clientes': 'Clientes',
  '/importar': 'Importar Arquivos',
  '/turismo/operacoes': 'Operações de Turismo',
  '/turismo/controle': 'Controle Com Tur',
  '/lancamentos': 'Lançamentos Manuais',
  '/ptax': 'PTAX',
  '/comissao-geral': 'Controle Comissão Geral',
  '/dre': 'DRE',
  '/demonstrativo': 'Demonstrativo PDF',
}

export default function Layout() {
  const location = useLocation()
  const title = pageTitles[location.pathname] ?? 'Trocka'

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-mark">T</div>
          <span className="logo-text">trocka</span>
        </div>

        {nav.map(group => (
          <div className="sidebar-section" key={group.section}>
            <div className="sidebar-section-label">{group.section}</div>
            {group.items.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
              >
                <span style={{ fontSize: 16, width: 18, textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </aside>

      <div className="main-content">
        <header className="topbar">
          <span className="topbar-title">{title}</span>
          <span className="topbar-badge">Turma 2026</span>
        </header>
        <main className="page-body">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
