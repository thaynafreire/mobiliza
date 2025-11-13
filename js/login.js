'use strict'

// função p exibir toast
function mostrarToast(mensagem, corFundo = "#4CAF50") {
    Toastify({
        text: mensagem,
        duration: 3000,
        gravity: "top",
        position: "right",
        style: {
            background: corFundo
        },
        stopOnFocus: false
    }).showToast()
}

function validarDados(email, senha) {
    console.log('Validando dados:', { email, senha })
    if (email === '' || senha === '') {
        mostrarToast("Por favor, preencha todos os campos!", "#f44336")
        return false 
    }
    return true 
}

// função login
async function login() {
    const email = document.getElementById('email').value
    const senha = document.getElementById('senha').value

    if (!validarDados(email, senha)) return

    const data = { email, senha }
    const urlLogin = 'https://mobilizaapp.azurewebsites.net/v1/mobiliza/usuario/login'
    const urlUsuarios = 'https://mobilizaapp.azurewebsites.net/v1/mobiliza/usuario'

    const options = {
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data) 
    }

    const result = await NetworkHandler.safeRequest(urlLogin, options)
    
    if (result.error) {
        if (result.error === 'HTTP_ERROR' || result.error === 'NETWORK_ERROR') {
            mostrarToast('E-mail ou senha incorretos', "#f44336")
        } else {
            NetworkHandler.showError(result.message)
        }
        return
    }

    if (result.status) {
        mostrarToast("Bem vindo!")
        
        const listaUsuarios = await NetworkHandler.safeRequest(urlUsuarios)
        
        if (listaUsuarios.error) {
            NetworkHandler.showError(listaUsuarios.message)
            return
        }

        const usuarioLogado = listaUsuarios.usuarios.find(usuario => {
            const entrada = email.toLowerCase()
            return (
                (usuario.email && usuario.email.toLowerCase() === entrada) ||
                (usuario.username && usuario.username.toLowerCase() === entrada)
            )
        })
        
        if (usuarioLogado) {
            localStorage.setItem('idUser', usuarioLogado.id)
            window.location.href = 'home.html'
        }
    } else {
        mostrarToast('E-mail ou senha incorretos', "#f44336")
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

document.getElementById('login')
    .addEventListener('click', login)

// Navegação por teclado
document.getElementById('email').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault()
        document.getElementById('senha').focus()
    }
})

document.getElementById('senha').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault()
        login()
    }
})