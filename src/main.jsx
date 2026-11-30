import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { supabase } from './supabase'
import './style.css'

function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [register, setRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [section, setSection] = useState('inicio')
  const [ads, setAds] = useState([])
  const [sales, setSales] = useState([])

  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    category: ''
  })

  const [saleForm, setSaleForm] = useState({
    product: '',
    amount: '',
    status: 'pendente'
  })

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => setSession(newSession)
    )

    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session) loadData()
  }, [session])

  async function loadData() {
    const { data: adData, error: adError } = await supabase
      .from('mr_demo_ads')
      .select('*')
      .order('created_at', { ascending: false })

    const { data: saleData, error: saleError } = await supabase
      .from('mr_demo_transactions')
      .select('*')
      .order('created_at', { ascending: false })

    setAds(adError ? [] : adData || [])
    setSales(saleError ? [] : saleData || [])

    if (adError || saleError) {
      setMessage('Erro ao carregar anúncios ou vendas. ' +
        (adError?.message || saleError?.message || ''))
    }
  }

  async function handleAuth(event) {
    event.preventDefault()
    setMessage('')

    try {
      if (register) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password
        })

        if (error) throw error

        setMessage(
          data.session
            ? 'Cadastro realizado com sucesso!'
            : 'Cadastro criado! Confira seu e-mail para confirmar a conta. Se não chegar, use o botão de reenviar.'
        )
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        })

        if (error) throw error

        setMessage('Login realizado!')
      }
    } catch (error) {
      setMessage(error.message)
    }
  }

  async function resendConfirmation() {
    setMessage('')

    if (!email.trim()) {
      setMessage('Digite seu Gmail no campo de e-mail primeiro.')
      return
    }

    setMessage('Solicitando novo e-mail...')

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim()
    })

    if (error) {
      setMessage('Não foi possível reenviar: ' + error.message)
    } else {
      setMessage('Solicitação enviada! Confira sua caixa de entrada e o Spam.')
    }
  }

  async function saveAd(event) {
    event.preventDefault()
    setMessage('')

    const { error } = await supabase.from('mr_demo_ads').insert({
      user_id: session.user.id,
      title: form.title,
      description: form.description,
      price: Number(form.price),
      category: form.category,
      status: 'ativo'
    })

    if (error) {
      setMessage('Erro ao salvar anúncio: ' + error.message)
      return
    }

    setForm({
      title: '',
      description: '',
      price: '',
      category: ''
    })

    setMessage('Anúncio salvo com sucesso!')
    loadData()
  }

  async function saveSale(event) {
    event.preventDefault()
    setMessage('')

    const { error } = await supabase.from('mr_demo_transactions').insert({
      user_id: session.user.id,
      product: saleForm.product,
      amount: Number(saleForm.amount),
      status: saleForm.status
    })

    if (error) {
      setMessage('Erro ao salvar venda: ' + error.message)
      return
    }

    setSaleForm({
      product: '',
      amount: '',
      status: 'pendente'
    })

    setMessage('Registro de venda salvo!')
    loadData()
  }

  async function logout() {
    await supabase.auth.signOut()
    setSession(null)
    setMessage('')
  }

  function exportData() {
    const content = JSON.stringify({ ads, sales }, null, 2)
    const file = new Blob([content], {
      type: 'application/json'
    })

    const url = URL.createObjectURL(file)
    const link = document.createElement('a')

    link.href = url
    link.download = 'mr-demo-dados.json'
    link.click()

    URL.revokeObjectURL(url)
  }

  const totalSales = sales.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  )

  const styles = {
    page: {
      minHeight: '100vh',
      background: '#f3f5f8',
      fontFamily: 'Arial, sans-serif',
      color: '#26364b'
    },

    header: {
      background: '#173b67',
      color: 'white',
      padding: '18px 22px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '12px'
    },

    layout: {
      display: 'flex',
      minHeight: 'calc(100vh - 65px)'
    },

    sidebar: {
      width: '220px',
      background: 'white',
      padding: '18px',
      boxSizing: 'border-box',
      borderRight: '1px solid #e0e5ec'
    },

    content: {
      flex: 1,
      padding: '24px',
      minWidth: 0
    },

    button: {
      padding: '12px 16px',
      border: 0,
      borderRadius: '8px',
      background: '#1769e0',
      color: 'white',
      cursor: 'pointer',
      fontWeight: 'bold'
    },

    input: {
      width: '100%',
      boxSizing: 'border-box',
      padding: '12px',
      margin: '7px 0 16px',
      border: '1px solid #cbd5e1',
      borderRadius: '8px',
      fontSize: '15px'
    },

    card: {
      background: 'white',
      padding: '20px',
      borderRadius: '12px',
      border: '1px solid #e1e6ed',
      marginBottom: '16px'
    }
  }

  if (loading) {
    return (
      <main style={styles.page}>
        Carregando MR-DEMO...
      </main>
    )
  }

  if (!session) {
    return (
      <main style={{ ...styles.page, padding: '30px 16px' }}>
        <section
          style={{
            ...styles.card,
            maxWidth: '420px',
            margin: '60px auto'
          }}
        >
          <h1 style={{
            color: '#1769e0',
            textAlign: 'center'
          }}>
            MR-DEMO
          </h1>

          <p style={{ textAlign: 'center' }}>
            Seu painel privado de gestão
          </p>

          <h2>{register ? 'Criar conta' : 'Entrar'}</h2>

          <form onSubmit={handleAuth}>
            <label>E-mail</label>

            <input
              style={styles.input}
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />

            <label>Senha do MR-DEMO</label>

            <input
              style={styles.input}
              type="password"
              minLength={6}
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            <button
              type="submit"
              style={{
                ...styles.button,
                width: '100%'
              }}
            >
              {register ? 'Criar minha conta' : 'Entrar'}
            </button>
          </form>

          <button
            style={{
              ...styles.button,
              width: '100%',
              marginTop: '12px',
              background: '#64748b'
            }}
            onClick={() => {
              setRegister(!register)
              setMessage('')
            }}
          >
            {register ? 'Já tenho conta' : 'Criar uma conta'}
          </button>

          <button
            type="button"
            onClick={resendConfirmation}
            style={{
              ...styles.button,
              width: '100%',
              marginTop: '12px',
              background: '#173b67'
            }}
          >
            Reenviar e-mail de confirmação
          </button>

          {message && (
            <p
              role="status"
              style={{
                padding: '12px',
                background: '#eef2f7',
                borderRadius: '8px',
                overflowWrap: 'anywhere'
              }}
            >
              {message}
            </p>
          )}

          <p style={{
            fontSize: '12px',
            color: '#64748b',
            marginTop: '22px'
          }}>
            Acesso privado. Credenciais exclusivas do MR-DEMO.
          </p>
        </section>
      </main>
    )
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <h2 style={{ margin: 0 }}>MR-DEMO</h2>

        <span>Painel particular</span>

        <button
          onClick={logout}
          style={{
            ...styles.button,
            background: '#ffffff',
            color: '#173b67'
          }}
        >
          Sair
        </button>
      </header>

      <div style={styles.layout}>
        <nav style={styles.sidebar}>
          <p style={{
            fontSize: '12px',
            color: '#64748b'
          }}>
            MENU PRINCIPAL
          </p>

          {[
            ['inicio', 'Visão geral'],
            ['anuncios', 'Meus anúncios'],
            ['vendas', 'Vendas'],
            ['conta', 'Conta OLX'],
            ['historico', 'Histórico']
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setSection(key)}
              style={{
                ...styles.button,
                width: '100%',
                marginBottom: '9px',
                textAlign: 'left',
                background:
                  section === key ? '#1769e0' : '#eef2f7',
                color:
                  section === key ? 'white' : '#26364b'
              }}
            >
              {label}
            </button>
          ))}
        </nav>

        <section style={styles.content}>
          <p style={{
            color: '#64748b',
            overflowWrap: 'anywhere'
          }}>
            Conectado como {session.user.email}
          </p>

          {section === 'inicio' && (
            <>
              <h1>Visão geral</h1>

              <p>
                Resumo dos seus registros no MR-DEMO.
              </p>

              <div style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fit,minmax(145px,1fr))',
                gap: '14px'
              }}>
                {[
                  ['Anúncios', ads.length],
                  ['Vendas registradas', sales.length],
                  [
                    'Valor registrado',
                    totalSales.toLocaleString('pt-BR', {
                      style: 'currency',
                      currency: 'BRL'
                    })
                  ]
                ].map(([label, value]) => (
                  <article key={label} style={styles.card}>
                    <p style={{ color: '#64748b' }}>
                      {label}
                    </p>
                    <h2>{value}</h2>
                  </article>
                ))}
              </div>

              <button
                style={styles.button}
                onClick={exportData}
              >
                Exportar meus dados
              </button>
            </>
          )}

          {section === 'anuncios' && (
            <>
              <h1>Meus anúncios</h1>

              <form
                onSubmit={saveAd}
                style={styles.card}
              >
                <h3>Novo anúncio</h3>

                <label>Nome do produto</label>
                <input
                  style={styles.input}
                  value={form.title}
                  onChange={e =>
                    setForm({
                      ...form,
                      title: e.target.value
                    })
                  }
                  required
                />

                <label>Descrição</label>
                <textarea
                  style={styles.input}
                  value={form.description}
                  onChange={e =>
                    setForm({
                      ...form,
                      description: e.target.value
                    })
                  }
                />

                <label>Preço (R$)</label>
                <input
                  style={styles.input}
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={e =>
                    setForm({
                      ...form,
                      price: e.target.value
                    })
                  }
                  required
                />

                <label>Categoria</label>
                <input
                  style={styles.input}
                  value={form.category}
                  onChange={e =>
                    setForm({
                      ...form,
                      category: e.target.value
                    })
                  }
                />

                <button style={styles.button}>
                  Salvar anúncio
                </button>
              </form>

              {ads.map(ad => (
                <article
                  key={ad.id}
                  style={styles.card}
                >
                  <h3>{ad.title}</h3>
                  <p>{ad.description}</p>

                  <strong>
                    {Number(ad.price).toLocaleString('pt-BR', {
                      style: 'currency',
                      currency: 'BRL'
                    })}
                  </strong>

                  <p>
                    {ad.category} · {ad.status}
                  </p>
                </article>
              ))}
            </>
          )}

          {section === 'vendas' && (
            <>
              <h1>Vendas</h1>

              <form
                onSubmit={saveSale}
                style={styles.card}
              >
                <h3>Registrar venda</h3>

                <label>Produto</label>
                <input
                  style={styles.input}
                  value={saleForm.product}
                  onChange={e =>
                    setSaleForm({
                      ...saleForm,
                      product: e.target.value
                    })
                  }
                  required
                />

                <label>Valor (R$)</label>
                <input
                  style={styles.input}
                  type="number"
                  min="0"
                  step="0.01"
                  value={saleForm.amount}
                  onChange={e =>
                    setSaleForm({
                      ...saleForm,
                      amount: e.target.value
                    })
                  }
                  required
                />

                <label>Status</label>
                <select
                  style={styles.input}
                  value={saleForm.status}
                  onChange={e =>
                    setSaleForm({
                      ...saleForm,
                      status: e.target.value
                    })
                  }
                >
                  <option value="pendente">Pendente</option>
                  <option value="concluida">Concluída</option>
                  <option value="cancelada">Cancelada</option>
                </select>

                <button style={styles.button}>
                  Salvar venda
                </button>
              </form>

              {sales.map(sale => (
                <article
                  key={sale.id}
                  style={styles.card}
                >
                  <h3>{sale.product}</h3>

                  <strong>
                    {Number(sale.amount).toLocaleString('pt-BR', {
                      style: 'currency',
                      currency: 'BRL'
                    })}
                  </strong>

                  <p>Status: {sale.status}</p>
                </article>
              ))}
            </>
          )}

          {section === 'conta' && (
            <>
              <h1>Minha conta OLX</h1>

              <article style={styles.card}>
                <p>
                  Área para organizar os dados da sua própria conta.
                </p>

                <label>
                  E-mail de identificação da conta
                </label>

                <input
                  style={styles.input}
                  placeholder="Seu e-mail da conta OLX"
                />

                <p style={{ color: '#64748b' }}>
                  A conexão automática depende de uma
                  integração oficial autorizada.
                  Não informe sua senha OLX aqui.
                </p>

                <p>
                  Você pode cadastrar anúncios e vendas
                  manualmente ou importar seus próprios
                  registros quando disponíveis.
                </p>
              </article>
            </>
          )}

          {section === 'historico' && (
            <>
              <h1>Histórico</h1>

              <article style={styles.card}>
                <h3>Anúncios registrados</h3>
                <p>{ads.length} registro(s)</p>

                <h3>Vendas registradas</h3>
                <p>{sales.length} registro(s)</p>

                <button
                  style={styles.button}
                  onClick={exportData}
                >
                  Exportar histórico
                </button>
              </article>
            </>
          )}

          {message && (
            <p role="status" style={styles.card}>
              {message}
            </p>
          )}

          <p style={{
            color: '#64748b',
            fontSize: '12px',
            marginTop: '30px'
          }}>
            MR-DEMO é uma plataforma independente de
            organização pessoal, sem vínculo oficial com a OLX.
          </p>
        </section>
      </div>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
