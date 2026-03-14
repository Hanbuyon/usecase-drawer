import React, { useState, useRef, useEffect } from 'react';
import { toPng, toJpeg } from 'html-to-image';
import { saveAs } from 'file-saver';
import './ExportButton.css';

interface ExportButtonProps {
    diagramKey: string;
}

type ExportFormat = 'png' | 'svg' | 'jpeg' | 'webp';

const ExportButton: React.FC<ExportButtonProps> = ({ diagramKey }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [exportFormat, setExportFormat] = useState<ExportFormat>('png');
    const [scale, setScale] = useState(2);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleExport = async () => {
        setIsExporting(true);
        try {
            const diagramElement = document.getElementById('diagram-content');
            if (!diagramElement) {
                alert('لم يتم العثور على المخطط');
                return;
            }

            const svgElement = diagramElement.querySelector('svg');
            if (!svgElement) {
                alert('لم يتم العثور على المخطط SVG');
                return;
            }

            const width = parseInt(svgElement.getAttribute('width') || '1000', 10);
            const height = parseInt(svgElement.getAttribute('height') || '1000', 10);

            const fileName = `منصة_منازل_${diagramKey}_${new Date().toISOString().split('T')[0]}`;

            const options = {
                quality: 1,
                pixelRatio: scale,
                backgroundColor: '#ffffff',
                width: width,
                height: height,
                style: {
                    fontFamily: 'Cairo, sans-serif',
                },
            };

            let blob: Blob | null = null;

            switch (exportFormat) {
                case 'png': {
                    const dataUrl = await toPng(svgElement as unknown as HTMLElement, options);
                    const response = await fetch(dataUrl);
                    blob = await response.blob();
                    saveAs(blob, `${fileName}.png`);
                    break;
                }
                case 'jpeg': {
                    const dataUrl = await toJpeg(svgElement as unknown as HTMLElement, { ...options, quality: 0.95 });
                    const response = await fetch(dataUrl);
                    blob = await response.blob();
                    saveAs(blob, `${fileName}.jpeg`);
                    break;
                }
                case 'svg': {
                    // Export raw SVG directly for better scaleable quality
                    const svgContent = svgElement.outerHTML;
                    // Add xml namespace if not present
                    const finalSvg = svgContent.includes('xmlns="http://www.w3.org/2000/svg"')
                        ? svgContent
                        : svgContent.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');

                    blob = new Blob([finalSvg], { type: 'image/svg+xml;charset=utf-8' });
                    saveAs(blob, `${fileName}.svg`);
                    break;
                }
                case 'webp': {
                    // WebP via canvas
                    const dataUrl = await toPng(svgElement as unknown as HTMLElement, options);
                    const img = new Image();
                    img.src = dataUrl;
                    await new Promise<void>((resolve) => {
                        img.onload = () => {
                            const canvas = document.createElement('canvas');
                            canvas.width = img.width;
                            canvas.height = img.height;
                            const ctx = canvas.getContext('2d');
                            if (ctx) {
                                ctx.fillStyle = '#ffffff';
                                ctx.fillRect(0, 0, canvas.width, canvas.height);
                                ctx.drawImage(img, 0, 0);
                                canvas.toBlob(
                                    (webpBlob) => {
                                        if (webpBlob) {
                                            saveAs(webpBlob, `${fileName}.webp`);
                                        }
                                        resolve();
                                    },
                                    'image/webp',
                                    0.95
                                );
                            } else {
                                resolve();
                            }
                        };
                    });
                    break;
                }
            }

            setIsOpen(false);
        } catch (err) {
            console.error('Export error:', err);
            alert('حدث خطأ أثناء التصدير');
        } finally {
            setIsExporting(false);
        }
    };

    const formats: { value: ExportFormat; label: string; desc: string }[] = [
        { value: 'png', label: 'PNG', desc: 'صورة شفافة عالية الجودة' },
        { value: 'svg', label: 'SVG', desc: 'رسومات متجهية قابلة للتكبير' },
        { value: 'jpeg', label: 'JPEG', desc: 'صورة مضغوطة للمشاركة' },
        { value: 'webp', label: 'WebP', desc: 'صورة حديثة بجودة عالية' },
    ];

    const scales = [
        { value: 1, label: '1x - عادي' },
        { value: 2, label: '2x - عالي' },
        { value: 3, label: '3x - عالي جداً' },
        { value: 4, label: '4x - فائق' },
    ];

    return (
        <div className="export-wrapper" ref={dropdownRef}>
            <button
                className="export-toggle-btn"
                onClick={() => setIsOpen(!isOpen)}
                disabled={isExporting}
            >
                {isExporting ? (
                    <>
                        <div className="export-spinner"></div>
                        <span>جاري التصدير...</span>
                    </>
                ) : (
                    <>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        <span>تصدير كصورة</span>
                        <svg className={`chevron ${isOpen ? 'open' : ''}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="6 9 12 15 18 9" />
                        </svg>
                    </>
                )}
            </button>

            {isOpen && (
                <div className="export-dropdown">
                    <div className="export-section">
                        <label className="export-label">نوع الصورة</label>
                        <div className="format-grid">
                            {formats.map((f) => (
                                <button
                                    key={f.value}
                                    className={`format-option ${exportFormat === f.value ? 'format-active' : ''}`}
                                    onClick={() => setExportFormat(f.value)}
                                >
                                    <span className="format-name">{f.label}</span>
                                    <span className="format-desc">{f.desc}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="export-section">
                        <label className="export-label">دقة الصورة</label>
                        <div className="scale-options">
                            {scales.map((s) => (
                                <button
                                    key={s.value}
                                    className={`scale-option ${scale === s.value ? 'scale-active' : ''}`}
                                    onClick={() => setScale(s.value)}
                                >
                                    {s.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        className="export-action-btn"
                        onClick={handleExport}
                        disabled={isExporting}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        تصدير {formats.find(f => f.value === exportFormat)?.label} بدقة {scale}x
                    </button>
                </div>
            )}
        </div>
    );
};

export default ExportButton;
