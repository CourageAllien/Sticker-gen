// Canvas and context
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// UI elements
const imageInput = document.getElementById('imageInput');
const sizeSelect = document.getElementById('sizeSelect');
const fontSizeInput = document.getElementById('fontSizeInput');
const fontSizeValue = document.getElementById('fontSizeValue');
const fontFamilySelect = document.getElementById('fontFamilySelect');
const textColorInput = document.getElementById('textColorInput');
const colorPreview = document.getElementById('colorPreview');
const borderThicknessInput = document.getElementById('borderThicknessInput');
const borderThicknessValue = document.getElementById('borderThicknessValue');
const downloadBtn = document.getElementById('downloadBtn');
const canvasPlaceholder = document.querySelector('.canvas-placeholder');
const templateGallery = document.getElementById('templateGallery');
const textInput = document.getElementById('textInput');
const insertTextBtn = document.getElementById('insertTextBtn');
const addedTextsContainer = document.getElementById('addedTextsContainer');

// State
let originalImage = null;
let texts = []; // Array of text objects
let isDragging = false;
let draggedTextId = null;
let dragOffset = { x: 0, y: 0 };
let textIdCounter = 0;

// Default values for new texts
let defaultFontSize = 40;
let defaultFontFamily = 'Arial';
let defaultTextColor = '#ffffff';
let defaultBorderThickness = 4;

// Sticker dimensions
const stickerSizes = {
    whatsapp: { width: 512, height: 512 },
    instagram: { width: 1080, height: 1920 }
};

// Initialize color preview
colorPreview.textContent = defaultTextColor.toUpperCase();

// Update all texts when global controls change
fontSizeInput.addEventListener('input', (e) => {
    defaultFontSize = parseInt(e.target.value);
    fontSizeValue.textContent = defaultFontSize;
    // Update all existing texts
    texts.forEach(textObj => {
        textObj.fontSize = defaultFontSize;
    });
    if (originalImage) {
        drawCanvas();
    }
});

fontFamilySelect.addEventListener('change', (e) => {
    defaultFontFamily = e.target.value;
    // Update all existing texts
    texts.forEach(textObj => {
        textObj.fontFamily = defaultFontFamily;
    });
    if (originalImage) {
        drawCanvas();
    }
});

textColorInput.addEventListener('input', (e) => {
    defaultTextColor = e.target.value;
    colorPreview.textContent = defaultTextColor.toUpperCase();
    // Update all existing texts
    texts.forEach(textObj => {
        textObj.color = defaultTextColor;
    });
    if (originalImage) {
        drawCanvas();
    }
});

borderThicknessInput.addEventListener('input', (e) => {
    defaultBorderThickness = parseInt(e.target.value);
    borderThicknessValue.textContent = defaultBorderThickness;
    // Update all existing texts
    texts.forEach(textObj => {
        textObj.borderThickness = defaultBorderThickness;
    });
    if (originalImage) {
        drawCanvas();
    }
});

// Function to create a new text object
function createTextObject(initialText = '') {
    const textId = `text-${textIdCounter++}`;
    return {
        id: textId,
        text: initialText,
        position: {
            x: originalImage ? canvas.width / 2 : 0,
            y: originalImage ? canvas.height / 2 : 0
        },
        fontSize: defaultFontSize,
        fontFamily: defaultFontFamily,
        color: defaultTextColor,
        borderThickness: defaultBorderThickness
    };
}

// Function to add text overlay
function addTextOverlay() {
    const textValue = textInput.value.trim();
    if (!textValue) return; // Don't add empty text
    
    const textObj = createTextObject(textValue);
    texts.push(textObj);
    
    // Clear the input field and focus for next input
    textInput.value = '';
    textInput.focus();
    
    // Render added texts list
    renderAddedTexts();
    
    // Update canvas if image is loaded
    if (originalImage) {
        drawCanvas();
    }
}

// Function to remove a text overlay
function removeTextOverlay(textId) {
    texts = texts.filter(t => t.id !== textId);
    renderAddedTexts();
    if (originalImage) {
        drawCanvas();
    }
}

// Function to update the content of a text overlay
function updateTextOverlay(textId, newText) {
    const textObj = texts.find(t => t.id === textId);
    if (textObj) {
        textObj.text = newText;
        if (originalImage) {
            drawCanvas();
        }
    }
}

