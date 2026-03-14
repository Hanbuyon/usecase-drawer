import React, { useEffect, useRef, useState, useCallback } from 'react';
import mermaid from 'mermaid';
import './DiagramViewer.css';

interface DiagramViewerProps {
    diagramCode: string;
    diagramKey: string;
}

const DiagramViewer: React.FC<DiagramViewerProps> = ({ diagramCode, diagramKey }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [error, setError] = useState<string | null>(null);
    const [isRendering, setIsRendering] = useState(true);

    useEffect(() => {
        setScale(1);
        setPosition({ x: 0, y: 0 });
    }, [diagramKey]);

    useEffect(() => {
        const renderDiagram = async () => {
            if (!containerRef.current) return;
            setIsRendering(true);
            setError(null);

            try {
                mermaid.initialize({
                    startOnLoad: false,
                    theme: 'base',
                    themeVariables: {
                        primaryColor: '#ffffff',
                        primaryTextColor: '#1a1a2e',
                        primaryBorderColor: '#333333',
                        lineColor: '#333333',
                        secondaryColor: '#f8f9fa',
                        tertiaryColor: '#e9ecef',
                        fontFamily: 'Cairo, sans-serif',
                        fontSize: '14px',
                        nodeBorder: '#333333',
                        mainBkg: '#ffffff',
                        nodeTextColor: '#1a1a2e',
                        clusterBkg: '#f0f4f8',
                        clusterBorder: '#333333',
                        edgeLabelBackground: '#ffffff',
                    },
                    flowchart: {
                        useMaxWidth: false,
                        htmlLabels: true,
                        curve: 'basis',
                        padding: 15,
                        nodeSpacing: 30,
                        rankSpacing: 50,
                    },
                    securityLevel: 'loose',
                });

                // Clear previous
                containerRef.current.innerHTML = '';

                const uniqueId = `mermaid-${diagramKey}-${Date.now()}`;
                const { svg } = await mermaid.render(uniqueId, diagramCode);

                if (containerRef.current) {
                    containerRef.current.innerHTML = svg;

                    // Style the SVG
                    const svgElement = containerRef.current.querySelector('svg');
                    if (svgElement) {
                        svgElement.style.maxWidth = 'none';
                        svgElement.style.width = 'auto';
                        svgElement.style.height = 'auto';
                        svgElement.style.minWidth = '800px';
                    }
                }
            } catch (err) {
                console.error('Mermaid render error:', err);
                setError(`خطأ في عرض المخطط: ${err}`);
            } finally {
                setIsRendering(false);
            }
        };

        renderDiagram();
    }, [diagramCode, diagramKey]);

    const handleZoomIn = useCallback(() => {
        setScale(prev => Math.min(prev + 0.2, 3));
    }, []);

    const handleZoomOut = useCallback(() => {
        setScale(prev => Math.max(prev - 0.2, 0.3));
    }, []);

    const handleResetZoom = useCallback(() => {
        setScale(1);
        setPosition({ x: 0, y: 0 });
    }, []);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        setIsDragging(true);
        setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }, [position]);

    const handleMouseMove = useCallback((e: React.MouseEvent) => {
        if (!isDragging) return;
        setPosition({
            x: e.clientX - dragStart.x,
            y: e.clientY - dragStart.y,
        });
    }, [isDragging, dragStart]);

    const handleMouseUp = useCallback(() => {
        setIsDragging(false);
    }, []);

    const handleWheel = useCallback((e: React.WheelEvent) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        setScale(prev => Math.max(0.3, Math.min(3, prev + delta)));
    }, []);

    return (
        <div className="diagram-viewer">
            <div className="zoom-controls">
                <button className="zoom-btn" onClick={handleZoomIn} title="تكبير">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="8" y1="11" x2="14" y2="11" />
                        <line x1="11" y1="8" x2="11" y2="14" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                </button>
                <span className="zoom-level">{Math.round(scale * 100)}%</span>
                <button className="zoom-btn" onClick={handleZoomOut} title="تصغير">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="8" y1="11" x2="14" y2="11" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                </button>
                <button className="zoom-btn reset-btn" onClick={handleResetZoom} title="إعادة تعيين">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 4v6h6" />
                        <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                    </svg>
                </button>
            </div>

            {isRendering && (
                <div className="diagram-loading">
                    <div className="loading-spinner"></div>
                    <p>جاري تحميل المخطط...</p>
                </div>
            )}

            {error && (
                <div className="diagram-error">
                    <p>{error}</p>
                </div>
            )}

            <div
                className={`diagram-canvas ${isDragging ? 'dragging' : ''}`}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onWheel={handleWheel}
            >
                <div
                    id="diagram-content"
                    className="diagram-content"
                    ref={containerRef}
                    style={{
                        transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                        transformOrigin: 'center center',
                    }}
                />
            </div>
        </div>
    );
};

export default DiagramViewer;
