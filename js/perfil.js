async function uploadImageToAzure(uploadParams) {
    console.log('Iniciando upload para Azure:', uploadParams);
    
    const { file, storageAccount, sasToken, containerName } = uploadParams;
    const blobName = `${Date.now()}-${file.name}`;
    const baseUrl = `https://${storageAccount}.blob.core.windows.net/${containerName}/${blobName}`;
    const uploadUrl = `${baseUrl}?${sasToken}`;
    
    console.log('URL de upload:', uploadUrl);
    console.log('Arquivo:', { name: file.name, size: file.size, type: file.type });

    const options = {
        method: "PUT",
        headers: {
            "x-ms-blob-type": "BlockBlob",
            "Content-Type": file.type || "application/octet-stream",
        },
        body: file,
    };

    try {
        const response = await fetch(uploadUrl, options);
        console.log('Resposta do Azure:', response.status, response.statusText);

        if (response.ok) {
            console.log('Upload bem-sucedido. URL da imagem:', baseUrl);
            return baseUrl;
        } else {
            console.error("Erro ao enviar imagem:", response.status, response.statusText);
            return null;
        }
    } catch (error) {
        console.error('Erro na requisição:', error);
        return null;
    }
}

async function updateUserPhoto(photoUrl) {
    const userId = localStorage.getItem('idUser');
    console.log('Atualizando foto do usuário:', { userId, photoUrl });
    
    try {
        const getUserResponse = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/usuario/${userId}`);
        const userData = await getUserResponse.json();
        
        if (!userData.status || !userData.usuario || userData.usuario.length === 0) {
            console.error('Usuário não encontrado');
            return false;
        }
        
        const currentUser = userData.usuario[0];
        console.log('Dados atuais do usuário:', currentUser);
        
        const updateData = {
            id: parseInt(userId),
            foto: photoUrl,
            nome: currentUser.nome,
            username: currentUser.username,
            email: currentUser.email,
            senha: currentUser.senha
        };
        
        console.log('Dados para atualização:', updateData);
        
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/usuario/${userId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updateData)
        });
        
        console.log('Resposta da atualização:', response.status, response.statusText);
        
        if (response.ok) {
            const data = await response.json();
            console.log('Dados da resposta:', data);
        } else {
            const errorText = await response.text();
            console.error('Erro detalhado:', errorText);
        }
        
        return response.ok;
    } catch (error) {
        console.error('Erro ao atualizar foto do usuário:', error);
        return false;
    }
}

async function handlePhotoUpload(file) {
    console.log('Iniciando processo de upload da foto:', file);
    
    const uploadParams = {
        file: file,
        storageAccount: 'mobilizaupload',
        containerName: 'fotoperfiluser',
        sasToken: 'sp=racwl&st=2025-11-13T14:26:14Z&se=2025-11-13T22:41:14Z&sv=2024-11-04&sr=c&sig=ywYmYsqMTPSnQdcSMdNKxvKM0waqPSWNOl3ieNYo9%2FI%3D',
    };

    try {
        const photoUrl = await uploadImageToAzure(uploadParams);
        console.log('Resultado do upload:', photoUrl);
        
        if (photoUrl) {
            const success = await updateUserPhoto(photoUrl);
            console.log('Resultado da atualização:', success);
            
            if (success) {
                const fotoPerfil = document.querySelector('.foto-perfil img');
                fotoPerfil.src = photoUrl;
                console.log('Foto atualizada na interface');
                alert('Foto atualizada com sucesso!');
            } else {
                console.error('Falha ao salvar no banco de dados');
                alert('Erro ao salvar foto no perfil.');
            }
        } else {
            console.error('Falha no upload para Azure');
            alert('Erro ao fazer upload da imagem.');
        }
    } catch (error) {
        console.error('Erro geral no processo:', error);
        alert('Erro inesperado: ' + error.message);
    }
}

async function loadUserProfile() {
    const userId = localStorage.getItem('idUser');
    const defaultImage = "https://i.pinimg.com/736x/2c/47/d5/2c47d5dd5b532f83bb55c4cd6f5bd1ef.jpg";
    
    if (!userId) {
        console.log('ID do usuário não encontrado no localStorage');
        return;
    }
    
    try {
        const response = await fetch(`https://mobilizaapp.azurewebsites.net/v1/mobiliza/usuario/${userId}`);
        const data = await response.json();
        
        if (data.status && data.usuario && data.usuario.length > 0) {
            const user = data.usuario[0];
            
            const fotoPerfil = document.querySelector('.foto-perfil img');
            fotoPerfil.src = user.foto && user.foto !== "foto maneira.png" ? user.foto : defaultImage;
            fotoPerfil.onerror = () => fotoPerfil.src = defaultImage;
            
            const username = document.querySelector('.username');
            username.textContent = user.username || 'Username';
            
        } else {
            console.log('Dados do usuário não encontrados');
        }
    } catch (error) {
        console.error('Erro ao carregar perfil do usuário:', error);
    }
}

function logout() {
    localStorage.removeItem('idUser');
    window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM carregado, inicializando perfil');
    loadUserProfile();
    
    const logoutButton = document.querySelector('.logout');
    logoutButton.addEventListener('click', logout);
    
    const btnAtualizarFoto = document.getElementById('btn-atualizar-foto');
    const inputFoto = document.getElementById('input-foto');
    
    console.log('Elementos encontrados:', { btnAtualizarFoto, inputFoto });
    
    if (btnAtualizarFoto && inputFoto) {
        btnAtualizarFoto.addEventListener('click', () => {
            console.log('Botão de atualizar foto clicado');
            inputFoto.click();
        });
        
        inputFoto.addEventListener('change', (event) => {
            console.log('Arquivo selecionado:', event.target.files);
            const file = event.target.files[0];
            if (file) {
                console.log('Arquivo válido, iniciando upload');
                handlePhotoUpload(file);
            } else {
                console.log('Nenhum arquivo selecionado');
            }
        });
    } else {
        console.error('Elementos não encontrados no DOM');
    }
});