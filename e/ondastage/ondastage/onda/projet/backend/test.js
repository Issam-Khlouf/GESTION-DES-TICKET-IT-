const express = require('express');
const app = express();
const PORT = 5003;

app.get('/ping', (req, res) => {
  res.send('✅ Le serveur Express fonctionne !');
});

app.listen(PORT, () => {
  console.log(`🟢 Serveur de test lancé sur http://localhost:${PORT}`);
});
