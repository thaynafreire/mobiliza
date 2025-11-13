const linhaId = localStorage.getItem('linhaId');

if (!linhaId) {
    window.location.href = 'linhas.html';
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

async function carregarDadosLinha() {
    try {
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/linhas/inteligente/${encodeURIComponent(linhaId)}`);
        const data = await response.json();
        
        if (data.status && data.linha && data.linha.length > 0) {
            const linha = data.linha[0];
            atualizarCardOnibus(linha);
        }
    } catch (error) {
        console.error('Erro ao carregar dados da linha:', error);
    }
}

function atualizarCardOnibus(linha) {
    // Esconde loading e mostra card
    document.getElementById('loading-card').style.display = 'none';
    document.getElementById('card-linha').style.display = 'flex';
    
    const cardOnibus = document.querySelector('.card-onibus');
    const numeroOnibus = cardOnibus.querySelector('.numero-onibus');
    
    numeroOnibus.textContent = linha.route_id;
    cardOnibus.style.borderBottomColor = `#${linha.route_color}`;
}

let isFavorito = false;
let isVolta = false;

async function verificarStatusFavorito() {
    console.log('Verificando status de favorito para linha:', linhaId);
    try {
        const userId = localStorage.getItem('idUser');
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/favoritos/usuario/${userId}`);
        console.log('Response verificação:', response.status, response.ok);
        
        const data = await response.json();
        console.log('Dados recebidos:', data);
        
        if (data.status && data.favoritos) {
            console.log('Linhas favoritas encontradas:', data.favoritos.length);
            const linhaFavorita = data.favoritos.find(favorito => favorito.route_id === linhaId);
            console.log('Linha atual é favorita?', !!linhaFavorita);
            
            const estrela = document.querySelector('.icone-estrela');
            
            if (linhaFavorita) {
                estrela.src = '../assets/img/estrela-amarela.png';
                isFavorito = true;
                console.log('Estrela definida como amarela');
            } else {
                estrela.src = '../assets/img/estrela-cinza.png';
                isFavorito = false;
                console.log('Estrela definida como cinza');
            }
        } else {
            console.log('Nenhuma linha favorita encontrada ou status false');
        }
    } catch (error) {
        console.error('Erro ao verificar status de favorito:', error);
    }
}

function atualizarPontos(paradas, inverter = false) {
    // Esconde o loading
    document.getElementById('loading-pontos').style.display = 'none';
    
    const pontosRota = document.querySelector('.pontos-rota');
    pontosRota.innerHTML = '';
    
    const paradasOrdenadas = inverter ? [...paradas].reverse() : paradas;
    
    paradasOrdenadas.forEach((parada, index) => {
        const pontoDiv = document.createElement('div');
        pontoDiv.className = index === paradasOrdenadas.length - 1 ? 'ponto-linha ultimo-ponto' : 'ponto-linha';
        pontoDiv.innerHTML = `
            <div class="ponto-info">
                <div class="bolinha"></div>
                <p class="nome-ponto">${parada.stop_name}</p>
            </div>
        `;
        
        // Adiciona evento de clique no ponto
        pontoDiv.addEventListener('click', async () => {
            await toggleCardHorario(pontoDiv);
        });
        
        pontosRota.appendChild(pontoDiv);
    });
}

async function toggleCardHorario(pontoDiv) {
    // Remove card existente se houver
    const cardExistente = pontoDiv.querySelector('.card-horario');
    if (cardExistente) {
        cardExistente.remove();
        pontoDiv.classList.remove('ponto-selecionado');
        return;
    }
    
    // Remove outros cards abertos e classes de seleção
    document.querySelectorAll('.card-horario').forEach(card => card.remove());
    document.querySelectorAll('.ponto-selecionado').forEach(ponto => ponto.classList.remove('ponto-selecionado'));
    
    // Adiciona classe de seleção ao ponto atual
    pontoDiv.classList.add('ponto-selecionado');
    
    // Cria novo card de horário
    const cardHorario = document.createElement('div');
    cardHorario.className = 'card-horario';
    cardHorario.innerHTML = `
        <img src="../assets/img/estimativa-img.png" alt="Estimativa" class="estimativa-img">
        <span class="estimativa-tempo">Carregando...</span>
    `;
    
    pontoDiv.appendChild(cardHorario);
    
    // Busca estimativa real
    await buscarEstimativa(pontoDiv, cardHorario);
}

function formatarTempo(estimativa) {
    const match = estimativa.match(/(\d+)\s*minutos?/);
    if (match) {
        const minutos = parseInt(match[1]);
        if (minutos >= 60) {
            const horas = Math.floor(minutos / 60);
            const minutosRestantes = minutos % 60;
            if (minutosRestantes === 0) {
                return `${horas} ${horas === 1 ? 'hora' : 'horas'}`;
            } else {
                return `${horas} ${horas === 1 ? 'hora' : 'horas'} e ${minutosRestantes} ${minutosRestantes === 1 ? 'minuto' : 'minutos'}`;
            }
        }
    }
    return estimativa;
}

async function buscarEstimativa(pontoDiv, cardHorario) {
    try {
        const sentido = isVolta ? 'volta' : 'ida';
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/stop_times/${linhaId}/estimativa/${sentido}`);
        const data = await response.json();
        
        if (data.status && data.horario_paradas) {
            const nomePonto = pontoDiv.querySelector('.nome-ponto').textContent;
            const parada = data.horario_paradas.find(p => p.parada.stop_name === nomePonto);
            
            const estimativaTempo = cardHorario.querySelector('.estimativa-tempo');
            if (parada && parada.estimativa) {
                estimativaTempo.textContent = formatarTempo(parada.estimativa);
            } else {
                estimativaTempo.textContent = 'Sem previsão';
            }
        } else {
            cardHorario.querySelector('.estimativa-tempo').textContent = 'Erro na consulta';
        }
    } catch (error) {
        console.error('Erro ao buscar estimativa:', error);
        cardHorario.querySelector('.estimativa-tempo').textContent = 'Erro na consulta';
    }
}

async function carregarSentidoIda() {
    try {
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/sentidos/${linhaId}/ida`);
        const data = await response.json();
        
        if (data.status && data.trip_headsign) {
            // Esconde loading e mostra sentido
            document.getElementById('loading-sentido').style.display = 'none';
            document.getElementById('sentido').style.display = 'flex';
            document.getElementById('mudar-sentido').style.display = 'block';
            
            const sentidoTexto = document.querySelector('.sentido h4');
            sentidoTexto.textContent = data.trip_headsign;
            
            if (data.paradas) {
                atualizarPontos(data.paradas, false);
            }
        }
    } catch (error) {
        console.error('Erro ao carregar sentido ida:', error);
    }
}

async function mudarSentido() {
    // Mostra o loading dos pontos
    document.getElementById('loading-pontos').style.display = 'flex';
    document.querySelector('.pontos-rota').innerHTML = '';
    
    // Mostra loading do sentido
    document.getElementById('loading-sentido').style.display = 'flex';
    document.getElementById('sentido').style.display = 'none';
    document.getElementById('mudar-sentido').style.display = 'none';
    
    if (!isVolta) {
        // Tentando ir para volta
        try {
            const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/sentidos/${linhaId}/volta`);
            const data = await response.json();
            
            if (data.status && data.trip_headsign) {
                // Esconde loading e mostra sentido
                document.getElementById('loading-sentido').style.display = 'none';
                document.getElementById('sentido').style.display = 'flex';
                document.getElementById('mudar-sentido').style.display = 'block';
                
                const sentidoTexto = document.querySelector('.sentido h4');
                sentidoTexto.textContent = data.trip_headsign;
                
                if (data.paradas) {
                    atualizarPontos(data.paradas, false);
                }
                
                isVolta = true;
                return;
            }
        } catch (error) {
            console.log('Não há dados específicos de volta, usando ida invertida');
        }
        
        // Se não conseguiu dados de volta, usa ida invertida
        try {
            const responseIda = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/sentidos/${linhaId}/ida`);
            const dataIda = await responseIda.json();
            
            if (dataIda.status && dataIda.paradas) {
                // Esconde loading e mostra sentido
                document.getElementById('loading-sentido').style.display = 'none';
                document.getElementById('sentido').style.display = 'flex';
                document.getElementById('mudar-sentido').style.display = 'block';
                
                const sentidoTexto = document.querySelector('.sentido h4');
                sentidoTexto.textContent = 'Sentido Volta';
                atualizarPontos(dataIda.paradas, true); // Inverte os pontos
                isVolta = true;
            }
        } catch (errorIda) {
            console.error('Erro ao carregar dados da ida:', errorIda);
        }
    } else {
        // Voltando para ida
        document.getElementById('loading-pontos').style.display = 'flex';
        document.querySelector('.pontos-rota').innerHTML = '';
        
        // Mostra loading do sentido
        document.getElementById('loading-sentido').style.display = 'flex';
        document.getElementById('sentido').style.display = 'none';
        document.getElementById('mudar-sentido').style.display = 'none';
        try {
            const responseIda = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/sentidos/${linhaId}/ida`);
            const dataIda = await responseIda.json();
            
            if (dataIda.status && dataIda.paradas) {
                // Esconde loading e mostra sentido
                document.getElementById('loading-sentido').style.display = 'none';
                document.getElementById('sentido').style.display = 'flex';
                document.getElementById('mudar-sentido').style.display = 'block';
                
                const sentidoTexto = document.querySelector('.sentido h4');
                sentidoTexto.textContent = dataIda.trip_headsign;
                atualizarPontos(dataIda.paradas, false); // Ordem normal
                isVolta = false;
            }
        } catch (error) {
            console.error('Erro ao carregar dados da ida:', error);
        }
    }
}

