import { useRef, useState } from 'react'
import { useTrockaStore } from '../../store'
import { lerArquivoExcel, processarVendas, processarTransferencias } from '../../utils/importers'

function fmtK(v: number) {
  const a = Math.abs(v)
  if (a >= 1e6) return 'R$ ' + (v / 1e6).toFixed(1) + 'M'
  if (a >= 1e3) return 'R$ ' + (v / 1e3).toFixed(0) + 'K'
  return 'R$ ' + v.toFixed(0)
}

export default function Importacao() {
  const { setOpsV, setOpsT, setOpsTC, opsV, opsT, opsTC } = useTrockaStore()
  const [loadingV, setLoadingV] = useState(false)
  const [loadingT, setLoadingT] = useState(false)
  const [erroV, setErroV] = useState('')
  const [erroT, setErroT] = useState('')
  const [statusV, setStatusV] = useState('')
  const [statusT, setStatusT] = useState('')
  const [doneV, setDoneV] = useState(false)
  const [doneT, setDoneT] = useState(false)
  const refV = useRef<HTMLInputElement>(null)
  const refT = useRef<HTMLInputElement>(null)

  async function processarV(file: File) {
    setLoadingV(true); setErroV('')
    try {
      const wb = await lerArquivoExcel(file)
      const ops = processarVendas(wb)
      setOpsV(ops)
      const pend = ops.filter(o => o.pendente).length
      setStatusV(`✓ ${ops.length} operações carregadas · ${pend} para reatribuir`)
      setDoneV(true)
    } catch (e) {
      setErroV('Erro ao processar: ' + (e instanceof Error ? e.message : 'formato inválido'))
    } finally { setLoadingV(false) }
  }

  async function processarT(file: File) {
    setLoadingT(true); setErroT('')
    try {
      const wb = await lerArquivoExcel(file)
      const { t, tc } = processarTransferencias(wb)
      setOpsT(t); setOpsTC(tc)
      setStatusT(`✓ ${t.length} operações T · ${tc.length} operações TC`)
      setDoneT(true)
    } catch (e) {
      setErroT('Erro ao processar: ' + (e instanceof Error ? e.message : 'formato inválido'))
    } finally { setLoadingT(false) }
  }

  const totV = opsV.reduce((a, o) => a + o.recBruta, 0)
  const totT = opsT.reduce((a, o) => a + o.recBruta, 0)
  const totTC = opsTC.reduce((a, o) => a + o.recBruta, 0)
  const pend = opsV.filter(o => o.pendente).length
  const ambosCarregados = doneV || doneT || opsV.length > 0 || opsT.length > 0

  const step1Done = doneV || opsV.length > 0
  const step2Done = doneT || opsT.length > 0 || opsTC.length > 0

  return (
    <div>
      <div className="steps">
        {[
          { n: 1, label: 'Importar arquivos', done: step1Done && step2Done, active: !step1Done || !step2Done },
          { n: 2, label: 'Revisar V (Vendas)', done: false, active: step1Done },
          { n: 3, label: 'Revisar T/TC (Transf.)', done: false, active: step2Done },
          { n: 4, label: 'Reatribuir loja 001', done: pend === 0 && step1Done, active: pend > 0 },
          { n: 5, label: 'Gerar Com Tur', done: false, active: step1Done && step2Done && pend === 0 },
        ].map(s => (
          <div key={s.n} className={`step${s.done ? ' done' : s.active ? ' active' : ''}`}>
            <div className="step-num">{s.done ? '✓' : s.n}</div>
            {s.label}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Upload V */}
        <div className="card">
          <div className="card-hd"><span className="card-title">Vendas (Turismo) — arquivo V</span></div>
          <div className="card-body">
            <div
              className={`upload-zone${doneV ? ' done' : ''}`}
              onClick={() => refV.current?.click()}
              onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add('drag-over') }}
              onDragLeave={e => e.currentTarget.classList.remove('drag-over')}
              onDrop={e => { e.preventDefault(); e.currentTarget.classList.remove('drag-over'); const f = e.dataTransfer.files[0]; if (f) processarV(f) }}
            >
              <div style={{ fontSize: 28, marginBottom: 8 }}>{doneV ? '✅' : '📊'}</div>
              <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4 }}>
                {loadingV ? 'Processando...' : 'Arraste ou clique para importar'}
              </div>
              <p>Vendas_jan26.xls / .xlsx / .csv</p>
              <input ref={refV} type="file" accept=".xls,.xlsx,.csv" style={{ display: 'none' }}
                onChange={e => { const f = e.target.files?.[0]; if (f) processarV(f) }} />
            </div>
            {statusV && <div style={{ marginTop: 10, fontSize: 12, color: 'var(--green)' }}>{statusV}</div>}
            {erroV && <div className="alert-error alert" style={{ marginTop: 10 }}>{erroV}</div>}
          </div>
        </div>

        {/* Upload T */}
        <div className="card">
          <div className="card-hd"><span className="card-title">Transferências (T/TC) — arquivo Transf</span></div>
          <div className="card-body">
            <div
              className={`upload-zone${doneT ? ' done' : ''}`}
              onClick={() => refT.current?.click()}
              onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add('drag-over') }}
              onDragLeave={e => e.currentTarget.classList.remove('drag-over')}
              onDrop={e => { e.preventDefault(); e.currentTarget.classList.remove('drag-over'); const f = e.dataTransfer.files[0]; if (f) processarT(f) }}
            >
              <div style={{ fontSize: 28, marginBottom: 8 }}>{doneT ? '✅' : '📋'}</div>
              <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4 }}>
                {loadingT ? 'Processando...' : 'Arraste ou clique para importar'}
              </div>
              <p>Transf_jan26.xls / .xlsx / .csv</p>
              <input ref={refT} type="file" accept=".xls,.xlsx,.csv" style={{ display: 'none' }}
                onChange={e => { const f = e.target.files?.[0]; if (f) processarT(f) }} />
            </div>
            {statusT && <div style={{ marginTop: 10, fontSize: 12, color: 'var(--green)' }}>{statusT}</div>}
            {erroT && <div className="alert-error alert" style={{ marginTop: 10 }}>{erroT}</div>}
          </div>
        </div>
      </div>

      {ambosCarregados && (
        <div style={{ marginTop: 4 }}>
          <div className="alert-success alert">
            ✓ Arquivos processados — {opsV.length} vendas + {opsT.length + opsTC.length} transferências
          </div>
          <div className="metrics-grid">
            <div className="metric">
              <div className="m-lbl">V — Rec. Bruta</div>
              <div className="m-val b">{fmtK(totV)}</div>
              <div className="m-delta">{opsV.length} operações</div>
            </div>
            <div className="metric">
              <div className="m-lbl">T — Spread Total</div>
              <div className="m-val g">{fmtK(totT)}</div>
              <div className="m-delta">{opsT.length} operações</div>
            </div>
            <div className="metric">
              <div className="m-lbl">TC — Spread Total</div>
              <div className="m-val g">{fmtK(totTC)}</div>
              <div className="m-delta">{opsTC.length} operações</div>
            </div>
            <div className="metric">
              <div className="m-lbl">Reatribuir</div>
              <div className={`m-val ${pend > 0 ? 'a' : 'g'}`}>{pend}</div>
              <div className="m-delta">loja 001 c/ agente</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <a href="/turismo/operacoes" className="btn btn-ghost btn-sm">Ver operações V →</a>
            <a href="/turismo/ttc" className="btn btn-ghost btn-sm">Ver T/TC →</a>
            {pend > 0 && <a href="/turismo/reatribuir" className="btn btn-warn btn-sm">⚠ Reatribuir ({pend}) →</a>}
            <a href="/turismo/controle" className="btn btn-primary btn-sm">Controle Com Tur →</a>
          </div>
        </div>
      )}
    </div>
  )
}
