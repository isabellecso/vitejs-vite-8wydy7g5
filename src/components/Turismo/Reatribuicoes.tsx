import { useState } from 'react'
import { useTrockaStore } from '../../store'
import { nomeLoja, GLOSSARIO } from '../../utils/glossario'

export default function Reatribuicoes() {
  const { opsV, reatribuirV } = useTrockaStore()
  const [selects, setSelects] = useState<Record<string, number>>({})

  const pendentes = opsV.filter(o => o.pendente)

  const optsGlossario = Object.entries(GLOSSARIO)
    .filter(([k]) => parseInt(k) !== 1)
    .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))

  function getSelVal(id: string, agente: number) {
    return selects[id] ?? agente
  }

  function confirmarUm(id: string) {
    const loja = selects[id] ?? opsV.find(o => o.id === id)?.agente ?? 0
    reatribuirV(id, loja, nomeLoja(loja))
  }

  function confirmarTodos() {
    pendentes.forEach(o => {
      const loja = selects[o.id] ?? o.agente
      reatribuirV(o.id, loja, nomeLoja(loja))
    })
  }

  const fmt = (v: number) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Reatribuições</h1>
          <p>Operações da loja 001 com agente preenchido</p>
        </div>
        <div className="page-header-actions">
          {pendentes.length > 0 && (
            <button className="btn btn-success" onClick={confirmarTodos}>
              ✓ Confirmar todas ({pendentes.length})
            </button>
          )}
          <a href="/turismo/controle" className="btn btn-primary btn-sm">Gerar Com Tur →</a>
        </div>
      </div>

      {pendentes.length === 0 ? (
        <div className="alert-success alert">✓ Nenhuma reatribuição pendente.</div>
      ) : (
        <div className="alert-warning alert">
          ⚠ {pendentes.length} operação(ões) da loja 001 têm agente preenchido e precisam ser confirmadas.
        </div>
      )}

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Data</th><th>Moeda</th>
                <th className="num">Qtde</th><th className="num">Rec Bruta</th>
                <th>Agente (nº loja)</th><th>Correspondente</th><th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {pendentes.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state"><p>Nenhuma reatribuição pendente.</p></div>
                  </td>
                </tr>
              )}
              {pendentes.map(o => (
                <tr key={o.id} style={{ background: 'rgba(245,158,11,0.05)' }}>
                  <td>{o.data}</td>
                  <td className="font-mono">{o.moeda}</td>
                  <td className="num">{o.qtde.toLocaleString('pt-BR')}</td>
                  <td className="num pos">{fmt(o.recBruta)}</td>
                  <td>
                    <span className="badge badge-amber font-mono">
                      {String(o.agente).padStart(3, '0')} — {nomeLoja(o.agente)}
                    </span>
                  </td>
                  <td>
                    <select
                      className="sel-inline"
                      value={getSelVal(o.id, o.agente)}
                      onChange={e => setSelects(s => ({ ...s, [o.id]: parseInt(e.target.value) }))}
                    >
                      {optsGlossario.map(([k, v]) => (
                        <option key={k} value={k}>
                          {String(k).padStart(3, '0')} — {v}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button className="btn btn-success btn-sm" onClick={() => confirmarUm(o.id)}>
                      ✓ OK
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
