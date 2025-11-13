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

// função para validar email
function validarEmail(email) {
    if (!email) {
        mostrarToast("Por favor, digite seu email!", "#f44336")
        return false
    }
    return true
}

// função de envio do email
async function enviarEmail() {
    const email = document.getElementById('email').value
    console.log("Email digitado:", email)

    if (!validarEmail(email)) return

    const data = { email }
    const url = 'https://mobilizaapp.azurewebsites.net/v1/mobiliza/usuario/recuperar-senha'

    try {
        console.log("Enviando requisição para recuperar senha...", data)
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
        mostrarToast("Código enviado para seu email!")

        // armazenar o email no localStorage para a próxima tela
        localStorage.setItem('emailRecuperacao', email)

        setTimeout(() => {
            window.location.href = 'rec-senha2.html'
        }, 1000)

    } catch (error) {
        mostrarToast('Erro ao enviar email. Tente mais tarde.', "#f44336")
        console.error("Erro no fetch:", error)
    }
}

// adicionar evento ao botão
const botaoEnviar = document.getElementById('enviar')
if (botaoEnviar) {
    botaoEnviar.addEventListener('click', enviarEmail)
}
 