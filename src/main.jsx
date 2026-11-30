import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

function App() {
  const [codigo, setCodigo] = useState("");
  const [resultado, setResultado] = useState(null);

  function verificar(e) {
    e.preventDefault();

    if (!codigo.trim()) {
      setResultado({
        tipo: "erro",
        mensagem: "Digite um código para continuar."
      });
      return;
    }

    if (codigo.trim().toUpperCase() === "MR-DEMO-2026") {
      setResultado({
        tipo: "sucesso",
        mensagem: "Código demonstrativo reconhecido!",
        detalhe: "Esta é uma consulta simulada. Nenhuma venda real foi verificada."
      });
    } else {
      setResultado({
        tipo: "erro",
        mensagem: "Código demonstrativo não encontrado.",
        detalhe: "Confira o código e tente novamente."
      });
    }
  }

  return (
    <div className="app">
      <header>
        <h2>MR<span>DEMO</span></h2>
        <small>PLATAFORMA DE DEMONSTRAÇÃO</small>
      </header>

      <main>
        <section className="welcome">
          <h1>Bem-vindo à MR-DEMO</h1>
          <p>
            Uma plataforma demonstrativa para consulta
            e acompanhamento de vendas.
          </p>
        </section>

        <section className="card">
          <h3>Verificação de venda</h3>

          <p>
            Digite o código de demonstração para
            visualizar uma consulta simulada.
          </p>

          <form onSubmit={verificar}>
            <input
              type="text"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              placeholder="Digite o código demonstrativo"
              autoComplete="off"
            />

            <button type="submit">
              Verificar código
            </button>
          </form>

          {resultado && (
            <div
              style={{
                marginTop: "20px",
                padding: "16px",
                borderRadius: "10px",
                background:
                  resultado.tipo === "sucesso"
                    ? "#dcfce7"
                    : "#fee2e2",
                color:
                  resultado.tipo === "sucesso"
                    ? "#166534"
                    : "#991b1b"
              }}
            >
              <strong>{resultado.mensagem}</strong>
              {resultado.detalhe && (
                <p style={{ marginTop: "8px" }}>
                  {resultado.detalhe}
                </p>
              )}
            </div>
          )}

          <small>
            Ambiente exclusivamente demonstrativo.
            Não informe senhas, dados bancários ou
            informações pessoais.
          </small>
        </section>

        <section className="status">
          <h3>Como funciona?</h3>
          <p>01. Insira um código fictício.</p>
          <p>02. Clique em verificar.</p>
          <p>03. Visualize o resultado da simulação.</p>
        </section>
      </main>

      <footer>
        MR-DEMO © 2026 | Plataforma demonstrativa
      </footer>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
