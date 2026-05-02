import { useRef, useState } from 'react'
import { useTrockaStore } from '../../store'
import { competenciaLabel, competenciasDisponiveis } from '../../utils/calculations'

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

function mesAno(competencia: string) {
  const [ano, mes] = competencia.split('-')
  return `${MESES[parseInt(mes) - 1]} de ${ano}`
}

function periodoMes(competencia: string) {
  const [ano, mes] = competencia.split('-')
  const ultimo = new Date(parseInt(ano), parseInt(mes), 0).getDate()
  return `01/${mes}/${ano} a ${ultimo}/${mes}/${ano}`
}

export default function Demonstrativo() {
  const { correspondentes, apuracaoMensal } = useTrockaStore()
  const printRef = useRef<HTMLDivElement>(null)

  const [competencia, setCompetencia] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })
  const [correspondentId, setCorrespondentId] = useState('')

  const corrAtivos = correspondentes.filter(c => c.ativo).sort((a, b) => a.loja.localeCompare(b.loja))
  const corr = correspondentes.find(c => c.id === correspondentId)

  const apItems = apuracaoMensal().filter(ap => ap.competencia === competencia && ap.correspondentId === correspondentId)
  const ap = apItems[0]

  const fmt = (v: number | undefined) => {
    if (v === undefined || v === 0) return 'R$ —'
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  }

  function imprimir() {
    window.print()
  }

  const linhas = ap ? [
    { label: 'Saldo Anterior', valor: ap.saldoAnterior, sinal: ap.saldoAnterior >= 0 ? 1 : -1 },
    { label: 'Câmbio Comercial', valor: ap.comRem, sinal: 1 },
    { label: 'Câmbio Turismo', valor: ap.comTur, sinal: 1 },
    { label: 'Ativos Virtuais', valor: 0, sinal: 1 },
    { label: 'Sistema', valor: ap.vuori, sinal: -1 },
    { label: 'Delivery', valor: ap.delivery, sinal: -1 },
    { label: 'Carro Forte', valor: ap.carro, sinal: -1 },
    { label: 'Mínimo Corretora', valor: ap.minimo, sinal: -1 },
    { label: 'Compensação Grupo Econômico', valor: ap.compensacao, sinal: 1 },
  ] : []

  const resultado = ap?.resultadoBruto ?? 0
  const isNegativo = resultado < 0

  return (
    <div>
      {/* Controles */}
      <div className="page-header" style={{ marginBottom: 20 }}>
        <div className="page-header-left">
          <h1>Demonstrativo PDF</h1>
          <p>Gerar demonstrativo de operações por correspondente</p>
        </div>
        <div className="page-header-actions">
          <select
            className="form-select"
            style={{ width: 160 }}
            value={competencia}
            onChange={e => setCompetencia(e.target.value)}
          >
            {competenciasDisponiveis().map(c => (
              <option key={c} value={c}>{competenciaLabel(c)}</option>
            ))}
          </select>
          <select
            className="form-select"
            style={{ width: 240 }}
            value={correspondentId}
            onChange={e => setCorrespondentId(e.target.value)}
          >
            <option value="">Selecione o correspondente...</option>
            {corrAtivos.map(c => (
              <option key={c.id} value={c.id}>{c.loja} — {c.nome}</option>
            ))}
          </select>
          <button
            className="btn btn-primary"
            onClick={imprimir}
            disabled={!correspondentId}
          >
            Imprimir / Salvar PDF
          </button>
        </div>
      </div>

      {!correspondentId && (
        <div className="alert alert-info">Selecione um correspondente para visualizar o demonstrativo.</div>
      )}

      {correspondentId && !ap && (
        <div className="alert alert-warning">Sem apuração para este correspondente em {competenciaLabel(competencia)}.</div>
      )}

      {/* Demonstrativo */}
      {correspondentId && (
        <div ref={printRef} id="demonstrativo-print">
          <style>{`
            @media print {
              body > * { display: none !important; }
              #demonstrativo-print { display: block !important; }
              .no-print { display: none !important; }
            }
            #demonstrativo-print { font-family: 'Lato', Arial, sans-serif; max-width: 800px; margin: 0 auto; background: #fff; }
          `}</style>

          {/* Cabeçalho */}
          <div style={{ background: '#003366', color: '#fff', padding: '20px 28px', borderRadius: '8px 8px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: -0.5 }}>trocka</div>
              <div style={{ fontSize: 11, opacity: 0.8, marginTop: 2 }}>TROCKA CÂMBIO</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>DEMONSTRATIVO DE OPERAÇÕES DE CÂMBIO</div>
              <div style={{ fontSize: 11, opacity: 0.8, marginTop: 2 }}>{mesAno(competencia)}</div>
            </div>
          </div>

          {/* Corpo */}
          <div style={{ border: '1px solid #e5e7eb', borderTop: 'none', borderRadius: '0 0 8px 8px', overflow: 'hidden' }}>
            {/* Dados do correspondente */}
            <div style={{ padding: '16px 28px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 24 }}>
              <div>
                <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Correspondente</div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{corr?.nome ?? '—'}</div>
                {corr?.cnpj && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{corr.cnpj}</div>}
              </div>
              <div style={{ minWidth: 220 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <tbody>
                    <tr>
                      <td style={{ padding: '3px 8px', background: '#f9fafb', border: '1px solid #e5e7eb', fontWeight: 600, color: '#6b7280' }}>Data de emissão</td>
                      <td style={{ padding: '3px 8px', border: '1px solid #e5e7eb' }}>{new Date().toLocaleDateString('pt-BR')}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '3px 8px', background: '#f9fafb', border: '1px solid #e5e7eb', fontWeight: 600, color: '#6b7280' }}>Mês de referência</td>
                      <td style={{ padding: '3px 8px', border: '1px solid #e5e7eb' }}>{mesAno(competencia)}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '3px 8px', background: '#f9fafb', border: '1px solid #e5e7eb', fontWeight: 600, color: '#6b7280' }}>Período</td>
                      <td style={{ padding: '3px 8px', border: '1px solid #e5e7eb' }}>{periodoMes(competencia)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tabela de valores */}
            <div style={{ padding: '0 28px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, margin: '0' }}>
                <tbody>
                  {linhas.map(linha => {
                    if (!linha.valor && linha.label !== 'Saldo Anterior' && linha.label !== 'Câmbio Turismo' && linha.label !== 'Câmbio Comercial') return null
                    const valorFmt = linha.valor
                      ? linha.sinal === -1
                        ? `(${fmt(linha.valor)})`
                        : fmt(linha.valor)
                      : '—'
                    return (
                      <tr key={linha.label} style={{ borderBottom: '1px solid #f3f4f6' }}>
                        <td style={{ padding: '10px 0', color: '#374151' }}>{linha.label}</td>
                        <td style={{ padding: '10px 0', textAlign: 'right', color: linha.sinal === -1 && linha.valor ? '#dc2626' : '#111827', fontVariantNumeric: 'tabular-nums' }}>
                          {valorFmt}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Resultado */}
            <div style={{ margin: '0 28px', padding: '12px 16px', background: '#1f2937', color: '#fff', borderRadius: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, marginTop: 8 }}>
              <span style={{ fontWeight: 700, fontSize: 14 }}>(=) Resultado</span>
              <span style={{ fontWeight: 800, fontSize: 16, color: isNegativo ? '#fca5a5' : '#86efac' }}>
                {fmt(resultado)}
              </span>
            </div>

            {/* Aviso resultado negativo */}
            {isNegativo && (
              <div style={{ margin: '0 28px 16px', padding: '10px 14px', background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 6, fontSize: 12, color: '#991b1b' }}>
                O resultado negativo será compensado na competência seguinte.
              </div>
            )}

            {/* Instruções NFS */}
            <div style={{ padding: '16px 28px', background: '#f9fafb', borderTop: '1px solid #e5e7eb', fontSize: 12 }}>
              <div style={{ fontWeight: 700, marginBottom: 8, color: '#374151' }}>Instruções para emissão de NFS-e</div>
              <div style={{ color: '#6b7280', lineHeight: 1.7 }}>
                <p><strong>Tomador:</strong> TROCKA CÂMBIO LTDA — CNPJ: [a preencher]</p>
                <p><strong>Endereço:</strong> [a preencher]</p>
                <p><strong>Descrição do serviço:</strong> Comissão pela intermediação de operações de câmbio referente ao mês de {mesAno(competencia)}</p>
                <p><strong>Valor da NFS-e:</strong> {resultado > 0 ? fmt(resultado) : 'Resultado negativo — não emitir NFS-e'}</p>
              </div>
            </div>

            {/* Dados bancários */}
            <div style={{ padding: '16px 28px', borderTop: '1px solid #e5e7eb', fontSize: 12 }}>
              <div style={{ fontWeight: 700, marginBottom: 8, color: '#374151' }}>Dados bancários para pagamento</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, color: '#6b7280' }}>
                {['Banco', 'Agência', 'Conta', 'Tipo de conta', 'PIX'].map(campo => (
                  <div key={campo}>
                    <span style={{ fontWeight: 600 }}>{campo}:</span> <span style={{ borderBottom: '1px solid #d1d5db', display: 'inline-block', minWidth: 120 }}>&nbsp;</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
