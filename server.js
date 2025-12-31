/**
 * Image Tools Website - Express Server
 * Handles file uploads, image processing, and serves static files
 */

const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const convert = require('heic-convert');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Create upload and converted directories if they don't exist
const uploadDir = path.join(__dirname, 'uploads');
const convertedDir = path.join(__dirname, 'converted');

[uploadDir, convertedDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter - only allow image files
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp|heic|heif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype) || file.mimetype === 'image/heic' || file.mimetype === 'image/heif';

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only JPG, PNG, WebP, and HEIC images are allowed!'));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: fileFilter
});

// Auto-delete files after 10 minutes
const fileCleanup = new Map();

function scheduleFileDeletion(filePath, delay = 10 * 60 * 1000) {
  const timeoutId = setTimeout(() => {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      fileCleanup.delete(filePath);
    }
  }, delay);
  
  fileCleanup.set(filePath, timeoutId);
}

// ============================================
// ROUTES
// ============================================

// Home page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Tool pages
app.get('/jpg-to-png', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'jpg-to-png.html'));
});

app.get('/png-to-jpg', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'png-to-jpg.html'));
});

app.get('/image-compressor', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'image-compressor.html'));
});

app.get('/image-resizer', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'image-resizer.html'));
});

app.get('/jpg-to-webp', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'jpg-to-webp.html'));
});

app.get('/jpg-to-svg', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'jpg-to-svg.html'));
});

app.get('/png-to-svg', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'png-to-svg.html'));
});

app.get('/webp-to-png', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'webp-to-png.html'));
});

app.get('/heic-to-jpg', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'heic-to-jpg.html'));
});

app.get('/jpg-to-heic', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'jpg-to-heic.html'));
});

// Legal pages
app.get('/about', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'about.html'));
});

app.get('/privacy-policy', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'privacy-policy.html'));
});

app.get('/terms-and-conditions', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'terms-and-conditions.html'));
});

app.get('/contact', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'contact.html'));
});

// ============================================
// API ENDPOINTS
// ============================================

// JPG to PNG Converter
app.post('/api/jpg-to-png', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const inputPath = req.file.path;
    const outputFilename = req.file.filename.replace(path.extname(req.file.filename), '.png');
    const outputPath = path.join(convertedDir, outputFilename);

    await sharp(inputPath)
      .png()
      .toFile(outputPath);

    // Schedule deletion
    scheduleFileDeletion(inputPath);
    scheduleFileDeletion(outputPath);

    res.json({
      success: true,
      downloadUrl: `/api/download/${outputFilename}`,
      filename: outputFilename
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Conversion failed: ' + error.message });
  }
});

// PNG to JPG Converter
app.post('/api/png-to-jpg', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const inputPath = req.file.path;
    const outputFilename = req.file.filename.replace(path.extname(req.file.filename), '.jpg');
    const outputPath = path.join(convertedDir, outputFilename);

    await sharp(inputPath)
      .jpeg({ quality: 90 })
      .toFile(outputPath);

    scheduleFileDeletion(inputPath);
    scheduleFileDeletion(outputPath);

    res.json({
      success: true,
      downloadUrl: `/api/download/${outputFilename}`,
      filename: outputFilename
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Conversion failed: ' + error.message });
  }
});

// Image Compressor
app.post('/api/compress', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const inputPath = req.file.path;
    const quality = parseInt(req.body.quality) || 80;
    const ext = path.extname(req.file.originalname).toLowerCase();
    const outputFilename = req.file.filename;
    const outputPath = path.join(convertedDir, outputFilename);

    let sharpInstance = sharp(inputPath);

    if (ext === '.jpg' || ext === '.jpeg') {
      await sharpInstance.jpeg({ quality }).toFile(outputPath);
    } else if (ext === '.png') {
      await sharpInstance.png({ quality, compressionLevel: 9 }).toFile(outputPath);
    } else if (ext === '.webp') {
      await sharpInstance.webp({ quality }).toFile(outputPath);
    } else {
      throw new Error('Unsupported format');
    }

    const originalSize = fs.statSync(inputPath).size;
    const compressedSize = fs.statSync(outputPath).size;
    const savings = ((originalSize - compressedSize) / originalSize * 100).toFixed(1);

    scheduleFileDeletion(inputPath);
    scheduleFileDeletion(outputPath);

    res.json({
      success: true,
      downloadUrl: `/api/download/${outputFilename}`,
      filename: outputFilename,
      originalSize,
      compressedSize,
      savings
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Compression failed: ' + error.message });
  }
});

// Image Resizer
app.post('/api/resize', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const inputPath = req.file.path;
    const width = parseInt(req.body.width);
    const height = parseInt(req.body.height);
    const maintainAspectRatio = req.body.maintainAspectRatio === 'true';

    if (!width || !height) {
      return res.status(400).json({ error: 'Width and height are required' });
    }

    const ext = path.extname(req.file.originalname).toLowerCase();
    const outputFilename = req.file.filename;
    const outputPath = path.join(convertedDir, outputFilename);

    let sharpInstance = sharp(inputPath);

    if (maintainAspectRatio) {
      sharpInstance = sharpInstance.resize(width, height, {
        fit: 'inside',
        withoutEnlargement: true
      });
    } else {
      sharpInstance = sharpInstance.resize(width, height);
    }

    if (ext === '.jpg' || ext === '.jpeg') {
      await sharpInstance.jpeg({ quality: 90 }).toFile(outputPath);
    } else if (ext === '.png') {
      await sharpInstance.png().toFile(outputPath);
    } else if (ext === '.webp') {
      await sharpInstance.webp({ quality: 90 }).toFile(outputPath);
    } else {
      throw new Error('Unsupported format');
    }

    scheduleFileDeletion(inputPath);
    scheduleFileDeletion(outputPath);

    res.json({
      success: true,
      downloadUrl: `/api/download/${outputFilename}`,
      filename: outputFilename
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Resize failed: ' + error.message });
  }
});

