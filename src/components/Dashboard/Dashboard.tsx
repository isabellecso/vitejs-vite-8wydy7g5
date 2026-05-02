import { useTrockaStore } from '../../store'
import { competenciaLabel, competenciasDisponiveis } from '../../utils/calculations'
import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'

export default function Dashboard() {
  const { correspondentes, operacoesTurismo, lancamentos, controleComTur, apuracaoMensal } = useTrockaStore()

  const [competencia, setCompetencia] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })

  const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  const comTurItems = controleComTur().filter(i => i.competencia === competencia)
  const apItems = apuracaoMensal().filter(ap => ap.competencia === competencia)

  const recBrutaTotal = comTurItems.reduce((s, i) => s + i.recBrutaTotal, 0)
  const impostoTotal = comTurItems.reduce((s, i) => s + i.impostoTotal, 0)
  const recLiquidaTotal = comTurItems.reduce((s, i) => s + i.recLiquidaTotal, 0)
  const comTurTotal = comTurItems.reduce((s, i) => s + i.comTur, 0)
  const saldoTotal = apItems.reduce((s, ap) => s + ap.saldo, 0)
  const pagamentosTotal = apItems.reduce((s, ap) => s + ap.pagamentos, 0)

  // Dados do gráfico mensal (últimos 6 meses)
  const ultimos6 = competenciasDisponiveis().slice(0, 6).reverse()
  const dadosGrafico = ultimos6.map(comp => {
    const itens = controleComTur().filter(i => i.competencia === comp)
    const ap = apuracaoMensal().filter(a => a.competencia === comp)
    return {
      mes: competenciaLabel(comp),
      'Rec Líquida': Math.round(itens.reduce((s, i) => s + i.recLiquidaTotal, 0)),
      'Com Tur': Math.round(itens.reduce((s, i) => s + i.comTur, 0)),
      'Saldo': Math.round(ap.reduce((s, a) => s + a.saldo, 0)),
    }
  })

  // Top correspondentes do mês
  const corrMap = new Map(correspondentes.map(c => [c.id, c]))
  const topCorrespondentes = comTurItems
    .sort((a, b) => b.comTur - a.comTur)
    .slice(0, 5)

  // Alertas
  const saldosNegativos = apItems.filter(ap => ap.saldo < 0)
  const semCorrespondente = operacoesTurismo.filter(op => !op.correspondentId && op.competencia === competencia)

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Dashboard</h1>
          <p>Visão geral de {competenciaLabel(competencia)}</p>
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

      {/* Alertas */}
      {saldosNegativos.length > 0 && (
        <div className="alert alert-warning mb-4">
          {saldosNegativos.length} correspondente(s) com saldo negativo em {competenciaLabel(competencia)}.
        </div>
      )}
      {semCorrespondente.length > 0 && (
        <div className="alert alert-warning mb-4">
          {semCorrespondente.length} operação(ões) sem correspondente identificado — acesse <strong>Operações de Turismo</strong> para reatribuir.
        </div>
      )}

      {/* Métricas */}
      <div className="metrics-grid">
        <div className="card card-sm">
          <div className="card-title">Receita Bruta</div>
          <div className="card-value blue">{fmt(recBrutaTotal)}</div>
          <div className="card-sub">Turismo</div>
        </div>
        <div className="card card-sm">
          <div className="card-title">Impostos (4,65%)</div>
          <div className="card-value negative">{fmt(impostoTotal)}</div>
        </div>
        <div className="card card-sm">
          <div className="card-title">Receita Líquida</div>
          <div className="card-value">{fmt(recLiquidaTotal)}</div>
        </div>
        <div className="card card-sm">
          <div className="card-title">Com Tur (70%)</div>
          <div className="card-value positive">{fmt(comTurTotal)}</div>
          <div className="card-sub">A pagar correspondentes</div>
        </div>
        <div className="card card-sm">
          <div className="card-title">Pagamentos Realizados</div>
          <div className="card-value">{fmt(pagamentosTotal)}</div>
        </div>
        <div className="card card-sm">
          <div className="card-title">Saldo em Aberto</div>
          <div className={`card-value ${saldoTotal >= 0 ? 'positive' : 'negative'}`}>{fmt(saldoTotal)}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Gráfico */}
        <div className="card">
          <div style={{ fontWeight: 700, marginBottom: 16 }}>Evolução — Últimos 6 meses</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={dadosGrafico} margin={{ top: 0, right: 0, bottom: 0, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-100)" />
              <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `R$${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => fmt(Number(v))} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Rec Líquida" fill="var(--blue)" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Com Tur" fill="#60a5fa" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Saldo" fill="var(--green)" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top correspondentes */}
        <div className="card">
          <div style={{ fontWeight: 700, marginBottom: 16 }}>Top 5 Correspondentes</div>
          {topCorrespondentes.length === 0 ? (
            <div className="empty-state"><p>Sem dados para o período.</p></div>
          ) : (
            <div>
              {topCorrespondentes.map((item, i) => {
                const corr = corrMap.get(item.correspondentId)
                const pct = topCorrespondentes[0].comTur > 0 ? (item.comTur / topCorrespondentes[0].comTur) * 100 : 0
                return (
                  <div key={item.correspondentId} style={{ marginBottom: 14 }}>
                    <div className="flex justify-between items-center" style={{ marginBottom: 4 }}>
                      <span className="text-sm font-bold">{i + 1}. {corr?.nome ?? '?'}</span>
                      <span className="text-sm text-blue font-bold">{fmt(item.comTur)}</span>
                    </div>
                    <div style={{ background: 'var(--gray-100)', borderRadius: 4, height: 6 }}>
                      <div style={{ width: `${pct}%`, background: 'var(--blue)', borderRadius: 4, height: '100%' }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Resumo de atividade */}
      <div className="card">
        <div style={{ fontWeight: 700, marginBottom: 16 }}>Resumo do Sistema</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {[
            { label: 'Correspondentes ativos', value: correspondentes.filter(c => c.ativo).length, suffix: '' },
            { label: 'Operações de Turismo', value: operacoesTurismo.filter(op => op.competencia === competencia).length, suffix: 'ops' },
            { label: 'Lançamentos manuais', value: lancamentos.filter(l => l.competencia === competencia).length, suffix: 'lançamentos' },
            { label: 'Correspondentes apurados', value: apItems.length, suffix: '' },
          ].map(item => (
            <div key={item.label} style={{ textAlign: 'center', padding: '12px 0' }}>
              <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--blue)' }}>{item.value}</div>
              <div className="text-sm text-muted">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
