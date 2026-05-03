export const GLOSSARIO: Record<number, string> = {
  1:'Trocka',2:'Disctour',3:'Fort Tour',4:'Scatter',5:'RJ Tur',6:'Centaurus',
  7:'AR 7 Shopping Tijuca',8:'AR 8 Ilha Plaza',9:'AR 9 Volta Redonda',
  10:'DLF3 Icaraí',11:'AR 11 Norte Shopping',12:'AR 12 Barra Shopping',
  13:'MBF Plaza Niterói',14:'Dissat Itaipu',15:'Liberty Copacabana',
  16:'Geotur',17:'Brazilian Connection',18:'Catedral do Samba',
  19:'Casa Nova',20:'TX Câmbio',21:'Estação 147',22:'Ital Câmbio',
  23:'Aki Câmbio',24:'Cinelândia',25:'Travel Point',26:'Califórnia Sul',
  27:'Habitalar',28:'Exclusive',29:'Manah Tour',30:'Mazal Gluck',
  31:'Mazal Luck',32:'Mazal Change',33:'Mazal Tov',34:'São Caetano',
  35:'Anvitur',36:'AR 10 Barra Mansa',37:'2X Câmbio',38:'Setembro',
  39:'RGM Câmbio',40:'Malizia 100 Matriz',41:'Malizia 100 JF',
  42:'Malizia 100 Ossos',43:'Malizia Cabo Frio',44:'JetLeg',
  45:'Nautitour',46:'Zenith Turismo',47:'AR6 Centro',48:'Majo Viagens',
  49:'Voltur',50:'Mundivagante',51:'Dreams Tour',52:'New Nick',
  53:'Lorenzoni',54:'AR 5 Carioca Shopping',55:'Santos & Silva',
  56:'DG Barra',57:'Malizia Cabo Frio 2',58:'Nautitour Cabo Frio',
  59:'MF Câmbio',60:'RGR Turismo',61:'Malizia Manguinhos',
  100:'RR Câmbio',101:'F Davanco',102:'Easy Travel',103:'K20 Cidade',
  104:'K20 Ourinhos',105:'K20 Assis',106:'Lavelli',107:'Vali Câmbio',
  108:'Nazca Viagens',109:'WL Câmbio',110:'Euro Tur TS',111:'Euro Tur SP',
  112:'Tempus 21 SP',113:'RR Câmbio Filial',114:'Gama Câmbio',
  115:'Gama Câmbio Filial',116:'Federal Câmbio',117:'Promotur',
  118:'Lavelli SP',119:'Star Câmbio',120:'Escalatur',
  200:'Figueira',201:'Aerovia',202:'Golden Tour CG',203:'Golden Tour JP',
  204:'Sorrento',205:'Star Viagens',206:'Real Câmbio',207:'My Money',
  208:'Valli Serviços',209:'Cambiotur',210:'Tempus 21 SC',211:'Money My',
  212:'Confiance',213:'Ferre Turismo',214:'T Carvalho',215:'Morgan Turismo',
  216:'Vali Câmbio SC',217:'Select Câmbio',218:'Nice Trip',219:'Nicatur',
  220:'Floripatour',221:'Helotur',222:'Intensity Turismo',223:'J.J. Câmbio',
  224:'Max Câmbio',225:'Simão Viagens',226:'Lions Câmbio',
  227:'Passport Viagens',228:'Bella Capital',229:'Cabistani Turismo',
  230:'Ecco Câmbio',501:'Luis Miguel',
}

export function nomeLoja(n: number | string): string {
  const k = parseInt(String(n))
  return GLOSSARIO[k] ?? (k === 1 ? 'Trocka' : `Loja ${String(k).padStart(3,'0')}`)
}

export function lojaStr(n: number | string): string {
  return String(parseInt(String(n))).padStart(3, '0')
}
