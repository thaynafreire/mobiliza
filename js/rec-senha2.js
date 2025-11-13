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

// função para pegar o código digitado
function pegarCodigo() {
    const inputs = document.querySelectorAll('.codigo-inputs input')
    let codigo = ''
    inputs.forEach(input => codigo += input.value)
    console.log("Código digitado:", codigo)
    return codigo
}

// função para validar código digitado
function validarCodigo(codigo) {
    if (!codigo || codigo.length !== 6) {
        mostrarToast("Digite o código completo!", "#f44336")
        return false
    }
    return true
}

// função para verificar o código no backend
async function verificarCodigo() {
    const email = localStorage.getItem('emailRecuperacao')
    const codigo = pegarCodigo()

    if (!validarCodigo(codigo)) return

    const data = { email, codigo: Number(codigo), senha: "senhaTemporaria123" } // senha temporária apenas para validar
    const url = 'https://mobilizaapp.azurewebsites.net/v1/mobiliza/usuario/resetar-senha'

    try {
        console.log("Enviando requisição para validar código...", data)
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })

        if (!response.ok) {
            const erro = await response.json()
            throw new Error(erro.message || 'Código inválido')
        }

        const result = await response.json()
        console.log("Resposta do servidor:", result)

        mostrarToast("Código correto! Redirecionando...")
        localStorage.setItem('codigoRecuperacao', codigo) // armazenar código correto
        setTimeout(() => {
            window.location.href = 'rec-senha3.html'
        }, 1000)

    } catch (error) {
        mostrarToast('Código incorreto ou expirado.', "#f44336")
        console.error("Erro ao validar código:", error)
    }
}

// adicionar evento ao botão
const botaoEnviar = document.getElementById('enviar')
if (botaoEnviar) {
    botaoEnviar.addEventListener('click', verificarCodigo)
}

// função para auto-mover foco nos inputs do código
const inputs = document.querySelectorAll('.codigo-inputs input')
inputs.forEach((input, index) => {
    input.addEventListener('input', () => {
        if (input.value.length === 1 && index < inputs.length - 1) {
            inputs[index + 1].focus()
        }
    })
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && input.value === '' && index > 0) {
            inputs[index - 1].focus()
        }
    })
})

