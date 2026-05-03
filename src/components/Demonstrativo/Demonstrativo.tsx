import { useState } from 'react'
import { useTrockaStore } from '../../store'
import { calcularComTur } from '../../utils/importers'
import { nomeLoja, GLOSSARIO } from '../../utils/glossario'

const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
function mesAno(comp: string) {
  const [ano, mes] = comp.split('-')
  return `${MESES[parseInt(mes) - 1]} de ${ano}`
}
function periodo(comp: string) {
  const [ano, mes] = comp.split('-')
  const ultimo = new Date(parseInt(ano), parseInt(mes), 0).getDate()
  return `01/${mes}/${ano} a ${ultimo}/${mes}/${ano}`
}

export default function Demonstrativo() {
  const { opsV, opsT, opsTC, lancamentos } = useTrockaStore()
  const [loja, setLoja] = useState<number>(0)
  const [competencia, setCompetencia] = useState('')

  const comTurRows = calcularComTur(opsV, opsT, opsTC)
  const lojas = comTurRows.map(r => r.loja)

  const corrRow = comTurRows.find(r => r.loja === loja)

  const lancCorr = lancamentos.filter(l => l.lojaCorr === loja)
  const somaTipo = (tipo: string) => lancCorr.filter(l => l.tipo === tipo).reduce((s, l) => s + l.valor, 0)

  const comTur = corrRow?.comTur ?? 0
  const vuori = somaTipo('vuori')
  const carro = somaTipo('carro')
  const delivery = somaTipo('delivery')
  const minimo = somaTipo('minimo')
  const compensacao = somaTipo('compensacao')
  const saldoAnterior = 0

  const resultado = saldoAnterior + comTur - vuori - carro - delivery - minimo + compensacao
  const isNeg = resultado < 0

  const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  const linhas = [
    { label: 'Saldo Anterior', valor: saldoAnterior, neg: false },
    { label: 'Câmbio Comercial', valor: corrRow?.tLiq ?? 0, neg: false },
    { label: 'Câmbio Turismo', valor: comTur, neg: false },
    { label: 'Ativos Virtuais', valor: 0, neg: false },
    { label: 'Sistema', valor: vuori, neg: true },
    { label: 'Delivery', valor: delivery, neg: true },
    { label: 'Carro Forte', valor: carro, neg: true },
    { label: 'Mínimo Corretora', valor: minimo, neg: true },
    { label: 'Compensação Grupo Econômico', valor: compensacao, neg: false },
  ]

  const LOJAS_OPTS = Object.entries(GLOSSARIO).filter(([k]) => lojas.includes(parseInt(k)))

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Demonstrativo PDF</h1>
          <p>Gerar demonstrativo de operações por correspondente</p>
        </div>
        <div className="page-header-actions">
          <input className="form-input font-mono" type="month" style={{ width: 160 }}
            value={competencia} onChange={e => setCompetencia(e.target.value)}
            placeholder="Competência" />
          <select className="form-select" style={{ width: 260 }} value={loja}
            onChange={e => setLoja(parseInt(e.target.value))}>
            <option value={0}>Selecione o correspondente...</option>
            {LOJAS_OPTS.map(([k, v]) => (
              <option key={k} value={k}>{String(k).padStart(3,'0')} — {v}</option>
            ))}
          </select>
          <button className="btn btn-primary" disabled={!loja} onClick={() => window.print()}>
            Imprimir / PDF
          </button>
        </div>
      </div>

      {!loja && <div className="alert-info alert">Selecione um correspondente para visualizar o demonstrativo.</div>}
      {loja > 0 && !corrRow && <div className="alert-warning alert">Sem dados apurados para este correspondente.</div>}

      {loja > 0 && (
        <div id="demonstrativo-print">
          <style>{`@media print { body > * { display: none !important; } #demonstrativo-print { display: block !important; } }`}</style>

          {/* Cabeçalho */}
          <div style={{ background: '#003366', color: '#fff', padding: '20px 28px', borderRadius: '8px 8px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: -0.5 }}>trocka</div>
              <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>TROCKA CÂMBIO</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>DEMONSTRATIVO DE OPERAÇÕES DE CÂMBIO</div>
              <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>{competencia ? mesAno(competencia) : 'Selecione a competência'}</div>
            </div>
          </div>

          <div style={{ border: '1px solid #e5e7eb', borderTop: 'none', borderRadius: '0 0 8px 8px', overflow: 'hidden', background: '#fff', color: '#111' }}>
            {/* Dados */}
            <div style={{ padding: '16px 28px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 24 }}>
              <div>
                <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Correspondente</div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{nomeLoja(loja)}</div>
              </div>
              <table style={{ fontSize: 12, borderCollapse: 'collapse' }}>
                <tbody>
                  {[
                    ['Data de emissão', new Date().toLocaleDateString('pt-BR')],
                    ['Mês de referência', competencia ? mesAno(competencia) : '—'],
                    ['Período', competencia ? periodo(competencia) : '—'],
                  ].map(([k, v]) => (
                    <tr key={k}>
                      <td style={{ padding: '3px 8px', background: '#f9fafb', border: '1px solid #e5e7eb', fontWeight: 600, color: '#6b7280' }}>{k}</td>
                      <td style={{ padding: '3px 8px', border: '1px solid #e5e7eb' }}>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Linhas */}
            <div style={{ padding: '0 28px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <tbody>
                  {linhas.map(l => (
                    <tr key={l.label} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={{ padding: '10px 0', color: '#374151' }}>{l.label}</td>
                      <td style={{ padding: '10px 0', textAlign: 'right', color: l.neg && l.valor ? '#dc2626' : '#111', fontVariantNumeric: 'tabular-nums' }}>
                        {l.valor ? (l.neg ? `(${fmt(l.valor)})` : fmt(l.valor)) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Resultado */}
            <div style={{ margin: '8px 28px 16px', padding: '12px 16px', background: '#1f2937', color: '#fff', borderRadius: 6, display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 700 }}>(=) Resultado</span>
              <span style={{ fontWeight: 800, fontSize: 16, color: isNeg ? '#fca5a5' : '#86efac' }}>{fmt(resultado)}</span>
            </div>

            {isNeg && (
              <div style={{ margin: '0 28px 12px', padding: '10px 14px', background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 6, fontSize: 12, color: '#991b1b' }}>
                O resultado negativo será compensado na competência seguinte.
              </div>
            )}

            {/* NFS */}
            <div style={{ padding: '16px 28px', background: '#f9fafb', borderTop: '1px solid #e5e7eb', fontSize: 12 }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>Instruções para emissão de NFS-e</div>
              <div style={{ color: '#6b7280', lineHeight: 1.8 }}>
                <p><strong>Tomador:</strong> TROCKA CÂMBIO LTDA — CNPJ: [a preencher]</p>
                <p><strong>Descrição:</strong> Comissão pela intermediação de operações de câmbio — {competencia ? mesAno(competencia) : '—'}</p>
                <p><strong>Valor:</strong> {resultado > 0 ? fmt(resultado) : 'Resultado negativo — não emitir NFS-e'}</p>
              </div>
            </div>

            {/* Dados bancários */}
            <div style={{ padding: '16px 28px', borderTop: '1px solid #e5e7eb', fontSize: 12 }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>Dados bancários</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, color: '#6b7280' }}>
                {['Banco', 'Agência', 'Conta', 'Tipo de conta', 'PIX'].map(campo => (
                  <div key={campo}><strong>{campo}:</strong> <span style={{ borderBottom: '1px solid #d1d5db', display: 'inline-block', minWidth: 120 }}>&nbsp;</span></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
