const router = require('express').Router();
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  uploadFile, createNote, getFiles, getFile, deleteFile, reanalyze,
} = require('../controllers/fileController');

router.use(auth);

router.post('/upload', (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message });
    next();
  });
}, uploadFile);

router.post('/note', createNote);
router.get('/', getFiles);
router.post('/:id/reanalyze', reanalyze);
router.get('/:id', getFile);
router.delete('/:id', deleteFile);

module.exports = router;