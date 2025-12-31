# Guide: Adding 5 New Tools to ImageTools

This guide provides all code snippets and files needed to add the 5 new tools to your existing website.

## 📦 Required Libraries

First, install the HEIC conversion library:

```bash
npm install heic-convert
```

**Note**: For SVG conversion, we'll create rasterized SVGs (embedding images in SVG wrapper) since true vector conversion requires complex image tracing. This is the standard approach for most online converters.

---

## 🔧 BACKEND CHANGES (server.js)

### 1. Update File Filter (Line ~43)

Replace the existing fileFilter function:

```javascript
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
```

### 2. Add HEIC Convert Import (After line 11)

Add at the top with other requires:

```javascript
const convert = require('heic-convert');
```

### 3. Add Route Handlers for New Tool Pages (After line 103)

Add these routes:

```javascript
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
```

### 4. Add API Endpoints (After line 323, before download endpoint)

Add these API endpoints:

```javascript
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
    const pngBuffer = await sharp(inputPath).png().toBuffer();
    const base64Image = pngBuffer.toString('base64');
    
    // Create rasterized SVG (embedding PNG in SVG)
    const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${(await sharp(inputPath).metadata()).width}" height="${(await sharp(inputPath).metadata()).height}">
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
```

---

## 🎨 FRONTEND CHANGES

### Update common.js

Update the `validateFileType` function (around line 15):

```javascript
// Validate file type
function validateFileType(file) {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
  return allowedTypes.includes(file.type) || file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif');
}
```

Also update the error message in `handleFileSelect` (around line 110):

```javascript
function handleFileSelect(file) {
  if (!validateFileType(file)) {
    showError('Please select a valid image file (JPG, PNG, WebP, or HEIC)');
    return;
  }
  // ... rest of function stays the same
}
```

---

## 📄 NEW HTML FILES TO CREATE

I'll create all 5 HTML files following the exact same structure. See the attached files:
- `public/jpg-to-svg.html`
- `public/png-to-svg.html`
- `public/webp-to-png.html`
- `public/heic-to-jpg.html`
- `public/jpg-to-heic.html`

---

## 🏠 HOMEPAGE UPDATE (index.html)

Add these 5 new tool cards in the tools grid section (after the existing 5 tools, around line 147):

```html
<!-- JPG to SVG -->
<div class="tool-card bg-white rounded-lg shadow-md p-6">
    <div class="text-blue-600 mb-4">
        <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
        </svg>
    </div>
    <h3 class="text-xl font-semibold mb-2">JPG to SVG Converter</h3>
    <p class="text-gray-600 mb-4">Convert JPG images to SVG format. Create scalable vector graphics from your photos.</p>
    <a href="/jpg-to-svg" class="btn-primary inline-block bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700">
        Convert Now
    </a>
</div>

<!-- PNG to SVG -->
<div class="tool-card bg-white rounded-lg shadow-md p-6">
    <div class="text-blue-600 mb-4">
        <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
        </svg>
    </div>
    <h3 class="text-xl font-semibold mb-2">PNG to SVG Converter</h3>
    <p class="text-gray-600 mb-4">Convert PNG images to SVG format. Perfect for creating scalable graphics with transparency.</p>
    <a href="/png-to-svg" class="btn-primary inline-block bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700">
        Convert Now
    </a>
</div>

<!-- WebP to PNG -->
<div class="tool-card bg-white rounded-lg shadow-md p-6">
    <div class="text-blue-600 mb-4">
        <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
        </svg>
    </div>
    <h3 class="text-xl font-semibold mb-2">WebP to PNG Converter</h3>
    <p class="text-gray-600 mb-4">Convert WebP images to PNG format. Get universal compatibility with PNG format.</p>
    <a href="/webp-to-png" class="btn-primary inline-block bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700">
        Convert Now
    </a>
</div>

<!-- HEIC to JPG -->
<div class="tool-card bg-white rounded-lg shadow-md p-6">
    <div class="text-blue-600 mb-4">
        <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
        </svg>
    </div>
    <h3 class="text-xl font-semibold mb-2">HEIC to JPG Converter</h3>
    <p class="text-gray-600 mb-4">Convert HEIC images from iPhone to JPG format. Universal compatibility for all devices.</p>
    <a href="/heic-to-jpg" class="btn-primary inline-block bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700">
        Convert Now
    </a>
</div>

<!-- JPG to HEIC -->
<div class="tool-card bg-white rounded-lg shadow-md p-6">
    <div class="text-blue-600 mb-4">
        <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
        </svg>
    </div>
    <h3 class="text-xl font-semibold mb-2">JPG to HEIC Converter</h3>
    <p class="text-gray-600 mb-4">Convert JPG images to HEIC format. Smaller file sizes with excellent quality, perfect for Apple devices.</p>
    <a href="/jpg-to-heic" class="btn-primary inline-block bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700">
        Convert Now
    </a>
</div>
```

Also update the footer tools list in all HTML files to include the new tools.

---

## ✅ SUMMARY

**Files to Modify:**
1. `server.js` - Add routes and API endpoints
2. `public/js/common.js` - Update file validation
3. `public/index.html` - Add 5 new tool cards
4. `package.json` - Add heic-convert dependency

**Files to Create:**
1. `public/jpg-to-svg.html`
2. `public/png-to-svg.html`
3. `public/webp-to-png.html`
4. `public/heic-to-jpg.html`
5. `public/jpg-to-heic.html`

**API Endpoints:**
- POST `/api/jpg-to-svg`
- POST `/api/png-to-svg`
- POST `/api/webp-to-png`
- POST `/api/heic-to-jpg`
- POST `/api/jpg-to-heic`

**New Library Required:**
- `heic-convert` - Install with: `npm install heic-convert`

---

Now I'll create the 5 HTML files with full SEO content following your exact structure.

