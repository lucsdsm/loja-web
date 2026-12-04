import { Routes, Route } from "react-router-dom";
import Home from "./screens/Home/Home.tsx";
import Login from "./screens/Login/Login.tsx";
import ListagemVeiculos from "./screens/ListagemVeiculos/ListagemVeiculos.tsx";
import DetalheVeiculo from "./screens/DetalheVeiculo/DetalheVeiculo.tsx";
import Admin from "./screens/Admin/Admin.tsx";
import Cadastro from "./screens/Cadastro/Cadastro.tsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />
      <Route path="/veiculos" element={<ListagemVeiculos />} />
      <Route path="/veiculos/:id" element={<DetalheVeiculo />} />
      <Route path="/admin" element={<Admin />} />
    </Routes>
  );
}
