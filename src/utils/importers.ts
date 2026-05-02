import * as XLSX from 'xlsx'
import type {
  OperacaoTurismo,
  Correspondente,
} from '../types'
import {
  calcularImposto,
  calcularRecLiquida,
  calcularRateio,
  calcularRecBrutaTransferencia,
} from './calculations'

// ─── Helpers ──────────────────────────────────────────────────────────────

function gerarId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

function normalizarLoja(loja: unknown): string {
  if (!loja) return ''
  return String(loja).trim().padStart(3, '0')
}

function normalizarData(valor: unknown): string {
  if (!valor) return ''
  if (typeof valor === 'number') {
    const d = XLSX.SSF.parse_date_code(valor)
    if (d) return `${d.y}-${String(d.m).padStart(2, '0')}-${String(d.d).padStart(2, '0')}`
  }
  return String(valor).slice(0, 10)
}

function extrairCompetencia(data: string): string {
  if (!data || data.length < 7) return ''
  return data.slice(0, 7) // "2026-01"
}

export function lerArquivoExcel(arquivo: File): Promise<XLSX.WorkBook> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer)
        const wb = XLSX.read(data, { type: 'array', cellDates: false })
        resolve(wb)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = reject
    reader.readAsArrayBuffer(arquivo)
  })
}

function sheetToRows(wb: XLSX.WorkBook, sheetIndex = 0): Record<string, unknown>[] {
  const sheet = wb.Sheets[wb.SheetNames[sheetIndex]]
  return XLSX.utils.sheet_to_json(sheet, { defval: '' })
}

// ─── Importar Vendas (Turismo V) ──────────────────────────────────────────

export function importarVendas(
  wb: XLSX.WorkBook,
  correspondentes: Correspondente[],
  nomeArquivo: string
): OperacaoTurismo[] {
  const rows = sheetToRows(wb)
  const glossario = new Map(correspondentes.map(c => [c.loja, c.id]))

  return rows
    .filter(r => r['Produto'] !== undefined)
    .map(r => {
      const loja = normalizarLoja(r['Loja'] ?? r['loja'] ?? r['LOJA'])
      const agente = normalizarLoja(r['Agente'] ?? r['agente'] ?? r['AGENTE'])
      const data = normalizarData(r['Data'] ?? r['DATA'] ?? r['data'])
      const competencia = extrairCompetencia(data)

      // Loja real: se loja=001 e tem agente → reatribuir ao agente
      const lojaEfetiva = loja === '001' && agente && agente !== '001' ? agente : loja
      const correspondentId = glossario.get(lojaEfetiva)
      const reatribuido = loja === '001' && agente && agente !== '001'

      const recBruta = parseFloat(String(r['Rec Bruta'] ?? r['RecBruta'] ?? r['REC BRUTA'] ?? 0).replace(',', '.')) || 0
      const imposto = calcularImposto(recBruta)
      const recLiquida = calcularRecLiquida(recBruta)
      const { comCorrespondente, recTrocka } = calcularRateio(recLiquida, 'V')

      return {
        id: gerarId(),
        tipo: 'V' as const,
        competencia,
        dataOperacao: data,
        loja,
        agente: agente || undefined,
        correspondentId,
        moeda: String(r['Moeda'] ?? r['moeda'] ?? 'USD'),
        quantidade: parseFloat(String(r['Qtde'] ?? r['Quantidade'] ?? r['qtde'] ?? 0).replace(',', '.')) || 0,
        taxa: parseFloat(String(r['Taxa'] ?? r['taxa'] ?? 0).replace(',', '.')) || 0,
        custo: 0,
        recBruta,
        imposto,
        recLiquida,
        comCorrespondente,
        recTrocka,
        reatribuido: !!reatribuido,
        origemArquivo: nomeArquivo,
      } satisfies OperacaoTurismo
    })
    .filter(op => op.competencia)
}

// ─── Importar Transferências (T e TC) ─────────────────────────────────────

export function importarTransferencias(
  wb: XLSX.WorkBook,
  correspondentes: Correspondente[],
  nomeArquivo: string
): OperacaoTurismo[] {
  const rows = sheetToRows(wb)
  const glossario = new Map(correspondentes.map(c => [c.loja, c.id]))

  // Filtros: produto ≠ reais, crédito, taxas diferentes
  const filtradas = rows.filter(r => {
    const produto = String(r['Produto'] ?? r['produto'] ?? '').toUpperCase()
    const tipoMov = String(r['D/C'] ?? r['Tipo'] ?? r['tipo'] ?? '').toUpperCase()
    const txTransf = parseFloat(String(r['Tx Transf'] ?? r['TxTransf'] ?? 0).replace(',', '.')) || 0
    const txBco = parseFloat(String(r['Tx Bco'] ?? r['TxBco'] ?? 0).replace(',', '.')) || 0

    const naoReal = !produto.includes('REAL') && !produto.includes('BRL')
    const credito = tipoMov.includes('C') || tipoMov.includes('CRED')
    const taxasDiferentes = Math.abs(txTransf - txBco) > 0.0001

    return naoReal && credito && taxasDiferentes
  })

  return filtradas.map(r => {
    const loja = normalizarLoja(r['Loja'] ?? r['loja'])
    const lojaOrigem = normalizarLoja(r['Orig'] ?? r['Origem'] ?? r['orig'])
    const lojaDestino = normalizarLoja(r['Dest'] ?? r['Destino'] ?? r['dest'])
    const data = normalizarData(r['Data'] ?? r['data'])
    const competencia = extrairCompetencia(data)

    const txTransf = parseFloat(String(r['Tx Transf'] ?? r['TxTransf'] ?? 0).replace(',', '.')) || 0
    const txBco = parseFloat(String(r['Tx Bco'] ?? r['TxBco'] ?? 0).replace(',', '.')) || 0
    const quantidade = parseFloat(String(r['Qtde'] ?? r['Quantidade'] ?? 0).replace(',', '.')) || 0

    // T: loja=correspondente, orig/dest=001 → Trocka vendeu para correspondente
    // TC: loja=001, orig/dest=correspondente → Trocka comprou do correspondente
    const isTrockaVendeu = loja !== '001' // T
    const tipo: 'T' | 'TC' = isTrockaVendeu ? 'T' : 'TC'

    const lojaCorrespondente = isTrockaVendeu ? loja : (lojaOrigem !== '001' ? lojaOrigem : lojaDestino)
    const correspondentId = glossario.get(lojaCorrespondente)

    const recBruta = calcularRecBrutaTransferencia(txTransf, txBco, quantidade)
    const imposto = calcularImposto(recBruta)
    const recLiquida = calcularRecLiquida(recBruta)
    const { comCorrespondente, recTrocka } = calcularRateio(recLiquida, tipo)

    return {
      id: gerarId(),
      tipo,
      competencia,
      dataOperacao: data,
      loja,
      lojaOrigem,
      lojaDestino,
      correspondentId,
      moeda: String(r['Moeda'] ?? r['moeda'] ?? 'USD'),
      quantidade,
      taxa: txTransf,
      custo: txBco,
      recBruta,
      imposto,
      recLiquida,
      comCorrespondente,
      recTrocka,
      reatribuido: false,
      origemArquivo: nomeArquivo,
    } satisfies OperacaoTurismo
  }).filter(op => op.competencia && op.recBruta > 0)
}
