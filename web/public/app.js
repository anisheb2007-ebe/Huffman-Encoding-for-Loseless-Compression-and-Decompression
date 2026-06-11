document.addEventListener('DOMContentLoaded', () => {
    const modeToggle = document.getElementById('mode-toggle');
    const labelCompress = document.getElementById('label-compress');
    const labelDecompress = document.getElementById('label-decompress');
    const fileInput = document.getElementById('file-input');
    const uploadBtn = document.getElementById('upload-btn');
    const fileNameDisplay = document.getElementById('file-name');
    const processBtn = document.getElementById('process-btn');
    const resultsDiv = document.getElementById('results');
    const errorMsg = document.getElementById('error-msg');
    const loader = document.getElementById('loader');
    
    // Stats
    const statOrig = document.getElementById('stat-orig');
    const statProc = document.getElementById('stat-proc');
    const statRatio = document.getElementById('stat-ratio');
    const ratioTitle = document.getElementById('ratio-title');
    const downloadLink = document.getElementById('download-link');

    let currentMode = 'compress';
    let selectedFile = null;

    function updateMode() {
        if (modeToggle.checked) {
            currentMode = 'decompress';
            labelDecompress.classList.add('active');
            labelCompress.classList.remove('active');
            processBtn.textContent = 'Decompress File';
            ratioTitle.textContent = 'Space Saved';
            document.documentElement.style.setProperty('--accent', '#8b5cf6');
            document.documentElement.style.setProperty('--accent-hover', '#7c3aed');
        } else {
            currentMode = 'compress';
            labelCompress.classList.add('active');
            labelDecompress.classList.remove('active');
            processBtn.textContent = 'Compress File';
            ratioTitle.textContent = 'Compression Ratio';
            document.documentElement.style.setProperty('--accent', '#3b82f6');
            document.documentElement.style.setProperty('--accent-hover', '#2563eb');
        }
        resultsDiv.hidden = true;
        errorMsg.hidden = true;
    }

    modeToggle.addEventListener('change', updateMode);
    updateMode(); // Init

    uploadBtn.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            selectedFile = e.target.files[0];
            fileNameDisplay.textContent = selectedFile.name;
            processBtn.disabled = false;
        } else {
            selectedFile = null;
            fileNameDisplay.textContent = 'No file selected';
            processBtn.disabled = true;
        }
        resultsDiv.hidden = true;
        errorMsg.hidden = true;
    });

    // Drag and drop support
    const uploadArea = document.getElementById('upload-area');
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--accent)';
    });
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = '#475569';
    });
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#475569';
        if (e.dataTransfer.files.length > 0) {
            fileInput.files = e.dataTransfer.files;
            selectedFile = e.dataTransfer.files[0];
            fileNameDisplay.textContent = selectedFile.name;
            processBtn.disabled = false;
        }
    });

    function formatBytes(bytes, decimals = 2) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }

    processBtn.addEventListener('click', async () => {
        if (!selectedFile) return;

        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('mode', currentMode);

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
                throw new Error(data.error || 'Server error occurred');
            }

            // Show results
            statOrig.textContent = formatBytes(data.originalSize);
            statProc.textContent = formatBytes(data.processedSize);
            statRatio.textContent = data.ratio + '%';
            
            // Set dynamic color for ratio
            if (data.ratio > 0) {
                statRatio.style.color = 'var(--success)';
            } else if (data.ratio < 0) {
                statRatio.style.color = 'var(--error)';
            } else {
                statRatio.style.color = 'var(--accent)';
            }

            downloadLink.href = data.downloadUrl;
            resultsDiv.hidden = false;

        } catch (err) {
            errorMsg.textContent = err.message;
            errorMsg.hidden = false;
        } finally {
            processBtn.disabled = false;
            loader.style.display = 'none';
        }
    });
});
