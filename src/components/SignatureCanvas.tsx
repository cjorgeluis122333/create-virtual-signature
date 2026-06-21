import React, { useEffect, useRef, useState } from 'react';
import { Download, Trash2, Pen, X, Crop } from 'lucide-react';

export default function SignatureCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(3);
  
  const [showCropModal, setShowCropModal] = useState(false);
  const [fullCanvasImage, setFullCanvasImage] = useState<string | null>(null);

  const currentStrokeWidth = useRef(strokeWidth);
  const currentColor = useRef(color);
  
  useEffect(() => {
     currentStrokeWidth.current = strokeWidth;
     currentColor.current = color;
  }, [strokeWidth, color]);

  useEffect(() => {
    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const rect = container.getBoundingClientRect();
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let dataUrl = '';
      if (canvas.width > 0 && canvas.height > 0) {
          dataUrl = canvas.toDataURL();
      }

      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      
      ctx.scale(dpr, dpr);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = currentColor.current;
      ctx.lineWidth = currentStrokeWidth.current;

      if (dataUrl) {
         const img = new Image();
         img.onload = () => {
             ctx.drawImage(img, 0, 0, img.width / dpr, img.height / dpr);
         };
         img.src = dataUrl;
      }
    };

    setTimeout(resizeCanvas, 0);
    
    const observer = new ResizeObserver(() => {
      resizeCanvas();
    });
    
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.strokeStyle = color;
    ctx.lineWidth = strokeWidth;
  }, [color, strokeWidth]);

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    if ('touches' in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    }
    return {
      x: (e as React.MouseEvent).clientX - rect.left,
      y: (e as React.MouseEvent).clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const { x, y } = getCoordinates(e);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing) return;
    const { x, y } = getCoordinates(e);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = (e?: React.MouseEvent | React.TouchEvent) => {
    if (e) {
      e.preventDefault();
    }
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.clearRect(0, 0, canvas.width / (window.devicePixelRatio || 1), canvas.height / (window.devicePixelRatio || 1));
    ctx.beginPath();
  };

  const handleExportClick = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setFullCanvasImage(canvas.toDataURL('image/png'));
    setShowCropModal(true);
  };

  const colors = ['#000000', '#1d4ed8', '#dc2626', '#059669'];

  return (
    <div className="h-[100dvh] w-full bg-white text-slate-900 font-sans flex flex-col overflow-hidden">
      {/* Navigation / Header */}
      <header className="flex items-center justify-between px-6 md:px-10 py-4 md:py-6 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-black rounded-sm flex items-center justify-center">
             <Pen className="w-5 h-5 text-white" strokeWidth={2} />
          </div>
          <span className="text-xl font-bold tracking-tight">Firma<span className="font-normal opacity-50">Virtual</span></span>
        </div>
        <div className="flex items-center gap-4 md:gap-8">
          <nav className="hidden md:flex gap-6 text-sm font-medium text-slate-500">
            <a href="#" className="text-black">Canvas</a>
            <a href="#" className="hover:text-black transition-colors">History</a>
            <a href="#" className="hover:text-black transition-colors">Templates</a>
          </nav>
          <div className="hidden md:block h-4 w-px bg-slate-200"></div>
          <button 
            onClick={handleExportClick}
            className="px-5 py-2 bg-black text-white text-sm font-medium rounded-full hover:bg-slate-800 transition-colors flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export PNG</span>
            <span className="sm:hidden">Exportar</span>
          </button>
        </div>
      </header>

      {/* Main Editor Area */}
      <main className="flex-1 flex flex-col md:flex-row bg-slate-50/50 p-4 md:p-10 gap-6 md:gap-10 overflow-hidden">
        
        {/* Sidebar Controls */}
        <aside className="w-full md:w-64 flex flex-col gap-8 shrink-0">
          <section>
            <h3 className="text-[11px] uppercase tracking-widest text-slate-400 font-bold mb-4">Pen Settings</h3>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-500">Stroke Weight</span>
                  <span className="font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">{strokeWidth}px</span>
                </div>
                <div className="relative h-1.5 bg-slate-200 rounded-full flex items-center">
                  <input 
                    type="range" 
                    min="1" 
                    max="10" 
                    value={strokeWidth} 
                    onChange={(e) => setStrokeWidth(parseInt(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    aria-label="Adjust stroke width"
                  />
                  <div 
                    className="h-full bg-black rounded-full pointer-events-none" 
                    style={{ width: `${(strokeWidth / 10) * 100}%` }}
                  ></div>
                </div>
              </div>
              
              <div>
                <span className="text-xs text-slate-500 block mb-2">Ink Color</span>
                <div className="flex gap-3">
                  {colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={`w-8 h-8 rounded-full transition-transform ${color === c ? 'ring-2 ring-offset-2 ring-black scale-110' : 'hover:scale-105'}`}
                      style={{ backgroundColor: c }}
                      aria-label={`Color ${c}`}
                    />
                  ))}
                  <button className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center pointer-events-none opacity-50">
                    <span className="text-lg leading-none opacity-40">+</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="hidden md:block">
            <h3 className="text-[11px] uppercase tracking-widest text-slate-400 font-bold mb-4">Smoothing</h3>
            <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
              <div className="w-10 h-5 bg-slate-900 rounded-full relative">
                <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full"></div>
              </div>
              <span className="text-sm text-slate-600">Stabilization</span>
            </div>
          </section>

          <div className="mt-auto hidden md:block">
            <button 
                onClick={clearCanvas}
                className="w-full flex items-center justify-center gap-2 py-4 border border-slate-200 bg-white rounded-xl text-sm font-medium text-slate-400 hover:text-red-500 hover:border-red-100 transition-all shadow-sm"
            >
              <Trash2 className="w-4 h-4" />
              Clear Canvas
            </button>
          </div>
        </aside>

        {/* The Canvas Interface */}
        <div className="flex-1 flex flex-col gap-4 min-w-0 md:h-full relative">
          <div 
             ref={containerRef}
             className="flex-1 relative bg-white rounded-2xl md:rounded-[32px] border border-slate-200 shadow-sm overflow-hidden touch-none"
             style={{ minHeight: '300px' }}
          >
            {/* Grid Pattern Background */}
            <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#e5e7eb 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
            
            {/* Signature Guidelines */}
            <div className="absolute bottom-[20%] left-[10%] right-[10%] md:bottom-32 md:left-20 md:right-20 h-px bg-slate-200 pointer-events-none"></div>
            <div className="absolute bottom-[20%] left-[10%] mb-2 md:bottom-36 md:left-20 text-[10px] md:text-xs uppercase tracking-widest text-slate-300 font-bold pointer-events-none">Sign here</div>

            <canvas
              ref={canvasRef}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              onTouchCancel={stopDrawing}
              className="absolute inset-0 cursor-crosshair touch-none w-full h-full"
              tabIndex={0}
            />

            {/* Status Indicators */}
            <div className="absolute top-4 left-4 md:top-6 md:left-6 px-3 py-1 bg-green-50 text-green-600 text-[10px] font-bold uppercase rounded-full border border-green-100 flex items-center gap-2 pointer-events-none">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
              Ready to Capture
            </div>
          </div>
          
          <div className="md:hidden">
            <button 
                onClick={clearCanvas}
                className="w-full flex items-center justify-center gap-2 py-4 border border-slate-200 bg-white rounded-xl text-sm font-medium text-slate-400 hover:text-red-500 hover:border-red-100 transition-all shadow-sm"
            >
              <Trash2 className="w-4 h-4" />
              Clear Canvas
            </button>
          </div>

          {/* Footer Info */}
          <div className="hidden md:flex justify-between items-center px-4 py-2">
            <div className="flex gap-4">
              <div className="text-xs text-slate-400">Resolution: <span className="text-slate-600">Dynamic</span></div>
              <div className="text-xs text-slate-400">Format: <span className="text-slate-600">Transparent PNG</span></div>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-black"></div>
              <div className="w-2 h-2 rounded-full bg-slate-200"></div>
              <div className="w-2 h-2 rounded-full bg-slate-200"></div>
              <span className="text-[10px] text-slate-400 ml-2">V 2.0.4</span>
            </div>
          </div>
        </div>

      </main>

      {showCropModal && fullCanvasImage && (
        <CropModal 
          imageSrc={fullCanvasImage} 
          onClose={() => setShowCropModal(false)} 
        />
      )}
    </div>
  );
}

