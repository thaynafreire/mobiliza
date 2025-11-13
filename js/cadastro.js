'use strict'

//toast
function mostrarToast(mensagem, corFundo = "#4CAF50") {
  Toastify({
      text: mensagem,
      duration: 3000,
      gravity: "top",
      position: "right",
      style: {
        background: corFundo
      },
      stopOnFocus: true
  }).showToast()
}

//funcao para validar os dados
function validarDados(nome, username, email, senha) {
    //nome completo
    if (!nome) {
        mostrarToast("O campo Nome completo é obrigatório!", "#f44336")
        return false
    }
    if (nome.length < 2) {
        mostrarToast("O nome deve ter no mínimo 2 caracteres!", "#f44336")
        return false
    }
    if (nome.length > 120) {
        mostrarToast("O nome deve ter no máximo 120 caracteres!", "#f44336")
        return false
    }
    if (!/^[A-Za-zÀ-ÖØ-öø-ÿ\s]+$/.test(nome)) {
        mostrarToast("O nome deve conter apenas letras e espaços!", "#f44336")
        return false
    }

    // nome de usuario
    if (!username) {
        mostrarToast("O campo Nome de Usuário é obrigatório!", "#f44336")
        return false
    }
    if (username.length < 3) {
        mostrarToast("O nome de usuário deve ter no mínimo 3 caracteres!", "#f44336")
        return false
    }
    if (username.length > 60) {
        mostrarToast("O nome de usuário deve ter no máximo 60 caracteres!", "#f44336")
        return false
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
        mostrarToast("O nome de usuário só pode conter letras, números, '_' ou '-'.", "#f44336")
        return false
    }

    // email
    if (!email) {
        mostrarToast("O campo E-mail é obrigatório!", "#f44336")
        return false
    }
    if (email.length < 6) {
        mostrarToast("O e-mail deve ter no mínimo 6 caracteres!", "#f44336")
        return false
    }
    if (email.length > 150) {
        mostrarToast("O e-mail deve ter no máximo 150 caracteres!", "#f44336")
        return false
    }
    const regexEmail = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    if (!regexEmail.test(email)) {
        mostrarToast("Formato de e-mail inválido!", "#f44336")
        return false
    }

    // senha
    if (!senha) {
        mostrarToast("O campo Senha é obrigatório!", "#f44336")
        return false
    }
    if (senha.length < 8) {
        mostrarToast("A senha deve ter no mínimo 8 caracteres!", "#f44336")
        return false
    }
    if (senha.length > 100) {
        mostrarToast("A senha deve ter no máximo 100 caracteres!", "#f44336")
        return false
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(senha)) {
        mostrarToast("A senha deve conter pelo menos 1 caractere especial!", "#f44336")
        return false
    }
    if (!/[A-Z]/.test(senha)) {
        mostrarToast("A senha deve conter pelo menos 1 letra maiúscula!", "#f44336")
        return false
    }
    // (aceita só números + especiais, por isso não tem obrigatoriedade da letra minúscula)

    return true
}

//funcao de cadastro
async function cadastrar() {
  try {
    const foto = 'https://i.pinimg.com/736x/2c/47/d5/2c47d5dd5b532f83bb55c4cd6f5bd1ef.jpg'
    const nome = document.getElementById('nome').value
    const username = document.getElementById('nome-usuario').value
    const email = document.getElementById('email').value
    const senha = document.getElementById('senha').value

    if (!validarDados(nome, username, email, senha)) return

    const data = {
      foto,
      nome,
      username,
      email,
      senha
    }

    const url = 'https://mobilizaapp.azurewebsites.net/v1/mobiliza/usuario'

    const result = await NetworkHandler.safeRequest(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })

    if (result.error) {
      NetworkHandler.showError(result.message)
      return
    }

    mostrarToast('Bem vindo! Seu cadastro foi bem sucedido!')
    setTimeout(() => {
      window.location.href = 'login.html'
    }, 1000)
  } catch (error) {
    console.error('Erro geral:', error)
  }
}

// funcionalidade mostrar/esconder senha
document.getElementById('img-senha').addEventListener('click', function() {
    const senhaInput = document.getElementById('senha')
    if (senhaInput.type === 'password') {
        senhaInput.type = 'text'
    } else {
        senhaInput.type = 'password'
    }
})

const botaoCadastrar = document.getElementById('cadastro')

if (botaoCadastrar) {
  botaoCadastrar.addEventListener('click', cadastrar)
}

// Navegação por teclado
document.getElementById('nome').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault()
        document.getElementById('nome-usuario').focus()
    }
})

document.getElementById('nome-usuario').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault()
        document.getElementById('email').focus()
    }
})

document.getElementById('email').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault()
        document.getElementById('senha').focus()
    }
})

document.getElementById('senha').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault()
        cadastrar()
    }
})