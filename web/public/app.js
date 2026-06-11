// =============================================
//   Huffman Engine — app.js
//   Dual-modal + Mouse-tracking spotlight
// =============================================

// ── Mouse-tracking spotlight ──
(function initSpotlight() {
  const hero = document.getElementById('hero');
  const spot = document.getElementById('spotlight');
  if (!hero || !spot) return;

  hero.addEventListener('mousemove', (e) => {
    spot.style.left = e.clientX + 'px';
    spot.style.top  = e.clientY + 'px';
    spot.style.opacity = '1';
  });

  hero.addEventListener('mouseleave', () => {
    spot.style.opacity = '0';
  });
})();


// ── Utility ──
function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = Math.max(0, decimals);
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}


// ── Setup a mode panel ──
function setupMode(mode) {
  const prefix = mode; // 'compress' or 'decompress'

  const fileInput    = document.getElementById(`${prefix}-file-input`);
  const uploadBtn    = document.getElementById(`${prefix}-upload-btn`);
  const uploadArea   = document.getElementById(`${prefix}-upload-area`);
  const fileNameDisp = document.getElementById(`${prefix}-file-name`);
  const processBtn   = document.getElementById(`${prefix}-process-btn`);
  const loader       = document.getElementById(`${prefix}-loader`);
  const resultsDiv   = document.getElementById(`${prefix}-results`);
  const errorMsg     = document.getElementById(`${prefix}-error-msg`);
  const statOrig     = document.getElementById(`${prefix}-stat-orig`);
  const statProc     = document.getElementById(`${prefix}-stat-proc`);
  const statRatio    = document.getElementById(`${prefix}-stat-ratio`);
  const downloadLink = document.getElementById(`${prefix}-download-link`);

  let selectedFile = null;

  // File picker
  uploadBtn.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      selectedFile = e.target.files[0];
      fileNameDisp.textContent = selectedFile.name;
      // Re-trigger animation by removing then re-adding class
      fileNameDisp.classList.remove('file-selected');
      void fileNameDisp.offsetWidth; // force reflow
      fileNameDisp.classList.add('file-selected');
      processBtn.disabled = false;
    } else {
      selectedFile = null;
      fileNameDisp.textContent = 'No file selected';
      fileNameDisp.classList.remove('file-selected');
      processBtn.disabled = true;
    }
    resultsDiv.hidden = true;
    errorMsg.hidden = true;
  });

  // Drag & drop
  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
  });
  uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
  });
  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    if (e.dataTransfer.files.length > 0) {
      fileInput.files = e.dataTransfer.files;
      selectedFile = e.dataTransfer.files[0];
      fileNameDisp.textContent = selectedFile.name;
      fileNameDisp.classList.remove('file-selected');
      void fileNameDisp.offsetWidth;
      fileNameDisp.classList.add('file-selected');
      processBtn.disabled = false;
      resultsDiv.hidden = true;
      errorMsg.hidden = true;
    }
  });

  // Process
  processBtn.addEventListener('click', async () => {
    if (!selectedFile) return;

    // Client-side validation for Decompress mode
    if (mode === 'decompress' && !selectedFile.name.toLowerCase().endsWith('.huf')) {
      errorMsg.innerHTML = '<strong>ERROR:</strong> Incompatible file format. You might have selected a standard file for decompression. Please ensure you select a compressed file with a <code>.huf</code> extension.';
      errorMsg.hidden = false;
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('mode', mode);

    processBtn.disabled = true;
    loader.style.display = 'block';
    resultsDiv.hidden = true;
    errorMsg.hidden = true;

    try {
      const response = await fetch('/process', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'An unexpected server error occurred');
      }

      statOrig.textContent  = formatBytes(data.originalSize);
      statProc.textContent  = formatBytes(data.processedSize);
      statRatio.textContent = data.ratio + '%';

      downloadLink.href = data.downloadUrl;
      resultsDiv.hidden = false;

    } catch (err) {
      errorMsg.innerHTML = `<strong>ERROR:</strong> ${err.message}. Please verify the file is not corrupted and try again.`;
      errorMsg.hidden = false;
    } finally {
      processBtn.disabled = false;
      loader.style.display = 'none';
    }
  });
}


// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
  setupMode('compress');
  setupMode('decompress');
});
