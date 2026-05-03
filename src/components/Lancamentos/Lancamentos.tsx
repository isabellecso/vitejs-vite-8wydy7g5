import { useState } from 'react'
import { useTrockaStore } from '../../store'
import type { Lancamento, LancamentoTipo } from '../../store'
import { nomeLoja, GLOSSARIO } from '../../utils/glossario'

function uid() { return Math.random().toString(36).slice(2) + Date.now().toString(36) }

const TIPOS: { value: LancamentoTipo; label: string; sinal: 1 | -1; temLoja: boolean; cor: string }[] = [
  { value: 'ajuste',           label: 'Ajuste / Acerto',    sinal: 1,  temLoja: true,  cor: 'badge-blue' },
  { value: 'reembolso',        label: 'Reembolso',          sinal: 1,  temLoja: true,  cor: 'badge-green' },
  { value: 'vuori',            label: 'VUORI (Sistema)',    sinal: -1, temLoja: true,  cor: 'badge-red' },
  { value: 'carro',            label: 'Carro Forte',        sinal: -1, temLoja: true,  cor: 'badge-red' },
  { value: 'delivery',         label: 'Delivery',           sinal: -1, temLoja: true,  cor: 'badge-red' },
  { value: 'minimo',           label: 'Mínimo Corretora',   sinal: -1, temLoja: true,  cor: 'badge-amber' },
  { value: 'compensacao',      label: 'Compensação Grupo',  sinal: 1,  temLoja: true,  cor: 'badge-blue' },
  { value: 'pagamento',        label: 'Pagamento',          sinal: -1, temLoja: true,  cor: 'badge-gray' },
  { value: 'custo_operacional',label: 'Custo Operacional',  sinal: -1, temLoja: false, cor: 'badge-red' },
  { value: 'pessoal',          label: 'Pessoal',            sinal: -1, temLoja: false, cor: 'badge-red' },
]

const LOJAS_OPTS = Object.entries(GLOSSARIO)
  .filter(([k]) => parseInt(k) !== 1)
  .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))

