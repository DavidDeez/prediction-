import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// The parent directory is where the markdown files are located
const DATA_DIR = path.join(__dirname, '..');

// Endpoint to list markdown files
app.get('/api/files', async (req, res) => {
  try {
    const files = await fs.readdir(DATA_DIR);
    const mdFiles = files.filter(f => f.endsWith('.md') && !f.startsWith('.'));
    res.json(mdFiles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoint to read a specific file
app.get('/api/files/:filename', async (req, res) => {
  try {
    const filename = req.params.filename;
    // Basic security check to prevent directory traversal
    if (filename.includes('/') || filename.includes('\\')) {
      return res.status(400).json({ error: 'Invalid filename' });
    }
    const content = await fs.readFile(path.join(DATA_DIR, filename), 'utf8');
    res.json({ content });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoint to save a file
app.post('/api/files/:filename', async (req, res) => {
  try {
    const filename = req.params.filename;
    if (filename.includes('/') || filename.includes('\\')) {
      return res.status(400).json({ error: 'Invalid filename' });
    }
    const { content } = req.body;
    await fs.writeFile(path.join(DATA_DIR, filename), content, 'utf8');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
