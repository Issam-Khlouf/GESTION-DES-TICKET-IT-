const express = require('express');
const router = express.Router();
const controller = require('../controllers/collaboratorsController');

router.get('/', controller.getCollaborators);
router.post('/', controller.addCollaborator);
router.put('/:id', controller.updateCollaborator);
router.delete('/:id', controller.deleteCollaborator);

module.exports = router;