export default function Lancamentos() {
  const { lancamentos, addLancamento, removeLancamento } = useTrockaStore()
  const [showModal, setShowModal] = useState(false)
  const [filtroTipo, setFiltroTipo] = useState<LancamentoTipo | 'todos'>('todos')
  const [form, setForm] = useState({
    tipo: 'ajuste' as LancamentoTipo,
    competencia: '',
    data: new Date().toISOString().slice(0, 10),
    lojaCorr: '',
    descricao: '',
    valor: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const tipoInfo = TIPOS.find(t => t.value === form.tipo)!

  function validate() {
    const e: Record<string, string> = {}
    if (!form.competencia) e.competencia = 'Obrigatório'
    if (!form.data) e.data = 'Obrigatório'
    if (!form.valor || isNaN(parseFloat(form.valor))) e.valor = 'Valor inválido'
    if (!form.descricao.trim()) e.descricao = 'Obrigatório'
    if (tipoInfo.temLoja && !form.lojaCorr) e.lojaCorr = 'Selecione'
    return e
  }

  function salvar() {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    const lanc: Lancamento = {
      id: uid(),
      tipo: form.tipo,
      competencia: form.competencia,
      data: form.data,
      lojaCorr: tipoInfo.temLoja ? parseInt(form.lojaCorr) : undefined,
      descricao: form.descricao,
      valor: parseFloat(form.valor),
      sinal: tipoInfo.sinal,
      criadoEm: new Date().toISOString(),
    }
    addLancamento(lanc)
    setShowModal(false)
    setForm({ tipo: 'ajuste', competencia: '', data: new Date().toISOString().slice(0, 10), lojaCorr: '', descricao: '', valor: '' })
    setErrors({})
  }

  const filtrados = lancamentos
    .filter(l => filtroTipo === 'todos' || l.tipo === filtroTipo)
    .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))

  const fmt = (v: number) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })


  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Lançamentos Manuais</h1>
          <p>VUORI, Carro, Delivery, Ajustes, Reembolsos, Pagamentos</p>
        </div>
        <div className="page-header-actions">
          <select className="form-select" style={{ width: 180 }} value={filtroTipo}
            onChange={e => setFiltroTipo(e.target.value as typeof filtroTipo)}>
            <option value="todos">Todos os tipos</option>
            {TIPOS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => { setErrors({}); setShowModal(true) }}>
            + Novo Lançamento
          </button>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tipo</th><th>Competência</th><th>Data</th>
                <th>Correspondente</th><th>Descrição</th><th className="num">Valor</th><th></th>
              </tr>
            </thead>
            <tbody>
              {filtrados.length === 0 && (
                <tr><td colSpan={7}><div className="empty-state"><p>Nenhum lançamento encontrado.</p></div></td></tr>
              )}
              {filtrados.map(l => {
                const tipo = TIPOS.find(t => t.value === l.tipo)
                return (
                  <tr key={l.id}>
                    <td><span className={`badge ${tipo?.cor ?? 'badge-gray'}`}>{tipo?.label ?? l.tipo}</span></td>
                    <td className="font-mono">{l.competencia}</td>
                    <td className="font-mono" style={{ fontSize: 11 }}>{l.data}</td>
                    <td>{l.lojaCorr ? `${String(l.lojaCorr).padStart(3,'0')} — ${nomeLoja(l.lojaCorr)}` : <span className="text-muted">—</span>}</td>
                    <td>{l.descricao}</td>
                    <td className={`num font-bold ${l.sinal === -1 ? 'neg' : 'pos'}`}>
                      {l.sinal === -1 ? '−' : '+'} {fmt(l.valor)}
                    </td>
                    <td>
                      <button className="btn btn-danger btn-sm"
                        onClick={() => { if (confirm('Remover?')) removeLancamento(l.id) }}>✕</button>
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
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Novo Lançamento</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Tipo *</label>
                <select className="form-select" value={form.tipo}
                  onChange={e => setForm(f => ({ ...f, tipo: e.target.value as LancamentoTipo }))}>
                  {TIPOS.map(t => (
                    <option key={t.value} value={t.value}>{t.sinal === -1 ? '−' : '+'} {t.label}</option>
                  ))}
                </select>
                <div className="form-hint">
                  Sinal: <strong>{tipoInfo.sinal === -1 ? 'Dedução (−)' : 'Adição (+)'}</strong>
                </div>
              </div>
              <div className="form-grid form-grid-2">
                <div className="form-group">
                  <label className="form-label">Competência *</label>
                  <input className={`form-input font-mono${errors.competencia ? ' error' : ''}`}
                    type="month" value={form.competencia}
                    onChange={e => setForm(f => ({ ...f, competencia: e.target.value }))} />
                  {errors.competencia && <div className="form-error">{errors.competencia}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Data *</label>
                  <input className={`form-input${errors.data ? ' error' : ''}`} type="date"
                    value={form.data} onChange={e => setForm(f => ({ ...f, data: e.target.value }))} />
                </div>
              </div>
              {tipoInfo.temLoja && (
                <div className="form-group">
                  <label className="form-label">Correspondente *</label>
                  <select className={`form-select${errors.lojaCorr ? ' error' : ''}`}
                    value={form.lojaCorr} onChange={e => setForm(f => ({ ...f, lojaCorr: e.target.value }))}>
                    <option value="">Selecione...</option>
                    {LOJAS_OPTS.map(([k, v]) => (
                      <option key={k} value={k}>{String(k).padStart(3,'0')} — {v}</option>
                    ))}
                  </select>
                  {errors.lojaCorr && <div className="form-error">{errors.lojaCorr}</div>}
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Descrição *</label>
                <input className={`form-input${errors.descricao ? ' error' : ''}`} value={form.descricao}
                  onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))} placeholder="Descreva o lançamento" />
                {errors.descricao && <div className="form-error">{errors.descricao}</div>}
              </div>
              <div className="form-group">
                <label className="form-label">Valor (R$) *</label>
                <input className={`form-input${errors.valor ? ' error' : ''}`} type="number" step="0.01" min="0"
                  value={form.valor} onChange={e => setForm(f => ({ ...f, valor: e.target.value }))} placeholder="0,00" />
                {errors.valor && <div className="form-error">{errors.valor}</div>}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={salvar}>Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
