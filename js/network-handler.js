// Gerenciador de rede e tratamento de erros
class NetworkHandler {
    static async fetchWithTimeout(url, options = {}, timeout = 10000) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);
        
        try {
            const response = await fetch(url, {
                ...options,
                signal: controller.signal
            });
            clearTimeout(timeoutId);
            return response;
        } catch (error) {
            clearTimeout(timeoutId);
            throw error;
        }
    }

    static async safeRequest(url, options = {}) {
        try {
            if (!navigator.onLine) {
                throw new Error('OFFLINE');
            }

            const response = await this.fetchWithTimeout(url, options);
            
            if (!response.ok) {
                throw new Error(`HTTP_${response.status}`);
            }

            return await response.json();
        } catch (error) {
            return this.handleError(error);
        }
    }

    static handleError(error) {
        if (error.name === 'AbortError') {
            return { error: 'TIMEOUT', message: 'Tempo limite excedido. Tente novamente.' };
        }
        
        if (error.message === 'OFFLINE') {
            return { error: 'OFFLINE', message: 'Sem conexão com a internet.' };
        }
        
        if (error.message.startsWith('HTTP_')) {
            return { error: 'HTTP_ERROR', message: 'Erro do servidor. Tente novamente mais tarde.' };
        }
        
        return { error: 'NETWORK_ERROR', message: 'Erro de conexão. Tente novamente.' };
    }

    static showError(message) {
        if (typeof Toastify !== 'undefined') {
            Toastify({
                text: message,
                duration: 4000,
                gravity: "top",
                position: "right",
                style: { background: "#f44336" }
            }).showToast();
        } else {
            alert(message);
        }
    }
}

// Monitor de conexão
class ConnectionMonitor {
    static init() {
        window.addEventListener('online', () => {
            NetworkHandler.showError('Conexão restaurada!');
        });
        
        window.addEventListener('offline', () => {
            NetworkHandler.showError('Sem conexão com a internet.');
        });
    }
}

ConnectionMonitor.init();