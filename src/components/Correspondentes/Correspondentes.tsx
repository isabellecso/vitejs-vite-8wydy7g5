import { useState } from 'react'
import { useTrockaStore } from '../../store'
import type { Correspondente } from '../../types'

function gerarId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

const EMPTY: Omit<Correspondente, 'id'> = {
  loja: '',
  nome: '',
  cnpj: '',
  tipo: 'inciso_i',
  ativo: true,
  usaSistema: false,
  minimoMensal: 0,
  email: '',
}

export default function Correspondentes() {
  const { correspondentes, addCorrespondente, updateCorrespondente, removeCorrespondente } = useTrockaStore()
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Correspondente | null>(null)
  const [form, setForm] = useState<Omit<Correspondente, 'id'>>(EMPTY)
  const [search, setSearch] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  function openNew() {
    setEditing(null)
    setForm(EMPTY)
    setErrors({})
    setShowModal(true)
  }

  function openEdit(c: Correspondente) {
    setEditing(c)
    setForm({ loja: c.loja, nome: c.nome, cnpj: c.cnpj, tipo: c.tipo, ativo: c.ativo, usaSistema: c.usaSistema, minimoMensal: c.minimoMensal, email: c.email ?? '' })
    setErrors({})
    setShowModal(true)
  }

  function validate() {
    const e: Record<string, string> = {}
    if (!form.loja.trim()) e.loja = 'Obrigatório'
    if (!form.nome.trim()) e.nome = 'Obrigatório'
    if (correspondentes.some(c => c.loja === form.loja.trim() && c.id !== editing?.id))
      e.loja = 'Loja já cadastrada'
    return e
  }

  function salvar() {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }

    if (editing) {
      updateCorrespondente(editing.id, form)
    } else {
      addCorrespondente({ ...form, id: gerarId(), loja: form.loja.trim().padStart(3, '0') })
    }
    setShowModal(false)
  }

  const filtrados = correspondentes.filter(c =>
    c.nome.toLowerCase().includes(search.toLowerCase()) ||
    c.loja.includes(search) ||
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
          <input
            className="form-input"
            style={{ width: 220 }}
            placeholder="Buscar por nome, loja ou CNPJ..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button className="btn btn-primary" onClick={openNew}>+ Novo Correspondente</button>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Loja</th>
                <th>Nome</th>
                <th>CNPJ</th>
                <th>Tipo</th>
                <th>Mínimo Mensal</th>
                <th>Sistema</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtrados.length === 0 && (
                <tr>
                  <td colSpan={8}>
                    <div className="empty-state">
                      <p>Nenhum correspondente cadastrado.</p>
                    </div>
                  </td>
                </tr>
              )}
              {filtrados.map(c => (
                <tr key={c.id}>
                  <td><span className="badge badge-gray td-mono">{c.loja}</span></td>
                  <td className="font-bold">{c.nome}</td>
                  <td className="td-mono text-sm">{c.cnpj || '—'}</td>
                  <td>
                    <span className={`badge ${c.tipo === 'inciso_i' ? 'badge-blue' : 'badge-yellow'}`}>
                      {c.tipo === 'inciso_i' ? 'Inciso I' : 'Inciso III'}
                    </span>
                  </td>
                  <td className="td-right">
                    {c.minimoMensal ? `R$ ${c.minimoMensal.toLocaleString('pt-BR')}` : '—'}
                  </td>
                  <td>
                    {c.usaSistema
                      ? <span className="badge badge-blue">Sim</span>
                      : <span className="badge badge-gray">Não</span>}
                  </td>
                  <td>
                    <span className={`badge ${c.ativo ? 'badge-green' : 'badge-red'}`}>
                      {c.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}>Editar</button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => { if (confirm(`Remover ${c.nome}?`)) removeCorrespondente(c.id) }}
                      >
                        Remover
                      </button>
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
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-grid form-grid-2">
                <div className="form-group">
                  <label className="form-label">Nº Loja *</label>
                  <input
                    className={`form-input td-mono${errors.loja ? ' error' : ''}`}
                    value={form.loja}
                    onChange={e => setForm(f => ({ ...f, loja: e.target.value }))}
                    placeholder="ex: 047"
                    maxLength={5}
                  />
                  {errors.loja && <div className="form-error">{errors.loja}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Tipo *</label>
                  <select
                    className="form-select"
                    value={form.tipo}
                    onChange={e => setForm(f => ({ ...f, tipo: e.target.value as Correspondente['tipo'] }))}
                  >
                    <option value="inciso_i">Inciso I (Correspondente Cambial)</option>
                    <option value="inciso_iii">Inciso III (Parceiro)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Nome / Razão Social *</label>
                <input
                  className={`form-input${errors.nome ? ' error' : ''}`}
                  value={form.nome}
                  onChange={e => setForm(f => ({ ...f, nome: e.target.value }))}
                  placeholder="Nome do correspondente"
                />
                {errors.nome && <div className="form-error">{errors.nome}</div>}
              </div>

              <div className="form-grid form-grid-2">
                <div className="form-group">
                  <label className="form-label">CNPJ</label>
                  <input
                    className="form-input td-mono"
                    value={form.cnpj}
                    onChange={e => setForm(f => ({ ...f, cnpj: e.target.value }))}
                    placeholder="00.000.000/0000-00"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Mínimo Mensal (R$)</label>
                  <input
                    className="form-input"
                    type="number"
                    value={form.minimoMensal ?? ''}
                    onChange={e => setForm(f => ({ ...f, minimoMensal: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">E-mail</label>
                <input
                  className="form-input"
                  type="email"
                  value={form.email ?? ''}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                />
              </div>

              <div className="flex gap-4" style={{ marginTop: 8 }}>
                <label className="flex items-center gap-2" style={{ cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.usaSistema}
                    onChange={e => setForm(f => ({ ...f, usaSistema: e.target.checked }))}
                  />
                  <span className="text-sm">Usa sistema (Controle 3000)</span>
                </label>
                <label className="flex items-center gap-2" style={{ cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.ativo}
                    onChange={e => setForm(f => ({ ...f, ativo: e.target.checked }))}
                  />
                  <span className="text-sm">Ativo</span>
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={salvar}>
                {editing ? 'Salvar alterações' : 'Cadastrar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