// Function to render the list of added texts
function renderAddedTexts() {
    addedTextsContainer.innerHTML = '';
    
    texts.forEach((textObj) => {
        const textItem = document.createElement('div');
        textItem.className = 'added-text-item';
        textItem.dataset.textId = textObj.id;
        
        const textContent = document.createElement('span');
        textContent.className = 'added-text-content';
        textContent.textContent = textObj.text;
        textContent.contentEditable = 'true';
        textContent.setAttribute('role', 'textbox');
        textContent.setAttribute('aria-label', 'Edit text overlay');
        textContent.spellcheck = false;

        textContent.addEventListener('input', (event) => {
            updateTextOverlay(textObj.id, event.target.textContent);
        });

        textContent.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                textContent.blur();
            }
        });

        textContent.addEventListener('blur', () => {
            const trimmed = textContent.textContent.trim();
            textContent.textContent = trimmed;
            updateTextOverlay(textObj.id, trimmed);
        });
        
        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'remove-text-btn';
        removeBtn.dataset.textId = textObj.id;
        removeBtn.textContent = '×';
        removeBtn.title = 'Remove text';
        removeBtn.addEventListener('click', () => removeTextOverlay(textObj.id));
        
        textItem.appendChild(textContent);
        textItem.appendChild(removeBtn);
        addedTextsContainer.appendChild(textItem);
    });
}

// Event listeners for text input
textInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        addTextOverlay();
    }
});

insertTextBtn.addEventListener('click', () => {
    addTextOverlay();
});

// Template images from Assets folder
const templateImages = [
    'Assets/Aq6JO5U7_400x400.jpg',
    'Assets/Screenshot 2025-10-07 at 20.44.39.png',
    'Assets/sticker-whatsapp-1762870299993.png'
];

// Function to load an image (used by both templates and file uploads)
function loadImage(imageSrc) {
    const img = new Image();
    img.onload = () => {
        originalImage = img;
        resizeCanvas();
        // Initialize text positions to center of resized canvas
        texts.forEach(textObj => {
            textObj.position = {
                x: canvas.width / 2,
                y: canvas.height / 2
            };
        });
        drawCanvas();
        canvas.classList.add('active');
        canvasPlaceholder.classList.add('hidden');
        downloadBtn.disabled = false;
        
        // Update active template selection
        document.querySelectorAll('.template-item').forEach(item => {
            if (item.dataset.src === imageSrc) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    };
    img.onerror = () => {
        console.error('Failed to load image:', imageSrc);
        alert('Failed to load image. Please check if the file exists.');
    };
    img.src = imageSrc;
}

// Load template gallery
function loadTemplateGallery() {
    templateImages.forEach((imagePath, index) => {
        const templateItem = document.createElement('div');
        templateItem.className = 'template-item';
        templateItem.dataset.src = imagePath;
        
        const templateImg = document.createElement('img');
        templateImg.src = imagePath;
        templateImg.alt = `Template ${index + 1}`;
        templateImg.loading = 'lazy';
        
        templateItem.appendChild(templateImg);
        
        templateItem.addEventListener('click', () => {
            loadImage(imagePath);
            // Clear file input when selecting template
            imageInput.value = '';
        });
        
        templateGallery.appendChild(templateItem);
    });
}

// Initialize template gallery on page load
loadTemplateGallery();

// Image loading from file upload
imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            // Clear active template selection when uploading
            document.querySelectorAll('.template-item').forEach(item => {
                item.classList.remove('active');
            });
            loadImage(event.target.result);
        };
        reader.readAsDataURL(file);
    }
});

// Size selection
sizeSelect.addEventListener('change', () => {
    if (originalImage) {
        resizeCanvas();
        drawCanvas();
    }
});

// Resize canvas based on selected sticker size
function resizeCanvas() {
    if (!originalImage) return;

    const selectedSize = stickerSizes[sizeSelect.value];
    const originalAspect = originalImage.width / originalImage.height;
    const targetAspect = selectedSize.width / selectedSize.height;

    let newWidth, newHeight;

    if (originalAspect > targetAspect) {
        // Original is wider - fit to width
        newWidth = selectedSize.width;
        newHeight = selectedSize.width / originalAspect;
    } else {
        // Original is taller - fit to height
        newHeight = selectedSize.height;
        newWidth = selectedSize.height * originalAspect;
    }

    // Center the image
    const offsetX = (selectedSize.width - newWidth) / 2;
    const offsetY = (selectedSize.height - newHeight) / 2;

    canvas.width = selectedSize.width;
    canvas.height = selectedSize.height;

    // Store resize info for drawing
    canvas.resizeInfo = {
        width: newWidth,
        height: newHeight,
        offsetX: offsetX,
        offsetY: offsetY
    };

    // Adjust text positions proportionally if canvas was already initialized
    if (canvas.dataset.prevWidth && canvas.dataset.prevHeight) {
        const prevWidth = parseInt(canvas.dataset.prevWidth);
        const prevHeight = parseInt(canvas.dataset.prevHeight);
        
        // Scale text positions to maintain relative positions
        const scaleX = selectedSize.width / prevWidth;
        const scaleY = selectedSize.height / prevHeight;
        texts.forEach(textObj => {
            textObj.position.x = textObj.position.x * scaleX;
            textObj.position.y = textObj.position.y * scaleY;
        });
    }
    
    // Store current dimensions for next resize
    canvas.dataset.prevWidth = selectedSize.width;
    canvas.dataset.prevHeight = selectedSize.height;
}

