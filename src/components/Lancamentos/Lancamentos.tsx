import { useState } from 'react'
import { useTrockaStore } from '../../store'
import { competenciaLabel, competenciasDisponiveis } from '../../utils/calculations'
import type { LancamentoManual, TipoLancamento } from '../../types'

function gerarId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

const TIPOS: { value: TipoLancamento; label: string; sinal: 1 | -1; temCorrespondente: boolean; cor: string }[] = [
  { value: 'ajuste', label: 'Ajuste / Acerto', sinal: 1, temCorrespondente: true, cor: 'badge-blue' },
  { value: 'reembolso', label: 'Reembolso', sinal: 1, temCorrespondente: true, cor: 'badge-green' },
  { value: 'vuori', label: 'VUORI (Sistema)', sinal: -1, temCorrespondente: true, cor: 'badge-red' },
  { value: 'carro', label: 'Carro Forte', sinal: -1, temCorrespondente: true, cor: 'badge-red' },
  { value: 'delivery', label: 'Delivery', sinal: -1, temCorrespondente: true, cor: 'badge-red' },
  { value: 'minimo', label: 'Mínimo Corretora', sinal: -1, temCorrespondente: true, cor: 'badge-yellow' },
  { value: 'compensacao', label: 'Compensação Grupo', sinal: 1, temCorrespondente: true, cor: 'badge-blue' },
  { value: 'pagamento', label: 'Pagamento', sinal: -1, temCorrespondente: true, cor: 'badge-gray' },
  { value: 'ptax', label: 'PTAX', sinal: 1, temCorrespondente: false, cor: 'badge-gray' },
  { value: 'custo_operacional', label: 'Custo Operacional', sinal: -1, temCorrespondente: false, cor: 'badge-red' },
  { value: 'pessoal', label: 'Pessoal', sinal: -1, temCorrespondente: false, cor: 'badge-red' },
]

const EMPTY_FORM = {
  tipo: 'ajuste' as TipoLancamento,
  competencia: '',
  data: new Date().toISOString().slice(0, 10),
  correspondentId: '',
  descricao: '',
  valor: '',
}

