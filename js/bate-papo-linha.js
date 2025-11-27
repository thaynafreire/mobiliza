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

async function carregarFotoPerfilUsuario(cardMsg, usuarioId) {
    const defaultImage = "https://i.pinimg.com/736x/2c/47/d5/2c47d5dd5b532f83bb55c4cd6f5bd1ef.jpg";
    
    try {
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/usuario/${usuarioId}`);
        const data = await response.json();
        
        if (data.status && data.usuario && data.usuario.length > 0) {
            const user = data.usuario[0];
            const fotoImg = cardMsg.querySelector('.foto-perfil-user img');
            
            if (user.foto && user.foto !== "foto maneira.png") {
                fotoImg.src = user.foto;
                fotoImg.onerror = () => fotoImg.src = defaultImage;
            }
        }
    } catch (error) {
        console.error('Erro ao carregar foto de perfil do usuário:', usuarioId, error);
    }
}

async function carregarDadosLinha() {
    try {
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/linhas/inteligente/${encodeURIComponent(linhaId)}`);
        const data = await response.json();
        
        if (data.status && data.linha && data.linha.length > 0) {
            const linha = data.linha[0];
            atualizarCardOnibus(linha);
            atualizarNomeLinha(linha);
        }
    } catch (error) {
        console.error('Erro ao carregar dados da linha:', error);
    }
}

function atualizarCardOnibus(linha) {
    // Esconde loading e mostra info da linha
    document.getElementById('loading-linha').style.display = 'none';
    document.getElementById('info-linha').style.display = 'flex';
    
    const cardOnibus = document.querySelector('.card-onibus');
    const numeroOnibus = cardOnibus.querySelector('.numero-onibus');
    
    numeroOnibus.textContent = linha.route_id;
    cardOnibus.style.borderBottomColor = `#${linha.route_color}`;
}

function atualizarNomeLinha(linha) {
    const nomeLinha = document.querySelector('.nome-linha');
    nomeLinha.textContent = linha.route_long_name;
}

async function carregarMensagens() {
    console.log('Carregando mensagens para linha:', linhaId);
    try {
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/chat_linhas/all/${linhaId}`);
        const data = await response.json();
        
        console.log('Resposta da API de mensagens:', data);
        
        // Esconde loading
        document.getElementById('loading-mensagens').style.display = 'none';
        
        if (data.status && data.usuario && data.usuario.length > 0) {
            document.getElementById('sem-mensagens').style.display = 'none';
            exibirMensagens(data.usuario);
        } else {
            document.getElementById('sem-mensagens').style.display = 'block';
            console.log('Nenhuma mensagem encontrada ou erro na API');
        }
    } catch (error) {
        console.error('Erro ao carregar mensagens:', error);
        document.getElementById('loading-mensagens').style.display = 'none';
        document.getElementById('sem-mensagens').style.display = 'block';
    }
}

function exibirMensagens(mensagens) {
    console.log('Exibindo mensagens:', mensagens);
    const containerMensagens = document.getElementById('container-mensagens');
    const userId = parseInt(localStorage.getItem('idUser')) || 1;
    
    // Limpa container
    containerMensagens.innerHTML = '';
    
    // Inverte a ordem para mostrar mensagens mais recentes embaixo
    const mensagensOrdenadas = mensagens.sort((a, b) => new Date(a.data_envio) - new Date(b.data_envio));
    
    mensagensOrdenadas.forEach(msg => {
        const usuario = msg.usuario[0]; // Pega o primeiro usuário do array
        const isUsuarioAtual = usuario.id === userId;
        const cardClass = isUsuarioAtual ? 'card-msg-usuario' : 'card-msg-outro-usuario';
        
        console.log(`Mensagem de ${usuario.id}: ${msg.conteudo} - Classe: ${cardClass} - É usuário atual: ${isUsuarioAtual}`);
        console.log('Dados do usuário:', usuario);
        console.log('Username:', usuario.username);
        
        const cardMsg = document.createElement('div');
        cardMsg.className = cardClass;
        cardMsg.innerHTML = `
            <div class="topo-msg">
                <div class="foto-perfil-user">
                    <img src="https://i.pinimg.com/736x/2c/47/d5/2c47d5dd5b532f83bb55c4cd6f5bd1ef.jpg" alt="Foto perfil">
                </div>
                <p>${usuario.username || usuario.nome || 'Usuário'}</p>
            </div>
            <div class="conteudo-msg">
                <p>${msg.conteudo}</p>
            </div>
            <div class="horario-msg">
                <p>${formatarHorario(msg.data_envio)}</p>
            </div>
        `;
        
        // Carrega foto de perfil do usuário
        carregarFotoPerfilUsuario(cardMsg, usuario.id);
        
        // Adiciona ao container de mensagens
        containerMensagens.appendChild(cardMsg);
    });
    
    // Rola para o final do chat
    const batePapo = document.querySelector('.bate-papo');
    batePapo.scrollTop = batePapo.scrollHeight;
}

function formatarHorario(dataString) {
    const data = new Date(dataString);
    return data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

async function enviarMensagem() {
    const campoMsg = document.getElementById('campo-msg');
    const conteudo = campoMsg.value.trim();
    
    if (!conteudo) return;
    
    const userId = parseInt(localStorage.getItem('idUser')) || 1;
    
    try {
        const response = await fetch('https://mobilizaapp.azurewebsites.net/v1/mobiliza/chat_linhas', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                route_id: linhaId,
                id_usuario: userId,
                conteudo: conteudo
            })
        });
        
        if (response.ok) {
            campoMsg.value = '';
            carregarMensagens(); // Recarrega as mensagens após enviar
        } else {
            console.error('Erro ao enviar mensagem');
        }
    } catch (error) {
        console.error('Erro ao enviar mensagem:', error);
    }
}

document.querySelector('.botao-enviar').addEventListener('click', enviarMensagem);
document.getElementById('campo-msg').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        enviarMensagem();
    }
});

document.querySelector('.icone-seta').addEventListener('click', () => {
    window.location.href = 'linha-selecionada.html';
});

carregarDadosLinha();
carregarMensagens();
