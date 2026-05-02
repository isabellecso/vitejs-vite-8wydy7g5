import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Correspondente,
  OperacaoTurismo,
  OperacaoRemessa,
  LancamentoManual,
  CotacaoPTAX,
  ClienteCorporativo,
  Recebivel,
  ImportacaoHistorico,
  ControleComTurItem,
  ApuracaoMensalCorrespondente,
} from '../types'

// ─── Cálculo do Controle Com Tur ──────────────────────────────────────────

function calcularControleComTur(operacoes: OperacaoTurismo[]): ControleComTurItem[] {
  const mapa = new Map<string, ControleComTurItem>()

  for (const op of operacoes) {
    if (!op.correspondentId || !op.competencia) continue
    const chave = `${op.correspondentId}::${op.competencia}`

    if (!mapa.has(chave)) {
      mapa.set(chave, {
        correspondentId: op.correspondentId,
        competencia: op.competencia,
        totalV: 0, totalT: 0, totalTC: 0,
        recBrutaTotal: 0, impostoTotal: 0, recLiquidaTotal: 0,
        comTur: 0, recTrocka: 0,
      })
    }

    const item = mapa.get(chave)!
    if (op.tipo === 'V') item.totalV += op.recLiquida
    if (op.tipo === 'T') item.totalT += op.recLiquida
    if (op.tipo === 'TC') item.totalTC += op.recLiquida

    item.recBrutaTotal += op.recBruta
    item.impostoTotal += op.imposto
    item.recLiquidaTotal += op.recLiquida
    item.comTur += op.comCorrespondente
    item.recTrocka += op.recTrocka
  }

  return Array.from(mapa.values())
}

// ─── Cálculo da Apuração Mensal ───────────────────────────────────────────

function calcularApuracao(
  comTurItems: ControleComTurItem[],
  lancamentos: LancamentoManual[]
): ApuracaoMensalCorrespondente[] {
  const mapa = new Map<string, ApuracaoMensalCorrespondente>()

  // Base: comissão de turismo
  for (const item of comTurItems) {
    const chave = `${item.correspondentId}::${item.competencia}`
    if (!mapa.has(chave)) {
      mapa.set(chave, {
        correspondentId: item.correspondentId,
        competencia: item.competencia,
        comTur: 0, comRem: 0, comInt: 0, comBruta: 0,
        vuori: 0, carro: 0, delivery: 0, minimo: 0,
        compensacao: 0, reembolsos: 0, ajustes: 0,
        resultadoBruto: 0, pagamentos: 0, saldo: 0, saldoAnterior: 0,
      })
    }
    const ap = mapa.get(chave)!
    ap.comTur += item.comTur
    ap.comBruta = ap.comTur + ap.comRem + ap.comInt
  }

  // Lançamentos manuais
  const tipoParaCampo: Record<string, keyof ApuracaoMensalCorrespondente> = {
    vuori: 'vuori',
    carro: 'carro',
    delivery: 'delivery',
    minimo: 'minimo',
    compensacao: 'compensacao',
    reembolso: 'reembolsos',
    ajuste: 'ajustes',
    pagamento: 'pagamentos',
  }

  for (const lanc of lancamentos) {
    if (!lanc.correspondentId || !lanc.competencia) continue
    const chave = `${lanc.correspondentId}::${lanc.competencia}`

    if (!mapa.has(chave)) {
      mapa.set(chave, {
        correspondentId: lanc.correspondentId,
        competencia: lanc.competencia,
        comTur: 0, comRem: 0, comInt: 0, comBruta: 0,
        vuori: 0, carro: 0, delivery: 0, minimo: 0,
        compensacao: 0, reembolsos: 0, ajustes: 0,
        resultadoBruto: 0, pagamentos: 0, saldo: 0, saldoAnterior: 0,
      })
    }

    const ap = mapa.get(chave)!
    const campo = tipoParaCampo[lanc.tipo]
    if (campo) {
      ;(ap[campo] as number) += Math.abs(lanc.valor)
    }
  }

  // Calcular resultado e saldo
  for (const ap of mapa.values()) {
    ap.resultadoBruto =
      ap.comBruta
      + ap.reembolsos
      + ap.ajustes
      + ap.compensacao
      - ap.vuori
      - ap.carro
      - ap.delivery
      - ap.minimo
    ap.saldo = ap.resultadoBruto - ap.pagamentos + ap.saldoAnterior
  }

  return Array.from(mapa.values())
}