async function toggleFavorito() {
    console.log('toggleFavorito chamada - isFavorito:', isFavorito, 'linhaId:', linhaId);
    const estrela = document.querySelector('.icone-estrela');
    
    try {
        if (isFavorito) {
            console.log('Removendo favorito...');
            const userId = localStorage.getItem('idUser');
            const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/favoritos/${userId}/${linhaId}`, {
                method: 'DELETE'
            });
            
            console.log('Response DELETE:', response.status, response.ok);
            
            if (response.ok) {
                estrela.src = '../assets/img/estrela-cinza.png';
                isFavorito = false;
                console.log('Favorito removido com sucesso');
            } else {
                console.log('Erro ao remover favorito:', await response.text());
            }
        } else {
            console.log('Adicionando favorito...');
            const userId = localStorage.getItem('idUser');
            const dadosEnvio = {
                id_usuario: parseInt(userId),
                route_id: linhaId
            };
            console.log('Dados enviados:', dadosEnvio);
            
            const response = await fetch('https://mobilizaapp.azurewebsites.net/v1/mobiliza/favoritos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(dadosEnvio)
            });
            
            console.log('Response POST:', response.status, response.ok);
            
            if (response.ok) {
                const responseData = await response.json();
                console.log('Resposta da API:', responseData);
                estrela.src = '../assets/img/estrela-amarela.png';
                isFavorito = true;
                console.log('Favorito adicionado com sucesso');
            } else {
                const errorText = await response.text();
                console.log('Erro ao adicionar favorito:', errorText);
            }
        }
    } catch (error) {
        console.error('Erro ao alterar favorito:', error);
    }
}

document.querySelector('.icone-estrela').addEventListener('click', toggleFavorito);
document.getElementById('mudar-sentido').addEventListener('click', mudarSentido);
document.getElementById('mudar-sentido').style.cursor = 'pointer';
document.querySelector('.icone-seta').addEventListener('click', () => {
    window.location.href = 'linhas.html';
});
document.querySelector('.botao-grade').addEventListener('click', () => {
    localStorage.setItem('sentidoAtual', isVolta ? 'volta' : 'ida');
    window.location.href = 'grade-horaria.html';
});
document.querySelector('.botao-fale').addEventListener('click', () => {
    window.location.href = 'bate-papo-linha.html';
});

// Gerencia a cor da estrela baseada na aba ativa
function atualizarEstrelaBaseadaAba() {
    const estrela = document.querySelector('.icone-estrela');
    const abaLinhasAtiva = document.querySelector('.item-menu-ativo .icone-linhas');
    
    if (abaLinhasAtiva && isFavorito) {
        estrela.src = '../assets/img/estrela-amarela.png';
    } else if (!abaLinhasAtiva) {
        estrela.src = '../assets/img/estrela-cinza.png';
    }
}

// Adiciona eventos aos itens do menu
document.querySelectorAll('.item-menu, .item-menu-ativo').forEach(item => {
    item.addEventListener('click', () => {
        setTimeout(atualizarEstrelaBaseadaAba, 100);
    });
});

carregarDadosLinha();
carregarSentidoIda();
verificarStatusFavorito();