import React from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

function App() {
  return (
    <div className="app">
      <header>
        <h2>MR<span>DEMO</span></h2>
        <small>PLATAFORMA DE DEMONSTRAÇÃO</small>
      </header>

      <main>
        <section className="welcome">
          <h1>Olá! Bem-vindo à MR-DEMO</h1>
          <p>Seu painel demonstrativo de acompanhamento de vendas.</p>
        </section>

        <section className="card">
          <h3>Verificação de venda</h3>
          <p>Consulte o status de uma venda fictícia.</p>
          <input placeholder="Digite o código de demonstração" />
          <button onClick={() => alert("Demonstração: nenhuma venda real consultada.")}>
            Verificar demonstração
          </button>
          <small>Ambiente fictício. Não informe dados pessoais ou bancários.</small>
        </section>

        <section className="status">
          <h3>Como funciona?</h3>
          <p>1. Utilize um código fictício.</p>
          <p>2. Consulte o exemplo demonstrativo.</p>
          <p>3. Visualize o resultado na plataforma.</p>
        </section>
      </main>

      <footer>MR-DEMO © 2026 | Ambiente de demonstração</footer>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
