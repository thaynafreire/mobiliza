const campoPesquisa = document.getElementById('campo-pesquisa');
const botaoLupa = document.querySelector('.botao-lupa');
const containerResultados = document.getElementById('container-resultados');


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

async function pesquisarLinhas(termo) {
    // Limpa container antes de nova pesquisa
    limparContainer();
    
    try {
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/linhas/inteligente/${encodeURIComponent(termo)}`);
        const data = await response.json();
        
        if (data.status && data.linha && data.linha.length > 0) {
            exibirResultados(data.linha);
        } else {
            exibirSemResultados();
        }
    } catch (error) {
        console.error('Erro ao buscar linhas:', error);
        exibirErro();
    }
}

function limparContainer() {
    containerResultados.innerHTML = '';
}

function exibirResultados(linhas) {
    // Esconde o loading
    document.getElementById('loading-linhas').style.display = 'none';
    
    // Limpa todo o container
    limparContainer();
    
    // Cria novos cards
    linhas.forEach(linha => {
        const cardContainer = document.createElement('div');
        cardContainer.className = 'aba-selecionada';
        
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
            <div class="linha-separadora"></div>
        `;
        
        // Adiciona evento de clique no card
        const cardLinha = cardContainer.querySelector('.card-linha');
        cardLinha.addEventListener('click', () => {
            localStorage.setItem('linhaId', linha.route_id);
            window.location.href = 'linha-selecionada.html';
        });
        
        containerResultados.appendChild(cardContainer);
    });
}

function realizarPesquisa() {
    const termo = campoPesquisa.value.trim();
    if (termo) {
        pesquisarLinhas(termo);
    }
}

async function carregarLinhasPorTipo(tipo = 3) {
    try {
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/linhas/tipo/${tipo}`);
        const data = await response.json();
        
        if (data.status && data.linha) {
            const linhasEmbaralhadas = data.linha.sort(() => 0.5 - Math.random());
            const linhasLimitadas = linhasEmbaralhadas.slice(0, 8);
            exibirResultados(linhasLimitadas);
        }
    } catch (error) {
        console.error('Erro ao carregar linhas:', error);
        exibirErro();
    }
}

function exibirErro() {
    document.getElementById('loading-linhas').style.display = 'none';
    const containerResultados = document.getElementById('container-resultados');
    containerResultados.innerHTML = `
        <div style="text-align: center; padding: 5vh 0; color: #7f1d1d;">
            <p>Erro de conexão</p>
        </div>
    `;
    
    Toastify({
        text: "Erro de conexão com o servidor",
        duration: 3000,
        gravity: "top",
        position: "center",
        backgroundColor: "#dc2626"
    }).showToast();
}

function exibirSemResultados() {
    document.getElementById('loading-linhas').style.display = 'none';
    const containerResultados = document.getElementById('container-resultados');
    containerResultados.innerHTML = `
        <div style="text-align: center; padding: 5vh 0; color: #888888;">
            <p>Nenhum item encontrado</p>
        </div>
    `;
}

function exibirSemFavoritos() {
    document.getElementById('loading-linhas').style.display = 'none';
    const containerResultados = document.getElementById('container-resultados');
    containerResultados.innerHTML = `
        <div style="text-align: center; padding: 5vh 0; color: #888888;">
            <p>Nenhuma linha favoritada</p>
        </div>
    `;
}

function atualizarEstrelaFavoritos() {
    const iconeFavoritos = document.getElementById('icone-favoritos');
    const abaFavoritosAtiva = document.getElementById('aba-favoritos').classList.contains('ativa');
    
    if (abaFavoritosAtiva) {
        iconeFavoritos.src = '../assets/img/estrela-amarela.png';
    } else {
        iconeFavoritos.src = '../assets/img/estrela-cinza.png';
    }
}

async function buscarDadosLinhasFavoritas(favoritos) {
    console.log('Buscando dados completos das linhas favoritas...');
    const linhasCompletas = [];
    
    for (const favorito of favoritos) {
        try {
            const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/linhas/inteligente/${encodeURIComponent(favorito.route_id)}`);
            const data = await response.json();
            
            if (data.status && data.linha && data.linha.length > 0) {
                linhasCompletas.push(data.linha[0]);
            }
        } catch (error) {
            console.error('Erro ao buscar dados da linha:', favorito.route_id, error);
        }
    }
    
    if (linhasCompletas.length > 0) {
        console.log('Exibindo', linhasCompletas.length, 'linhas favoritas completas');
        exibirResultados(linhasCompletas);
    } else {
        exibirSemFavoritos();
    }
}

