// ─── Correspondentes ───────────────────────────────────────────────────────

export type TipoCorrespondente = 'inciso_i' | 'inciso_iii'

export interface Correspondente {
  id: string
  loja: string        // número ex: "001", "047"
  nome: string
  cnpj: string
  tipo: TipoCorrespondente
  ativo: boolean
  usaSistema: boolean // campo "Sistema" do Controle 3000
  minimoMensal?: number
  email?: string
}

// ─── Operações Turismo ─────────────────────────────────────────────────────

export type TipoOperacao = 'V' | 'T' | 'TC'

export interface OperacaoTurismo {
  id: string
  tipo: TipoOperacao
  competencia: string   // "2026-01"
  dataOperacao: string
  loja: string
  lojaOrigem?: string
  lojaDestino?: string
  agente?: string
  correspondentId?: string  // resolvido via glossário
  moeda: string
  quantidade: number
  taxa: number
  custo: number           // Tx Bco
  recBruta: number        // para V: do arquivo; para T/TC: (taxa - custo) * qtde
  imposto: number         // 4,65%
  recLiquida: number
  comCorrespondente: number  // rec_liquida * 70% (V e TC); 0 para T
  recTrocka: number          // rec_liquida * 30% (V e TC); rec_liquida para T
  reatribuido: boolean
  origemArquivo: string
}

// ─── Operações Remessa ─────────────────────────────────────────────────────

export interface OperacaoRemessa {
  id: string
  competencia: string
  dataOperacao: string
  loja: string
  correspondentId?: string
  indicadorId?: string    // preenchido manualmente
  moeda: string
  valor: number
  taxaTransf: number
  taxaBco: number
  spread: number
  recBruta: number
  imposto: number
  recLiquida: number
  comCorrespondente: number
  origemArquivo: string
}

// ─── Controle Com Tur ─────────────────────────────────────────────────────

export interface ControleComTurItem {
  correspondentId: string
  competencia: string
  totalV: number
  totalT: number
  totalTC: number
  recBrutaTotal: number
  impostoTotal: number
  recLiquidaTotal: number
  comTur: number          // (V + TC líq) * 70%
  recTrocka: number       // (V + TC líq) * 30% + T líq
}

// ─── Lançamentos Manuais ───────────────────────────────────────────────────

export type TipoLancamento =
  | 'ajuste'
  | 'reembolso'
  | 'vuori'
  | 'carro'
  | 'delivery'
  | 'ptax'
  | 'custo_operacional'
  | 'pessoal'
  | 'pagamento'
  | 'recebivel'
  | 'minimo'
  | 'compensacao'

export interface LancamentoManual {
  id: string
  tipo: TipoLancamento
  competencia: string
  data: string
  correspondentId?: string
  clienteId?: string
  descricao: string
  valor: number
  moeda?: string
  sinal: 1 | -1       // positivo ou dedução
  criadoPor: string
  criadoEm: string
}

// ─── PTAX ──────────────────────────────────────────────────────────────────

export interface CotacaoPTAX {
  id: string
  competencia: string
  moeda: string
  ptaxCompra: number
  ptaxVenda: number
  fonte: string
  criadoEm: string
}

// ─── Clientes Corporativos ─────────────────────────────────────────────────

export interface ClienteCorporativo {
  id: string
  razaoSocial: string
  cnpj: string
  ativo: boolean
}

export interface Recebivel {
  id: string
  clienteId: string
  competencia: string
  quinzena: 1 | 2
  dataVencimento: string
  valor: number
  pago: boolean
  dataPagamento?: string
}

// ─── Controle Comissão Geral ───────────────────────────────────────────────

export interface ApuracaoMensalCorrespondente {
  correspondentId: string
  competencia: string
  comTur: number
  comRem: number
  comInt: number
  comBruta: number        // comTur + comRem + comInt
  vuori: number
  carro: number
  delivery: number
  minimo: number
  compensacao: number
  reembolsos: number
  ajustes: number
  resultadoBruto: number
  pagamentos: number
  saldo: number
  saldoAnterior: number
}

// ─── DRE ───────────────────────────────────────────────────────────────────

export interface LinhasDRE {
  competencia: string
  receitaBrutaV: number
  receitaBrutaT: number
  receitaBrutaTC: number
  receitaBrutaRem: number
  receitaBrutaInt: number
  receitaBrutaTotal: number
  impostos: number
  receitaLiquida: number
  comissoesCorrespondentes: number
  andradeneto: number
  custosViagemCarro: number
  vuoriDelivery: number
  custosOperacionais: number
  pessoal: number
  resultadoLiquido: number
}

// ─── Importação ────────────────────────────────────────────────────────────

export interface ImportacaoHistorico {
  id: string
  tipo: 'vendas' | 'transferencias' | 'remessa' | 'interbancario'
  nomeArquivo: string
  competencia: string
  totalRegistros: number
  totalValor: number
  importadoEm: string
  status: 'ok' | 'erro' | 'pendente'
}
