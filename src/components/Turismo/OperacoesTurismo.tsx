import { useState } from 'react'
import { useTrockaStore } from '../../store'
import { competenciaLabel, competenciasDisponiveis } from '../../utils/calculations'

export default function OperacoesTurismo() {
  const { operacoesTurismo, correspondentes, updateOperacaoTurismo } = useTrockaStore()

  const [competencia, setCompetencia] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })
  const [filtroTipo, setFiltroTipo] = useState<'todos' | 'V' | 'T' | 'TC' | 'reatrib'>('todos')
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [novoCorrespondente, setNovoCorrespondente] = useState('')

  const corrMap = new Map(correspondentes.map(c => [c.id, c]))

  const ops = operacoesTurismo.filter(op => {
    if (op.competencia !== competencia) return false
    if (filtroTipo === 'reatrib') return !op.correspondentId || op.reatribuido
    if (filtroTipo !== 'todos') return op.tipo === filtroTipo
    return true
  })

  const totalOps = operacoesTurismo.filter(op => op.competencia === competencia)
  const semCorr = totalOps.filter(op => !op.correspondentId).length

  const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  function salvarReatribuicao(id: string) {
    if (!novoCorrespondente) return
    updateOperacaoTurismo(id, { correspondentId: novoCorrespondente, reatribuido: true })
    setEditandoId(null)
    setNovoCorrespondente('')
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Operações de Turismo</h1>
          <p>Visualize e reatribua operações importadas</p>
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

      {semCorr > 0 && (
        <div className="alert alert-warning mb-4">
          {semCorr} operação(ões) sem correspondente identificado. Use o filtro "Reatribuir" para corrigir.
        </div>
      )}

      <div className="tabs">
        {[
          { id: 'todos', label: `Todas (${totalOps.length})` },
          { id: 'V', label: `Vendas — V (${totalOps.filter(op => op.tipo === 'V').length})` },
          { id: 'TC', label: `TC (${totalOps.filter(op => op.tipo === 'TC').length})` },
          { id: 'T', label: `T — Trocka (${totalOps.filter(op => op.tipo === 'T').length})` },
          { id: 'reatrib', label: `⚠ Reatribuir (${semCorr})` },
        ].map(tab => (
          <button
            key={tab.id}
            className={`tab${filtroTipo === tab.id ? ' active' : ''}`}
            onClick={() => setFiltroTipo(tab.id as typeof filtroTipo)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="card">
        {ops.length === 0 ? (
          <div className="empty-state">
            <p>Nenhuma operação encontrada para este filtro.</p>
            <a href="/importar" className="btn btn-primary" style={{ marginTop: 16 }}>Importar arquivo</a>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Data</th>
                  <th>Loja</th>
                  <th>Correspondente</th>
                  <th>Moeda</th>
                  <th className="td-right">Rec Bruta</th>
                  <th className="td-right">Imposto</th>
                  <th className="td-right">Rec Líquida</th>
                  <th className="td-right">Com Corresp</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {ops.slice(0, 500).map(op => {
                  const corr = op.correspondentId ? corrMap.get(op.correspondentId) : null
                  const semCorr = !op.correspondentId
                  return (
                    <tr key={op.id} className={semCorr ? 'tr-highlight' : ''}>
                      <td>
                        <span className={`badge ${op.tipo === 'V' ? 'badge-blue' : op.tipo === 'TC' ? 'badge-green' : 'badge-gray'}`}>
                          {op.tipo}
                        </span>
                      </td>
                      <td className="td-mono text-sm">{op.dataOperacao}</td>
                      <td><span className="badge badge-gray td-mono">{op.loja}</span></td>
                      <td>
                        {editandoId === op.id ? (
                          <div className="flex gap-2 items-center">
                            <select
                              className="form-select"
                              style={{ fontSize: 12, padding: '4px 8px' }}
                              value={novoCorrespondente}
                              onChange={e => setNovoCorrespondente(e.target.value)}
                            >
                              <option value="">Selecione...</option>
                              {correspondentes.filter(c => c.ativo).map(c => (
                                <option key={c.id} value={c.id}>{c.loja} — {c.nome}</option>
                              ))}
                            </select>
                            <button className="btn btn-primary btn-sm" onClick={() => salvarReatribuicao(op.id)}>✓</button>
                            <button className="btn btn-ghost btn-sm" onClick={() => setEditandoId(null)}>✕</button>
                          </div>
                        ) : corr ? (
                          <span>{corr.loja} — {corr.nome}</span>
                        ) : (
                          <span className="text-muted text-sm">Sem correspondente</span>
                        )}
                      </td>
                      <td>{op.moeda}</td>
                      <td className="td-right">{fmt(op.recBruta)}</td>
                      <td className="td-right text-red">{fmt(op.imposto)}</td>
                      <td className="td-right">{fmt(op.recLiquida)}</td>
                      <td className="td-right font-bold text-blue">{fmt(op.comCorrespondente)}</td>
                      <td>
                        {editandoId !== op.id && (
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => { setEditandoId(op.id); setNovoCorrespondente(op.correspondentId ?? '') }}
                          >
                            Reatribuir
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
              <tfoot>
                <tr className="tr-total">
                  <td colSpan={5}>Total ({ops.length} operações)</td>
                  <td className="td-right">{fmt(ops.reduce((s, op) => s + op.recBruta, 0))}</td>
                  <td className="td-right text-red">{fmt(ops.reduce((s, op) => s + op.imposto, 0))}</td>
                  <td className="td-right">{fmt(ops.reduce((s, op) => s + op.recLiquida, 0))}</td>
                  <td className="td-right font-bold text-blue">{fmt(ops.reduce((s, op) => s + op.comCorrespondente, 0))}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
