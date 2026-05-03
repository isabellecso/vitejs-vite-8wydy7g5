import { useState } from 'react'
import { useTrockaStore } from '../../store'

export default function OperacoesTTC() {
  const { opsT, opsTC } = useTrockaStore()
  const [aba, setAba] = useState<'T' | 'TC'>('T')

  const fmt = (v: number) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })
  const fmtN = (v: number, d = 4) => v.toFixed(d)

  if (!opsT.length && !opsTC.length) return (
    <div className="card"><div className="card-body">
      <div className="empty-state">
        <p>Nenhuma operação. <a href="/importar" style={{ color: 'var(--accent)' }}>Importe o arquivo de Transferências.</a></p>
      </div>
    </div></div>
  )

  const dados = aba === 'T' ? opsT : opsTC

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Operações T e TC — Transferências</h1>
          <p>{opsT.length} T + {opsTC.length} TC processadas automaticamente</p>
        </div>
        <div className="page-header-actions">
          <a href="/turismo/reatribuir" className="btn btn-ghost btn-sm">Próximo: Reatribuições →</a>
        </div>
      </div>

      <div className="card">
        <div className="tabs">
          <button className={`tab${aba === 'T' ? ' active' : ''}`} onClick={() => setAba('T')}>
            T — Trocka vendeu ({opsT.length})
          </button>
          <button className={`tab${aba === 'TC' ? ' active' : ''}`} onClick={() => setAba('TC')}>
            TC — Corresp. vendeu ({opsTC.length})
          </button>
        </div>

        {aba === 'T' && (
          <div className="alert-info alert" style={{ margin: '0 0 12px' }}>
            <strong>T:</strong> Correspondente compra moeda da Trocka. Orig/Destino = 001. Resultado = 100% Trocka.
          </div>
        )}
        {aba === 'TC' && (
          <div className="alert-info alert" style={{ margin: '0 0 12px' }}>
            <strong>TC:</strong> Correspondente vende moeda para a Trocka. Loja = 001. Comissão = 70% do spread.
          </div>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Data</th><th>Produto</th>
                <th>{aba === 'T' ? 'Loja' : 'Orig/Dest'}</th>
                <th>Correspondente</th>
                <th className="num">Valor ME</th>
                <th className="num">Tx Transf</th><th className="num">Tx Bco</th>
                <th className="num">Spread</th>
                <th className="num">Rec Bruta</th><th className="num">Imposto</th>
                <th className="num">{aba === 'T' ? 'Rec Trocka' : 'Com Corresp (70%)'}</th>
              </tr>
            </thead>
            <tbody>
              {dados.map(o => (
                <tr key={o.id}>
                  <td>{o.data}</td>
                  <td className="font-mono" style={{ fontSize: 11 }}>{o.produto}</td>
                  <td className="font-mono" style={{ fontSize: 11 }}>
                    {String(aba === 'T' ? (o as typeof opsT[0]).loja : (o as typeof opsTC[0]).origDest).padStart(3, '0')}
                  </td>
                  <td style={{ color: 'var(--text)' }}>{o.correspondente}</td>
                  <td className="num">{o.valor.toLocaleString('pt-BR')}</td>
                  <td className="num font-mono">{fmtN(o.txT)}</td>
                  <td className="num font-mono">{fmtN(o.txB)}</td>
                  <td className="num amb font-mono">{fmtN(o.spread)}</td>
                  <td className="num pos">{fmt(o.recBruta)}</td>
                  <td className="num neg">{fmt(o.imposto)}</td>
                  <td className="num pos" style={{ fontWeight: 600 }}>
                    {fmt(aba === 'T' ? o.recTrocka : o.comCorrespondente)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={8}>Total ({dados.length} operações)</td>
                <td className="num">{fmt(dados.reduce((s, o) => s + o.recBruta, 0))}</td>
                <td className="num neg">{fmt(dados.reduce((s, o) => s + o.imposto, 0))}</td>
                <td className="num pos">
                  {fmt(dados.reduce((s, o) => s + (aba === 'T' ? o.recTrocka : o.comCorrespondente), 0))}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  )
}
