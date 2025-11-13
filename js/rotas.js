// Carrega os dados da rota quando a página é carregada
document.addEventListener('DOMContentLoaded', function() {
    carregarDadosRota();
});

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

function carregarDadosRota() {
    // Recupera os dados salvos no localStorage
    const dadosRota = localStorage.getItem('dadosRota');
    const origem = localStorage.getItem('origemRota');
    const destino = localStorage.getItem('destinoRota');
    
    if (!dadosRota || !origem || !destino) {
        console.error('Dados da rota não encontrados');
        // Redireciona de volta para home se não houver dados
        window.location.href = 'home.html';
        return;
    }
    
    try {
        const rota = JSON.parse(dadosRota);
        console.log('Dados da rota carregados:', rota);
        
        // Atualiza o card de rota com origem e destino
        atualizarCardRota(origem, destino);
        
        // Gera as opções de rotas
        gerarOpcoesRotas(rota.opcoes_rota);
        
    } catch (error) {
        console.error('Erro ao processar dados da rota:', error);
        window.location.href = 'home.html';
    }
}

function atualizarCardRota(origem, destino) {
    const localPartida = document.querySelector('.local-partida');
    const localDestino = document.querySelector('.local-destino');
    
    if (localPartida && localDestino) {
        localPartida.textContent = origem;
        localDestino.textContent = destino;
    }
}

function gerarOpcoesRotas(opcoesRota) {
    const containerOpcoes = document.querySelector('.opcoes-rotas');
    const loadingContainer = document.getElementById('loading-container');
    
    // Simula um pequeno delay para mostrar o loading
    setTimeout(() => {
        // Limpa as opções existentes
        containerOpcoes.innerHTML = '';
        
        opcoesRota.forEach((opcao, index) => {
            const cardRota = criarCardRota(opcao, index);
            containerOpcoes.appendChild(cardRota);
        });
        
        // Oculta o loading e mostra as rotas
        loadingContainer.style.display = 'none';
        containerOpcoes.style.display = 'block';
    }, 1500); // 1.5 segundos de loading
}

function criarCardRota(opcao, index) {
    const card = document.createElement('div');
    card.className = 'card';
    
    // Gera o conteúdo das linhas baseado no roteiro
    const linhasHtml = gerarLinhasRoteiro(opcao.roteiro);
    
    card.innerHTML = `
        <div class="icon">
            <img src="../assets/img/rotas-transporte.png" alt="transporte">
        </div>
        <div class="card-content">
            <div class="linhas">
                ${linhasHtml}
            </div>
            <a href="#" class="detalhes" data-opcao="${index}">Detalhes</a>
        </div>
    `;
    
    // Adiciona evento de clique no botão detalhes
    const botaoDetalhes = card.querySelector('.detalhes');
    console.log('Botão detalhes criado:', botaoDetalhes);
    botaoDetalhes.addEventListener('click', (e) => {
        console.log('Clique no botão detalhes detectado');
        e.preventDefault();
        mostrarDetalhesRota(opcao);
    });
    
    return card;
}

function gerarLinhasRoteiro(roteiro) {
    const elementos = [];
    
    roteiro.forEach((passo, index) => {
        if (passo.tipo === 'caminhada') {
            if (elementos.length > 0) {
                elementos.push('<span class="seta">›</span>');
            }
            elementos.push('<span class="rotas-a-pe"><img src="../assets/img/rotas-a-pe.png" alt="caminho a pé"></span>');
        } else if (passo.tipo === 'transporte' && passo.linha) {
            if (elementos.length > 0) {
                elementos.push('<span class="seta">›</span>');
            }
            const cor = passo.linha.includes('CPTM') ? 'azul' : 'laranja';
            elementos.push(`<span class="linha ${cor}">${passo.linha}</span>`);
        }
    });
    
    return elementos.join('');
}

function mostrarDetalhesRota(opcao) {
    console.log('Função mostrarDetalhesRota chamada com:', opcao);
    
    // Salva os detalhes da opção selecionada no localStorage
    localStorage.setItem('opcaoRotaSelecionada', JSON.stringify(opcao));
    console.log('Opção salva no localStorage');
    
    // Salva também os dados completos da rota para usar na tela de detalhes
    const dadosCompletos = {
        origem: { texto: localStorage.getItem('origemRota') || '' },
        destino: { texto: localStorage.getItem('destinoRota') || '' },
        opcaoSelecionada: opcao
    };
    localStorage.setItem('dadosRotaCompletos', JSON.stringify(dadosCompletos));
    console.log('Dados completos salvos:', dadosCompletos);
    
    console.log('Tentando redirecionar para rota-selecionada.html');
    
    // Redireciona para a página de rota selecionada
    window.location.href = 'rota-selecionada.html';
}