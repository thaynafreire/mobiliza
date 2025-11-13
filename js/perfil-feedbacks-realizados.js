async function getUserData(userId) {
    console.log('Buscando dados do usuário:', userId);
    try {
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/usuario/${userId}`);
        const data = await response.json();
        console.log('Dados do usuário recebidos:', data);
        
        if (data.status && data.usuario && data.usuario.length > 0) {
            return data.usuario[0];
        }
        return null;
    } catch (error) {
        console.error('Erro ao buscar dados do usuário:', error);
        return null;
    }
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

function getEmojiByRating(rating) {
    console.log('Convertendo avaliação:', rating);
    if (rating === 1) return '../assets/img/nota-negativa.png';
    if (rating === 2) return '../assets/img/nota-neutra.png';
    if (rating === 3) return '../assets/img/nota-positiva.png';
    return '../assets/img/nota-neutra.png';
}

async function loadUserProfile() {
    const userId = localStorage.getItem('idUser');
    console.log('Carregando perfil do usuário:', userId);
    
    if (!userId) return;
    
    const userData = await getUserData(userId);
    if (userData) {
        console.log('Atualizando foto do perfil:', userData.foto);
        const fotoPerfil = document.querySelector('#foto-perfil img');
        const defaultImage = "https://i.pinimg.com/736x/2c/47/d5/2c47d5dd5b532f83bb55c4cd6f5bd1ef.jpg";
        
        if (userData.foto) {
            fotoPerfil.src = userData.foto;
            fotoPerfil.onerror = () => fotoPerfil.src = defaultImage;
        }
    }
}

async function loadUserFeedbacks() {
    const userId = localStorage.getItem('idUser');
    console.log('ID do usuário do localStorage:', userId);
    
    if (!userId) {
        console.log('ID do usuário não encontrado');
        return;
    }
    
    try {
        console.log('Buscando feedbacks do usuário...');
        const [feedbackResponse, userData] = await Promise.all([
            fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/feedback/usuario/${userId}`),
            getUserData(userId)
        ]);
        
        const feedbackData = await feedbackResponse.json();
        console.log('Feedbacks recebidos:', feedbackData);
        console.log('Dados do usuário:', userData);
        
        if (feedbackData.status && feedbackData.feedbacks && feedbackData.feedbacks.length > 0) {
            displayFeedbacks(feedbackData.feedbacks, userData);
        } else {
            console.log('Nenhum feedback encontrado');
            displayNoFeedbacks();
        }
    } catch (error) {
        console.error('Erro ao carregar feedbacks:', error);
    }
}

async function displayFeedbacks(feedbacks, userData) {
    console.log('Exibindo feedbacks:', feedbacks.length, 'feedbacks');
    console.log('Dados do usuário para exibição:', userData);
    
    const container = document.querySelector('.feedbacks-linha');
    const loadingElement = document.getElementById('loading-feedbacks');
    const defaultImage = "https://i.pinimg.com/736x/2c/47/d5/2c47d5dd5b532f83bb55c4cd6f5bd1ef.jpg";
    
    const userName = userData ? userData.nome : 'Usuário';
    const userPhoto = userData && userData.foto ? userData.foto : defaultImage;
    
    console.log('Nome do usuário:', userName);
    console.log('Foto do usuário:', userPhoto);
    
    // Busca dados das linhas para cada feedback
    const feedbacksWithLineData = await Promise.all(
        feedbacks.map(async feedback => {
            const lineData = await getLineData(feedback.id_linha);
            return { ...feedback, lineData };
        })
    );
    
    if (loadingElement) {
        loadingElement.style.display = 'none';
    }
    
    const feedbacksHTML = feedbacksWithLineData.map(feedback => {
        const emojiPath = getEmojiByRating(feedback.avaliacao);
        const lineColor = feedback.lineData ? feedback.lineData.route_color : '535353';
        console.log('Feedback:', feedback.conteudo, 'Avaliação:', feedback.avaliacao, 'Cor da linha:', lineColor);
        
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
                    <img src="${emojiPath}" alt="Avaliação ${feedback.avaliacao}" class="emoji-nota">
                </div>
                <div class="excluir-feedback" style="text-align: right; margin-top: 0.5vh;">
                    <img src="../assets/img/exluir-feedback.png" alt="Excluir feedback" 
                         style="width: 0.5vw; height: auto; cursor: pointer; opacity: 0.7; transition: opacity 0.3s; margin-right: 1vw; margin-bottom: 1vw"; 
                         onclick="excluirFeedback(${feedback.id})" 
                         onmouseover="this.style.opacity='1'" 
                         onmouseout="this.style.opacity='0.7'">
                </div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = feedbacksHTML;
    console.log('HTML gerado e inserido no container');
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()" style="background: none; border: none; color: white; font-size: 1.2rem; cursor: pointer; margin-left: 10px;">&times;</button>
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 3000);
}

function showConfirmToast(message, onConfirm) {
    const overlay = document.createElement('div');
    overlay.className = 'toast-overlay';
    
    const confirmToast = document.createElement('div');
    confirmToast.className = 'confirm-toast';
    confirmToast.innerHTML = `
        <p>${message}</p>
        <div class="toast-buttons">
            <button class="toast-btn toast-btn-cancel">Cancelar</button>
            <button class="toast-btn toast-btn-confirm">Excluir</button>
        </div>
    `;
    
    overlay.appendChild(confirmToast);
    document.body.appendChild(overlay);
    
    const cancelBtn = confirmToast.querySelector('.toast-btn-cancel');
    const confirmBtn = confirmToast.querySelector('.toast-btn-confirm');
    
    cancelBtn.onclick = () => overlay.remove();
    confirmBtn.onclick = () => {
        overlay.remove();
        onConfirm();
    };
    
    overlay.onclick = (e) => {
        if (e.target === overlay) overlay.remove();
    };
}

async function excluirFeedback(feedbackId) {
    showConfirmToast('Tem certeza que deseja excluir este feedback?', async () => {
        try {
            const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/feedback/${feedbackId}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                showToast('Feedback excluído com sucesso!', 'success');
                loadUserFeedbacks();
            } else {
                showToast('Erro ao excluir feedback. Tente novamente.', 'error');
            }
        } catch (error) {
            console.error('Erro ao excluir feedback:', error);
            showToast('Erro ao excluir feedback. Tente novamente.', 'error');
        }
    });
}

// Torna a função global para ser acessível pelo onclick
window.excluirFeedback = excluirFeedback;

function displayNoFeedbacks() {
    const container = document.querySelector('.feedbacks-linha');
    const loadingElement = document.getElementById('loading-feedbacks');
    
    if (loadingElement) {
        loadingElement.style.display = 'none';
    }
    
    container.innerHTML = '<p style="text-align: center; margin-top: 20px;">Nenhum feedback realizado encontrado.</p>';
}

document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM carregado, iniciando carregamento...');
    loadUserProfile();
    loadUserFeedbacks();
});