async function carregarFavoritos() {
    console.log('Carregando favoritos...');
    try {
        const userId = localStorage.getItem('idUser');
        console.log('ID do usuário:', userId);
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/favoritos/usuario/${userId}`);
        console.log('Response carregar favoritos:', response.status, response.ok);
        
        const data = await response.json();
        console.log('Dados favoritos recebidos:', data);
        
        if (data.status && data.favoritos && data.favoritos.length > 0) {
            console.log('Exibindo', data.favoritos.length, 'linhas favoritas');
            // Buscar dados completos das linhas favoritas
            await buscarDadosLinhasFavoritas(data.favoritos);
        } else {
            console.log('Nenhum favorito encontrado');
            exibirSemFavoritos();
        }
    } catch (error) {
        console.error('Erro ao carregar favoritos:', error);
        exibirErro();
    }
}

document.getElementById('aba-favoritos').addEventListener('click', () => {
    document.querySelectorAll('.aba').forEach(aba => aba.classList.remove('ativa'));
    document.getElementById('aba-favoritos').classList.add('ativa');
    atualizarEstrelaFavoritos();
    document.getElementById('loading-linhas').style.display = 'flex';
    limparContainer();
    carregarFavoritos();
});

// Atualiza favoritos quando a página ganha foco
window.addEventListener('focus', () => {
    const abaFavoritosAtiva = document.getElementById('aba-favoritos').classList.contains('ativa');
    if (abaFavoritosAtiva) {
        carregarFavoritos();
    }
});

window.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        const abaFavoritosAtiva = document.getElementById('aba-favoritos').classList.contains('ativa');
        if (abaFavoritosAtiva) {
            carregarFavoritos();
        }
    }
});

document.getElementById('aba-onibus').addEventListener('click', () => {
    document.querySelectorAll('.aba').forEach(aba => aba.classList.remove('ativa'));
    document.getElementById('aba-onibus').classList.add('ativa');
    atualizarEstrelaFavoritos();
    document.getElementById('loading-linhas').style.display = 'flex';
    limparContainer();
    carregarLinhasPorTipo(3);
});

document.getElementById('aba-metro').addEventListener('click', () => {
    document.querySelectorAll('.aba').forEach(aba => aba.classList.remove('ativa'));
    document.getElementById('aba-metro').classList.add('ativa');
    atualizarEstrelaFavoritos();
    document.getElementById('loading-linhas').style.display = 'flex';
    limparContainer();
    carregarLinhasPorTipo(1);
});

document.getElementById('aba-trem').addEventListener('click', () => {
    document.querySelectorAll('.aba').forEach(aba => aba.classList.remove('ativa'));
    document.getElementById('aba-trem').classList.add('ativa');
    atualizarEstrelaFavoritos();
    document.getElementById('loading-linhas').style.display = 'flex';
    limparContainer();
    carregarLinhasPorTipo(2);
});

botaoLupa.addEventListener('click', realizarPesquisa);
campoPesquisa.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        realizarPesquisa();
    }
});

// Adiciona evento de clique nos cards estáticos
document.querySelectorAll('.card-linha').forEach(card => {
    card.addEventListener('click', () => {
        const linhaId = card.getAttribute('data-linha-id');
        localStorage.setItem('linhaId', linhaId);
        window.location.href = 'linha-selecionada.html';
    });
});

// Verifica se deve ativar a aba favoritos
const abaAtiva = localStorage.getItem('abaAtiva');
if (abaAtiva === 'favoritos') {
    document.querySelectorAll('.aba').forEach(aba => aba.classList.remove('ativa'));
    document.getElementById('aba-favoritos').classList.add('ativa');
    atualizarEstrelaFavoritos();
    carregarFavoritos();
    localStorage.removeItem('abaAtiva');
} else {
    carregarLinhasPorTipo(3);
    atualizarEstrelaFavoritos();
}