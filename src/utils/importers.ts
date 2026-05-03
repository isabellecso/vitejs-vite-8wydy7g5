import * as XLSX from 'xlsx'
import { nomeLoja } from './glossario'

const ALIQUOTA = 0.0465
const PCT_CORRESP = 0.70
const PCT_TROCKA = 0.30

export type OpV = {
  id: string
  tipo: 'V'
  data: string
  loja: number
  agente: number
  lojaCorr: number
  correspondente: string
  moeda: string
  qtde: number
  recBruta: number
  imposto: number
  recLiquida: number
  comCorrespondente: number
  recTrocka: number
  pendente: boolean   // loja 001 com agente → precisa reatribuição
}

export type OpT = {
  id: string
  tipo: 'T'
  data: string
  produto: string
  loja: number
  lojaCorr: number
  correspondente: string
  origDest: number
  valor: number
  txT: number
  txB: number
  spread: number
  recBruta: number
  imposto: number
  recLiquida: number
  comCorrespondente: number
  recTrocka: number
}

export type OpTC = {
  id: string
  tipo: 'TC'
  data: string
  produto: string
  loja: number
  origDest: number
  lojaCorr: number
  correspondente: string
  valor: number
  txT: number
  txB: number
  spread: number
  recBruta: number
  imposto: number
  recLiquida: number
  comCorrespondente: number
  recTrocka: number
}

export type AnyOp = OpV | OpT | OpTC

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

function get(row: Record<string, unknown>, ...keys: string[]): string {
  for (const k of keys) {
    if (row[k] !== undefined && row[k] !== '') return String(row[k])
  }
  return ''
}

function getNum(row: Record<string, unknown>, ...keys: string[]): number {
  for (const k of keys) {
    if (row[k] !== undefined && row[k] !== '') {
      const v = parseFloat(String(row[k]).replace(',', '.'))
      if (!isNaN(v)) return v
    }
  }
  return 0
}

export function lerArquivoExcel(arquivo: File): Promise<XLSX.WorkBook> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer)
        const wb = XLSX.read(data, { type: 'array' })
        resolve(wb)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = reject
    reader.readAsArrayBuffer(arquivo)
  })
}

function sheetToRows(wb: XLSX.WorkBook): Record<string, unknown>[] {
  const sheet = wb.Sheets[wb.SheetNames[0]]
  return XLSX.utils.sheet_to_json(sheet, { defval: '' }) as Record<string, unknown>[]
}

// ─── Processar Vendas (V) ─────────────────────────────────────────────────

export function processarVendas(wb: XLSX.WorkBook): OpV[] {
  const rows = sheetToRows(wb)
  const ops: OpV[] = []

  for (const r of rows) {
    const loja = parseInt(get(r, 'Loja', 'loja', 'LOJA')) || 0
    const agente = parseInt(get(r, 'Agente', 'agente', 'AGENTE')) || 0
    const recBruta = getNum(r, 'Rec Bruta', 'RecBruta', 'REC BRUTA', 'Rec_Bruta')
    if (!recBruta) continue

    let lojaCorr: number
    let pendente = false

    if (loja === 1) {
      if (agente > 1) {
        lojaCorr = agente
        pendente = true // loja 001 com agente → reatribuir
      } else {
        lojaCorr = 1 // operação própria Trocka
      }
    } else {
      lojaCorr = loja
    }

    const imposto = recBruta * ALIQUOTA
    const recLiquida = recBruta - imposto
    // V → 70% correspondente / 30% Trocka
    const comCorrespondente = lojaCorr === 1 ? 0 : recLiquida * PCT_CORRESP
    const recTrocka = lojaCorr === 1 ? recLiquida : recLiquida * PCT_TROCKA

    ops.push({
      id: uid(),
      tipo: 'V',
      data: get(r, 'Data', 'data', 'DATA'),
      loja,
      agente,
      lojaCorr,
      correspondente: nomeLoja(lojaCorr),
      moeda: get(r, 'Moeda', 'moeda', 'MOEDA', 'Produto', 'produto'),
      qtde: getNum(r, 'Qtde', 'qtde', 'Quantidade', 'quantidade'),
      recBruta,
      imposto,
      recLiquida,
      comCorrespondente,
      recTrocka,
      pendente,
    })
  }
  return ops
}

// ─── Processar Transferências (T / TC) ───────────────────────────────────

