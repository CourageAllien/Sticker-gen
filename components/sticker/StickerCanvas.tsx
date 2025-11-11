'use client';

import { useRef, useEffect, useState, useCallback } from 'react';

interface TextObject {
  id: string;
  text: string;
  position: { x: number; y: number };
  fontSize: number;
  fontFamily: string;
  color: string;
  borderThickness: number;
}

interface UseStickerCanvasReturn {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  originalImage: HTMLImageElement | null;
  texts: TextObject[];
  selectedSize: 'whatsapp' | 'instagram';
  defaultFontSize: number;
  defaultFontFamily: string;
  defaultTextColor: string;
  defaultBorderThickness: number;
  setSelectedSize: (size: 'whatsapp' | 'instagram') => void;
  setDefaultFontSize: (size: number) => void;
  setDefaultFontFamily: (family: string) => void;
  setDefaultTextColor: (color: string) => void;
  setDefaultBorderThickness: (thickness: number) => void;
  loadImage: (src: string) => void;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  addTextOverlay: (text: string) => void;
  removeTextOverlay: (id: string) => void;
  updateTextOverlay: (id: string, text: string) => void;
  handleMouseDown: (e: React.MouseEvent<HTMLCanvasElement>) => void;
  handleMouseMove: (e: React.MouseEvent<HTMLCanvasElement>) => void;
  handleMouseUp: () => void;
  handleTouchStart: (e: React.TouchEvent<HTMLCanvasElement>) => void;
  handleTouchMove: (e: React.TouchEvent<HTMLCanvasElement>) => void;
  handleTouchEnd: (e: React.TouchEvent<HTMLCanvasElement>) => void;
  downloadSticker: () => void;
  getImageDataUrl: () => string | null;
}

const stickerSizes = {
  whatsapp: { width: 512, height: 512 },
  instagram: { width: 1080, height: 1920 }
};

