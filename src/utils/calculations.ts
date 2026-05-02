export const ALIQUOTA_IMPOSTO = 0.0465
export const PERCENTUAL_CORRESPONDENTE = 0.70
export const PERCENTUAL_TROCKA = 0.30

export function calcularImposto(recBruta: number): number {
  return recBruta * ALIQUOTA_IMPOSTO
}

export function calcularRecLiquida(recBruta: number): number {
  return recBruta - calcularImposto(recBruta)
}

// V e TC: 70% correspondente / 30% Trocka
// T: 100% Trocka
export function calcularRateio(recLiquida: number, tipo: 'V' | 'T' | 'TC') {
  if (tipo === 'T') {
    return { comCorrespondente: 0, recTrocka: recLiquida }
  }
  return {
    comCorrespondente: recLiquida * PERCENTUAL_CORRESPONDENTE,
    recTrocka: recLiquida * PERCENTUAL_TROCKA,
  }
}

// Para T e TC: spread × quantidade
export function calcularRecBrutaTransferencia(taxa: number, custo: number, quantidade: number): number {
  return (taxa - custo) * quantidade
}

export function formatarMoeda(valor: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(valor)
}

export function formatarNumero(valor: number, casas = 2): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  }).format(valor)
}

export function competenciaLabel(competencia: string): string {
  const [ano, mes] = competencia.split('-')
  const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
  return `${meses[parseInt(mes) - 1]}/${ano.slice(2)}`
}

export function competenciasDisponiveis(inicio = '2024-01'): string[] {
  const hoje = new Date()
  const resultado: string[] = []
  const [anoInicio, mesInicio] = inicio.split('-').map(Number)
  let ano = anoInicio
  let mes = mesInicio
  while (ano < hoje.getFullYear() || (ano === hoje.getFullYear() && mes <= hoje.getMonth() + 1)) {
    resultado.push(`${ano}-${String(mes).padStart(2, '0')}`)
    mes++
    if (mes > 12) { mes = 1; ano++ }
  }
  return resultado.reverse()
}
