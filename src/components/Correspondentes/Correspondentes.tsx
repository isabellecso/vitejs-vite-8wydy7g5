import { useState } from 'react'
import { useTrockaStore } from '../../store'
import type { Correspondente } from '../../store'
import { GLOSSARIO } from '../../utils/glossario'

function uid() { return Math.random().toString(36).slice(2) + Date.now().toString(36) }

const EMPTY: Omit<Correspondente, 'id'> = {
  loja: 0, nome: '', cnpj: '', tipo: 'inciso_i', ativo: true, minimoMensal: 0,
}

export default function Correspondentes() {
  const { correspondentes, addCorrespondente, updateCorrespondente, removeCorrespondente } = useTrockaStore()
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Correspondente | null>(null)
  const [form, setForm] = useState<Omit<Correspondente, 'id'>>(EMPTY)
  const [search, setSearch] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  function openNew() {
    setEditing(null); setForm(EMPTY); setErrors({}); setShowModal(true)
  }
  function openEdit(c: Correspondente) {
    setEditing(c)
    setForm({ loja: c.loja, nome: c.nome, cnpj: c.cnpj, tipo: c.tipo, ativo: c.ativo, minimoMensal: c.minimoMensal })
    setErrors({}); setShowModal(true)
  }
  function validate() {
    const e: Record<string, string> = {}
    if (!form.loja) e.loja = 'Obrigatório'
    if (!form.nome.trim()) e.nome = 'Obrigatório'
    if (correspondentes.some(c => c.loja === form.loja && c.id !== editing?.id)) e.loja = 'Loja já cadastrada'
    return e
  }
  function salvar() {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    if (editing) {
      updateCorrespondente(editing.id, form)
    } else {
      addCorrespondente({ ...form, id: uid() })
    }
    setShowModal(false)
  }

  function autoPreencherNome(loja: number) {
    const nome = GLOSSARIO[loja]
    if (nome) setForm(f => ({ ...f, loja, nome }))
    else setForm(f => ({ ...f, loja }))
  }

  const filtrados = correspondentes.filter(c =>
    c.nome.toLowerCase().includes(search.toLowerCase()) ||
    String(c.loja).includes(search) ||
    c.cnpj.includes(search)
  )

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Correspondentes</h1>
          <p>Glossário de lojas e correspondentes cambiais</p>
        </div>
        <div className="page-header-actions">
          <input className="form-input" style={{ width: 220 }} placeholder="Buscar..."
            value={search} onChange={e => setSearch(e.target.value)} />
          <button className="btn btn-primary" onClick={openNew}>+ Novo</button>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Loja</th><th>Nome</th><th>CNPJ</th><th>Tipo</th><th className="num">Mínimo</th><th>Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              {filtrados.length === 0 && (
                <tr><td colSpan={7}><div className="empty-state"><p>Nenhum correspondente cadastrado.</p></div></td></tr>
              )}
              {filtrados.map(c => (
                <tr key={c.id}>
                  <td><span className="badge badge-gray font-mono">{String(c.loja).padStart(3,'0')}</span></td>
                  <td style={{ color: 'var(--text)', fontWeight: 500 }}>{c.nome}</td>
                  <td className="font-mono" style={{ fontSize: 11 }}>{c.cnpj || '—'}</td>
                  <td>
                    <span className={`badge ${c.tipo === 'inciso_i' ? 'badge-blue' : 'badge-amber'}`}>
                      {c.tipo === 'inciso_i' ? 'Inciso I' : 'Inciso III'}
                    </span>
                  </td>
                  <td className="num">{c.minimoMensal ? `R$ ${c.minimoMensal.toLocaleString('pt-BR')}` : '—'}</td>
                  <td><span className={`badge ${c.ativo ? 'badge-green' : 'badge-red'}`}>{c.ativo ? 'Ativo' : 'Inativo'}</span></td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(c)}>Editar</button>
                      <button className="btn btn-danger btn-sm" onClick={() => { if (confirm(`Remover ${c.nome}?`)) removeCorrespondente(c.id) }}>✕</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? 'Editar Correspondente' : 'Novo Correspondente'}</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-grid form-grid-2">
                <div className="form-group">
                  <label className="form-label">Nº Loja *</label>
                  <input className={`form-input font-mono${errors.loja ? ' error' : ''}`}
                    type="number" value={form.loja || ''}
                    onChange={e => autoPreencherNome(parseInt(e.target.value) || 0)}
                    placeholder="ex: 47" />
                  {errors.loja && <div className="form-error">{errors.loja}</div>}
                  {form.loja > 0 && GLOSSARIO[form.loja] && (
                    <div className="form-hint">✓ Encontrado no glossário: {GLOSSARIO[form.loja]}</div>
                  )}
                </div>
                <div className="form-group">
                  <label className="form-label">Tipo *</label>
                  <select className="form-select" value={form.tipo}
                    onChange={e => setForm(f => ({ ...f, tipo: e.target.value as Correspondente['tipo'] }))}>
                    <option value="inciso_i">Inciso I (Correspondente Cambial)</option>
                    <option value="inciso_iii">Inciso III (Parceiro)</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Nome / Razão Social *</label>
                <input className={`form-input${errors.nome ? ' error' : ''}`} value={form.nome}
                  onChange={e => setForm(f => ({ ...f, nome: e.target.value }))} placeholder="Nome do correspondente" />
                {errors.nome && <div className="form-error">{errors.nome}</div>}
              </div>
              <div className="form-grid form-grid-2">
                <div className="form-group">
                  <label className="form-label">CNPJ</label>
                  <input className="form-input font-mono" value={form.cnpj}
                    onChange={e => setForm(f => ({ ...f, cnpj: e.target.value }))} placeholder="00.000.000/0000-00" />
                </div>
                <div className="form-group">
                  <label className="form-label">Mínimo Mensal (R$)</label>
                  <input className="form-input" type="number" value={form.minimoMensal ?? ''}
                    onChange={e => setForm(f => ({ ...f, minimoMensal: parseFloat(e.target.value) || 0 }))} />
                </div>
              </div>
              <label className="flex items-center gap-2" style={{ cursor: 'pointer' }}>
                <input type="checkbox" checked={form.ativo} onChange={e => setForm(f => ({ ...f, ativo: e.target.checked }))} />
                <span style={{ fontSize: 13 }}>Ativo</span>
              </label>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={salvar}>{editing ? 'Salvar' : 'Cadastrar'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
