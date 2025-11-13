let selectedRating = null;

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()" class="toast-close">&times;</button>
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 3000);
}

// Função para atualizar as imagens das avaliações
function updateMoodImages() {
    const moodButtons = document.querySelectorAll('.mood');
    console.log('Atualizando imagens. Botões encontrados:', moodButtons.length);
    
    moodButtons.forEach(button => {
        const img = button.querySelector('img');
        const isSelected = button.getAttribute('aria-pressed') === 'true';
        
        console.log('Botão:', button.className, 'Selecionado:', isSelected);
        
        if (button.classList.contains('mood-good')) {
            img.src = isSelected ? '../assets/img/nota-positiva.png' : '../assets/img/nota-positiva-cinza.png';
            console.log('Imagem positiva definida:', img.src);
        } else if (button.classList.contains('mood-neutral')) {
            img.src = isSelected ? '../assets/img/nota-neutra.png' : '../assets/img/nota-neutra-cinza.png';
            console.log('Imagem neutra definida:', img.src);
        } else if (button.classList.contains('mood-bad')) {
            img.src = isSelected ? '../assets/img/nota-negativa.png' : '../assets/img/nota-negativa-cinza.png';
            console.log('Imagem negativa definida:', img.src);
        }
    });
}

async function carregarFotoPerfil() {
    const userId = localStorage.getItem('idUser');
    const defaultImage = "https://i.pinimg.com/736x/2c/47/d5/2c47d5dd5b532f83bb55c4cd6f5bd1ef.jpg";
    
    if (!userId) return;
    
    try {
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/usuario/${userId}`);
        const data = await response.json();
        
        if (data.status && data.usuario && data.usuario.length > 0) {
            const user = data.usuario[0];
            
            const fotoPerfil = document.querySelector('.avatar img');
            fotoPerfil.src = user.foto && user.foto !== "foto maneira.png" ? user.foto : defaultImage;
            fotoPerfil.onerror = () => fotoPerfil.src = defaultImage;
        }
    } catch (error) {
        console.error('Erro ao carregar foto de perfil:', error);
    }
}
carregarFotoPerfil();

// Adiciona evento de clique no avatar para redirecionar ao perfil
document.querySelector('.avatar').addEventListener('click', () => {
    window.location.href = 'perfil.html';
});

// Função para enviar feedback
async function sendFeedback() {
    const linha = document.querySelector('.search-input').value.trim();
    const conteudo = document.querySelector('.opinion').value.trim();
    const userId = localStorage.getItem('idUser');
    
    console.log('Dados coletados para envio:');
    console.log('- Linha:', linha);
    console.log('- Conteúdo:', conteudo);
    console.log('- Avaliação:', selectedRating);
    console.log('- User ID:', userId);
    
    if (!linha || !selectedRating || !conteudo || !userId) {
        console.log('Validação falhou - campos obrigatórios não preenchidos');
        showToast('Por favor, preencha todos os campos e selecione uma avaliação.', 'error');
        return;
    }
    
    const feedbackData = {
        id_linha: linha,
        id_usuario: parseInt(userId),
        avaliacao: selectedRating,
        conteudo: conteudo
    };
    
    try {
        const response = await fetch('https://mobilizaapp.azurewebsites.net/v1/mobiliza/feedback', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(feedbackData)
        });
        
        const result = await response.json();
        
        if (result.status) {
            showToast('Feedback enviado com sucesso!', 'success');
            setTimeout(() => {
                window.location.href = 'feedback.html';
            }, 1500);
        } else {
            showToast('Erro ao enviar feedback. Tente novamente.', 'error');
        }
    } catch (error) {
        console.error('Erro ao enviar feedback:', error);
        showToast('Erro ao enviar feedback. Tente novamente.', 'error');
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    // Console log para campo de linha
    document.querySelector('.search-input').addEventListener('input', function(e) {
        console.log('Linha digitada:', e.target.value);
    });
    
    // Console log para campo de opinião
    document.querySelector('.opinion').addEventListener('input', function(e) {
        console.log('Opinião digitada:', e.target.value);
    });
    
    // Botões de avaliação
    document.querySelectorAll('.mood').forEach(button => {
        button.addEventListener('click', () => {
            // Remove seleção de todos os botões
            document.querySelectorAll('.mood').forEach(btn => btn.setAttribute('aria-pressed', 'false'));
            
            // Seleciona o botão clicado
            button.setAttribute('aria-pressed', 'true');
            
            // Define a avaliação baseada na classe
            if (button.classList.contains('mood-good')) {
                selectedRating = 3;
                console.log('Avaliação selecionada: Positiva (3)');
            } else if (button.classList.contains('mood-neutral')) {
                selectedRating = 2;
                console.log('Avaliação selecionada: Neutra (2)');
            } else if (button.classList.contains('mood-bad')) {
                selectedRating = 1;
                console.log('Avaliação selecionada: Negativa (1)');
            }
            
            updateMoodImages();
        });
    });
    
    // Botão de enviar feedback
    document.querySelector('.submit-btn').addEventListener('click', sendFeedback);
    
    // Inicializar imagens
    updateMoodImages();
});