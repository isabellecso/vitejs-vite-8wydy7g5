import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { OpV, OpT, OpTC, ComTurRow } from '../utils/importers'
import { calcularComTur } from '../utils/importers'

export type LancamentoTipo =
  | 'ajuste' | 'reembolso' | 'vuori' | 'carro' | 'delivery'
  | 'minimo' | 'compensacao' | 'pagamento' | 'custo_operacional' | 'pessoal'

export interface Lancamento {
  id: string
  tipo: LancamentoTipo
  competencia: string
  data: string
  lojaCorr?: number
  descricao: string
  valor: number
  sinal: 1 | -1
  criadoEm: string
}

export interface Correspondente {
  id: string
  loja: number
  nome: string
  cnpj: string
  tipo: 'inciso_i' | 'inciso_iii'
  ativo: boolean
  minimoMensal?: number
}

interface TrockaState {
  opsV: OpV[]
  opsT: OpT[]
  opsTC: OpTC[]
  lancamentos: Lancamento[]
  correspondentes: Correspondente[]
  competenciaAtiva: string

  setOpsV: (ops: OpV[]) => void
  setOpsT: (ops: OpT[]) => void
  setOpsTC: (ops: OpTC[]) => void
  reatribuirV: (id: string, novaLoja: number, nome: string) => void
  addLancamento: (l: Lancamento) => void
  removeLancamento: (id: string) => void
  addCorrespondente: (c: Correspondente) => void
  updateCorrespondente: (id: string, c: Partial<Correspondente>) => void
  removeCorrespondente: (id: string) => void
  setCompetencia: (c: string) => void
  getComTur: () => ComTurRow[]
}

export const useTrockaStore = create<TrockaState>()(
  persist(
    (set, get) => ({
      opsV: [],
      opsT: [],
      opsTC: [],
      lancamentos: [],
      correspondentes: [],
      competenciaAtiva: (() => {
        const d = new Date()
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      })(),

      setOpsV: (ops) => set({ opsV: ops }),
      setOpsT: (ops) => set({ opsT: ops }),
      setOpsTC: (ops) => set({ opsTC: ops }),

      reatribuirV: (id, novaLoja, nome) => set(s => ({
        opsV: s.opsV.map(op =>
          op.id === id
            ? { ...op, lojaCorr: novaLoja, correspondente: nome, pendente: false }
            : op
        ),
      })),

      addLancamento: (l) => set(s => ({ lancamentos: [...s.lancamentos, l] })),
      removeLancamento: (id) => set(s => ({ lancamentos: s.lancamentos.filter(l => l.id !== id) })),

      addCorrespondente: (c) => set(s => ({ correspondentes: [...s.correspondentes, c] })),
      updateCorrespondente: (id, c) => set(s => ({
        correspondentes: s.correspondentes.map(x => x.id === id ? { ...x, ...c } : x),
      })),
      removeCorrespondente: (id) => set(s => ({
        correspondentes: s.correspondentes.filter(x => x.id !== id),
      })),

      setCompetencia: (c) => set({ competenciaAtiva: c }),

      getComTur: () => calcularComTur(get().opsV, get().opsT, get().opsTC),
    }),
    { name: 'trocka-v2' }
  )
)
