import { useTrockaStore } from '../../store'

export default function ControleComTur() {
  const { getComTur } = useTrockaStore()
  const rows = getComTur()

  const fmt = (v: number) => v ? 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '—'
  const fmtK = (v: number) => {
    const a = Math.abs(v)
    if (a >= 1e6) return 'R$ ' + (v / 1e6).toFixed(1) + 'M'
    if (a >= 1e3) return 'R$ ' + (v / 1e3).toFixed(0) + 'K'
    return 'R$ ' + v.toFixed(0)
  }

  const totVLiq = rows.reduce((s, r) => s + r.vLiq, 0)
  const totTLiq = rows.reduce((s, r) => s + r.tLiq, 0)
  const totTCLiq = rows.reduce((s, r) => s + r.tcLiq, 0)
  const totComTur = rows.reduce((s, r) => s + r.comTur, 0)
  const totTrocka = rows.reduce((s, r) => s + r.resultadoTrocka, 0)

  function exportarCSV() {
    let csv = 'Loja;Correspondente;V Líq;T Líq (Trocka);TC Líq;Base (V+TC);Com Tur 70%;Result. Trocka\n'
    rows.forEach(r => {
      csv += `${String(r.loja).padStart(3,'0')};${r.nome};${r.vLiq.toFixed(2)};${r.tLiq.toFixed(2)};${r.tcLiq.toFixed(2)};${r.baseRateio.toFixed(2)};${r.comTur.toFixed(2)};${r.resultadoTrocka.toFixed(2)}\n`
    })
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'Controle_Com_Tur.csv'
    a.click()
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Controle Com Tur</h1>
          <p>Resultado por correspondente — V+TC × 70% / T 100% Trocka</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-ghost btn-sm" onClick={exportarCSV}>Exportar CSV</button>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric">
          <div className="m-lbl">Correspondentes ativos</div>
          <div className="m-val b">{rows.length}</div>
        </div>
        <div className="metric">
          <div className="m-lbl">Receita líq. (V+TC)</div>
          <div className="m-val g">{fmtK(totVLiq + totTCLiq)}</div>
          <div className="m-delta">após imposto 4,65%</div>
        </div>
        <div className="metric">
          <div className="m-lbl">Com Tur correspondente</div>
          <div className="m-val g">{fmtK(totComTur)}</div>
          <div className="m-delta">70% de V+TC líquidos</div>
        </div>
        <div className="metric">
          <div className="m-lbl">Resultado Trocka</div>
          <div className="m-val a">{fmtK(totTrocka)}</div>
          <div className="m-delta">30% V+TC + 100% T</div>
        </div>
      </div>

      <div className="card">
        {rows.length === 0 ? (
          <div className="card-body">
            <div className="empty-state">
              <p>Importe os arquivos de Vendas e Transferências para gerar o Controle Com Tur.</p>
              <a href="/importar" className="btn btn-primary" style={{ marginTop: 16 }}>Importar arquivos</a>
            </div>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Loja</th><th>Correspondente</th>
                  <th className="num">V — Líq.</th>
                  <th className="num">T — Trocka</th>
                  <th className="num">TC — Líq.</th>
                  <th className="num">Base (V+TC)</th>
                  <th className="num">Com Tur 70%</th>
                  <th className="num">Result. Trocka</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r.loja}>
                    <td className="font-mono" style={{ fontSize: 11 }}>{String(r.loja).padStart(3, '0')}</td>
                    <td style={{ color: 'var(--text)', fontWeight: 500 }}>{r.nome}</td>
                    <td className="num">{fmt(r.vLiq)}</td>
                    <td className="num amb">{r.tLiq ? fmt(r.tLiq) : '—'}</td>
                    <td className="num">{fmt(r.tcLiq)}</td>
                    <td className="num" style={{ color: 'var(--text)' }}>{fmt(r.baseRateio)}</td>
                    <td className="num pos" style={{ fontWeight: 600 }}>{fmt(r.comTur)}</td>
                    <td className="num amb">{fmt(r.resultadoTrocka)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={2}>Total ({rows.length} correspondentes)</td>
                  <td className="num">{fmt(totVLiq)}</td>
                  <td className="num amb">{fmt(totTLiq)}</td>
                  <td className="num">{fmt(totTCLiq)}</td>
                  <td className="num">{fmt(totVLiq + totTCLiq)}</td>
                  <td className="num pos">{fmt(totComTur)}</td>
                  <td className="num amb">{fmt(totTrocka)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