// JPG to WebP Converter
app.post('/api/jpg-to-webp', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const inputPath = req.file.path;
    const outputFilename = req.file.filename.replace(path.extname(req.file.filename), '.webp');
    const outputPath = path.join(convertedDir, outputFilename);

    await sharp(inputPath)
      .webp({ quality: 90 })
      .toFile(outputPath);

    scheduleFileDeletion(inputPath);
    scheduleFileDeletion(outputPath);

    res.json({
      success: true,
      downloadUrl: `/api/download/${outputFilename}`,
      filename: outputFilename
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Conversion failed: ' + error.message });
  }
});

// JPG to SVG Converter
app.post('/api/jpg-to-svg', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const inputPath = req.file.path;
    const outputFilename = req.file.filename.replace(path.extname(req.file.filename), '.svg');
    const outputPath = path.join(convertedDir, outputFilename);

    // Convert to PNG first, then embed in SVG
    const metadata = await sharp(inputPath).metadata();
    const pngBuffer = await sharp(inputPath).png().toBuffer();
    const base64Image = pngBuffer.toString('base64');
    
    // Create rasterized SVG (embedding PNG in SVG)
    const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${metadata.width}" height="${metadata.height}">
  <image x="0" y="0" width="100%" height="100%" xlink:href="data:image/png;base64,${base64Image}"/>
</svg>`;

    fs.writeFileSync(outputPath, svgContent);

    scheduleFileDeletion(inputPath);
    scheduleFileDeletion(outputPath);

    res.json({
      success: true,
      downloadUrl: `/api/download/${outputFilename}`,
      filename: outputFilename
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Conversion failed: ' + error.message });
  }
});

// PNG to SVG Converter
app.post('/api/png-to-svg', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const inputPath = req.file.path;
    const outputFilename = req.file.filename.replace(path.extname(req.file.filename), '.svg');
    const outputPath = path.join(convertedDir, outputFilename);

    // Get image metadata
    const metadata = await sharp(inputPath).metadata();
    const pngBuffer = await sharp(inputPath).png().toBuffer();
    const base64Image = pngBuffer.toString('base64');
    
    // Create rasterized SVG (embedding PNG in SVG)
    const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${metadata.width}" height="${metadata.height}">
  <image x="0" y="0" width="100%" height="100%" xlink:href="data:image/png;base64,${base64Image}"/>
</svg>`;

    fs.writeFileSync(outputPath, svgContent);

    scheduleFileDeletion(inputPath);
    scheduleFileDeletion(outputPath);

    res.json({
      success: true,
      downloadUrl: `/api/download/${outputFilename}`,
      filename: outputFilename
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Conversion failed: ' + error.message });
  }
});

// WebP to PNG Converter
app.post('/api/webp-to-png', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const inputPath = req.file.path;
    const outputFilename = req.file.filename.replace(path.extname(req.file.filename), '.png');
    const outputPath = path.join(convertedDir, outputFilename);

    await sharp(inputPath)
      .png()
      .toFile(outputPath);

    scheduleFileDeletion(inputPath);
    scheduleFileDeletion(outputPath);

    res.json({
      success: true,
      downloadUrl: `/api/download/${outputFilename}`,
      filename: outputFilename
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Conversion failed: ' + error.message });
  }
});

// HEIC to JPG Converter
app.post('/api/heic-to-jpg', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const inputPath = req.file.path;
    const outputFilename = req.file.filename.replace(path.extname(req.file.filename), '.jpg');
    const outputPath = path.join(convertedDir, outputFilename);

    // Read HEIC file
    const inputBuffer = fs.readFileSync(inputPath);
    
    // Convert HEIC to JPEG
    const outputBuffer = await convert({
      buffer: inputBuffer,
      format: 'JPEG',
      quality: 0.9
    });

    // Write output file
    fs.writeFileSync(outputPath, outputBuffer);

    scheduleFileDeletion(inputPath);
    scheduleFileDeletion(outputPath);

    res.json({
      success: true,
      downloadUrl: `/api/download/${outputFilename}`,
      filename: outputFilename
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Conversion failed: ' + error.message });
  }
});

// JPG to HEIC Converter
app.post('/api/jpg-to-heic', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const inputPath = req.file.path;
    const outputFilename = req.file.filename.replace(path.extname(req.file.filename), '.heic');
    const outputPath = path.join(convertedDir, outputFilename);

    // Convert JPG to buffer first
    const jpegBuffer = await sharp(inputPath).jpeg().toBuffer();
    
    // Convert JPEG to HEIC
    const outputBuffer = await convert({
      buffer: jpegBuffer,
      format: 'HEIC',
      quality: 0.9
    });

    // Write output file
    fs.writeFileSync(outputPath, outputBuffer);

    scheduleFileDeletion(inputPath);
    scheduleFileDeletion(outputPath);

    res.json({
      success: true,
      downloadUrl: `/api/download/${outputFilename}`,
      filename: outputFilename
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Conversion failed: ' + error.message });
  }
});

// Download endpoint
app.get('/api/download/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(convertedDir, filename);

  if (fs.existsSync(filePath)) {
    res.download(filePath, filename, (err) => {
      if (err) {
        res.status(404).json({ error: 'File not found' });
      }
    });
  } else {
    res.status(404).json({ error: 'File not found' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Sitemap and robots.txt are served automatically via express.static('public')
// Access at: /sitemap.xml and /robots.txt

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📁 Upload directory: ${uploadDir}`);
  console.log(`📁 Converted directory: ${convertedDir}`);
});