const REAIS = ['BRL', 'REAIS', 'R$', 'BRL/R$', 'REAL']

export function processarTransferencias(wb: XLSX.WorkBook): { t: OpT[], tc: OpTC[] } {
  const rows = sheetToRows(wb)
  const opT: OpT[] = []
  const opTC: OpTC[] = []

  for (const r of rows) {
    const prod = get(r, 'Produto', 'produto', 'PRODUTO').toUpperCase()
    const tpMov = get(r, 'Tp Mov', 'TpMov', 'Tipo', 'tipo', 'D/C', 'Movimento')
    const loja = parseInt(get(r, 'Loja', 'loja')) || 0
    const origDest = parseInt(get(r, 'Orig/Destino', 'OrigDestino', 'Orig', 'Destino')) || 0
    const txT = getNum(r, 'Tx Transf', 'TxTransf', 'Taxa Transf', 'taxa_transf')
    const txB = getNum(r, 'Tx Bco', 'TxBco', 'Taxa Bco', 'taxa_bco', 'Custo')
    const valor = getNum(r, 'Valor', 'valor', 'Qtde', 'qtde', 'Quantidade')

    // Filtros: produto != reais, crédito, taxas diferentes
    if (REAIS.some(s => prod.includes(s))) continue
    if (!tpMov.toLowerCase().includes('cred') && tpMov !== 'C') continue
    if (Math.abs(txT - txB) < 0.000001) continue
    if (!valor || !txT || !txB) continue

    const spread = Math.abs(txT - txB)
    const recBruta = spread * valor
    const imposto = recBruta * ALIQUOTA
    const recLiquida = recBruta - imposto

    if (origDest === 1 && loja !== 1) {
      // T: correspondente compra da Trocka → 100% Trocka
      opT.push({
        id: uid(), tipo: 'T',
        data: get(r, 'Data', 'data'),
        produto: prod, loja, lojaCorr: loja,
        correspondente: nomeLoja(loja),
        origDest, valor, txT, txB, spread,
        recBruta, imposto, recLiquida,
        comCorrespondente: 0,
        recTrocka: recLiquida,
      })
    } else if (loja === 1 && origDest !== 1) {
      // TC: Trocka compra do correspondente → 70/30
      opTC.push({
        id: uid(), tipo: 'TC',
        data: get(r, 'Data', 'data'),
        produto: prod, loja, origDest, lojaCorr: origDest,
        correspondente: nomeLoja(origDest),
        valor, txT, txB, spread,
        recBruta, imposto, recLiquida,
        comCorrespondente: recLiquida * PCT_CORRESP,
        recTrocka: recLiquida * PCT_TROCKA,
      })
    }
  }
  return { t: opT, tc: opTC }
}

// ─── Controle Com Tur ─────────────────────────────────────────────────────

export type ComTurRow = {
  loja: number
  nome: string
  vLiq: number
  tLiq: number
  tcLiq: number
  baseRateio: number
  comTur: number
  resultadoTrocka: number
}

export function calcularComTur(opsV: OpV[], opsT: OpT[], opsTC: OpTC[]): ComTurRow[] {
  const map = new Map<number, ComTurRow>()

  const ensure = (loja: number, nome: string) => {
    if (!map.has(loja)) map.set(loja, { loja, nome, vLiq: 0, tLiq: 0, tcLiq: 0, baseRateio: 0, comTur: 0, resultadoTrocka: 0 })
    return map.get(loja)!
  }

  for (const op of opsV) {
    if (op.lojaCorr === 1) continue
    const r = ensure(op.lojaCorr, op.correspondente)
    r.vLiq += op.recLiquida
  }
  for (const op of opsT) {
    const r = ensure(op.lojaCorr, op.correspondente)
    r.tLiq += op.recLiquida
  }
  for (const op of opsTC) {
    const r = ensure(op.lojaCorr, op.correspondente)
    r.tcLiq += op.recLiquida
  }

  for (const r of map.values()) {
    r.baseRateio = r.vLiq + r.tcLiq
    r.comTur = r.baseRateio * PCT_CORRESP
    r.resultadoTrocka = r.baseRateio * PCT_TROCKA + r.tLiq
  }

  return Array.from(map.values()).sort((a, b) => b.comTur - a.comTur)
}

export const ALIQUOTA_IMPOSTO = ALIQUOTA
