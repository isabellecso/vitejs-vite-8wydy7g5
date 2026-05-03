import { useState } from 'react'
import { useTrockaStore } from '../../store'

export default function OperacoesV() {
  const { opsV } = useTrockaStore()
  const [filtro, setFiltro] = useState('')

  const dados = opsV.filter(o =>
    !filtro ||
    o.correspondente.toLowerCase().includes(filtro.toLowerCase()) ||
    String(o.loja).includes(filtro)
  )

  const fmt = (v: number) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })

  if (!opsV.length) return (
    <div className="card"><div className="card-body">
      <div className="empty-state">
        <p>Nenhuma operação. <a href="/importar" style={{ color: 'var(--accent)' }}>Importe o arquivo de Vendas.</a></p>
      </div>
    </div></div>
  )

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Operações V — Vendas Turismo</h1>
          <p>{opsV.length} operações carregadas</p>
        </div>
        <div className="page-header-actions">
          <input
            className="form-input" style={{ width: 220 }}
            placeholder="Filtrar correspondente..."
            value={filtro} onChange={e => setFiltro(e.target.value)}
          />
          <a href="/turismo/ttc" className="btn btn-ghost btn-sm">Próximo: T/TC →</a>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Data</th><th>Loja</th><th>Correspondente</th>
                <th>Moeda</th><th className="num">Qtde</th>
                <th className="num">Rec Bruta</th><th className="num">Imposto</th>
                <th className="num">Rec Líquida</th><th className="num">Com Corresp (70%)</th>
                <th>Agente</th>
              </tr>
            </thead>
            <tbody>
              {dados.map(o => (
                <tr key={o.id} className={o.pendente ? 'tr-warn' : ''}>
                  <td style={{ color: 'var(--text)' }}>{o.data}</td>
                  <td><span className="font-mono" style={{ fontSize: 11 }}>{String(o.loja).padStart(3, '0')}</span></td>
                  <td style={{ color: 'var(--text)' }}>{o.correspondente}</td>
                  <td className="font-mono">{o.moeda}</td>
                  <td className="num">{o.qtde.toLocaleString('pt-BR')}</td>
                  <td className="num pos">{fmt(o.recBruta)}</td>
                  <td className="num neg">{fmt(o.imposto)}</td>
                  <td className="num">{fmt(o.recLiquida)}</td>
                  <td className="num pos" style={{ fontWeight: 600 }}>{fmt(o.comCorrespondente)}</td>
                  <td>
                    {o.agente > 1
                      ? <span className="badge badge-amber font-mono">{String(o.agente).padStart(3, '0')}</span>
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={5}>Total ({dados.length} operações)</td>
                <td className="num">{fmt(dados.reduce((s, o) => s + o.recBruta, 0))}</td>
                <td className="num neg">{fmt(dados.reduce((s, o) => s + o.imposto, 0))}</td>
                <td className="num">{fmt(dados.reduce((s, o) => s + o.recLiquida, 0))}</td>
                <td className="num pos">{fmt(dados.reduce((s, o) => s + o.comCorrespondente, 0))}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  )
}
