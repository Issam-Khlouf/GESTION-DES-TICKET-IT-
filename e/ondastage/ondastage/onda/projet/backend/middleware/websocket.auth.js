const jwt = require('jsonwebtoken');

function websocketAuth(info, done) {
  console.log('Tentative de connexion WebSocket');
  
  try {
    // Vérifier que info et info.req existent
    if (!info || !info.req) {
      console.error('Info ou info.req manquant dans la requête WebSocket');
      return done(false, 401, 'Non autorisé');
    }

    // Extraire le token de l'URL
    const url = new URL(info.req.url, 'ws://localhost:5003');
    const token = url.searchParams.get('token');
    
    console.log('Token extrait de l\'URL:', token ? 'Présent' : 'Manquant');

    if (!token) {
      console.error('Token manquant dans la requête WebSocket');
      return done(false, 401, 'Token manquant');
    }

    // Vérifier le token
    jwt.verify(token, process.env.JWT_SECRET || 'votre_secret_jwt', (err, decoded) => {
      if (err) {
        console.error('Erreur de vérification du token:', err.message);
        return done(false, 401, 'Token invalide');
      }

      // Stocker l'ID de l'utilisateur dans la requête
      info.req.userId = decoded.id;
      console.log('Authentification WebSocket réussie pour l\'utilisateur:', decoded.id);
      
      return done(true);
    });
  } catch (error) {
    console.error('Erreur lors de l\'authentification WebSocket:', error);
    return done(false, 500, 'Erreur serveur');
  }
}

module.exports = websocketAuth; 