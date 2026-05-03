import { useTrockaStore } from '../../store'
import { calcularComTur } from '../../utils/importers'

export default function ComissaoGeral() {
  const { opsV, opsT, opsTC, lancamentos } = useTrockaStore()
  const comTurRows = calcularComTur(opsV, opsT, opsTC)

  // Agrupar lançamentos por loja
  const lancMap = new Map<number, { vuori: number; carro: number; delivery: number; minimo: number; compensacao: number; reembolsos: number; ajustes: number; pagamentos: number }>()
  for (const l of lancamentos) {
    if (!l.lojaCorr) continue
    if (!lancMap.has(l.lojaCorr)) {
      lancMap.set(l.lojaCorr, { vuori: 0, carro: 0, delivery: 0, minimo: 0, compensacao: 0, reembolsos: 0, ajustes: 0, pagamentos: 0 })
    }
    const entry = lancMap.get(l.lojaCorr)!
    const v = Math.abs(l.valor)
    if (l.tipo === 'vuori') entry.vuori += v
    else if (l.tipo === 'carro') entry.carro += v
    else if (l.tipo === 'delivery') entry.delivery += v
    else if (l.tipo === 'minimo') entry.minimo += v
    else if (l.tipo === 'compensacao') entry.compensacao += v
    else if (l.tipo === 'reembolso') entry.reembolsos += v
    else if (l.tipo === 'ajuste') entry.ajustes += v
    else if (l.tipo === 'pagamento') entry.pagamentos += v
  }

  const rows = comTurRows.map(r => {
    const l = lancMap.get(r.loja) ?? { vuori: 0, carro: 0, delivery: 0, minimo: 0, compensacao: 0, reembolsos: 0, ajustes: 0, pagamentos: 0 }
    const resultado = r.comTur + l.reembolsos + l.ajustes + l.compensacao - l.vuori - l.carro - l.delivery - l.minimo
    return { ...r, ...l, resultado, saldo: resultado - l.pagamentos }
  })

  const tot = rows.reduce((acc, r) => ({
    comTur: acc.comTur + r.comTur,
    vuori: acc.vuori + r.vuori, carro: acc.carro + r.carro,
    delivery: acc.delivery + r.delivery, minimo: acc.minimo + r.minimo,
    compensacao: acc.compensacao + r.compensacao,
    resultado: acc.resultado + r.resultado, pagamentos: acc.pagamentos + r.pagamentos,
    saldo: acc.saldo + r.saldo,
  }), { comTur: 0, vuori: 0, carro: 0, delivery: 0, minimo: 0, compensacao: 0, resultado: 0, pagamentos: 0, saldo: 0 })

  const fmt = (v: number) => v ? 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '—'
  const fmtK = (v: number) => {
    const a = Math.abs(v)
    if (a >= 1e6) return 'R$ ' + (v / 1e6).toFixed(1) + 'M'
    if (a >= 1e3) return 'R$ ' + (v / 1e3).toFixed(0) + 'K'
    return 'R$ ' + v.toFixed(0)
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Controle Comissão Geral</h1>
          <p>Apuração por correspondente — comissão bruta, deduções e saldo</p>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric"><div className="m-lbl">Com Tur Total</div><div className="m-val b">{fmtK(tot.comTur)}</div></div>
        <div className="metric"><div className="m-lbl">Total Deduções</div><div className="m-val r">{fmtK(tot.vuori + tot.carro + tot.delivery + tot.minimo)}</div></div>
        <div className="metric"><div className="m-lbl">Resultado</div><div className="m-val g">{fmtK(tot.resultado)}</div></div>
        <div className="metric"><div className="m-lbl">Pagamentos</div><div className="m-val">{fmtK(tot.pagamentos)}</div></div>
        <div className="metric"><div className="m-lbl">Saldo a Pagar</div><div className={`m-val ${tot.saldo >= 0 ? 'g' : 'r'}`}>{fmtK(tot.saldo)}</div></div>
      </div>

      <div className="card">
        {rows.length === 0 ? (
          <div className="card-body">
            <div className="empty-state">
              <p>Importe os arquivos e lance os dados para ver a apuração.</p>
            </div>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Loja</th><th>Correspondente</th>
                  <th className="num">Com Tur</th>
                  <th className="num">VUORI</th><th className="num">Carro</th>
                  <th className="num">Delivery</th><th className="num">Mínimo</th>
                  <th className="num">Compensação</th>
                  <th className="num">Reembolsos</th><th className="num">Ajustes</th>
                  <th className="num" style={{ background: 'rgba(0,63,255,0.08)' }}>Resultado</th>
                  <th className="num">Pagamentos</th>
                  <th className="num" style={{ background: 'rgba(16,185,129,0.08)' }}>Saldo</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r.loja}>
                    <td className="font-mono" style={{ fontSize: 11 }}>{String(r.loja).padStart(3,'0')}</td>
                    <td style={{ color: 'var(--text)', fontWeight: 500 }}>{r.nome}</td>
                    <td className="num" style={{ color: '#6b9fff' }}>{fmt(r.comTur)}</td>
                    <td className="num neg">{r.vuori ? fmt(r.vuori) : '—'}</td>
                    <td className="num neg">{r.carro ? fmt(r.carro) : '—'}</td>
                    <td className="num neg">{r.delivery ? fmt(r.delivery) : '—'}</td>
                    <td className="num neg">{r.minimo ? fmt(r.minimo) : '—'}</td>
                    <td className="num pos">{r.compensacao ? fmt(r.compensacao) : '—'}</td>
                    <td className="num pos">{r.reembolsos ? fmt(r.reembolsos) : '—'}</td>
                    <td className="num">{r.ajustes ? fmt(r.ajustes) : '—'}</td>
                    <td className="num font-bold" style={{ background: 'rgba(0,63,255,0.06)' }}>{fmt(r.resultado)}</td>
                    <td className="num neg">{r.pagamentos ? fmt(r.pagamentos) : '—'}</td>
                    <td className={`num font-bold ${r.saldo >= 0 ? 'pos' : 'neg'}`} style={{ background: 'rgba(16,185,129,0.06)' }}>
                      {fmt(r.saldo)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={2}>Total</td>
                  <td className="num">{fmt(tot.comTur)}</td>
                  <td className="num neg">{fmt(tot.vuori)}</td>
                  <td className="num neg">{fmt(tot.carro)}</td>
                  <td className="num neg">{fmt(tot.delivery)}</td>
                  <td className="num neg">{fmt(tot.minimo)}</td>
                  <td className="num">{fmt(tot.compensacao)}</td>
                  <td colSpan={2} />
                  <td className="num">{fmt(tot.resultado)}</td>
                  <td className="num">{fmt(tot.pagamentos)}</td>
                  <td className="num">{fmt(tot.saldo)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
