import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import Importacao from './components/Turismo/Importacao'
import OperacoesV from './components/Turismo/OperacoesV'
import OperacoesTTC from './components/Turismo/OperacoesTTC'
import Reatribuicoes from './components/Turismo/Reatribuicoes'
import ControleComTur from './components/Turismo/ControleComTur'
import Lancamentos from './components/Lancamentos/Lancamentos'
import Correspondentes from './components/Correspondentes/Correspondentes'
import ComissaoGeral from './components/ComissaoGeral/ComissaoGeral'
import Demonstrativo from './components/Demonstrativo/Demonstrativo'
import './index.css'

function Placeholder({ titulo }: { titulo: string }) {
  return (
    <div>
      <div className="page-header">
        <div className="page-header-left"><h1>{titulo}</h1><p>Em breve</p></div>
      </div>
      <div className="card"><div className="card-body">
        <div className="empty-state"><p>Módulo em construção.</p></div>
      </div></div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/importar" replace />} />
          <Route path="importar" element={<Importacao />} />
          <Route path="turismo/operacoes" element={<OperacoesV />} />
          <Route path="turismo/ttc" element={<OperacoesTTC />} />
          <Route path="turismo/reatribuir" element={<Reatribuicoes />} />
          <Route path="turismo/controle" element={<ControleComTur />} />
          <Route path="lancamentos" element={<Lancamentos />} />
          <Route path="correspondentes" element={<Correspondentes />} />
          <Route path="comissao-geral" element={<ComissaoGeral />} />
          <Route path="dre" element={<Placeholder titulo="DRE" />} />
          <Route path="demonstrativo" element={<Demonstrativo />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
