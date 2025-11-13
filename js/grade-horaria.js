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

async function carregarSentido() {
    try {
        const sentidoSalvo = localStorage.getItem('sentidoAtual') || 'ida';
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/sentidos/${linhaId}/${sentidoSalvo}`);
        const data = await response.json();
        
        if (data.status && data.trip_headsign) {
            const sentidoTexto = document.querySelector('.sentido h4');
            sentidoTexto.textContent = data.trip_headsign;
        }
    } catch (error) {
        console.error('Erro ao carregar sentido:', error);
    }
}

async function carregarGradeHoraria() {
    mostrarCarregando();
    
    try {
        const sentidoSalvo = localStorage.getItem('sentidoAtual') || 'ida';
        
        if (sentidoSalvo === 'volta') {
            // Tenta volta primeiro
            const tripIdVolta = `${linhaId}-1`;
            console.log('Tentando carregar volta:', tripIdVolta);
            
            try {
                const responseVolta = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/frequencias/${tripIdVolta}`);
                const dataVolta = await responseVolta.json();
                
                if (dataVolta.status) {
                    let horarios = dataVolta.start_time || dataVolta.horarios || dataVolta.frequencia || dataVolta.headway_secs || dataVolta.times || [];
                    if (horarios && horarios.length > 0) {
                        console.log('Horários de volta encontrados');
                        atualizarCardsHorario(horarios);
                        return;
                    }
                }
            } catch (errorVolta) {
                console.log('Erro ao carregar volta, tentando ida:', errorVolta);
            }
            
            // Se volta falhou, usa ida
            console.log('Volta não disponível, usando ida');
        }
        
        // Carrega ida (padrão ou fallback)
        const tripIdIda = `${linhaId}-0`;
        console.log('Carregando ida:', tripIdIda);
        
        const responseIda = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/frequencias/${tripIdIda}`);
        const dataIda = await responseIda.json();
        
        if (dataIda.status) {
            let horarios = dataIda.start_time || dataIda.horarios || dataIda.frequencia || dataIda.headway_secs || dataIda.times || [];
            if (horarios && horarios.length > 0) {
                atualizarCardsHorario(horarios);
            } else {
                atualizarCardsHorario([]);
            }
        } else {
            atualizarCardsHorario([]);
        }
    } catch (error) {
        console.error('Erro ao carregar grade horária:', error);
        atualizarCardsHorario([]);
    }
}

function atualizarCardsHorario(horarios) {
    console.log('=== atualizarCardsHorario ===');
    console.log('Horários recebidos:', horarios);
    console.log('Tipo dos horários:', typeof horarios);
    console.log('Array.isArray(horarios):', Array.isArray(horarios));
    console.log('horarios.length:', horarios ? horarios.length : 'undefined');
    
    const cardsContainer = document.querySelector('.cards-grade-horaria');
    console.log('Container encontrado:', cardsContainer);
    
    cardsContainer.innerHTML = '';
    
    if (!horarios || horarios.length === 0) {
        console.log('Nenhum horário válido - mostrando "Sem horários"');
        const cardDiv = document.createElement('div');
        cardDiv.className = 'card-grade-horaria';
        cardDiv.innerHTML = `<p>Sem horários</p>`;
        cardsContainer.appendChild(cardDiv);
        return;
    }
    
    console.log('Criando cards para', horarios.length, 'horários');
    horarios.forEach((horario, index) => {
        console.log(`Horário ${index}:`, horario);
        
        // Extrai o tempo do objeto
        let tempo;
        if (typeof horario === 'object') {
            tempo = horario.start_time || horario.time || horario.horario || horario.frequencia || JSON.stringify(horario);
        } else {
            tempo = horario;
        }
        
        console.log(`Tempo extraido ${index}:`, tempo);
        
        const cardDiv = document.createElement('div');
        cardDiv.className = 'card-grade-horaria';
        cardDiv.innerHTML = `<p>${tempo}</p>`;
        cardsContainer.appendChild(cardDiv);
    });
    console.log('Cards criados com sucesso');
}

function mostrarCarregando() {
    const cardsContainer = document.querySelector('.cards-grade-horaria');
    cardsContainer.innerHTML = '';
    
    const cardDiv = document.createElement('div');
    cardDiv.className = 'card-grade-horaria';
    cardDiv.innerHTML = `<p>Carregando...</p>`;
    cardsContainer.appendChild(cardDiv);
}

let isFavorito = false;

function atualizarCardOnibus(linha) {
    const cardOnibus = document.querySelector('.card-onibus');
    const numeroOnibus = cardOnibus.querySelector('.numero-onibus');
    
    numeroOnibus.textContent = linha.route_id;
    cardOnibus.style.borderBottomColor = `#${linha.route_color}`;
}

async function verificarStatusFavorito() {
    try {
        const userId = localStorage.getItem('idUser');
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/favoritos/usuario/${userId}`);
        
        const data = await response.json();
        
        if (data.status && data.favoritos) {
            const linhaFavorita = data.favoritos.find(favorito => favorito.route_id === linhaId);
            const estrela = document.querySelector('.icone-estrela');
            
            if (linhaFavorita) {
                estrela.src = '../assets/img/estrela-amarela.png';
                isFavorito = true;
            } else {
                estrela.src = '../assets/img/estrela-cinza.png';
                isFavorito = false;
            }
        }
    } catch (error) {
        console.error('Erro ao verificar status de favorito:', error);
    }
}

async function toggleFavorito() {
    const estrela = document.querySelector('.icone-estrela');
    
    try {
        if (isFavorito) {
            const userId = localStorage.getItem('idUser');
            const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/favoritos/${userId}/${linhaId}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                estrela.src = '../assets/img/estrela-cinza.png';
                isFavorito = false;
            }
        } else {
            const userId = localStorage.getItem('idUser');
            const response = await fetch('https://mobilizaapp.azurewebsites.net/v1/mobiliza/favoritos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id_usuario: parseInt(userId),
                    route_id: linhaId
                })
            });
            
            if (response.ok) {
                estrela.src = '../assets/img/estrela-amarela.png';
                isFavorito = true;
            }
        }
    } catch (error) {
        console.error('Erro ao alterar favorito:', error);
    }
}

document.querySelector('.icone-seta').addEventListener('click', () => {
    window.location.href = 'linha-selecionada.html';
});
document.querySelector('.icone-estrela').addEventListener('click', toggleFavorito);

console.log('=== INICIANDO CARREGAMENTO ===');
console.log('linhaId do localStorage:', linhaId);

carregarDadosLinha();
carregarSentido();
carregarGradeHoraria();
verificarStatusFavorito();