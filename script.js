
document.addEventListener('DOMContentLoaded', () => {
    const webcamFeed = document.getElementById('webcamFeed');
    const photoCanvas = document.getElementById('photoCanvas');
    const captureButton = document.getElementById('captureButton');
    const photoGallery = document.getElementById('photoGallery');
    const filterOptions = document.getElementById('filterOptions');
    const layoutOptions = document.getElementById('layoutOptions');
    const borderSelect = document.getElementById('borderSelect');

    let currentFilter = 'none';
    let currentLayout = 1;
    let cameraStream = null;

    // --- 1. Webcam Access ---
    const startCamera = async () => {
        try {
            cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
            webcamFeed.srcObject = cameraStream;
        } catch (err) {
            console.error("Error accessing webcam: ", err);
            alert("Oops! Couldn't access your camera. Make sure permissions are granted.");
        }
    };

    // --- 2. Filter Application (CSS-based) ---
    filterOptions.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON') {
            // Update current filter
            currentFilter = e.target.getAttribute('data-filter');
            // Apply filter to the video element
            webcamFeed.style.filter = getCSSFilter(currentFilter);
            
            // Update active state in buttons
            filterOptions.querySelectorAll('button').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
        }
    });

    const getCSSFilter = (filter) => {
        switch (filter) {
            case 'sepia': return 'sepia(80%) hue-rotate(-20deg)';
            case 'grayscale': return 'grayscale(100%)';
            case 'pastel': return 'brightness(1.1) contrast(0.9) saturate(1.5)';
            case 'none':
            default: return 'none';
        }
    };

    // --- 3. Layout Selection ---
    layoutOptions.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON') {
            currentLayout = parseInt(e.target.getAttribute('data-count'));
            layoutOptions.querySelectorAll('button').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
        }
    });


    // --- 4. Photo Capture and Polaroid Generation ---
    captureButton.addEventListener('click', () => {
        if (!cameraStream) {
            alert("Camera not ready! Please wait or refresh.");
            return;
        }

        const context = photoCanvas.getContext('2d');
        const videoWidth = webcamFeed.videoWidth;
        const videoHeight = webcamFeed.videoHeight;
        
        // Use a square aspect ratio for polaroid style
        const size = Math.min(videoWidth, videoHeight);
        
        photoCanvas.width = size;
        photoCanvas.height = size;

        // Draw the video frame to the canvas, center-cropped
        const offsetX = (videoWidth - size) / 2;
        const offsetY = (videoHeight - size) / 2;
        context.drawImage(webcamFeed, offsetX, offsetY, size, size, 0, 0, size, size);

        // Apply the filter visually on the canvas image data (more complex, but needed for 'saving' the filter)
        applyFilterToCanvas(context, size, size, currentFilter);

        // Split the image if layout is 2 or 4
        const photoDataURLs = splitImageForLayout(photoCanvas, size, currentLayout);
        
        photoDataURLs.forEach(dataURL => {
            const polaroidElement = createPolaroid(dataURL);
            photoGallery.prepend(polaroidElement); // Add new photo to the start
        });
    });

    // Helper function to split the image based on layout
    const splitImageForLayout = (canvas, size, layout) => {
        if (layout === 1) return [canvas.toDataURL('image/jpeg')];

        const parts = [];
        const partSize = size / (layout === 2 ? 2 : 2); // For 2: horizontal split, for 4: 2x2 grid

        // Create temporary canvas for each part
        for (let i = 0; i < layout; i++) {
            const tempCanvas = document.createElement('canvas');
            const tempCtx = tempCanvas.getContext('2d');
            tempCanvas.width = partSize;
            tempCanvas.height = partSize;

            let sx, sy, sw, sh; // Source X, Y, Width, Height
            
            if (layout === 2) {
                // Side-by-side split (horizontal)
                sx = (i === 0) ? 0 : partSize;
                sy = 0;
                sw = partSize;
                sh = size;
                tempCanvas.height = size; // Maintain full height if split horizontally
                tempCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, partSize, size);
            } else if (layout === 4) {
                // 2x2 grid split
                sx = (i % 2 === 0) ? 0 : partSize;
                sy = (i < 2) ? 0 : partSize;
                sw = partSize;
                sh = partSize;
                tempCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, partSize, partSize);
            }

            parts.push(tempCanvas.toDataURL('image/jpeg'));
        }
        
        return parts;
    };


    // Helper function to create the polaroid DOM element
    const createPolaroid = (dataURL) => {
        const polaroidDiv = document.createElement('div');
        polaroidDiv.classList.add('polaroid');
        
        // Add selected border class
        const selectedBorder = borderSelect.value;
        if (selectedBorder !== 'default') {
            polaroidDiv.classList.add(`border-${selectedBorder}`); // e.g., border-stars
        }

        // Random rotation for the pop-up animation effect
        const randomRot = (Math.random() - 0.5) * 10; // -5deg to +5deg
        polaroidDiv.style.setProperty('--rotation-deg', randomRot);

        polaroidDiv.innerHTML = `
            <img src="${dataURL}" class="polaroid-image" alt="Captured Polaroid Photo">
            <p class="polaroid-caption">${new Date().toLocaleTimeString()} 💖</p>
        `;

        return polaroidDiv;
    };

    // Placeholder for complex canvas filter application (requires image data manipulation)
    const applyFilterToCanvas = (ctx, w, h, filterName) => {
        // NOTE: This is complex. For a real app, use libraries (like CamanJS) or webGL.
        // For this simple example, we'll skip actual image data manipulation
        // and rely on the CSS filter on the *live feed*. 
        // A captured photo using toDataURL will NOT have the filter applied 
        // unless you manually manipulate the pixel data (ImageData).
        if (filterName !== 'none') {
            console.log(`Applying dummy filter: ${filterName}. In a real app, this requires pixel manipulation.`);
        }
    };

    // Start the camera when the page loads
    startCamera();
});