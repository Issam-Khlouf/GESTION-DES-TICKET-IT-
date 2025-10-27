const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    try {
        // Récupérer le token du header Authorization
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: "Token d'authentification manquant" });
        }

        const token = authHeader.split(' ')[1];
        
        // Vérifier le token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'votre_secret_jwt');
        
        // Ajouter les informations de l'utilisateur à la requête
        req.user = decoded;
        
        next();
    } catch (error) {
        console.error('Erreur d\'authentification:', error);
        res.status(401).json({ error: "Token d'authentification invalide" });
    }
};

module.exports = authMiddleware; 