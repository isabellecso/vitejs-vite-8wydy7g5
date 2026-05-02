import { useState } from 'react'
import { useTrockaStore } from '../../store'
import { competenciaLabel, competenciasDisponiveis } from '../../utils/calculations'

export default function ControleComTur() {
  const { correspondentes, controleComTur } = useTrockaStore()
  const [competencia, setCompetencia] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })

  const corrMap = new Map(correspondentes.map(c => [c.id, c]))
  const items = controleComTur().filter(item => item.competencia === competencia)

  const totalV = items.reduce((s, i) => s + i.totalV, 0)
  const totalT = items.reduce((s, i) => s + i.totalT, 0)
  const totalTC = items.reduce((s, i) => s + i.totalTC, 0)
  const totalComTur = items.reduce((s, i) => s + i.comTur, 0)
  const totalTrocka = items.reduce((s, i) => s + i.recTrocka, 0)

  const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Controle Com Tur</h1>
          <p>Comissão de Turismo por correspondente — V + TC (70%) e T (100% Trocka)</p>
        </div>
        <div className="page-header-actions">
          <select
            className="form-select"
            style={{ width: 160 }}
            value={competencia}
            onChange={e => setCompetencia(e.target.value)}
          >
            {competenciasDisponiveis().map(c => (
              <option key={c} value={c}>{competenciaLabel(c)}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="card card-sm">
          <div className="card-title">Vendas Líq (V)</div>
          <div className="card-value blue">{fmt(totalV)}</div>
        </div>
        <div className="card card-sm">
          <div className="card-title">TC Líquido</div>
          <div className="card-value blue">{fmt(totalTC)}</div>
        </div>
        <div className="card card-sm">
          <div className="card-title">T Líquido (Trocka)</div>
          <div className="card-value">{fmt(totalT)}</div>
        </div>
        <div className="card card-sm">
          <div className="card-title">Com Tur Total (70%)</div>
          <div className="card-value positive">{fmt(totalComTur)}</div>
        </div>
        <div className="card card-sm">
          <div className="card-title">Resultado Trocka (30%+T)</div>
          <div className="card-value">{fmt(totalTrocka)}</div>
        </div>
      </div>

      <div className="card">
        {items.length === 0 ? (
          <div className="empty-state">
            <p>Nenhuma operação importada para {competenciaLabel(competencia)}.</p>
            <a href="/importar" className="btn btn-primary" style={{ marginTop: 16 }}>Importar arquivo</a>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Correspondente</th>
                  <th className="td-right">V Líq</th>
                  <th className="td-right">TC Líq</th>
                  <th className="td-right">T Líq</th>
                  <th className="td-right">Base (V+TC)</th>
                  <th className="td-right">Com Tur (70%)</th>
                  <th className="td-right">Trocka (30%+T)</th>
                </tr>
              </thead>
              <tbody>
                {items
                  .sort((a, b) => b.comTur - a.comTur)
                  .map(item => {
                    const corr = corrMap.get(item.correspondentId)
                    const base = item.totalV + item.totalTC
                    return (
                      <tr key={`${item.correspondentId}-${item.competencia}`}>
                        <td>
                          <div className="flex items-center gap-2">
                            <span className="badge badge-gray td-mono">{corr?.loja ?? '?'}</span>
                            <span>{corr?.nome ?? item.correspondentId}</span>
                          </div>
                        </td>
                        <td className="td-right">{fmt(item.totalV)}</td>
                        <td className="td-right">{fmt(item.totalTC)}</td>
                        <td className="td-right text-muted">{fmt(item.totalT)}</td>
                        <td className="td-right">{fmt(base)}</td>
                        <td className="td-right font-bold text-blue">{fmt(item.comTur)}</td>
                        <td className="td-right">{fmt(item.recTrocka)}</td>
                      </tr>
                    )
                  })}
              </tbody>
              <tfoot>
                <tr className="tr-total">
                  <td>Total ({items.length} correspondentes)</td>
                  <td className="td-right">{fmt(totalV)}</td>
                  <td className="td-right">{fmt(totalTC)}</td>
                  <td className="td-right">{fmt(totalT)}</td>
                  <td className="td-right">{fmt(totalV + totalTC)}</td>
                  <td className="td-right text-blue">{fmt(totalComTur)}</td>
                  <td className="td-right">{fmt(totalTrocka)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
