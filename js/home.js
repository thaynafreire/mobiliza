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

async function carregarLinhasFavoritas() {
    try {
        const userId = localStorage.getItem('idUser') || '1';
        console.log('Carregando favoritos para usuário:', userId);
        const data = await NetworkHandler.safeRequest(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/favoritos/usuario/${userId}`);
        
        if (data.error) {
            NetworkHandler.showError(data.message);
            await carregarLinhasRecomendadas();
            return;
        }

        
        if (data.status && data.favoritos && data.favoritos.length > 0) {
            console.log('Favoritos encontrados:', data.favoritos.length);
            // Muda o título para "Linhas Favoritas"
            const titulo = document.querySelector('.linhas-recentes h3');
            titulo.textContent = 'Linhas Favoritas';
            titulo.style.cursor = 'pointer';
            titulo.onclick = () => {
                localStorage.setItem('abaAtiva', 'favoritos');
                window.location.href = 'linhas.html';
            };
            
            // Ordena por data de criação (mais recentes primeiro) e limita a 3
            const favoritosRecentes = data.favoritos
                .sort((a, b) => new Date(b.created_at || b.data_criacao) - new Date(a.created_at || a.data_criacao))
                .slice(0, 3);
            await buscarDadosLinhasFavoritas(favoritosRecentes);
        } else {
            console.log('Nenhum favorito encontrado, carregando recomendadas');
            await carregarLinhasRecomendadas();
        }
    } catch (error) {
        console.error('Erro ao carregar favoritos:', error);
        await carregarLinhasRecomendadas();
    }
}

async function buscarDadosLinhasFavoritas(favoritos) {
    console.log('Buscando dados das linhas favoritas:', favoritos);
    const linhasCompletas = [];
    
    for (const favorito of favoritos) {
        try {
            console.log('Buscando linha:', favorito.route_id);
            const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/linhas/inteligente/${encodeURIComponent(favorito.route_id)}`);
            const data = await response.json();
            console.log('Dados da linha:', favorito.route_id, data);
            
            if (data.status && data.linha && data.linha.length > 0) {
                linhasCompletas.push(data.linha[0]);
            }
        } catch (error) {
            console.error('Erro ao buscar dados da linha:', favorito.route_id, error);
        }
    }
    
    console.log('Linhas completas encontradas:', linhasCompletas);
    exibirLinhasFavoritas(linhasCompletas);
}

function exibirLinhasFavoritas(linhas) {
    const linhasRecentes = document.querySelector('.linhas-recentes');
    const loadingLinhas = document.getElementById('loading-linhas');
    
    // Esconde o loading
    loadingLinhas.style.display = 'none';
    
    // Remove cards estáticos
    const cardsEstaticos = linhasRecentes.querySelectorAll('.card-linha, .linha-separadora');
    cardsEstaticos.forEach(card => card.remove());
    
    if (linhas.length === 0) {
        exibirSemFavoritos();
        return;
    }
    
    linhas.forEach((linha, index) => {
        const cardContainer = document.createElement('div');
        cardContainer.innerHTML = `
            <div class="card-linha" data-linha-id="${linha.route_id}">
                <div class="card-onibus" style="border-bottom-color: #${linha.route_color};">
                    <div class="conteudo-card">
                        <img src="../assets/img/icone-onibus.png" alt="ícone de ônibus" class="icone-transporte">
                        <p class="numero-onibus">${linha.route_id}</p>
                    </div>
                </div>
                <p class="titulo-rota">${linha.route_long_name}</p>
            </div>
            ${index < linhas.length - 1 ? '<div class="linha-separadora"></div>' : ''}
        `;
        
        // Adiciona evento de clique
        const cardLinha = cardContainer.querySelector('.card-linha');
        cardLinha.addEventListener('click', () => {
            localStorage.setItem('linhaId', linha.route_id);
            window.location.href = 'linha-selecionada.html';
        });
        
        linhasRecentes.appendChild(cardContainer);
    });
}

