const express = require('express');
const multer = require('multer');
const { execFile } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.static('public'));

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

const isWindows = os.platform() === 'win32';
const binaryName = isWindows ? 'huffman.exe' : 'huffman';
const binaryPath = path.resolve(__dirname, '../c_backend', binaryName);

app.post('/process', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    const mode = req.body.mode;
    if (mode !== 'compress' && mode !== 'decompress') {
        return res.status(400).json({ error: 'Invalid mode' });
    }

    const inputPath = req.file.path;
    let outputPath = '';
    let finalFilename = '';

    if (mode === 'compress') {
        outputPath = inputPath + '.huf';
        finalFilename = req.file.originalname + '.huf';
    } else {
        if (req.file.originalname.endsWith('.huf')) {
            finalFilename = req.file.originalname.slice(0, -4);
        } else {
            finalFilename = req.file.originalname + '.out';
        }
        outputPath = inputPath + '.out';
    }

    execFile(binaryPath, [mode, inputPath, outputPath], (error, stdout, stderr) => {
        if (error) {
            console.error('Execution error:', error);
            fs.unlink(inputPath, () => {});
            return res.status(500).json({ error: 'Failed to process file. Ensure C backend is compiled and available at ' + binaryPath });
        }

        const statsIn = fs.statSync(inputPath);
        const statsOut = fs.statSync(outputPath);
        
        let ratio = 0;
        if (mode === 'compress' && statsIn.size > 0) {
            ratio = ((1 - (statsOut.size / statsIn.size)) * 100).toFixed(2);
        } else if (mode === 'decompress' && statsOut.size > 0) {
            ratio = ((1 - (statsIn.size / statsOut.size)) * 100).toFixed(2);
        }

        res.json({
            originalSize: statsIn.size,
            processedSize: statsOut.size,
            ratio: ratio,
            downloadUrl: `/download?file=${encodeURIComponent(path.basename(outputPath))}&name=${encodeURIComponent(finalFilename)}`
        });

        fs.unlink(inputPath, () => {});
    });
});

app.get('/download', (req, res) => {
    const fileName = req.query.file;
    const downloadName = req.query.name;
    const filePath = path.join(uploadDir, fileName);

    if (fs.existsSync(filePath)) {
        res.download(filePath, downloadName, (err) => {
            if (!err) {
                fs.unlink(filePath, () => {});
            }
        });
    } else {
        res.status(404).send('File not found');
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
