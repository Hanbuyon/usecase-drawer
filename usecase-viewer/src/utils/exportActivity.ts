import { Document, Packer, Paragraph, TextRun, ImageRun, HeadingLevel, PageBreak } from 'docx';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { toPng } from 'html-to-image';
import mermaid from 'mermaid';
import type { ActorData, UseCase } from '../data/useCasesData';

export interface ActivityData {
    actor: ActorData;
    uc: UseCase;
    code: string;
    description: string;
}

// Helper to render Mermaid to an SVG string off-screen
const renderMermaidToSvg = async (id: string, code: string): Promise<string> => {
    try {
        const { svg } = await mermaid.render(id, code);
        return svg;
    } catch (e) {
        console.error('Mermaid render error for', id, e);
        return '<svg width="100" height="100"><text x="10" y="20" fill="red">Error rendering</text></svg>';
    }
};

// Convert SVG string to PNG Data URL using an offscreen container
const svgToPngDataUrl = async (svgStr: string, width: number = 800, height: number = 600): Promise<string> => {
    return new Promise((resolve) => {
        const container = document.createElement('div');
        container.style.position = 'absolute';
        container.style.top = '-9999px';
        container.style.left = '-9999px';
        // Add minimal wrapper, html-to-image can be slow with thousands of deep nodes if not isolated
        container.innerHTML = svgStr;
        document.body.appendChild(container);

        const svgEl = container.querySelector('svg');
        if (svgEl) {
            svgEl.setAttribute('width', `${width}px`);
            svgEl.setAttribute('height', `${height}px`);
        }

        // Give DOM a frame to update
        requestAnimationFrame(() => {
            setTimeout(async () => {
                try {
                    if (svgEl) {
                        const dataUrl = await toPng(svgEl as unknown as HTMLElement, {
                            backgroundColor: '#ffffff',
                            pixelRatio: 1.5,
                            cacheBust: true,
                            skipFonts: true // Skips heavy font fetching which hangs html-to-image on large loops
                        });
                        document.body.removeChild(container);
                        resolve(dataUrl);
                    } else {
                        document.body.removeChild(container);
                        resolve('');
                    }
                } catch (err) {
                    document.body.removeChild(container);
                    console.error(err);
                    resolve('');
                }
            }, 50); // small delay
        });
    });
};

export const exportActivitySingleZip = async (item: ActivityData) => {
    const svg = await renderMermaidToSvg(`export_${item.uc.code}`, item.code);
    let retryCount = 0;
    let pngDataUrl = await svgToPngDataUrl(svg);

    // retry logic for large graphs if empty
    while (!pngDataUrl && retryCount < 3) {
        retryCount++;
        pngDataUrl = await svgToPngDataUrl(svg);
    }

    if (!pngDataUrl) return;

    fetch(pngDataUrl)
        .then(res => res.blob())
        .then(blob => saveAs(blob, `أنشطة_${item.uc.code}_${item.uc.name}.png`));
};

export const exportActivityAllZip = async (items: ActivityData[], onProgress?: (current: number, total: number) => void) => {
    const zip = new JSZip();

    let current = 0;
    for (const item of items) {
        current++;
        if (onProgress) onProgress(current, items.length);

        const svg = await renderMermaidToSvg(`zip_${item.uc.code.replace(/-/g, '_')}`, item.code);
        const pngDataUrl = await svgToPngDataUrl(svg);
        if (pngDataUrl) {
            const base64Data = pngDataUrl.replace(/^data:image\/png;base64,/, "");
            zip.file(`أنشطة_${item.uc.code}_${item.uc.name}.png`, base64Data, { base64: true });
        }
    }

    if (onProgress) onProgress(items.length, items.length);
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, "مخططات_الأنشطة_منازل.zip");
};

export const exportActivityAllWord = async (items: ActivityData[], onProgress?: (current: number, total: number) => void) => {
    const children: any[] = [];

    // Title Page
    children.push(
        new Paragraph({
            text: "مخططات الأنشطة - منصة منازل",
            heading: HeadingLevel.TITLE,
            alignment: "center",
            spacing: { after: 400 }
        })
    );
    children.push(
        new Paragraph({
            text: `تاريخ التصدير: ${new Date().toLocaleDateString('ar-EG')}`,
            alignment: "center",
            spacing: { after: 1200 }
        })
    );
    children.push(new Paragraph({ children: [new PageBreak()] }));

    let current = 0;
    for (let i = 0; i < items.length; i++) {
        current++;
        if (onProgress) onProgress(current, items.length);
        const item = items[i];

        // Use Case Name & Number
        children.push(
            new Paragraph({
                children: [
                    new TextRun({
                        text: `${i + 1}. حالة الاستخدام: ${item.uc.name} (${item.uc.code})`,
                        bold: true,
                        size: 32, // 16pt (half-points)
                        font: "Arial"
                    })
                ],
                spacing: { before: 400, after: 200 }
            })
        );

        // Actor
        children.push(
            new Paragraph({
                children: [
                    new TextRun({ text: "الممثل الأساسي: ", bold: true, font: "Arial", size: 24 }),
                    new TextRun({ text: item.actor.nameAr, font: "Arial", size: 24 })
                ],
                spacing: { after: 200 }
            })
        );

        // Description
        children.push(
            new Paragraph({
                children: [
                    new TextRun({ text: "الوصف: ", bold: true, font: "Arial", size: 24 }),
                    new TextRun({ text: item.description, font: "Arial", size: 24 })
                ],
                spacing: { after: 400 }
            })
        );

        // Generate Image (use clean ID)
        const cleanCode = item.uc.code.replace(/-/g, '_');
        const svg = await renderMermaidToSvg(`doc_${cleanCode}`, item.code);
        const pngDataUrl = await svgToPngDataUrl(svg, 850, 700);

        if (pngDataUrl) {
            const base64Data = pngDataUrl.replace(/^data:image\/png;base64,/, "");
            // Convert base64 to Uint8Array
            const binaryString = window.atob(base64Data);
            const len = binaryString.length;
            const bytes = new Uint8Array(len);
            for (let j = 0; j < len; j++) bytes[j] = binaryString.charCodeAt(j);

            children.push(
                new Paragraph({
                    children: [
                        new ImageRun({
                            type: 'png',
                            data: bytes,
                            transformation: {
                                width: 600,
                                height: 500
                            }
                        })
                    ],
                    alignment: "center",
                    spacing: { after: 800 }
                })
            );
        }

        // Add a page break after each diagram except the last one
        if (i < items.length - 1) {
            children.push(new Paragraph({ children: [new PageBreak()] }));
        }
    }

    if (onProgress) onProgress(items.length, items.length);

    const doc = new Document({
        sections: [{
            properties: {},
            children: children
        }]
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, "مخططات_الأنشطة_للنظام.docx");
};