// ─── Store ────────────────────────────────────────────────────────────────

interface TrockaState {
  // Data
  correspondentes: Correspondente[]
  operacoesTurismo: OperacaoTurismo[]
  operacoesRemessa: OperacaoRemessa[]
  lancamentos: LancamentoManual[]
  ptax: CotacaoPTAX[]
  clientes: ClienteCorporativo[]
  recebiveis: Recebivel[]
  historicosImportacao: ImportacaoHistorico[]

  // Computed (recalculado na hora, não persistido)
  controleComTur: () => ControleComTurItem[]
  apuracaoMensal: () => ApuracaoMensalCorrespondente[]

  // Actions: Correspondentes
  addCorrespondente: (c: Correspondente) => void
  updateCorrespondente: (id: string, c: Partial<Correspondente>) => void
  removeCorrespondente: (id: string) => void

  // Actions: Operações
  addOperacoesTurismo: (ops: OperacaoTurismo[]) => void
  updateOperacaoTurismo: (id: string, changes: Partial<OperacaoTurismo>) => void
  removeOperacoesByCompetencia: (competencia: string, tipo: 'turismo' | 'remessa') => void

  // Actions: Lançamentos
  addLancamento: (l: LancamentoManual) => void
  updateLancamento: (id: string, l: Partial<LancamentoManual>) => void
  removeLancamento: (id: string) => void

  // Actions: Clientes / Recebíveis
  addCliente: (c: ClienteCorporativo) => void
  addRecebivel: (r: Recebivel) => void
  updateRecebivel: (id: string, r: Partial<Recebivel>) => void

  // Actions: Histórico
  addHistoricoImportacao: (h: ImportacaoHistorico) => void

  // Actions: PTAX
  addPTAX: (p: CotacaoPTAX) => void
}

export const useTrockaStore = create<TrockaState>()(
  persist(
    (set, get) => ({
      correspondentes: [],
      operacoesTurismo: [],
      operacoesRemessa: [],
      lancamentos: [],
      ptax: [],
      clientes: [],
      recebiveis: [],
      historicosImportacao: [],

      controleComTur: () => calcularControleComTur(get().operacoesTurismo),
      apuracaoMensal: () => calcularApuracao(get().controleComTur(), get().lancamentos),

      addCorrespondente: (c) => set(s => ({ correspondentes: [...s.correspondentes, c] })),
      updateCorrespondente: (id, changes) =>
        set(s => ({ correspondentes: s.correspondentes.map(c => c.id === id ? { ...c, ...changes } : c) })),
      removeCorrespondente: (id) =>
        set(s => ({ correspondentes: s.correspondentes.filter(c => c.id !== id) })),

      addOperacoesTurismo: (ops) =>
        set(s => ({ operacoesTurismo: [...s.operacoesTurismo, ...ops] })),
      updateOperacaoTurismo: (id, changes) =>
        set(s => ({
          operacoesTurismo: s.operacoesTurismo.map(op => op.id === id ? { ...op, ...changes } : op)
        })),
      removeOperacoesByCompetencia: (competencia, tipo) => {
        if (tipo === 'turismo')
          set(s => ({ operacoesTurismo: s.operacoesTurismo.filter(op => op.competencia !== competencia) }))
        else
          set(s => ({ operacoesRemessa: s.operacoesRemessa.filter(op => op.competencia !== competencia) }))
      },

      addLancamento: (l) => set(s => ({ lancamentos: [...s.lancamentos, l] })),
      updateLancamento: (id, changes) =>
        set(s => ({ lancamentos: s.lancamentos.map(l => l.id === id ? { ...l, ...changes } : l) })),
      removeLancamento: (id) =>
        set(s => ({ lancamentos: s.lancamentos.filter(l => l.id !== id) })),

      addCliente: (c) => set(s => ({ clientes: [...s.clientes, c] })),
      addRecebivel: (r) => set(s => ({ recebiveis: [...s.recebiveis, r] })),
      updateRecebivel: (id, changes) =>
        set(s => ({ recebiveis: s.recebiveis.map(r => r.id === id ? { ...r, ...changes } : r) })),

      addHistoricoImportacao: (h) =>
        set(s => ({ historicosImportacao: [h, ...s.historicosImportacao] })),

      addPTAX: (p) => set(s => ({ ptax: [...s.ptax, p] })),
    }),
    {
      name: 'trocka-storage',
    }
  )
)
