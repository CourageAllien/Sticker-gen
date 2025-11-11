'use client';

import { useState } from 'react';
import { useStickerCanvas } from '@/components/sticker/StickerCanvas';
import PostStickerModal from '@/components/sticker/PostStickerModal';
import { db } from '@/lib/instantdb/client';
import { useRouter } from 'next/navigation';

const templateImages = [
  '/Assets/Aq6JO5U7_400x400.jpg',
  '/Assets/Screenshot 2025-10-07 at 20.44.39.png',
  '/Assets/sticker-whatsapp-1762870299993.png'
].filter(Boolean);

export default function CreatePage() {
  const {
    canvasRef,
    originalImage,
    texts,
    selectedSize,
    defaultFontSize,
    defaultFontFamily,
    defaultTextColor,
    defaultBorderThickness,
    setSelectedSize,
    setDefaultFontSize,
    setDefaultFontFamily,
    setDefaultTextColor,
    setDefaultBorderThickness,
    loadImage,
    handleFileUpload,
    addTextOverlay,
    removeTextOverlay,
    updateTextOverlay,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    downloadSticker,
    getImageDataUrl
  } = useStickerCanvas();

  const [textInput, setTextInput] = useState('');
  const [activeTemplate, setActiveTemplate] = useState<string | null>(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const { user } = db.useAuth();
  const router = useRouter();

  const handleInsertText = () => {
    if (textInput.trim()) {
      addTextOverlay(textInput.trim());
      setTextInput('');
    }
  };

  const handleTemplateClick = (imagePath: string) => {
    loadImage(imagePath);
    setActiveTemplate(imagePath);
  };

  const handlePost = () => {
    if (!user) {
      router.push('/login');
      return;
    }
    setShowPostModal(true);
  };

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">
            <span className="title-icon">✨</span>
            Sticker Generator
          </h1>
          <p className="app-subtitle">Create custom stickers for WhatsApp and Instagram</p>
        </div>
      </header>

      <main className="app-main">
        <div className="main-container">
          <aside className="templates-sidebar">
            <div className="sidebar-header">
              <h2>Templates</h2>
            </div>
            <div className="sidebar-content">
              <div className="template-gallery">
                {templateImages.map((imagePath, index) => (
                  <div
                    key={index}
                    className={`template-item ${activeTemplate === imagePath ? 'active' : ''}`}
                    onClick={() => handleTemplateClick(imagePath)}
                  >
                    <img src={imagePath} alt={`Template ${index + 1}`} loading="lazy" />
                  </div>
                ))}
              </div>
            </div>
          </aside>

          <div className="right-panel">
            <section className="image-panel">
              <div className="image-wrapper">
                <canvas
                  ref={canvasRef}
                  className={`canvas ${originalImage ? 'active' : ''}`}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  onTouchStart={handleTouchStart}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                />
                {!originalImage && (
                  <div className="canvas-placeholder">
                    <label htmlFor="imageInput" className="upload-area">
                      <div className="upload-icon">📷</div>
                      <div className="upload-text">
                        <span className="upload-primary">Upload Your Own Image</span>
                        <span className="upload-secondary">PNG, JPG, or GIF</span>
                      </div>
                      <input
                        type="file"
                        id="imageInput"
                        accept="image/*"
                        onChange={(e) => {
                          handleFileUpload(e);
                          setActiveTemplate(null);
                        }}
                      />
                    </label>
                  </div>
                )}
              </div>
            </section>

            <aside className="controls-panel">
              <div className="panel-header">
                <h2>Customize</h2>
              </div>

              <div className="controls-content">
                <section className="control-section">
                  <label className="section-label">Text Overlays</label>
                  <div className="text-input-group">
                    <input
                      type="text"
                      className="text-input"
                      placeholder="Type your text and press Enter..."
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleInsertText();
                        }
                      }}
                    />
                    <button type="button" className="insert-text-btn" onClick={handleInsertText}>
                      Insert
                    </button>
                  </div>
                  <div className="added-texts-container">
                    {texts.map((textObj) => (
                      <div key={textObj.id} className="added-text-item">
                        <span
                          className="added-text-content"
                          contentEditable
                          suppressContentEditableWarning
                          onBlur={(e) => updateTextOverlay(textObj.id, e.currentTarget.textContent || '')}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              e.currentTarget.blur();
                            }
                          }}
                        >
                          {textObj.text}
                        </span>
                        <button
                          type="button"
                          className="remove-text-btn"
                          onClick={() => removeTextOverlay(textObj.id)}
                          title="Remove text"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="control-section">
                  <label htmlFor="sizeSelect" className="section-label">Sticker Size</label>
                  <div className="select-wrapper">
                    <select
                      id="sizeSelect"
                      className="custom-select"
                      value={selectedSize}
                      onChange={(e) => setSelectedSize(e.target.value as 'whatsapp' | 'instagram')}
                    >
                      <option value="whatsapp">WhatsApp (512×512)</option>
                      <option value="instagram">Instagram Stories (1080×1920)</option>
                    </select>
                  </div>
                </section>

                <section className="control-section">
                  <label htmlFor="fontFamilySelect" className="section-label">Font Family</label>
                  <div className="select-wrapper">
                    <select
                      id="fontFamilySelect"
                      className="custom-select"
                      value={defaultFontFamily}
                      onChange={(e) => setDefaultFontFamily(e.target.value)}
                    >
                      <option value="Arial">Arial</option>
                      <option value="Helvetica">Helvetica</option>
                      <option value="Times New Roman">Times New Roman</option>
                      <option value="Courier New">Courier New</option>
                      <option value="Verdana">Verdana</option>
                      <option value="Georgia">Georgia</option>
                      <option value="Palatino">Palatino</option>
                      <option value="Comic Sans MS">Comic Sans MS</option>
                      <option value="Impact">Impact</option>
                      <option value="Trebuchet MS">Trebuchet MS</option>
                    </select>
                  </div>
                </section>

                <section className="control-section">
                  <div className="slider-group">
                    <label htmlFor="fontSizeInput" className="section-label">
                      Font Size: <span className="value-display">{defaultFontSize}</span>
                    </label>
                    <input
                      type="range"
                      id="fontSizeInput"
                      className="slider"
                      min="20"
                      max="100"
                      value={defaultFontSize}
                      onChange={(e) => setDefaultFontSize(parseInt(e.target.value))}
                    />
                  </div>
                </section>

                <section className="control-section">
                  <label htmlFor="textColorInput" className="section-label">Text Color</label>
                  <div className="color-picker-wrapper">
                    <input
                      type="color"
                      id="textColorInput"
                      className="color-picker"
                      value={defaultTextColor}
                      onChange={(e) => setDefaultTextColor(e.target.value)}
                    />
                    <span className="color-preview">{defaultTextColor.toUpperCase()}</span>
                  </div>
                </section>

                <section className="control-section">
                  <div className="slider-group">
                    <label htmlFor="borderThicknessInput" className="section-label">
                      Border Thickness: <span className="value-display">{defaultBorderThickness}</span>
                    </label>
                    <input
                      type="range"
                      id="borderThicknessInput"
                      className="slider"
                      min="1"
                      max="20"
                      value={defaultBorderThickness}
                      onChange={(e) => setDefaultBorderThickness(parseInt(e.target.value))}
                    />
                  </div>
                </section>

                <section className="control-section">
                  <button
                    className="download-btn"
                    onClick={() => {
                      downloadSticker();
                      // Optional: refresh after download to reset state
                      setTimeout(() => {
                        window.location.reload();
                      }, 500);
                    }}
                    disabled={!originalImage}
                  >
                    <span className="btn-icon">⬇️</span>
                    <span className="btn-text">Download Sticker</span>
                  </button>
                  <button
                    className="post-btn"
                    onClick={handlePost}
                    disabled={!originalImage}
                    style={{ marginTop: '0.5rem' }}
                  >
                    <span className="btn-icon">📤</span>
                    <span className="btn-text">Post Sticker</span>
                  </button>
                </section>
              </div>
            </aside>
          </div>
        </div>
      </main>

      {showPostModal && (
        <PostStickerModal
          imageDataUrl={getImageDataUrl() || ''}
          onClose={() => setShowPostModal(false)}
        />
      )}
    </div>
  );
}

