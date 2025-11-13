async function loadFavoriteLines() {
    const userId = localStorage.getItem('idUser');
    
    if (!userId) {
        console.log('ID do usuário não encontrado');
        return;
    }
    
    try {
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/favoritos/usuario/${userId}`);
        const data = await response.json();
        
        if (data.status && data.favoritos && data.favoritos.length > 0) {
            await buscarDadosLinhasFavoritas(data.favoritos);
        } else {
            displayNoFavorites();
        }
    } catch (error) {
        console.error('Erro ao carregar linhas favoritas:', error);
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

async function buscarDadosLinhasFavoritas(favoritos) {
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
        displayFavoriteLines(linhasCompletas);
    } else {
        displayNoFavorites();
    }
}

function displayFavoriteLines(linhas) {
    const container = document.querySelector('.conteudo');
    const loadingElement = document.getElementById('loading-favoritas');
    const existingCards = container.querySelectorAll('.linha-favorita');
    existingCards.forEach(card => card.remove());
    
    if (loadingElement) {
        loadingElement.style.display = 'none';
    }
    
    linhas.forEach(linha => {
        const linhaDiv = document.createElement('div');
        linhaDiv.className = 'linha-favorita';
        linhaDiv.innerHTML = `
            <img src="../assets/img/estrela-amarela.png" alt="Favorito" class="estrela">
            <div class="card-linha" data-linha-id="${linha.route_id}">
                <div class="card-onibus" style="border-bottom-color: #${linha.route_color};">
                    <div class="conteudo-card">
                        <img src="../assets/img/icone-onibus.png" alt="ícone de ônibus" class="icone-transporte">
                        <p class="numero-onibus">${linha.route_id}</p>
                    </div>
                </div>
                <p class="titulo-rota">${linha.route_long_name}</p>
            </div>
        `;
        
        const cardLinha = linhaDiv.querySelector('.card-linha');
        cardLinha.addEventListener('click', () => {
            localStorage.setItem('linhaId', linha.route_id);
            window.location.href = 'linha-selecionada.html';
        });
        
        const separador = document.createElement('div');
        separador.className = 'linha-separadora';
        
        container.appendChild(linhaDiv);
        container.appendChild(separador);
    });
}

function displayNoFavorites() {
    const container = document.querySelector('.conteudo');
    const loadingElement = document.getElementById('loading-favoritas');
    const existingCards = container.querySelectorAll('.linha-favorita');
    existingCards.forEach(card => card.remove());
    
    if (loadingElement) {
        loadingElement.style.display = 'none';
    }
    
    const noFavoritesDiv = document.createElement('div');
    noFavoritesDiv.innerHTML = '<p style="text-align: center; margin-top: 20px;">Nenhuma linha favorita encontrada.</p>';
    container.appendChild(noFavoritesDiv);
}

document.addEventListener('DOMContentLoaded', loadFavoriteLines);