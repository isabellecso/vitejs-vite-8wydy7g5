import { useState } from 'react'
import { useTrockaStore } from '../../store'
import { competenciaLabel, competenciasDisponiveis } from '../../utils/calculations'

export default function ComissaoGeral() {
  const { correspondentes, apuracaoMensal } = useTrockaStore()
  const [competencia, setCompetencia] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })

  const corrMap = new Map(correspondentes.map(c => [c.id, c]))
  const items = apuracaoMensal().filter(ap => ap.competencia === competencia)

  const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  const totais = items.reduce(
    (acc, ap) => ({
      comBruta: acc.comBruta + ap.comBruta,
      vuori: acc.vuori + ap.vuori,
      carro: acc.carro + ap.carro,
      delivery: acc.delivery + ap.delivery,
      minimo: acc.minimo + ap.minimo,
      compensacao: acc.compensacao + ap.compensacao,
      reembolsos: acc.reembolsos + ap.reembolsos,
      ajustes: acc.ajustes + ap.ajustes,
      resultadoBruto: acc.resultadoBruto + ap.resultadoBruto,
      pagamentos: acc.pagamentos + ap.pagamentos,
      saldo: acc.saldo + ap.saldo,
    }),
    { comBruta: 0, vuori: 0, carro: 0, delivery: 0, minimo: 0, compensacao: 0, reembolsos: 0, ajustes: 0, resultadoBruto: 0, pagamentos: 0, saldo: 0 }
  )

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Controle Comissão Geral</h1>
          <p>Apuração mensal por correspondente — comissão bruta, deduções e saldo</p>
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
          <div className="card-title">Com Bruta</div>
          <div className="card-value blue">{fmt(totais.comBruta)}</div>
        </div>
        <div className="card card-sm">
          <div className="card-title">Total Deduções</div>
          <div className="card-value negative">{fmt(totais.vuori + totais.carro + totais.delivery + totais.minimo)}</div>
        </div>
        <div className="card card-sm">
          <div className="card-title">Resultado Bruto</div>
          <div className="card-value">{fmt(totais.resultadoBruto)}</div>
        </div>
        <div className="card card-sm">
          <div className="card-title">Pagamentos</div>
          <div className="card-value">{fmt(totais.pagamentos)}</div>
        </div>
        <div className="card card-sm">
          <div className="card-title">Saldo a Pagar</div>
          <div className={`card-value ${totais.saldo > 0 ? 'positive' : 'negative'}`}>{fmt(totais.saldo)}</div>
        </div>
      </div>

      <div className="card">
        {items.length === 0 ? (
          <div className="empty-state">
            <p>Nenhuma apuração para {competenciaLabel(competencia)}.</p>
            <p className="text-sm text-muted" style={{ marginTop: 6 }}>Importe os arquivos de turismo e lance os dados manuais.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Correspondente</th>
                  <th className="td-right">Com Bruta</th>
                  <th className="td-right">VUORI</th>
                  <th className="td-right">Carro</th>
                  <th className="td-right">Delivery</th>
                  <th className="td-right">Mínimo</th>
                  <th className="td-right">Compensação</th>
                  <th className="td-right">Reembolsos</th>
                  <th className="td-right">Ajustes</th>
                  <th className="td-right" style={{ background: 'var(--blue-light)' }}>Resultado</th>
                  <th className="td-right">Pagamentos</th>
                  <th className="td-right" style={{ background: 'var(--green-light)' }}>Saldo</th>
                </tr>
              </thead>
              <tbody>
                {items
                  .sort((a, b) => b.comBruta - a.comBruta)
                  .map(ap => {
                    const corr = corrMap.get(ap.correspondentId)
                    return (
                      <tr key={ap.correspondentId}>
                        <td>
                          <div className="flex items-center gap-2">
                            <span className="badge badge-gray td-mono">{corr?.loja ?? '?'}</span>
                            <span>{corr?.nome ?? ap.correspondentId}</span>
                          </div>
                        </td>
                        <td className="td-right text-blue">{fmt(ap.comBruta)}</td>
                        <td className="td-right text-red">{ap.vuori ? fmt(ap.vuori) : '—'}</td>
                        <td className="td-right text-red">{ap.carro ? fmt(ap.carro) : '—'}</td>
                        <td className="td-right text-red">{ap.delivery ? fmt(ap.delivery) : '—'}</td>
                        <td className="td-right text-red">{ap.minimo ? fmt(ap.minimo) : '—'}</td>
                        <td className="td-right text-green">{ap.compensacao ? fmt(ap.compensacao) : '—'}</td>
                        <td className="td-right text-green">{ap.reembolsos ? fmt(ap.reembolsos) : '—'}</td>
                        <td className="td-right">{ap.ajustes ? fmt(ap.ajustes) : '—'}</td>
                        <td className="td-right font-bold" style={{ background: 'var(--blue-light)' }}>
                          {fmt(ap.resultadoBruto)}
                        </td>
                        <td className="td-right text-red">{ap.pagamentos ? fmt(ap.pagamentos) : '—'}</td>
                        <td className={`td-right font-bold ${ap.saldo >= 0 ? 'text-green' : 'text-red'}`} style={{ background: 'var(--green-light)' }}>
                          {fmt(ap.saldo)}
                        </td>
                      </tr>
                    )
                  })}
              </tbody>
              <tfoot>
                <tr className="tr-total">
                  <td>Total</td>
                  <td className="td-right">{fmt(totais.comBruta)}</td>
                  <td className="td-right text-red">{fmt(totais.vuori)}</td>
                  <td className="td-right text-red">{fmt(totais.carro)}</td>
                  <td className="td-right text-red">{fmt(totais.delivery)}</td>
                  <td className="td-right text-red">{fmt(totais.minimo)}</td>
                  <td className="td-right text-green">{fmt(totais.compensacao)}</td>
                  <td className="td-right text-green">{fmt(totais.reembolsos)}</td>
                  <td className="td-right">{fmt(totais.ajustes)}</td>
                  <td className="td-right">{fmt(totais.resultadoBruto)}</td>
                  <td className="td-right">{fmt(totais.pagamentos)}</td>
                  <td className="td-right">{fmt(totais.saldo)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