async function carregarLinhasRecomendadas() {
    try {
        // Muda o título para "Linhas Recomendadas"
        const titulo = document.querySelector('.linhas-recentes h3');
        titulo.textContent = 'Linhas Recomendadas';
        titulo.style.cursor = 'default';
        titulo.onclick = null;
        
        // Carrega 3 linhas aleatórias de ônibus
        const response = await fetch('https://mobilizaapp.azurewebsites.net/v1/mobiliza/linhas/tipo/3');
        const data = await response.json();
        
        if (data.status && data.linha) {
            const linhasAleatorias = data.linha.sort(() => 0.5 - Math.random()).slice(0, 3);
            exibirLinhasFavoritas(linhasAleatorias);
        }
    } catch (error) {
        console.error('Erro ao carregar linhas recomendadas:', error);
    }
}

function exibirSemFavoritos() {
    const linhasRecentes = document.querySelector('.linhas-recentes');
    const loadingLinhas = document.getElementById('loading-linhas');
    
    // Esconde o loading
    loadingLinhas.style.display = 'none';
    
    // Remove cards estáticos
    const cardsEstaticos = linhasRecentes.querySelectorAll('.card-linha, .linha-separadora');
    cardsEstaticos.forEach(card => card.remove());
    
    const mensagem = document.createElement('p');
    mensagem.textContent = 'Nenhuma linha disponível';
    mensagem.style.textAlign = 'center';
    mensagem.style.color = '#888888';
    mensagem.style.padding = '2vh 0';
    linhasRecentes.appendChild(mensagem);
}

async function carregarFotoPerfil() {
    const userId = localStorage.getItem('idUser');
    const defaultImage = "https://i.pinimg.com/736x/2c/47/d5/2c47d5dd5b532f83bb55c4cd6f5bd1ef.jpg";
    
    if (!userId) return;
    
    const data = await NetworkHandler.safeRequest(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/usuario/${userId}`);
    
    if (data.error) return;
    
    if (data.status && data.usuario && data.usuario.length > 0) {
        const user = data.usuario[0];
        const fotoPerfil = document.querySelector('#foto-perfil img');
        fotoPerfil.src = user.foto && user.foto !== "foto maneira.png" ? user.foto : defaultImage;
        fotoPerfil.onerror = () => fotoPerfil.src = defaultImage;
    }
}

async function carregarNomeUsuario() {
    const userId = localStorage.getItem('idUser');
    
    if (!userId) return;
    
    const data = await NetworkHandler.safeRequest(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/usuario/${userId}`);
    
    if (data.error) return;
    
    if (data.status && data.usuario && data.usuario.length > 0) {
        const user = data.usuario[0];
        const nomeUsuario = document.getElementById('nome-usuario');
        nomeUsuario.textContent = user.username || 'usuário';
    }
}

carregarLinhasFavoritas();
carregarFotoPerfil();
carregarNomeUsuario();

// Adiciona evento de clique no ícone de info para redirecionar ao onboarding
document.getElementById('info-icon').addEventListener('click', () => {
    window.location.href = 'onboarding.html';
});

// Adiciona evento de clique na foto de perfil para redirecionar ao perfil
document.getElementById('foto-perfil').addEventListener('click', () => {
    window.location.href = 'perfil.html';
});

// Atualiza favoritos quando a página ganha foco
window.addEventListener('focus', carregarLinhasFavoritas);
window.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        carregarLinhasFavoritas();
    }
});

// Funcionalidade de pesquisa de rota
function tornarCamposEditaveis() {
    const localPartida = document.querySelector('.local-partida');
    const localDestino = document.querySelector('.local-destino');
    
    localPartida.contentEditable = true;
    localDestino.contentEditable = true;
    
    localPartida.addEventListener('click', () => {
        if (localPartida.textContent === 'Selecione o local de partida') {
            localPartida.textContent = '';
        }
    });
    
    localDestino.addEventListener('click', () => {
        if (localDestino.textContent === 'Selecione um destino') {
            localDestino.textContent = '';
        }
    });
    
    // Adiciona animação de digitação
    localPartida.addEventListener('input', () => {
        localPartida.classList.add('typing');
        setTimeout(() => localPartida.classList.remove('typing'), 600);
    });
    
    localDestino.addEventListener('input', () => {
        localDestino.classList.add('typing');
        setTimeout(() => localDestino.classList.remove('typing'), 600);
    });
    
    localPartida.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            pesquisarRota();
        }
    });
    
    localDestino.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            pesquisarRota();
        }
    });
}