// Draw image and all texts on canvas
function drawCanvas() {
    if (!originalImage) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw image
    const resizeInfo = canvas.resizeInfo;
    ctx.drawImage(
        originalImage,
        resizeInfo.offsetX,
        resizeInfo.offsetY,
        resizeInfo.width,
        resizeInfo.height
    );

    // Draw all texts
    texts.forEach(textObj => {
        const text = textObj.text.trim();
        if (text) {
            ctx.font = `bold ${textObj.fontSize}px ${textObj.fontFamily}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            // Draw black border (stroke)
            ctx.strokeStyle = 'black';
            ctx.lineWidth = textObj.borderThickness;
            ctx.lineJoin = 'round';
            ctx.miterLimit = 2;
            ctx.strokeText(text, textObj.position.x, textObj.position.y);

            // Draw text fill with selected color
            ctx.fillStyle = textObj.color;
            ctx.fillText(text, textObj.position.x, textObj.position.y);
        }
    });
}

// Drag functionality
canvas.addEventListener('mousedown', (e) => {
    if (!originalImage) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    // Check if click is near any text
    for (let i = texts.length - 1; i >= 0; i--) {
        const textObj = texts[i];
        const text = textObj.text.trim();
        if (!text) continue;

        ctx.font = `bold ${textObj.fontSize}px ${textObj.fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const metrics = ctx.measureText(text);
        const textWidth = metrics.width;
        const textHeight = textObj.fontSize;

        const distanceX = Math.abs(x - textObj.position.x);
        const distanceY = Math.abs(y - textObj.position.y);

        if (distanceX < textWidth / 2 + 20 && distanceY < textHeight / 2 + 20) {
            isDragging = true;
            draggedTextId = textObj.id;
            dragOffset.x = x - textObj.position.x;
            dragOffset.y = y - textObj.position.y;
            canvas.style.cursor = 'grabbing';
            break;
        }
    }
});

canvas.addEventListener('mousemove', (e) => {
    if (!originalImage) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    if (isDragging && draggedTextId) {
        const textObj = texts.find(t => t.id === draggedTextId);
        if (textObj) {
            textObj.position.x = x - dragOffset.x;
            textObj.position.y = y - dragOffset.y;
            drawCanvas();
        }
    } else {
        // Check if hovering over any text
        let hovering = false;
        for (let i = texts.length - 1; i >= 0; i--) {
            const textObj = texts[i];
            const text = textObj.text.trim();
            if (!text) continue;

            ctx.font = `bold ${textObj.fontSize}px ${textObj.fontFamily}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const metrics = ctx.measureText(text);
            const textWidth = metrics.width;
            const textHeight = textObj.fontSize;

            const distanceX = Math.abs(x - textObj.position.x);
            const distanceY = Math.abs(y - textObj.position.y);

            if (distanceX < textWidth / 2 + 20 && distanceY < textHeight / 2 + 20) {
                hovering = true;
                break;
            }
        }
        canvas.style.cursor = hovering ? 'grab' : 'default';
    }
});

canvas.addEventListener('mouseup', () => {
    isDragging = false;
    draggedTextId = null;
    canvas.style.cursor = 'default';
});

canvas.addEventListener('mouseleave', () => {
    isDragging = false;
    draggedTextId = null;
    canvas.style.cursor = 'default';
});

// Touch events for mobile
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (!originalImage) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const touch = e.touches[0];
    const x = (touch.clientX - rect.left) * scaleX;
    const y = (touch.clientY - rect.top) * scaleY;

    // Check if touch is near any text
    for (let i = texts.length - 1; i >= 0; i--) {
        const textObj = texts[i];
        const text = textObj.text.trim();
        if (!text) continue;

        ctx.font = `bold ${textObj.fontSize}px ${textObj.fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const metrics = ctx.measureText(text);
        const textWidth = metrics.width;
        const textHeight = textObj.fontSize;

        const distanceX = Math.abs(x - textObj.position.x);
        const distanceY = Math.abs(y - textObj.position.y);

        if (distanceX < textWidth / 2 + 20 && distanceY < textHeight / 2 + 20) {
            isDragging = true;
            draggedTextId = textObj.id;
            dragOffset.x = x - textObj.position.x;
            dragOffset.y = y - textObj.position.y;
            break;
        }
    }
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (isDragging && originalImage && draggedTextId) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const touch = e.touches[0];
        const x = (touch.clientX - rect.left) * scaleX;
        const y = (touch.clientY - rect.top) * scaleY;

        const textObj = texts.find(t => t.id === draggedTextId);
        if (textObj) {
            textObj.position.x = x - dragOffset.x;
            textObj.position.y = y - dragOffset.y;
            drawCanvas();
        }
    }
});

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    isDragging = false;
    draggedTextId = null;
});

// Download functionality
downloadBtn.addEventListener('click', () => {
    if (!originalImage) return;

    canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sticker-${sizeSelect.value}-${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 'image/png');
});

// No need to initialize with a text section - user will add texts as needed
