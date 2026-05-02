import { useRef, useState } from 'react'
import { useTrockaStore } from '../../store'
import { lerArquivoExcel, importarVendas, importarTransferencias } from '../../utils/importers'
import { formatarMoeda, competenciaLabel } from '../../utils/calculations'
import type { Correspondente, OperacaoTurismo, ImportacaoHistorico } from '../../types'

function gerarId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

type Etapa = 'upload' | 'revisao' | 'concluido'

export default function ImportarTurismo() {
  const { correspondentes, addOperacoesTurismo, addHistoricoImportacao, historicosImportacao } = useTrockaStore()

  const [etapa, setEtapa] = useState<Etapa>('upload')
  const [tipoArquivo, setTipoArquivo] = useState<'vendas' | 'transferencias'>('vendas')
  const [operacoesPendentes, setOperacoesPendentes] = useState<OperacaoTurismo[]>([])
  const [nomeArquivo, setNomeArquivo] = useState('')
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')
  const [abaAtiva, setAbaAtiva] = useState<'V' | 'T' | 'TC' | 'reatrib'>('V')

  const inputRef = useRef<HTMLInputElement>(null)

  async function processarArquivo(file: File) {
    setLoading(true)
    setErro('')
    try {
      const wb = await lerArquivoExcel(file)
      let ops: OperacaoTurismo[]

      if (tipoArquivo === 'vendas') {
        ops = importarVendas(wb, correspondentes, file.name)
      } else {
        ops = importarTransferencias(wb, correspondentes, file.name)
      }

      setOperacoesPendentes(ops)
      setNomeArquivo(file.name)
      setEtapa('revisao')
    } catch (e) {
      setErro(`Erro ao processar o arquivo: ${e instanceof Error ? e.message : 'Formato inválido'}`)
    } finally {
      setLoading(false)
    }
  }

  function confirmarImportacao() {
    addOperacoesTurismo(operacoesPendentes)

    const historico: ImportacaoHistorico = {
      id: gerarId(),
      tipo: tipoArquivo === 'vendas' ? 'vendas' : 'transferencias',
      nomeArquivo,
      competencia: operacoesPendentes[0]?.competencia ?? '',
      totalRegistros: operacoesPendentes.length,
      totalValor: operacoesPendentes.reduce((s, op) => s + op.recBruta, 0),
      importadoEm: new Date().toISOString(),
      status: 'ok',
    }
    addHistoricoImportacao(historico)
    setEtapa('concluido')
  }

  function reiniciar() {
    setEtapa('upload')
    setOperacoesPendentes([])
    setNomeArquivo('')
    setErro('')
    if (inputRef.current) inputRef.current.value = ''
  }

  // Filtros por aba
  const opsV = operacoesPendentes.filter(op => op.tipo === 'V' && !op.reatribuido)
  const opsT = operacoesPendentes.filter(op => op.tipo === 'T')
  const opsTC = operacoesPendentes.filter(op => op.tipo === 'TC')
  const opsReatrib = operacoesPendentes.filter(op => op.reatribuido || (op.tipo === 'V' && !op.correspondentId))

  const totalV = opsV.reduce((s, op) => s + op.comCorrespondente, 0)
  const totalTC = opsTC.reduce((s, op) => s + op.comCorrespondente, 0)
  const totalT = opsT.reduce((s, op) => s + op.recTrocka, 0)

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Importar Arquivos</h1>
          <p>Vendas (V) e Transferências (T / TC) de Turismo</p>
        </div>
      </div>

      {etapa === 'upload' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Novo arquivo</h3>

            <div className="form-group">
              <label className="form-label">Tipo de arquivo</label>
              <div className="flex gap-3">
                {(['vendas', 'transferencias'] as const).map(t => (
                  <label key={t} className="flex items-center gap-2" style={{ cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="tipo"
                      value={t}
                      checked={tipoArquivo === t}
                      onChange={() => setTipoArquivo(t)}
                    />
                    <span className="text-sm">{t === 'vendas' ? 'Vendas (Turismo V)' : 'Transferências (T / TC)'}</span>
                  </label>
                ))}
              </div>
            </div>

            <div
              className="upload-zone"
              onClick={() => inputRef.current?.click()}
              onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add('drag-over') }}
              onDragLeave={e => e.currentTarget.classList.remove('drag-over')}
              onDrop={e => {
                e.preventDefault()
                e.currentTarget.classList.remove('drag-over')
                const f = e.dataTransfer.files[0]
                if (f) processarArquivo(f)
              }}
            >
              <div style={{ fontSize: 32 }}>⬆</div>
              <p><strong>Clique para selecionar</strong> ou arraste o arquivo aqui</p>
              <p style={{ marginTop: 4, fontSize: 11, color: 'var(--gray-400)' }}>.xls, .xlsx, .csv</p>
              <input
                ref={inputRef}
                type="file"
                accept=".xls,.xlsx,.csv"
                style={{ display: 'none' }}
                onChange={e => { const f = e.target.files?.[0]; if (f) processarArquivo(f) }}
              />
            </div>

            {loading && <div className="alert alert-info mt-4">Processando arquivo...</div>}
            {erro && <div className="alert alert-error mt-4">{erro}</div>}
          </div>

          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Histórico de importações</h3>
            {historicosImportacao.length === 0 ? (
              <div className="empty-state"><p>Nenhuma importação realizada.</p></div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Arquivo</th>
                      <th>Tipo</th>
                      <th>Competência</th>
                      <th className="td-right">Registros</th>
                      <th>Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historicosImportacao.slice(0, 20).map(h => (
                      <tr key={h.id}>
                        <td className="truncate" style={{ maxWidth: 180 }}>{h.nomeArquivo}</td>
                        <td><span className="badge badge-blue">{h.tipo}</span></td>
                        <td>{h.competencia ? competenciaLabel(h.competencia) : '—'}</td>
                        <td className="td-right">{h.totalRegistros}</td>
                        <td className="text-sm text-muted">{new Date(h.importadoEm).toLocaleDateString('pt-BR')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {etapa === 'revisao' && (
        <div>
          <div className="alert alert-info mb-4">
            <strong>{operacoesPendentes.length}</strong> operações encontradas em <strong>{nomeArquivo}</strong>.
            Revise abaixo antes de confirmar.
          </div>

          {opsReatrib.length > 0 && (
            <div className="alert alert-warning mb-4">
              <div>
                <strong>{opsReatrib.length} operação(ões) precisam de atenção</strong> — loja 001 sem correspondente identificado ou com agente a confirmar. Acesse a aba "Reatribuir" para revisar.
              </div>
            </div>
          )}

          {/* Métricas resumo */}
          <div className="metrics-grid mb-4">
            <div className="card card-sm">
              <div className="card-title">Vendas (V)</div>
              <div className="card-value blue">{formatarMoeda(totalV)}</div>
              <div className="card-sub">{opsV.length} ops · Com Tur</div>
            </div>
            <div className="card card-sm">
              <div className="card-title">Transfer. Corresp (TC)</div>
              <div className="card-value blue">{formatarMoeda(totalTC)}</div>
              <div className="card-sub">{opsTC.length} ops · Com Tur</div>
            </div>
            <div className="card card-sm">
              <div className="card-title">Transfer. Trocka (T)</div>
              <div className="card-value">{formatarMoeda(totalT)}</div>
              <div className="card-sub">{opsT.length} ops · 100% Trocka</div>
            </div>
            <div className="card card-sm">
              <div className="card-title">Atenção</div>
              <div className={`card-value ${opsReatrib.length > 0 ? 'negative' : 'positive'}`}>{opsReatrib.length}</div>
              <div className="card-sub">ops sem correspondente</div>
            </div>
          </div>

          <div className="card">
            <div className="tabs">
              {[
                { id: 'V', label: `Vendas (${opsV.length})` },
                { id: 'TC', label: `TC (${opsTC.length})` },
                { id: 'T', label: `T — Trocka (${opsT.length})` },
                { id: 'reatrib', label: `⚠ Reatribuir (${opsReatrib.length})` },
              ].map(tab => (
                <button
                  key={tab.id}
                  className={`tab${abaAtiva === tab.id ? ' active' : ''}`}
                  onClick={() => setAbaAtiva(tab.id as typeof abaAtiva)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <TabelaOperacoes
              ops={abaAtiva === 'reatrib' ? opsReatrib : operacoesPendentes.filter(op => op.tipo === abaAtiva)}
              correspondentes={correspondentes}
              mostrarReatrib={abaAtiva === 'reatrib'}
              onReatribuir={(id, corrId) => {
                setOperacoesPendentes(prev =>
                  prev.map(op => op.id === id ? { ...op, correspondentId: corrId, reatribuido: true } : op)
                )
              }}
            />
          </div>

          <div className="flex gap-3 mt-4 justify-between">
            <button className="btn btn-secondary" onClick={reiniciar}>← Voltar</button>
            <button className="btn btn-primary" onClick={confirmarImportacao}>
              Confirmar importação ({operacoesPendentes.length} operações)
            </button>
          </div>
        </div>
      )}

      {etapa === 'concluido' && (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>✓</div>
          <h2 style={{ fontWeight: 700, fontSize: 20, marginBottom: 8 }}>Importação concluída!</h2>
          <p className="text-muted">{operacoesPendentes.length} operações salvas no sistema.</p>
          <div className="flex gap-3 mt-4" style={{ justifyContent: 'center' }}>
            <button className="btn btn-secondary" onClick={reiniciar}>Importar outro arquivo</button>
            <a className="btn btn-primary" href="/turismo/controle">Ver Controle Com Tur →</a>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Tabela de operações ──────────────────────────────────────────────────

function TabelaOperacoes({
  ops,
  correspondentes,
  mostrarReatrib,
  onReatribuir,
}: {
  ops: OperacaoTurismo[]
  correspondentes: Correspondente[]
  mostrarReatrib: boolean
  onReatribuir: (id: string, corrId: string) => void
}) {
  const corrMap = new Map(correspondentes.map(c => [c.id, c]))

  if (ops.length === 0) {
    return <div className="empty-state"><p>Nenhuma operação nesta categoria.</p></div>
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Loja</th>
            {mostrarReatrib && <th>Agente</th>}
            <th>Correspondente</th>
            <th>Moeda</th>
            <th className="td-right">Qtde</th>
            <th className="td-right">Rec Bruta</th>
            <th className="td-right">Imposto</th>
            <th className="td-right">Rec Líquida</th>
            <th className="td-right">Com Corresp</th>
            {mostrarReatrib && <th>Ação</th>}
          </tr>
        </thead>
        <tbody>
          {ops.slice(0, 500).map(op => {
            const corr = op.correspondentId ? corrMap.get(op.correspondentId) : null
            const semCorr = !op.correspondentId
            return (
              <tr key={op.id} className={semCorr ? 'tr-highlight' : ''}>
                <td className="td-mono text-sm">{op.dataOperacao}</td>
                <td><span className="badge badge-gray td-mono">{op.loja}</span></td>
                {mostrarReatrib && <td><span className="td-mono text-sm">{op.agente || '—'}</span></td>}
                <td>
                  {corr
                    ? <span>{corr.nome}</span>
                    : <span className="text-muted">Sem correspondente</span>}
                </td>
                <td>{op.moeda}</td>
                <td className="td-right td-mono">{op.quantidade.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</td>
                <td className="td-right">{op.recBruta.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                <td className="td-right text-red">{op.imposto.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                <td className="td-right">{op.recLiquida.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                <td className="td-right font-bold text-blue">{op.comCorrespondente.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                {mostrarReatrib && (
                  <td>
                    <select
                      className="form-select"
                      style={{ fontSize: 12, padding: '4px 8px' }}
                      value={op.correspondentId ?? ''}
                      onChange={e => onReatribuir(op.id, e.target.value)}
                    >
                      <option value="">Selecione...</option>
                      {correspondentes.filter(c => c.ativo).map(c => (
                        <option key={c.id} value={c.id}>{c.loja} — {c.nome}</option>
                      ))}
                    </select>
                  </td>
                )}
              </tr>
            )
          })}
        </tbody>
        <tfoot>
          <tr className="tr-total">
            <td colSpan={mostrarReatrib ? 6 : 5}>Total ({ops.length} operações)</td>
            <td className="td-right">{ops.reduce((s, op) => s + op.recBruta, 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
            <td className="td-right text-red">{ops.reduce((s, op) => s + op.imposto, 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
            <td className="td-right">{ops.reduce((s, op) => s + op.recLiquida, 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
            <td className="td-right font-bold text-blue">{ops.reduce((s, op) => s + op.comCorrespondente, 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
            {mostrarReatrib && <td />}
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
