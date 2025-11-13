'use strict'

// toast
function mostrarToast(mensagem, corFundo = "#4CAF50") {
    Toastify({
        text: mensagem,
        duration: 3000,
        gravity: "top",
        position: "right",
        style: { background: corFundo },
        stopOnFocus: true
    }).showToast()
}

// função para validar senhas
function validarSenhas(senha, confirmar) {
    if (!senha || !confirmar) {
        mostrarToast("Preencha todos os campos!", "#f44336")
        return false
    }
    if (senha !== confirmar) {
        mostrarToast("As senhas não coincidem!", "#f44336")
        return false
    }
    return true
}

// função para resetar senha
async function resetarSenha() {
    const senha = document.getElementById('nova-senha').value
    const confirmar = document.getElementById('confirmar-senha').value

    if (!validarSenhas(senha, confirmar)) return

    const email = localStorage.getItem('emailRecuperacao')
    const codigo = localStorage.getItem('codigoRecuperacao')

    const data = { email, codigo, senha }
    const url = 'https://mobilizaapp.azurewebsites.net/v1/mobiliza/usuario/resetar-senha'

    try {
        console.log("Enviando requisição para resetar senha...", data)
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })

        if (!response.ok) {
            const erro = await response.json()
            throw new Error(erro.message || 'Erro desconhecido')
        }

        const result = await response.json()
        console.log("Resposta do servidor:", result)
        mostrarToast("Senha alterada com sucesso!")

        setTimeout(() => {
            window.location.href = 'login.html'
        }, 1000)

    } catch (error) {
        mostrarToast('Erro ao resetar senha. Tente mais tarde.', "#f44336")
        console.error("Erro no fetch:", error)
    }
}

// adicionar evento ao botão
const botaoEnviar = document.getElementById('enviar')
if (botaoEnviar) {
    botaoEnviar.addEventListener('click', resetarSenha)
}
