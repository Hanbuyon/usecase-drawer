import React, { useState, useEffect, useMemo, useRef } from 'react';
import mermaid from 'mermaid';
import { actors, type ActorData, type UseCase } from '../data/useCasesData';
import { getDefaultSequenceDiagram, getDefaultSequenceDescription } from '../data/mermaidGenerators';
import { exportSingleZip, exportAllZip, exportAllWord, type SequenceData } from '../utils/exportSequence';
import './SequenceViewer.css';

// Initialize mermaid for the sequence diagrams
mermaid.initialize({
    startOnLoad: false,
    theme: 'default',
    sequence: {
        diagramMarginX: 50,
        diagramMarginY: 10,
        actorMargin: 50,
        width: 150,
        height: 65,
        boxMargin: 10,
        boxTextMargin: 5,
        noteMargin: 10,
        messageMargin: 35,
        mirrorActors: true,
        bottomMarginAdj: 1,
        useMaxWidth: false,
        rightAngles: false,
        showSequenceNumbers: true,
    },
    fontFamily: 'Cairo, sans-serif'
});

const SequenceViewer: React.FC = () => {
    const [selectedUC, setSelectedUC] = useState<{ actor: ActorData, uc: UseCase } | null>(null);
    const [editableCode, setEditableCode] = useState<string>('');
    const [svgContent, setSvgContent] = useState<string>('');
    const [isExporting, setIsExporting] = useState<boolean>(false);
    const [exportProgress, setExportProgress] = useState<{ current: number, total: number } | null>(null);
    const [exportType, setExportType] = useState<string>('');
    const [showEditor, setShowEditor] = useState<boolean>(false);
    const mermaidRef = useRef<HTMLDivElement>(null);

    // Flatten all use cases from all actors
    const allItems = useMemo<SequenceData[]>(() => {
        const items: SequenceData[] = [];
        actors.forEach(actor => {
            actor.useCases.forEach(uc => {
                items.push({
                    actor,
                    uc,
                    code: getDefaultSequenceDiagram(actor, uc),
                    description: getDefaultSequenceDescription(uc),
                });
            });
        });
        return items;
    }, []);

    // Set initial selection
    useEffect(() => {
        if (allItems.length > 0 && !selectedUC) {
            handleSelect(allItems[0]);
        }
    }, [allItems]);

    const handleSelect = (item: SequenceData) => {
        setSelectedUC({ actor: item.actor, uc: item.uc });
        setEditableCode(item.code);
    };

    // Render Mermaid when code changes
    useEffect(() => {
        let isMounted = true;

        const renderDiagram = async () => {
            if (!editableCode || !mermaidRef.current) return;
            try {
                // Generate a unique ID for the graph
                const id = `seqGraph_${Math.random().toString(36).substr(2, 9)}`;
                const { svg } = await mermaid.render(id, editableCode);
                if (isMounted) {
                    setSvgContent(svg);
                }
            } catch (err: any) {
                console.error("Mermaid syntax error:", err);
                if (isMounted) {
                    setSvgContent(`<div style="color:red; padding:20px;">خطأ في صياغة المخطط: <br/>${err.message}</div>`);
                }
            }
        };

        const timeout = setTimeout(renderDiagram, 500); // debounce rendering
        return () => {
            isMounted = false;
            clearTimeout(timeout);
        };
    }, [editableCode]);

    const handleExportSingle = async () => {
        if (!selectedUC) return;
        setIsExporting(true);
        try {
            await exportSingleZip({
                actor: selectedUC.actor,
                uc: selectedUC.uc,
                code: editableCode,
                description: getDefaultSequenceDescription(selectedUC.uc)
            });
        } finally {
            setIsExporting(false);
        }
    };

    const handleExportZip = async () => {
        setIsExporting(true);
        setExportType('zip');
        setExportProgress({ current: 0, total: allItems.length });
        try {
            // Apply current edits to the overall list if we export all
            const itemsToExport = allItems.map(item => {
                if (selectedUC && item.uc.code === selectedUC.uc.code) {
                    return { ...item, code: editableCode };
                }
                return item;
            });
            await exportAllZip(itemsToExport, (current, total) => {
                setExportProgress({ current, total });
            });
        } finally {
            setIsExporting(false);
            setExportProgress(null);
        }
    };

    const handleExportWord = async () => {
        setIsExporting(true);
        setExportType('word');
        setExportProgress({ current: 0, total: allItems.length });
        try {
            const itemsToExport = allItems.map(item => {
                if (selectedUC && item.uc.code === selectedUC.uc.code) {
                    return { ...item, code: editableCode };
                }
                return item;
            });
            await exportAllWord(itemsToExport, (current, total) => {
                setExportProgress({ current, total });
            });
        } finally {
            setIsExporting(false);
            setExportProgress(null);
        }
    };

    return (
        <div className="sequence-viewer">
            {/* Sidebar */}
            <div className="seq-sidebar">
                <div className="seq-sidebar-header">
                    <h3>حالات الاستخدام (التسلسل)</h3>
                </div>

                <div className="seq-sidebar-actions">
                    <button className="seq-btn btn-word" onClick={handleExportWord} disabled={isExporting}>
                        {isExporting && exportType === 'word' ? 'جاري التصدير...' : '📄 تصدير الكل إلى Word'}
                    </button>
                    <button className="seq-btn btn-zip" onClick={handleExportZip} disabled={isExporting}>
                        {isExporting && exportType === 'zip' ? 'جاري التصدير...' : '🗂️ تحميل كل الصور (ZIP)'}
                    </button>

                    {exportProgress && (
                        <div style={{ padding: '10px 0', textAlign: 'center' }}>
                            <div style={{ fontSize: '0.85rem', marginBottom: '5px', color: '#1e293b', fontWeight: 'bold' }}>
                                تقدم وتصدير الحالات: {exportProgress.current} / {exportProgress.total}
                            </div>
                            <div style={{ width: '100%', backgroundColor: '#e2e8f0', borderRadius: '4px', height: '8px', overflow: 'hidden' }}>
                                <div style={{ width: `${Math.round((exportProgress.current / exportProgress.total) * 100)}%`, backgroundColor: '#3b82f6', height: '100%', transition: 'width 0.1s linear' }} />
                            </div>
                        </div>
                    )}
                </div>

                <ul className="seq-list">
                    {allItems.map((item) => {
                        const isActive = selectedUC?.uc.code === item.uc.code;
                        return (
                            <li key={item.uc.code}>
                                <button
                                    className={`seq-item-btn ${isActive ? 'active' : ''}`}
                                    onClick={() => handleSelect(item)}
                                >
                                    <span className="seq-actor-label">{item.actor.nameAr}</span>
                                    <span className="seq-uc-name">{item.uc.name}</span>
                                    <span className="seq-uc-code">{item.uc.code}</span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </div>

            {/* Main Area */}
            {selectedUC ? (
                <div className="seq-main">
                    <div className="seq-header">
                        <div className="seq-title-group">
                            <h2>{selectedUC.uc.name} ({selectedUC.uc.code})</h2>
                            <p>{getDefaultSequenceDescription(selectedUC.uc)}</p>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <button className="seq-btn btn-png" onClick={() => setShowEditor(!showEditor)} disabled={isExporting} style={{ backgroundColor: '#64748b' }}>
                                {showEditor ? 'إخفاء صياغة المخطط' : 'تعديل المخطط'}
                            </button>
                            <button className="seq-btn btn-png" onClick={handleExportSingle} disabled={isExporting}>
                                {isExporting ? '...' : '📸 تحميل صورة الحالة'}
                            </button>
                        </div>
                    </div>

                    <div className="seq-content" style={{ flexDirection: showEditor ? 'row' : 'column' }}>
                        {/* Editor Pane */}
                        {showEditor && (
                            <div className="seq-editor-pane">
                                <div className="seq-editor-header">
                                    <span>صياغة المخطط (Mermaid)</span>
                                </div>
                                <textarea
                                    className="seq-textarea"
                                    value={editableCode}
                                    onChange={(e) => setEditableCode(e.target.value)}
                                    spellCheck={false}
                                />
                            </div>
                        )}

                        {/* Viewer Pane */}
                        <div className="seq-view-pane">
                            <div className="mermaid-wrapper" ref={mermaidRef} dangerouslySetInnerHTML={{ __html: svgContent }} />
                        </div>
                    </div>
                </div>
            ) : (
                <div className="seq-empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <p>يرجى اختيار حالة استخدام من القائمة الجانبية</p>
                </div>
            )}
        </div>
    );
};

export default SequenceViewer;
