import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import Dashboard from './components/Dashboard/Dashboard'
import Correspondentes from './components/Correspondentes/Correspondentes'
import ImportarTurismo from './components/Turismo/ImportarTurismo'
import ControleComTur from './components/Turismo/ControleComTur'
import Lancamentos from './components/Lancamentos/Lancamentos'
import ComissaoGeral from './components/ComissaoGeral/ComissaoGeral'
import Demonstrativo from './components/Demonstrativo/Demonstrativo'
import OperacoesTurismo from './components/Turismo/OperacoesTurismo'
import './index.css'

function Placeholder({ titulo }: { titulo: string }) {
  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>{titulo}</h1>
          <p>Em construção</p>
        </div>
      </div>
      <div className="card" style={{ textAlign: 'center', padding: 48 }}>
        <p className="text-muted">Este módulo será implementado em breve.</p>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="correspondentes" element={<Correspondentes />} />
          <Route path="clientes" element={<Placeholder titulo="Clientes Corporativos" />} />
          <Route path="importar" element={<ImportarTurismo />} />
          <Route path="turismo/operacoes" element={<OperacoesTurismo />} />
          <Route path="turismo/controle" element={<ControleComTur />} />
          <Route path="lancamentos" element={<Lancamentos />} />
          <Route path="ptax" element={<Placeholder titulo="PTAX" />} />
          <Route path="comissao-geral" element={<ComissaoGeral />} />
          <Route path="dre" element={<Placeholder titulo="DRE" />} />
          <Route path="demonstrativo" element={<Demonstrativo />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
