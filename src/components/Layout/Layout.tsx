import { NavLink, Outlet } from 'react-router-dom'
import { useTrockaStore } from '../../store'

const nav = [
  {
    section: 'Módulos',
    items: [
      { to: '/importar',          label: 'Importação',        icon: '↑', badge: '' },
      { to: '/turismo/operacoes', label: 'Operações V',       icon: '▦', badge: 'v' },
      { to: '/turismo/ttc',       label: 'Operações T/TC',    icon: '⇄', badge: 'ttc' },
      { to: '/turismo/reatribuir',label: 'Reatribuições',     icon: '⚠', badge: 'reat' },
    ],
  },
  {
    section: 'Resultado',
    items: [
      { to: '/turismo/controle',  label: 'Controle Com Tur',  icon: '▤', badge: '' },
      { to: '/comissao-geral',    label: 'Comissão Geral',    icon: '◧', badge: '' },
      { to: '/demonstrativo',     label: 'Demonstrativo PDF', icon: '⬡', badge: '' },
    ],
  },
  {
    section: 'Cadastros',
    items: [
      { to: '/correspondentes',   label: 'Correspondentes',   icon: '◉', badge: '' },
      { to: '/lancamentos',       label: 'Lançamentos',       icon: '✎', badge: '' },
    ],
  },
]

export default function Layout() {
  const { opsV, opsT, opsTC } = useTrockaStore()

  const pendentes = opsV.filter(op => op.pendente).length
  const totalV = opsV.length
  const totalTTC = opsT.length + opsTC.length

  const badges: Record<string, { count: number; color?: string }> = {
    v:    { count: totalV,    color: 'var(--accent)' },
    ttc:  { count: totalTTC, color: 'var(--green)' },
    reat: { count: pendentes, color: 'var(--red)' },
  }

  return (
    <div className="app-layout">
      <header className="topbar">
        <div className="topbar-logo">&#x29C9; <span>trocka</span></div>
        <div className="topbar-sep" />
        <div className="topbar-title">Controle de Turismo</div>
      </header>

      <aside className="sidebar">
        {nav.map(group => (
          <div key={group.section}>
            <div className="nav-sec">{group.section}</div>
            {group.items.map(item => {
              const b = item.badge ? badges[item.badge] : null
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
                >
                  <span style={{ fontSize: 14, width: 16, textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
                  {item.label}
                  {b && b.count > 0 && (
                    <span className="nav-badge" style={{ background: b.color, color: b.color === 'var(--green)' ? '#000' : '#fff' }}>
                      {b.count}
                    </span>
                  )}
                </NavLink>
              )
            })}
          </div>
        ))}
      </aside>

      <div className="main-content">
        <div className="page-body">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
