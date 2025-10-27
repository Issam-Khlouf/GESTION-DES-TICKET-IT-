const WebSocket = require('ws');
const url = require('url');

class WebSocketController {
    constructor(server) {
        this.wss = new WebSocket.Server({ server });
        this.clients = new Map(); // Map pour stocker les connexions client
        this.setupWebSocket();
    }

    setupWebSocket() {
        this.wss.on('connection', (ws, req) => {
            const userId = this.getUserIdFromRequest(req);
            if (userId) {
                this.clients.set(userId, ws);

                ws.on('message', (message) => {
                    this.handleMessage(userId, message);
                });

                ws.on('close', () => {
                    this.clients.delete(userId);
                });
            }
        });
    }

    getUserIdFromRequest(req) {
        const parameters = url.parse(req.url, true);
        return parameters.query.userId;
    }

    handleMessage(userId, message) {
        try {
            const data = JSON.parse(message);
            switch (data.action) {
                case 'subscribe':
                    // Logique d'abonnement aux notifications d'un ticket
                    break;
                case 'unsubscribe':
                    // Logique de désabonnement
                    break;
            }
        } catch (error) {
            console.error('Erreur de traitement du message WebSocket:', error);
        }
    }

    // Envoyer une notification à un utilisateur spécifique
    sendNotification(userId, notification) {
        const client = this.clients.get(userId);
        if (client && client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(notification));
        }
    }

    // Envoyer une notification à tous les clients connectés
    broadcastNotification(notification) {
        this.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify(notification));
            }
        });
    }
}

module.exports = WebSocketController; 