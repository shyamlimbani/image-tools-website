/**
 * Common JavaScript functions for Image Tools Website
 */

// Format file size
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Validate file type
function validateFileType(file) {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
  return allowedTypes.includes(file.type) || file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif');
}

// Validate file size (10MB max)
function validateFileSize(file) {
  const maxSize = 10 * 1024 * 1024; // 10MB
  return file.size <= maxSize;
}

// Show error message
function showError(message) {
  const errorDiv = document.getElementById('error-message');
  if (errorDiv) {
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
    setTimeout(() => {
      errorDiv.classList.add('hidden');
    }, 5000);
  }
}

// Show success message
function showSuccess(message) {
  const successDiv = document.getElementById('success-message');
  if (successDiv) {
    successDiv.textContent = message;
    successDiv.classList.remove('hidden');
    setTimeout(() => {
      successDiv.classList.add('hidden');
    }, 5000);
  }
}

// Show loading state
function setLoading(isLoading) {
  const loadingDiv = document.getElementById('loading');
  const uploadBtn = document.getElementById('upload-btn');
  const downloadBtn = document.getElementById('download-btn');
  
  if (loadingDiv) {
    loadingDiv.classList.toggle('hidden', !isLoading);
  }
  
  if (uploadBtn) {
    uploadBtn.disabled = isLoading;
    uploadBtn.textContent = isLoading ? 'Processing...' : 'Convert Image';
  }
  
  if (downloadBtn) {
    downloadBtn.classList.toggle('hidden', isLoading);
  }
}

// Setup drag and drop
function setupDragAndDrop(dropZone, fileInput) {
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, preventDefaults, false);
  });

  function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }

  ['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => {
      dropZone.classList.add('drag-over');
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => {
      dropZone.classList.remove('drag-over');
    }, false);
  });

  dropZone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files.length > 0) {
      fileInput.files = files;
      handleFileSelect(files[0]);
    }
  }, false);

  dropZone.addEventListener('click', () => {
    fileInput.click();
  });
}

// Handle file selection
function handleFileSelect(file) {
  if (!validateFileType(file)) {
    showError('Please select a valid image file (JPG, PNG, WebP, or HEIC)');
    return;
  }

  if (!validateFileSize(file)) {
    showError('File size must be less than 10MB');
    return;
  }

  // Update UI to show selected file
  const fileNameDiv = document.getElementById('file-name');
  const fileSizeDiv = document.getElementById('file-size');
  
  if (fileNameDiv) {
    fileNameDiv.textContent = file.name;
    fileNameDiv.classList.remove('hidden');
  }
  
  if (fileSizeDiv) {
    fileSizeDiv.textContent = formatFileSize(file.size);
    fileSizeDiv.classList.remove('hidden');
  }

  // Enable upload button
  const uploadBtn = document.getElementById('upload-btn');
  if (uploadBtn) {
    uploadBtn.disabled = false;
  }
}

// Download file
function downloadFile(url, filename) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Initialize common functionality
document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu toggle (if needed)
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
  }
});