export default function Lancamentos() {
  const { lancamentos, correspondentes, addLancamento, removeLancamento } = useTrockaStore()
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [filtroTipo, setFiltroTipo] = useState<TipoLancamento | 'todos'>('todos')
  const [filtroComp, setFiltroComp] = useState<string>('todos')

  const tipoInfo = TIPOS.find(t => t.value === form.tipo)!

  function validate() {
    const e: Record<string, string> = {}
    if (!form.competencia) e.competencia = 'Obrigatório'
    if (!form.data) e.data = 'Obrigatório'
    if (!form.valor || isNaN(parseFloat(form.valor))) e.valor = 'Valor inválido'
    if (!form.descricao.trim()) e.descricao = 'Obrigatório'
    if (tipoInfo.temCorrespondente && !form.correspondentId) e.correspondentId = 'Selecione o correspondente'
    return e
  }

  function salvar() {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }

    const lanc: LancamentoManual = {
      id: gerarId(),
      tipo: form.tipo,
      competencia: form.competencia,
      data: form.data,
      correspondentId: tipoInfo.temCorrespondente ? form.correspondentId : undefined,
      descricao: form.descricao,
      valor: parseFloat(form.valor),
      sinal: tipoInfo.sinal,
      criadoPor: 'Usuário',
      criadoEm: new Date().toISOString(),
    }
    addLancamento(lanc)
    setShowModal(false)
    setForm({ ...EMPTY_FORM })
    setErrors({})
  }

  const corrMap = new Map(correspondentes.map(c => [c.id, c]))

  const filtrados = lancamentos
    .filter(l => filtroTipo === 'todos' || l.tipo === filtroTipo)
    .filter(l => filtroComp === 'todos' || l.competencia === filtroComp)
    .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))

  const competencias = [...new Set(lancamentos.map(l => l.competencia))].sort().reverse()

  const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Lançamentos Manuais</h1>
          <p>VUORI, Carro, Delivery, Ajustes, Reembolsos, Pagamentos e mais</p>
        </div>
        <div className="page-header-actions">
          <select
            className="form-select"
            style={{ width: 180 }}
            value={filtroTipo}
            onChange={e => setFiltroTipo(e.target.value as typeof filtroTipo)}
          >
            <option value="todos">Todos os tipos</option>
            {TIPOS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <select
            className="form-select"
            style={{ width: 130 }}
            value={filtroComp}
            onChange={e => setFiltroComp(e.target.value)}
          >
            <option value="todos">Todas competências</option>
            {competencias.map(c => <option key={c} value={c}>{competenciaLabel(c)}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => { setForm({ ...EMPTY_FORM }); setErrors({}); setShowModal(true) }}>
            + Novo Lançamento
          </button>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Competência</th>
                <th>Data</th>
                <th>Correspondente</th>
                <th>Descrição</th>
                <th className="td-right">Valor</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtrados.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state"><p>Nenhum lançamento encontrado.</p></div>
                  </td>
                </tr>
              )}
              {filtrados.map(l => {
                const tipo = TIPOS.find(t => t.value === l.tipo)!
                const corr = l.correspondentId ? corrMap.get(l.correspondentId) : null
                return (
                  <tr key={l.id}>
                    <td><span className={`badge ${tipo?.cor ?? 'badge-gray'}`}>{tipo?.label ?? l.tipo}</span></td>
                    <td>{competenciaLabel(l.competencia)}</td>
                    <td className="td-mono text-sm">{l.data}</td>
                    <td>{corr ? `${corr.loja} — ${corr.nome}` : <span className="text-muted">—</span>}</td>
                    <td>{l.descricao}</td>
                    <td className={`td-right font-bold ${l.sinal === -1 ? 'text-red' : 'text-green'}`}>
                      {l.sinal === -1 ? '−' : '+'} {fmt(l.valor)}
                    </td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => { if (confirm('Remover este lançamento?')) removeLancamento(l.id) }}
                      >
                        Remover
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Novo Lançamento</h2>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Tipo *</label>
                <select
                  className="form-select"
                  value={form.tipo}
                  onChange={e => setForm(f => ({ ...f, tipo: e.target.value as TipoLancamento }))}
                >
                  {TIPOS.map(t => (
                    <option key={t.value} value={t.value}>
                      {t.sinal === -1 ? '−' : '+'} {t.label}
                    </option>
                  ))}
                </select>
                {tipoInfo && (
                  <div className="form-hint">
                    Sinal: <strong>{tipoInfo.sinal === -1 ? 'Dedução (−)' : 'Adição (+)'}</strong>
                    {tipoInfo.temCorrespondente ? ' · Vinculado a correspondente' : ' · Geral (sem correspondente)'}
                  </div>
                )}
              </div>

              <div className="form-grid form-grid-2">
                <div className="form-group">
                  <label className="form-label">Competência *</label>
                  <select
                    className={`form-select${errors.competencia ? ' error' : ''}`}
                    value={form.competencia}
                    onChange={e => setForm(f => ({ ...f, competencia: e.target.value }))}
                  >
                    <option value="">Selecione...</option>
                    {competenciasDisponiveis().map(c => (
                      <option key={c} value={c}>{competenciaLabel(c)}</option>
                    ))}
                  </select>
                  {errors.competencia && <div className="form-error">{errors.competencia}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Data *</label>
                  <input
                    className={`form-input${errors.data ? ' error' : ''}`}
                    type="date"
                    value={form.data}
                    onChange={e => setForm(f => ({ ...f, data: e.target.value }))}
                  />
                </div>
              </div>

              {tipoInfo?.temCorrespondente && (
                <div className="form-group">
                  <label className="form-label">Correspondente *</label>
                  <select
                    className={`form-select${errors.correspondentId ? ' error' : ''}`}
                    value={form.correspondentId}
                    onChange={e => setForm(f => ({ ...f, correspondentId: e.target.value }))}
                  >
                    <option value="">Selecione o correspondente...</option>
                    {correspondentes.filter(c => c.ativo).sort((a, b) => a.loja.localeCompare(b.loja)).map(c => (
                      <option key={c.id} value={c.id}>{c.loja} — {c.nome}</option>
                    ))}
                  </select>
                  {errors.correspondentId && <div className="form-error">{errors.correspondentId}</div>}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Descrição *</label>
                <input
                  className={`form-input${errors.descricao ? ' error' : ''}`}
                  value={form.descricao}
                  onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))}
                  placeholder="Descreva o lançamento"
                />
                {errors.descricao && <div className="form-error">{errors.descricao}</div>}
              </div>

              <div className="form-group">
                <label className="form-label">Valor (R$) *</label>
                <input
                  className={`form-input${errors.valor ? ' error' : ''}`}
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.valor}
                  onChange={e => setForm(f => ({ ...f, valor: e.target.value }))}
                  placeholder="0,00"
                />
                {errors.valor && <div className="form-error">{errors.valor}</div>}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={salvar}>Salvar lançamento</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
