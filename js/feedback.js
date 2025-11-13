// Função para obter emoji baseado na avaliação
function getEmojiByRating(rating) {
    if (rating === 1) return '../assets/img/nota-negativa.png';
    if (rating === 2) return '../assets/img/nota-neutra.png';
    if (rating === 3) return '../assets/img/nota-positiva.png';
    return '../assets/img/nota-neutra.png';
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
            
            const fotoPerfil = document.querySelector('#foto-perfil img');
            fotoPerfil.src = user.foto && user.foto !== "foto maneira.png" ? user.foto : defaultImage;
            fotoPerfil.onerror = () => fotoPerfil.src = defaultImage;
        }
    } catch (error) {
        console.error('Erro ao carregar foto de perfil:', error);
    }
}
carregarFotoPerfil();

// Adiciona evento de clique na foto de perfil para redirecionar ao perfil
document.getElementById('foto-perfil').addEventListener('click', () => {
    window.location.href = 'perfil.html';
});

// Função para buscar dados do usuário
async function getUserData(userId) {
    try {
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/usuario/${userId}`);
        const data = await response.json();
        
        if (data.status && data.usuario && data.usuario.length > 0) {
            return data.usuario[0];
        }
        return null;
    } catch (error) {
        console.error('Erro ao buscar dados do usuário:', error);
        return null;
    }
}

// Função para buscar dados da linha
async function getLineData(lineId) {
    try {
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/linhas/inteligente/${encodeURIComponent(lineId)}`);
        const data = await response.json();
        
        if (data.status && data.linha && data.linha.length > 0) {
            return data.linha[0];
        }
        return null;
    } catch (error) {
        console.error('Erro ao buscar dados da linha:', error);
        return null;
    }
}

// Função para criar um card de feedback
async function createFeedbackCard(feedback) {
    const userData = await getUserData(feedback.id_usuario);
    const lineData = await getLineData(feedback.id_linha);
    const defaultImage = "https://i.pinimg.com/736x/2c/47/d5/2c47d5dd5b532f83bb55c4cd6f5bd1ef.jpg";
    
    const userName = userData ? userData.nome : `usuario${feedback.id_usuario}`;
    const userPhoto = userData && userData.foto ? userData.foto : defaultImage;
    const lineColor = lineData ? lineData.route_color : '535353';
    
    return `
        <div class="card-feedback">
            <div class="linha-verde">
                <div class="foto-perfil-feedback">
                    <img src="${userPhoto}" alt="Foto de perfil" onerror="this.src='${defaultImage}'">
                </div>
                <span class="username">${userName}</span>
                <div class="card-onibus" style="border-bottom-color: #${lineColor};">
                    <div class="conteudo-card">
                        <img src="../assets/img/icone-onibus.png" alt="ícone de ônibus" class="icone-transporte">
                        <p class="numero-onibus">${feedback.id_linha}</p>
                    </div>
                </div>
            </div>
            <div class="conteudo-feedback">
                <p>${feedback.conteudo}</p>
                <img src="${getEmojiByRating(feedback.avaliacao)}" alt="Avaliação ${feedback.avaliacao}" class="emoji-nota">
            </div>
        </div>
    `;
}

// Função para embaralhar array
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Função para carregar feedbacks da API
async function loadFeedbacks() {
    try {
        const response = await fetch('https://mobilizaapp.azurewebsites.net/v1/mobiliza/feedback');
        const data = await response.json();
        
        // Esconde o loading
        document.getElementById('loading-feedbacks').style.display = 'none';
        
        if (data.status && data.feedbacks) {
            // Embaralha os feedbacks e pega apenas 4
            const randomFeedbacks = shuffleArray(data.feedbacks).slice(0, 4);
            
            const container = document.getElementById('feedbacks-container');
            
            // Cria os cards de forma assíncrona
            const feedbackCards = await Promise.all(
                randomFeedbacks.map(feedback => createFeedbackCard(feedback))
            );
            
            container.innerHTML = feedbackCards.join('');
        }
    } catch (error) {
        console.error('Erro ao carregar feedbacks:', error);
        document.getElementById('loading-feedbacks').style.display = 'none';
        document.getElementById('feedbacks-container').innerHTML = '<p>Erro ao carregar feedbacks</p>';
    }
}

// Função para pesquisar feedbacks por linha
async function searchFeedbacksByLine(linha) {
    // Mostra loading e limpa container
    document.getElementById('loading-feedbacks').style.display = 'flex';
    document.getElementById('feedbacks-container').innerHTML = '';
    
    try {
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/feedback/linha/${linha}`);
        const data = await response.json();
        
        // Esconde o loading
        document.getElementById('loading-feedbacks').style.display = 'none';
        
        const container = document.getElementById('feedbacks-container');
        
        if (data.status && data.feedbacks && data.feedbacks.length > 0) {
            const feedbackCards = await Promise.all(
                data.feedbacks.map(feedback => createFeedbackCard(feedback))
            );
            container.innerHTML = feedbackCards.join('');
        } else {
            container.innerHTML = '<p style="text-align: center; color: #888; margin-top: 2vh;">Esta linha ainda não tem nenhum feedback.</p>';
        }
    } catch (error) {
        console.error('Erro ao buscar feedbacks da linha:', error);
        document.getElementById('loading-feedbacks').style.display = 'none';
        document.getElementById('feedbacks-container').innerHTML = '<p style="text-align: center; color: #888; margin-top: 2vh;">Erro ao buscar feedbacks da linha.</p>';
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    loadFeedbacks();
    
    const campoPesquisa = document.getElementById('campo-pesquisa');
    const botaoLupa = document.querySelector('.botao-lupa');
    
    // Pesquisa ao clicar no botão
    botaoLupa.addEventListener('click', () => {
        const linha = campoPesquisa.value.trim();
        if (linha) {
            searchFeedbacksByLine(linha);
        } else {
            loadFeedbacks();
        }
    });
    
    // Pesquisa ao pressionar Enter
    campoPesquisa.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const linha = campoPesquisa.value.trim();
            if (linha) {
                searchFeedbacksByLine(linha);
            } else {
                loadFeedbacks();
            }
        }
    });
});