async function pesquisarRota() {
    const localPartida = document.querySelector('.local-partida');
    const localDestino = document.querySelector('.local-destino');
    const loadingSearch = document.getElementById('loading-search');
    
    const origem = localPartida.textContent.trim();
    const destino = localDestino.textContent.trim();
    
    console.log('=== PESQUISA DE ROTA ===');
    console.log('Origem:', origem);
    console.log('Destino:', destino);
    
    if (!origem || origem === 'Selecione o local de partida' || !destino || destino === 'Selecione um destino') {
        console.log('Campos vazios ou com placeholder');
        showToast('Por favor, preencha tanto a origem quanto o destino', 'error');
        return;
    }
    
    // Mostra o loading
    loadingSearch.style.display = 'flex';
    
    const dadosEnvio = {
        origem: origem,
        destino: destino
    };
    
    console.log('Dados enviados para API:', dadosEnvio);
    
    try {
        const response = await fetch('https://mobilizaapp.azurewebsites.net/v1/mobiliza/rota_inteligente', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dadosEnvio)
        });
        
        console.log('Status da resposta:', response.status);
        console.log('Response OK:', response.ok);
        
        const data = await response.json();
        console.log('Dados recebidos da API:', data);
        
        if (response.ok && data.status_code === 200) {
            console.log('Rota encontrada com sucesso!');
            // Salva os dados da rota no localStorage
            localStorage.setItem('dadosRota', JSON.stringify(data));
            localStorage.setItem('origemRota', origem);
            localStorage.setItem('destinoRota', destino);
            // Redireciona para a página de rotas
            window.location.href = 'rotas.html';
        } else {
            console.log('Erro na busca da rota:', data.message || 'Erro desconhecido');
            loadingSearch.style.display = 'none';
            showToast('Não foi possível encontrar uma rota. Tente novamente.', 'error');
        }
    } catch (error) {
        console.error('Erro na requisição:', error);
        loadingSearch.style.display = 'none';
        showToast('Erro de conexão. Tente novamente.', 'error');
    } finally {
        // Garante que o loading seja ocultado em qualquer caso
        setTimeout(() => {
            loadingSearch.style.display = 'none';
        }, 100);
    }
}

// Adiciona evento ao botão de pesquisar
document.querySelector('.botao-pesquisar').addEventListener('click', pesquisarRota);

// Torna os campos editáveis quando a página carrega
tornarCamposEditaveis();

// Adiciona estilos CSS para os campos editáveis
const style = document.createElement('style');
style.textContent = `
    .local-partida, .local-destino {
        min-width: 120px !important;
        max-width: 150px !important;
        overflow: hidden !important;
        white-space: nowrap !important;
        text-overflow: ellipsis !important;
        cursor: text !important;
        padding: 4px 8px !important;
        border-radius: 6px !important;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
        transform: scale(1) !important;
    }
    
    .local-partida:focus, .local-destino:focus {
        background-color: rgba(255, 255, 255, 0.15) !important;
        outline: none !important;
        overflow-x: auto !important;
        text-overflow: initial !important;
        transform: scale(1.05) !important;
        max-width: 180px !important;
        box-shadow: 0 0 12px rgba(128, 128, 128, 0.5), 0 0 0 2px rgba(255, 255, 255, 0.3) !important;
        border: 1px solid rgba(128, 128, 128, 0.4) !important;
    }
    
    .local-partida.typing, .local-destino.typing {
        animation: pulse 0.6s ease-in-out !important;
        background-color: rgba(255, 255, 255, 0.1) !important;
    }
    
    @keyframes pulse {
        0% { transform: scale(1.05); }
        50% { transform: scale(1.08); }
        100% { transform: scale(1.05); }
    }
    
    .local-partida::-webkit-scrollbar, .local-destino::-webkit-scrollbar {
        height: 2px;
    }
    
    .local-partida::-webkit-scrollbar-thumb, .local-destino::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.4);
        border-radius: 1px;
    }
`;
document.head.appendChild(style);