function CropModal({ imageSrc, onClose }: { imageSrc: string, onClose: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [startPos, setStartPos] = useState<{x: number, y: number} | null>(null);
  const [currentPos, setCurrentPos] = useState<{x: number, y: number} | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    const isTouch = 'touches' in e;
    const clientX = isTouch ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = isTouch ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    const rect = imgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    setStartPos({ x, y });
    setCurrentPos({ x, y });
    setIsSelecting(true);
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isSelecting || !startPos) return;
    
    // Prevent default scrolling on mobile while cropping
    if ('touches' in e && e.cancelable) {
       e.preventDefault();
    }

    const isTouch = 'touches' in e;
    const clientX = isTouch ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = isTouch ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    const rect = imgRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const y = Math.max(0, Math.min(clientY - rect.top, rect.height));

    setCurrentPos({ x, y });
  };

  const handleMouseUp = () => {
    setIsSelecting(false);
  };

  const handleExport = () => {
    if (!startPos || !currentPos || !imgRef.current) return;
    const img = imgRef.current;

    const rect = img.getBoundingClientRect();
    const scaleX = img.naturalWidth / rect.width;
    const scaleY = img.naturalHeight / rect.height;

    const x1 = Math.min(startPos.x, currentPos.x) * scaleX;
    const y1 = Math.min(startPos.y, currentPos.y) * scaleY;
    const x2 = Math.max(startPos.x, currentPos.x) * scaleX;
    const y2 = Math.max(startPos.y, currentPos.y) * scaleY;

    const width = x2 - x1;
    const height = y2 - y1;

    if (width === 0 || height === 0) return;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(img, x1, y1, width, height, 0, 0, width, height);
    
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = 'firma-recortada.png';
    link.href = dataUrl;
    link.click();
    onClose();
  };

  const cropBoxStyle = startPos && currentPos ? {
    left: `${Math.min(startPos.x, currentPos.x)}px`,
    top: `${Math.min(startPos.y, currentPos.y)}px`,
    width: `${Math.abs(currentPos.x - startPos.x)}px`,
    height: `${Math.abs(currentPos.y - startPos.y)}px`,
  } : undefined;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Crop className="w-5 h-5 text-gray-500" />
            Recortar Firma
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600">
             <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-hidden p-6 flex flex-col items-center bg-gray-50 relative select-none">
           <p className="text-sm text-gray-500 mb-4 font-medium text-center">Dibuja un rectángulo para seleccionar el área a exportar</p>
           
           <div 
             className="relative border border-dashed border-gray-300 bg-white max-w-full overflow-hidden shadow-sm touch-none rounded-xl"
             ref={containerRef}
             onMouseDown={handleMouseDown}
             onMouseMove={handleMouseMove}
             onMouseUp={handleMouseUp}
             onMouseLeave={handleMouseUp}
             onTouchStart={handleMouseDown}
             onTouchMove={handleMouseMove}
             onTouchEnd={handleMouseUp}
             onTouchCancel={handleMouseUp}
           >
              <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#e5e7eb 1px, transparent 1px)', backgroundSize: '16px 16px' }}></div>
              <img 
                ref={imgRef} 
                src={imageSrc} 
                alt="Firma" 
                className="block pointer-events-none object-contain h-full min-w-[300px]"
                style={{ maxHeight: '50vh' }}
              />

              {cropBoxStyle && (
                <div 
                  className="absolute border-2 border-indigo-500 bg-indigo-500/20 pointer-events-none"
                  style={cropBoxStyle}
                />
              )}
           </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-white">
           <button 
             onClick={onClose}
             className="px-5 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
           >
             Cancelar
           </button>
           <button 
             onClick={handleExport}
             disabled={!startPos || !currentPos || Math.abs(currentPos.x - startPos.x) < 5 || Math.abs(currentPos.y - startPos.y) < 5}
             className="px-5 py-2.5 text-sm font-medium text-white bg-black rounded-full hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
           >
             <Download className="w-4 h-4" />
             Exportar Selección
           </button>
        </div>
      </div>
    </div>
  );
}
