document.addEventListener('DOMContentLoaded', function() {
    carregarRotaSelecionada();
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

function carregarRotaSelecionada() {
    console.log('Iniciando carregamento da rota selecionada');
    try {
        // Recupera os dados salvos no localStorage
        const dadosCompletos = localStorage.getItem('dadosRotaCompletos');
        console.log('Dados recuperados do localStorage:', dadosCompletos);
        
        if (!dadosCompletos) {
            console.error('Dados da rota não encontrados');
            window.location.href = 'rotas.html';
            return;
        }
        
        const dados = JSON.parse(dadosCompletos);
        console.log('Dados parseados:', dados);
        atualizarInterface(dados);
        
    } catch (error) {
        console.error('Erro ao carregar rota:', error);
        window.location.href = 'rotas.html';
    }
}

function atualizarInterface(dados) {
    console.log('Atualizando interface com dados:', dados);
    // Atualiza o card superior com as linhas da rota
    atualizarCardSuperior(dados.opcaoSelecionada);
    
    // Atualiza os detalhes da rota
    atualizarDetalhesRota(dados);
    console.log('Interface atualizada com sucesso');
}

function atualizarCardSuperior(rotaSelecionada) {
    console.log('Atualizando card superior com rota:', rotaSelecionada);
    const containerLinhas = document.querySelector('.rota-selecionada .linhas');
    console.log('Container linhas encontrado:', containerLinhas);
    const linhasHtml = gerarLinhasRoteiro(rotaSelecionada.roteiro);
    console.log('HTML das linhas gerado:', linhasHtml);
    containerLinhas.innerHTML = linhasHtml;
}

function atualizarDetalhesRota(dados) {
    console.log('Atualizando detalhes da rota:', dados);
    const rotaDetalhada = document.querySelector('.rota-detalhada');
    console.log('Container rota detalhada encontrado:', rotaDetalhada);
    
    // Limpa o conteúdo atual
    rotaDetalhada.innerHTML = '';
    
    // Adiciona localização de partida
    console.log('Adicionando origem:', dados.origem);
    rotaDetalhada.innerHTML += `
        <div class="localizacao-partida">
            <p id="localizacao-da-partida">${dados.origem.texto}</p>
        </div>
    `;
    
    // Processa cada passo do roteiro
    console.log('Processando roteiro:', dados.opcaoSelecionada.roteiro);
    dados.opcaoSelecionada.roteiro.forEach((passo, index) => {
        console.log(`Processando passo ${index + 1}:`, passo);
        if (passo.tipo === 'caminhada') {
            const htmlCaminhada = criarPassoCaminhada(passo);
            console.log('HTML caminhada criado:', htmlCaminhada);
            rotaDetalhada.innerHTML += htmlCaminhada;
        } else if (passo.tipo === 'transporte') {
            const htmlTransporte = criarPassoTransporte(passo);
            console.log('HTML transporte criado:', htmlTransporte);
            rotaDetalhada.innerHTML += htmlTransporte;
        }
    });
    
    // Adiciona destino final
    console.log('Adicionando destino:', dados.destino);
    rotaDetalhada.innerHTML += `
        <div class="chegada-destino">
            <p id="destino">${dados.destino.texto}</p>
        </div>
    `;
    console.log('Detalhes da rota atualizados com sucesso');
}

function criarPassoCaminhada(passo) {
    console.log('Criando passo de caminhada:', passo);
    const distanciaMetros = Math.round(passo.distancia_metros || 0);
    console.log('Distância calculada:', distanciaMetros);
    return `
        <div class="rota-a-pe">
            <div>
                <img src="../assets/img/rotas-a-pe.png" alt="a pé">
                <p>${passo.descricao}</p>
            </div>
            <div class="metros-a-pe">
                <img src="../assets/img/seta-pra-baixo.png" alt="">
                <p>${distanciaMetros}m</p>
            </div>
        </div>
    `;
}

function criarPassoTransporte(passo) {
    console.log('Criando passo de transporte:', passo);
    const cor = passo.linha && passo.linha.includes('CPTM') ? 'azul' : 'laranja';
    console.log('Cor selecionada:', cor);
    
    let html = `
        <div class="linha-transporte">
            <span class="linha ${cor}">${passo.linha || 'Transporte'}</span>
            <p>${passo.descricao}</p>
        </div>
    `;
    
    if (passo.para) {
        console.log('Adicionando ponto de destino:', passo.para);
        html += `
            <div class="ponto-transporte">
                <p>${passo.para}</p>
            </div>
        `;
    }
    
    console.log('HTML do transporte criado:', html);
    return html;
}

function gerarLinhasRoteiro(roteiro) {
    console.log('Gerando linhas do roteiro:', roteiro);
    const elementos = [];
    
    roteiro.forEach((passo, index) => {
        console.log(`Processando passo ${index + 1} para linha:`, passo);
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
    
    console.log('Elementos gerados:', elementos);
    return elementos.join('');
}