export function useStickerCanvas(): UseStickerCanvasReturn {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [originalImage, setOriginalImage] = useState<HTMLImageElement | null>(null);
  const [texts, setTexts] = useState<TextObject[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [draggedTextId, setDraggedTextId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [textIdCounter, setTextIdCounter] = useState(0);
  const [selectedSize, setSelectedSize] = useState<'whatsapp' | 'instagram'>('whatsapp');
  const [defaultFontSize, setDefaultFontSize] = useState(40);
  const [defaultFontFamily, setDefaultFontFamily] = useState('Arial');
  const [defaultTextColor, setDefaultTextColor] = useState('#ffffff');
  const [defaultBorderThickness, setDefaultBorderThickness] = useState(4);
  const [resizeInfo, setResizeInfo] = useState<{
    width: number;
    height: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const [prevDimensions, setPrevDimensions] = useState<{ width: number; height: number } | null>(null);

  const createTextObject = useCallback((initialText: string = ''): TextObject => {
    const textId = `text-${textIdCounter}`;
    setTextIdCounter(prev => prev + 1);
    const canvas = canvasRef.current;
    return {
      id: textId,
      text: initialText,
      position: {
        x: canvas && originalImage ? canvas.width / 2 : 0,
        y: canvas && originalImage ? canvas.height / 2 : 0
      },
      fontSize: defaultFontSize,
      fontFamily: defaultFontFamily,
      color: defaultTextColor,
      borderThickness: defaultBorderThickness
    };
  }, [textIdCounter, originalImage, defaultFontSize, defaultFontFamily, defaultTextColor, defaultBorderThickness]);

  const resizeCanvas = useCallback(() => {
    if (!originalImage || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const selectedSizeObj = stickerSizes[selectedSize];
    const originalAspect = originalImage.width / originalImage.height;
    const targetAspect = selectedSizeObj.width / selectedSizeObj.height;

    let newWidth: number, newHeight: number;

    if (originalAspect > targetAspect) {
      newWidth = selectedSizeObj.width;
      newHeight = selectedSizeObj.width / originalAspect;
    } else {
      newHeight = selectedSizeObj.height;
      newWidth = selectedSizeObj.height * originalAspect;
    }

    const offsetX = (selectedSizeObj.width - newWidth) / 2;
    const offsetY = (selectedSizeObj.height - newHeight) / 2;

    canvas.width = selectedSizeObj.width;
    canvas.height = selectedSizeObj.height;

    setResizeInfo({ width: newWidth, height: newHeight, offsetX, offsetY });

    if (prevDimensions) {
      const scaleX = selectedSizeObj.width / prevDimensions.width;
      const scaleY = selectedSizeObj.height / prevDimensions.height;
      setTexts(prevTexts => prevTexts.map(textObj => ({
        ...textObj,
        position: {
          x: textObj.position.x * scaleX,
          y: textObj.position.y * scaleY
        }
      })));
    }

    setPrevDimensions({ width: selectedSizeObj.width, height: selectedSizeObj.height });
  }, [originalImage, selectedSize, prevDimensions]);

  const drawCanvas = useCallback(() => {
    if (!originalImage || !canvasRef.current || !resizeInfo) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(
      originalImage,
      resizeInfo.offsetX,
      resizeInfo.offsetY,
      resizeInfo.width,
      resizeInfo.height
    );

    texts.forEach(textObj => {
      const text = textObj.text.trim();
      if (text) {
        ctx.font = `bold ${textObj.fontSize}px ${textObj.fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.strokeStyle = 'black';
        ctx.lineWidth = textObj.borderThickness;
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        ctx.strokeText(text, textObj.position.x, textObj.position.y);

        ctx.fillStyle = textObj.color;
        ctx.fillText(text, textObj.position.x, textObj.position.y);
      }
    });
  }, [originalImage, texts, resizeInfo]);

  useEffect(() => {
    if (originalImage) {
      resizeCanvas();
    }
  }, [selectedSize, resizeCanvas]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  const loadImage = useCallback((imageSrc: string) => {
    const img = new Image();
    img.onload = () => {
      setOriginalImage(img);
    };
    img.onerror = () => {
      console.error('Failed to load image:', imageSrc);
      alert('Failed to load image. Please check if the file exists.');
    };
    img.src = imageSrc;
  }, []);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          loadImage(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  }, [loadImage]);

  const addTextOverlay = useCallback((textValue: string) => {
    if (!textValue.trim()) return;
    const newText = createTextObject(textValue);
    setTexts(prev => [...prev, newText]);
  }, [createTextObject]);

  const removeTextOverlay = useCallback((textId: string) => {
    setTexts(prev => prev.filter(t => t.id !== textId));
  }, []);

  const updateTextOverlay = useCallback((textId: string, newText: string) => {
    setTexts(prev => prev.map(t => t.id === textId ? { ...t, text: newText } : t));
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!originalImage || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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
        setIsDragging(true);
        setDraggedTextId(textObj.id);
        setDragOffset({ x: x - textObj.position.x, y: y - textObj.position.y });
        canvas.style.cursor = 'grabbing';
        break;
      }
    }
  }, [originalImage, texts]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!originalImage || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    if (isDragging && draggedTextId) {
      setTexts(prev => prev.map(textObj => {
        if (textObj.id === draggedTextId) {
          return {
            ...textObj,
            position: {
              x: x - dragOffset.x,
              y: y - dragOffset.y
            }
          };
        }
        return textObj;
      }));
    } else {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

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
  }, [originalImage, isDragging, draggedTextId, dragOffset, texts]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setDraggedTextId(null);
    if (canvasRef.current) {
      canvasRef.current.style.cursor = 'default';
    }
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!originalImage || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const touch = e.touches[0];
    const x = (touch.clientX - rect.left) * scaleX;
    const y = (touch.clientY - rect.top) * scaleY;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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
        setIsDragging(true);
        setDraggedTextId(textObj.id);
        setDragOffset({ x: x - textObj.position.x, y: y - textObj.position.y });
        break;
      }
    }
  }, [originalImage, texts]);

  const handleTouchMove = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (isDragging && originalImage && draggedTextId && canvasRef.current) {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const touch = e.touches[0];
      const x = (touch.clientX - rect.left) * scaleX;
      const y = (touch.clientY - rect.top) * scaleY;

      setTexts(prev => prev.map(textObj => {
        if (textObj.id === draggedTextId) {
          return {
            ...textObj,
            position: {
              x: x - dragOffset.x,
              y: y - dragOffset.y
            }
          };
        }
        return textObj;
      }));
    }
  }, [isDragging, originalImage, draggedTextId, dragOffset]);

  const handleTouchEnd = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setIsDragging(false);
    setDraggedTextId(null);
  }, []);

  const downloadSticker = useCallback(() => {
    if (!originalImage || !canvasRef.current) return;

    canvasRef.current.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sticker-${selectedSize}-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 'image/png');
  }, [originalImage, selectedSize]);

  const getImageDataUrl = useCallback((): string | null => {
    if (!canvasRef.current) return null;
    return canvasRef.current.toDataURL('image/png');
  }, []);

  useEffect(() => {
    setTexts(prev => prev.map(textObj => ({
      ...textObj,
      fontSize: defaultFontSize,
      fontFamily: defaultFontFamily,
      color: defaultTextColor,
      borderThickness: defaultBorderThickness
    })));
  }, [defaultFontSize, defaultFontFamily, defaultTextColor, defaultBorderThickness]);

  return {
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
  };
}
