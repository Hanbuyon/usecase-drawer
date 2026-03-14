import React, { useMemo, useState, useCallback, useRef, useEffect } from 'react';
import { actors, overviewUseCases, type ActorData, type UseCase } from '../data/useCasesData';
import './UMLDiagram.css';

// ==================== Constants ====================
const OVAL_RX = 85;
const OVAL_RY = 28;
const UC_VGAP = 100;
const GRP_COL_W = 240;
const GRP_COL_GAP = 140;
const GRP_ROW_GAP = 100;
const GRP_TITLE_H = 34;
const GRP_INNER_PAD = 24;
const BD_PAD = 60;
const ACTOR_AREA = 200;

const ACTOR_COLORS: Record<string, string> = {
    'الضيف/المسافر': '#f25f5c',
    'المالك': '#247ba0',
    'المستأجر': '#70c1b3',
    'مختص الشركاء': '#f4a261',
    'مختص الدعم': '#e76f51',
    'المسؤول المالي': '#50514f',
    'مدير النظام': '#b5838d'
};
const getActorColor = (name: string) => ACTOR_COLORS[name] || '#555';

const REL_COLORS = {
    include: '#4a4e69', // Deep gray-blue for include
    extend: '#9a8c98'   // Muted purple for extend
};

// ==================== Types ====================
interface Pos { x: number; y: number }
interface UCNode { code: string; name: string; pos: Pos }
interface ActNode { id: string; name: string; pos: Pos; conns: string[] }
interface Rel { type: 'include' | 'extend'; from: string; to: string }
interface GrpBox { title: string; x: number; y: number; w: number; h: number }
interface Layout {
    w: number; h: number;
    bd: { x: number; y: number; w: number; h: number; title: string };
    ucs: UCNode[];
    actors: ActNode[];
    rels: Rel[];
    grpBoxes: GrpBox[];
    loginNote: Pos | null;
}

// ==================== Grouping & Layout logic (Unchanged structure) ====================
const GROUP_LABELS: Record<string, Record<string, string>> = {
    guest: { 'UC-Auth': 'المصادقة والتسجيل', 'UC-G1': 'إدارة الحساب', 'UC-G2': 'البحث والاستكشاف', 'UC-G3': 'تفاصيل العقار', 'UC-G4': 'عملية الحجز', 'UC-G5': 'إدارة الحجوزات', 'UC-G6': 'التقييم والمراجعات', 'UC-G7': 'المساعد الذكي', 'UC-G8': 'برنامج الولاء' },
    owner: { 'UC-Auth': 'المصادقة', 'UC-H1': 'تسجيل المالك', 'UC-H2': 'إدارة العقارات', 'UC-H3': 'التسعير والتوفر', 'UC-H4': 'إدارة الحجوزات', 'UC-H5': 'الإدارة المالية', 'UC-H6': 'التواصل', 'UC-H7': 'التحليلات', 'UC-H8': 'إدارة الإيجار', 'UC-H9': 'الصيانة والانتقال', 'UC-H10': 'المالية الإيجارية', 'UC-H11': 'إدارة الموظفين' },
    tenant: { 'UC-Auth': 'المصادقة', 'UC-T1': 'التسجيل وطلب الإيجار', 'UC-T2': 'العقد والوثائق', 'UC-T3': 'المدفوعات', 'UC-T4': 'الصيانة والتواصل', 'UC-T5': 'البحث والاستكشاف' },
    partners: { 'UC-Auth': 'المصادقة', 'UC-P1': 'لوحة العمل', 'UC-P2': 'مراجعة طلبات التسجيل', 'UC-P3': 'إدارة جودة المحتوى', 'UC-P4': 'إدارة حسابات الملاك' },
    support: { 'UC-Auth': 'المصادقة', 'UC-S1': 'لوحة الدعم', 'UC-S2': 'إدارة التذاكر', 'UC-S3': 'حل النزاعات', 'UC-S4': 'البحث عن المستخدمين' },
    financial: { 'UC-Auth': 'المصادقة', 'UC-F1': 'المؤشرات المالية', 'UC-F2': 'سجل المعاملات', 'UC-F3': 'مدفوعات الملاك', 'UC-F4': 'إدارة العمولات', 'UC-F5': 'التقارير المالية' },
    admin: { 'UC-Auth': 'المصادقة', 'UC-A1': 'إدارة المستخدمين', 'UC-A2': 'السياسات والإعدادات', 'UC-A3': 'لوحة التحكم', 'UC-A4': 'الذكاء الاصطناعي والأمان' },
};

function groupUCs(actor: ActorData): { label: string; ucs: UseCase[] }[] {
    const labels = GROUP_LABELS[actor.id] || {};
    const prefixes = Object.keys(labels);
    const grouped: Record<string, UseCase[]> = {};
    const order: string[] = [];
    for (const uc of actor.useCases) {
        let best = '';
        for (const p of prefixes) if (uc.code.startsWith(p) && p.length > best.length) best = p;
        const lbl = labels[best] || 'أخرى';
        if (!grouped[lbl]) { grouped[lbl] = []; order.push(lbl); }
        grouped[lbl].push(uc);
    }
    return order.map(label => ({ label, ucs: grouped[label] }));
}

function parseRels(actor: ActorData) {
    const codes = new Set(actor.useCases.map(u => u.code));
    const includedBy = new Set<string>();
    const rels: Rel[] = [];
    const relActorConns = new Map<string, string[]>();

    for (const uc of actor.useCases) {
        if (uc.code === 'UC-Auth-01') continue;
        const parts = uc.relationships.split(',').map(s => s.trim()).filter(Boolean);
        for (const p of parts) {
            if (p.startsWith('include ')) {
                const t = p.slice(8);
                if (t === 'UC-Auth-01') continue;
                if (codes.has(t)) { rels.push({ type: 'include', from: uc.code, to: t }); includedBy.add(t); }
            } else if (p.startsWith('extend ')) {
                const t = p.slice(7);
                if (codes.has(t)) { rels.push({ type: 'extend', from: uc.code, to: t }); includedBy.add(uc.code); }
            } else if (p.startsWith('actor:')) {
                const a = p.slice(6);
                if (!relActorConns.has(a)) relActorConns.set(a, []);
                relActorConns.get(a)!.push(uc.code);
            }
        }
    }

    const actorConns = actor.useCases.filter(u => u.code !== 'UC-Auth-01' && !includedBy.has(u.code)).map(u => u.code);
    return { rels, actorConns, relActorConns };
}

function computeActorLayout(actorId: string): Layout {
    const actor = actors.find(a => a.id === actorId)!;
    const groups = groupUCs(actor);
    const { rels, actorConns, relActorConns } = parseRels(actor);

    const GRID_COLS = 3;
    const ucNodes: UCNode[] = [];
    const grpBoxes: GrpBox[] = [];

    const gridRows: { label: string; ucs: UseCase[] }[][] = [];
    for (let i = 0; i < groups.length; i += GRID_COLS) {
        gridRows.push(groups.slice(i, i + GRID_COLS));
    }

    let curY = BD_PAD + 60;
    const bdX = ACTOR_AREA;

    for (const row of gridRows) {
        let maxH = 0;
        for (let c = 0; c < row.length; c++) {
            const g = row[c];
            const gx = BD_PAD + c * (GRP_COL_W + GRP_COL_GAP);
            const gy = curY;
            const ucCount = g.ucs.length;
            const gHeight = GRP_TITLE_H + GRP_INNER_PAD + ucCount * UC_VGAP + GRP_INNER_PAD;

            grpBoxes.push({ title: g.label, x: gx + bdX, y: gy, w: GRP_COL_W, h: gHeight });

            for (let i = 0; i < g.ucs.length; i++) {
                const ux = gx + GRP_COL_W / 2;
                const uy = gy + GRP_TITLE_H + GRP_INNER_PAD + i * UC_VGAP + OVAL_RY;
                ucNodes.push({ code: g.ucs[i].code, name: g.ucs[i].name, pos: { x: ux + bdX, y: uy } });
            }
            if (gHeight > maxH) maxH = gHeight;
        }
        curY += maxH + GRP_ROW_GAP;
    }

    const bdW = GRID_COLS * GRP_COL_W + (GRID_COLS - 1) * GRP_COL_GAP + BD_PAD * 2;
    const bdH = curY + BD_PAD - GRP_ROW_GAP + 20;
    const bdY = 20;

    const allActors: ActNode[] = [];
    const connsPerRow: string[][] = Array.from({ length: gridRows.length }, () => []);
    for (const code of actorConns) {
        let rowIdx = 0;
        for (let r = 0; r < gridRows.length; r++) {
            for (const g of gridRows[r]) {
                if (g.ucs.some(u => u.code === code)) { rowIdx = r; break; }
            }
        }
        connsPerRow[rowIdx].push(code);
    }

    let actY = bdY + 100;
    for (let r = 0; r < gridRows.length; r++) {
        const row = gridRows[r];
        const maxUCs = Math.max(...row.map(g => g.ucs.length));
        const rowH = GRP_TITLE_H + GRP_INNER_PAD + maxUCs * UC_VGAP + GRP_INNER_PAD;
        if (connsPerRow[r].length > 0) {
            allActors.push({ id: `actor_main_${r}`, name: actor.nameAr, pos: { x: bdX - 90, y: actY + rowH / 2 }, conns: connsPerRow[r] });
        }
        actY += rowH + GRP_ROW_GAP;
    }

    const relNames = Array.from(relActorConns.keys());
    for (let i = 0; i < relNames.length; i++) {
        const spacing = bdH / (relNames.length + 1);
        allActors.push({ id: `actor_rel_${i}`, name: relNames[i], pos: { x: bdX + bdW + 90, y: bdY + spacing * (i + 1) }, conns: relActorConns.get(relNames[i])! });
    }

    return { w: bdX + bdW + ACTOR_AREA, h: bdY + bdH + 30, bd: { x: bdX, y: bdY, w: bdW, h: bdH, title: `منصة منازل - ${actor.nameAr}` }, ucs: ucNodes, actors: allActors, rels, grpBoxes, loginNote: { x: bdX + bdW / 2, y: bdY + 38 } };
}

function computeOverviewLayout(): Layout {
    // Simplified for brevity, similar structure
    const ucNodes: UCNode[] = [];
    const grpBoxes: GrpBox[] = [];
    const allActors: ActNode[] = [];
    const actorGroupMap: Record<string, typeof overviewUseCases> = {};
    for (const uc of overviewUseCases) {
        if (uc.code === 'UC-AUTH') continue;
        if (!actorGroupMap[uc.actor]) actorGroupMap[uc.actor] = [];
        actorGroupMap[uc.actor].push(uc);
    }

    const GRID_COLS = 2;
    const OV_COL_W = 300;
    const OV_COL_GAP = 200;
    const bdX = ACTOR_AREA;
    const bdY = 20;

    const contentW = GRID_COLS * OV_COL_W + (GRID_COLS - 1) * OV_COL_GAP + BD_PAD * 2;
    ucNodes.push({ code: 'UC-AUTH', name: 'تسجيل الدخول', pos: { x: bdX + contentW / 2, y: bdY + BD_PAD + OVAL_RY + 8 } });

    let curY = BD_PAD + 100;
    const actorNames = Object.keys(actorGroupMap);
    for (let i = 0; i < actorNames.length; i += GRID_COLS) {
        const row = actorNames.slice(i, i + GRID_COLS);
        let maxH = 0;
        for (let c = 0; c < row.length; c++) {
            const ucs = actorGroupMap[row[c]];
            const gx = BD_PAD + c * (OV_COL_W + OV_COL_GAP);
            const gHeight = GRP_TITLE_H + GRP_INNER_PAD + ucs.length * UC_VGAP + GRP_INNER_PAD;
            grpBoxes.push({ title: row[c], x: gx + bdX, y: curY, w: OV_COL_W, h: gHeight });

            const ucCodes = [];
            for (let j = 0; j < ucs.length; j++) {
                ucNodes.push({ code: ucs[j].code, name: ucs[j].name, pos: { x: gx + OV_COL_W / 2 + bdX, y: curY + GRP_TITLE_H + GRP_INNER_PAD + j * UC_VGAP + OVAL_RY } });
                ucCodes.push(ucs[j].code);
            }
            allActors.push({ id: `ov_act_${i}_${c}`, name: row[c], pos: { x: c === 0 ? bdX - 110 : bdX + contentW + 110, y: curY + gHeight / 2 }, conns: ucCodes });
            if (gHeight > maxH) maxH = gHeight;
        }
        curY += maxH + GRP_ROW_GAP;
    }

    const rels: Rel[] = [];
    for (const uc of overviewUseCases) {
        if (uc.code === 'UC-AUTH') continue;
        const parts = uc.relationship.split(',').map(s => s.trim());
        for (const p of parts) {
            if (p.startsWith('include ') && p.slice(8) !== 'UC-AUTH' && overviewUseCases.some(u => u.code === p.slice(8))) {
                rels.push({ type: 'include', from: uc.code, to: p.slice(8) });
            }
        }
    }

    const bdH = curY + BD_PAD;
    return { w: bdX + contentW + ACTOR_AREA, h: bdY + bdH + 30, bd: { x: bdX, y: bdY, w: contentW, h: bdH, title: 'المنظور العام' }, ucs: ucNodes, actors: allActors, rels, grpBoxes, loginNote: { x: bdX + contentW / 2, y: bdY + 38 } };
}

function computeFullLayout(): Layout {
    // Simplified for full system
    const ucNodes: UCNode[] = [];
    const grpBoxes: GrpBox[] = [];
    const allActors: ActNode[] = [];
    const contentW = 2 * 320 + 120 + BD_PAD * 2;
    const bdX = ACTOR_AREA, bdY = 20;
    let curY = BD_PAD + 60;

    for (let ai = 0; ai < actors.length; ai += 2) {
        const rowActors = actors.slice(ai, ai + 2);
        let maxH = 0;
        for (let c = 0; c < rowActors.length; c++) {
            const topUCs = rowActors[c].useCases.slice(0, 10);
            const gx = BD_PAD + c * (320 + 120);
            const gH = GRP_TITLE_H + GRP_INNER_PAD + topUCs.length * UC_VGAP + GRP_INNER_PAD;
            grpBoxes.push({ title: rowActors[c].nameAr, x: gx + bdX, y: curY, w: 320, h: gH });

            const ucCodes = [];
            for (let j = 0; j < topUCs.length; j++) {
                const code = topUCs[j].code + '_f';
                ucNodes.push({ code, name: topUCs[j].name, pos: { x: gx + 160 + bdX, y: curY + GRP_TITLE_H + GRP_INNER_PAD + j * UC_VGAP + OVAL_RY } });
                ucCodes.push(code);
            }
            allActors.push({ id: `full_act_${ai}_${c}`, name: rowActors[c].nameAr, pos: { x: c === 0 ? bdX - 90 : bdX + contentW + 90, y: curY + gH / 2 }, conns: ucCodes });
            if (gH > maxH) maxH = gH;
        }
        curY += maxH + GRP_ROW_GAP;
    }
    return { w: bdX + contentW + ACTOR_AREA, h: bdY + curY + BD_PAD + 30, bd: { x: bdX, y: bdY, w: contentW, h: curY + BD_PAD, title: 'المخطط الشامل' }, ucs: ucNodes, actors: allActors, rels: [], grpBoxes, loginNote: null };
}

// ==================== Interactivity SVG Helpers ====================
function ellipseEdge(cx: number, cy: number, rx: number, ry: number, tx: number, ty: number): Pos {
    const angle = Math.atan2(ty - cy, tx - cx);
    return { x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) };
}

interface InteractiveLineProps {
    id: string;
    p1: Pos;
    p2: Pos;
    startIsOval?: boolean;
    endIsOval?: boolean;
    dashed?: boolean;
    arrow?: string;
    color: string;
    joints: Pos[];
    onAddJoint: (id: string, index: number, pos: Pos) => void;
    onDragJointStart: (id: string, index: number, e: React.MouseEvent) => void;
    onRemoveJoint: (id: string, index: number) => void;
}

const InteractiveLine: React.FC<InteractiveLineProps> = ({ id, p1, p2, startIsOval, endIsOval, dashed, arrow, color, joints, onAddJoint, onDragJointStart, onRemoveJoint }) => {
    const pts = [p1, ...(joints || []), p2];

    // Adjust connecting ends to boundary of Ovals natively
    if (pts.length >= 2) {
        if (startIsOval) pts[0] = ellipseEdge(p1.x, p1.y, OVAL_RX, OVAL_RY, pts[1].x, pts[1].y);
        if (endIsOval) pts[pts.length - 1] = ellipseEdge(p2.x, p2.y, OVAL_RX, OVAL_RY, pts[pts.length - 2].x, pts[pts.length - 2].y);
    }

    const d = `M ${pts[0].x} ${pts[0].y} ` + pts.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ');

    // Arrow & Label calculations
    let labelG = null;
    let arrowHeadG = null;
    if (arrow) {
        // Label goes on middle segment
        const midIdx = Math.floor((pts.length - 1) / 2);
        const mx = (pts[midIdx].x + pts[midIdx + 1].x) / 2;
        const my = (pts[midIdx].y + pts[midIdx + 1].y) / 2;

        // Arrowhead goes on last segment pointing to pt2
        const last1 = pts[pts.length - 2];
        const last2 = pts[pts.length - 1];
        const angle = Math.atan2(last2.y - last1.y, last2.x - last1.x);
        const aLen = 10;
        const ax = last2.x - aLen * Math.cos(angle - 0.4);
        const ay = last2.y - aLen * Math.sin(angle - 0.4);
        const bx = last2.x - aLen * Math.cos(angle + 0.4);
        const by = last2.y - aLen * Math.sin(angle + 0.4);

        arrowHeadG = <polygon points={`${last2.x},${last2.y} ${ax},${ay} ${bx},${by}`} fill={color} />;
        labelG = (
            <g>
                <rect x={mx - 32} y={my - 10} width={64} height={16} rx={3} fill="#fff" stroke={color} strokeWidth={0.5} opacity={0.9} style={{ pointerEvents: 'none' }} />
                <text x={mx} y={my + 3} textAnchor="middle" fontFamily="Cairo" fontSize={9} fontWeight={800} fill={color} style={{ pointerEvents: 'none' }}>{arrow}</text>
            </g>
        );
    }

    // Midpoints to add joints
    const midMarkers = [];
    for (let i = 0; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) / 2;
        const my = (pts[i].y + pts[i + 1].y) / 2;
        midMarkers.push(
            <circle
                key={`mid-${i}`} cx={mx} cy={my} r={7} fill={color} opacity={0.15} style={{ cursor: 'pointer', transition: 'opacity 0.2s' }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.8')}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.15')}
                onMouseDown={() => onAddJoint(id, i, { x: mx, y: my })}
                title="انقر لإضافة مفصل"
            />
        );
    }

    return (
        <g className="interactive-line">
            {/* Invisible thick path for hovering/selection could be added, but midpoints are easier! */}
            <path d={d} fill="none" stroke={color} strokeWidth={dashed ? 1.5 : 1.2} strokeDasharray={dashed ? "7,5" : "none"} style={{ pointerEvents: 'none' }} />
            {arrowHeadG}
            {labelG}

            {/* Joint handles */}
            {joints.map((jp, i) => (
                <circle
                    key={`joint-${i}`} cx={jp.x} cy={jp.y} r={5} fill="#fff" stroke={color} strokeWidth={2} style={{ cursor: 'grab' }}
                    onMouseDown={(e) => onDragJointStart(id, i, e)}
                    onDoubleClick={() => onRemoveJoint(id, i)}
                    title="اسحب لتغيير مسار الخط، انقر نقراً مزدوجاً للحذف"
                />
            ))}

            {/* Segment midpoints (+ to add joint) */}
            {midMarkers}
        </g>
    );
};

// ==================== Main Component ====================
interface UMLDiagramProps { activeTab: string }

const UMLDiagram: React.FC<UMLDiagramProps> = ({ activeTab }) => {
    const [scale, setScale] = useState(0.7);
    const [pan, setPan] = useState<Pos>({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const [draggedNode, setDraggedNode] = useState<string | null>(null);
    const [draggedJoint, setDraggedJoint] = useState<{ id: string, index: number } | null>(null);

    const [nodesPos, setNodesPos] = useState<Record<string, Pos>>({});
    const [joints, setJoints] = useState<Record<string, Pos[]>>({});

    const panStart = useRef<Pos>({ x: 0, y: 0 });
    const svgRef = useRef<SVGSVGElement>(null);

    const layout = useMemo<Layout>(() => {
        if (activeTab === 'overview') return computeOverviewLayout();
        if (activeTab === 'all') return computeFullLayout();
        return computeActorLayout(activeTab);
    }, [activeTab]);

    useEffect(() => {
        const freshPos: Record<string, Pos> = {};
        layout.ucs.forEach(uc => freshPos[uc.code] = uc.pos);
        layout.actors.forEach(act => freshPos[act.id] = act.pos);
        setNodesPos(freshPos);
        setJoints({}); // Reset custom joints on tab change
        setPan({ x: 0, y: 0 });
        setScale(0.7);
    }, [layout]);

    const resetView = useCallback(() => {
        setScale(0.7);
        setPan({ x: 0, y: 0 });
        const freshPos: Record<string, Pos> = {};
        layout.ucs.forEach(uc => freshPos[uc.code] = uc.pos);
        layout.actors.forEach(act => freshPos[act.id] = act.pos);
        setNodesPos(freshPos);
        setJoints({});
    }, [layout]);

    const getSvgPoint = (e: React.MouseEvent) => {
        if (!svgRef.current) return { x: 0, y: 0 };
        const pt = svgRef.current.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        return pt.matrixTransform(svgRef.current.getScreenCTM()?.inverse());
    };

    const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
        if ((e.target as Element).tagName === 'circle' || (e.target as Element).closest('.draggable')) return;
        setIsPanning(true);
        panStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    }, [pan]);

    const onMouseMove = useCallback((e: React.MouseEvent) => {
        if (isPanning) {
            setPan({ x: e.clientX - panStart.current.x, y: e.clientY - panStart.current.y });
        } else if (draggedNode) {
            const svgP = getSvgPoint(e);
            setNodesPos(prev => ({ ...prev, [draggedNode]: { x: svgP.x, y: svgP.y } }));
        } else if (draggedJoint) {
            const svgP = getSvgPoint(e);
            setJoints(prev => {
                const next = { ...prev };
                const arr = [...(next[draggedJoint.id] || [])];
                arr[draggedJoint.index] = { x: svgP.x, y: svgP.y };
                next[draggedJoint.id] = arr;
                return next;
            });
        }
    }, [isPanning, draggedNode, draggedJoint]);

    const onMouseUp = useCallback(() => {
        setIsPanning(false);
        setDraggedNode(null);
        setDraggedJoint(null);
    }, []);

    const handleAddJoint = useCallback((id: string, insertIndex: number, pos: Pos) => {
        setJoints(prev => {
            const next = { ...prev };
            const arr = [...(next[id] || [])];
            arr.splice(insertIndex, 0, pos);
            next[id] = arr;
            return next;
        });
        // Immediately select it for dragging (newly inserted joint inherits the `insertIndex`)
        setDraggedJoint({ id, index: insertIndex });
    }, []);

    const handleRemoveJoint = useCallback((id: string, index: number) => {
        setJoints(prev => {
            const next = { ...prev };
            const arr = [...(next[id] || [])];
            arr.splice(index, 1);
            next[id] = arr;
            return next;
        });
    }, []);

    return (
        <div className="uml-viewer">
            <div className="uml-zoom-bar">
                <button onClick={() => setScale(s => Math.min(s + 0.1, 2.5))} title="تكبير">＋</button>
                <span>{Math.round(scale * 100)}%</span>
                <button onClick={() => setScale(s => Math.max(s - 0.1, 0.2))} title="تصغير">－</button>
                <button className="reset-view" onClick={resetView}>↺ إعادة التهيئة</button>
                <div className="drag-hint">💡 يمكنك تحريك أي شيء! لكسر وتوجيه الخطوط، اضغط على الدوائر المخفية في نصف الخط.</div>
            </div>

            <div
                className={`uml-canvas ${isPanning ? 'grabbing' : ''}`}
                onMouseDown={handleCanvasMouseDown}
                onMouseMove={onMouseMove}
                onMouseUp={onMouseUp}
                onMouseLeave={onMouseUp}
                onWheel={(e) => { e.preventDefault(); setScale(s => Math.max(0.2, Math.min(2.5, s + (e.deltaY > 0 ? -0.05 : 0.05)))); }}
            >
                <div id="diagram-content" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`, transformOrigin: 'top center' }}>
                    <svg ref={svgRef} width={layout.w} height={layout.h} viewBox={`0 0 ${layout.w} ${layout.h}`} style={{ background: '#fff' }}>

                        {/* General BG Frame */}
                        <rect x={layout.bd.x} y={layout.bd.y} width={layout.bd.w} height={layout.bd.h} fill="none" stroke="#222" strokeWidth={2.5} rx={8} />
                        <text x={layout.bd.x + layout.bd.w / 2} y={layout.bd.y + 24} textAnchor="middle" fontFamily="Cairo" fontSize={18} fontWeight={900} fill="#222">{layout.bd.title}</text>

                        {/* UC Group Frames */}
                        {layout.grpBoxes.map((g, i) => (
                            <g key={i} style={{ pointerEvents: 'none' }}>
                                <rect x={g.x} y={g.y} width={g.w} height={g.h} fill="none" stroke="#ddd" strokeWidth={1.5} strokeDasharray="8,5" rx={8} />
                                <text x={g.x + g.w / 2} y={g.y + 20} textAnchor="middle" fontFamily="Cairo" fontSize={13} fontWeight={800} fill="#999">{g.title}</text>
                            </g>
                        ))}

                        {/* Render Links Below Nodes */}
                        {layout.rels.map((r, i) => {
                            const fromP = nodesPos[r.from] || { x: 0, y: 0 };
                            const toP = nodesPos[r.to] || { x: 0, y: 0 };
                            const relId = `rel_${r.type}_${r.from}_${r.to}`;
                            return (
                                <InteractiveLine
                                    key={relId}
                                    id={relId}
                                    p1={fromP} p2={toP}
                                    startIsOval endIsOval
                                    dashed arrow={r.type === 'include' ? '«include»' : '«extend»'}
                                    color={REL_COLORS[r.type]}
                                    joints={joints[relId] || []}
                                    onAddJoint={handleAddJoint}
                                    onDragJointStart={(id, idx, e) => { e.stopPropagation(); setDraggedJoint({ id, index: idx }); }}
                                    onRemoveJoint={handleRemoveJoint}
                                />
                            );
                        })}

                        {layout.actors.map((act) => {
                            const actP = nodesPos[act.id] || act.pos;
                            const actColor = getActorColor(act.name);
                            return act.conns.map(code => {
                                const ucP = nodesPos[code];
                                if (!ucP) return null;
                                const assocId = `assoc_${act.id}_${code}`;
                                return (
                                    <InteractiveLine
                                        key={assocId}
                                        id={assocId}
                                        p1={actP} p2={ucP}
                                        endIsOval
                                        color={actColor}
                                        joints={joints[assocId] || []}
                                        onAddJoint={handleAddJoint}
                                        onDragJointStart={(id, idx, e) => { e.stopPropagation(); setDraggedJoint({ id, index: idx }); }}
                                        onRemoveJoint={handleRemoveJoint}
                                    />
                                );
                            });
                        })}

                        {/* Nodes */}
                        {layout.ucs.map(uc => {
                            const p = nodesPos[uc.code] || uc.pos;
                            return (
                                <g key={uc.code} className="uml-usecase draggable" transform={`translate(${p.x},${p.y})`} onMouseDown={(e) => { e.stopPropagation(); setDraggedNode(uc.code); }}>
                                    <ellipse cx={0} cy={0} rx={OVAL_RX} ry={OVAL_RY} fill="#fff" stroke="#111" strokeWidth={2} />
                                    <text x={0} y={4} textAnchor="middle" fontFamily="Cairo" fontSize={11} fontWeight={700} fill="#111" style={{ pointerEvents: 'none' }}>{uc.name}</text>
                                </g>
                            );
                        })}

                        {layout.actors.map((act) => {
                            const p = nodesPos[act.id] || act.pos;
                            const col = getActorColor(act.name);
                            return (
                                <g key={act.id} transform={`translate(${p.x},${p.y})`} className="uml-actor draggable" onMouseDown={(e) => { e.stopPropagation(); setDraggedNode(act.id); }}>
                                    <circle cx={0} cy={-24} r={10} fill="#fff" stroke={col} strokeWidth={2.5} />
                                    <line x1={0} y1={-14} x2={0} y2={6} stroke={col} strokeWidth={2.5} />
                                    <line x1={-14} y1={-4} x2={14} y2={-4} stroke={col} strokeWidth={2.5} />
                                    <line x1={0} y1={6} x2={-12} y2={24} stroke={col} strokeWidth={2.5} />
                                    <line x1={0} y1={6} x2={12} y2={24} stroke={col} strokeWidth={2.5} />
                                    <text y={42} textAnchor="middle" fontFamily="Cairo" fontSize={11} fontWeight={800} fill={col} style={{ pointerEvents: 'none' }}>{act.name}</text>
                                    <rect x={-30} y={-40} width={60} height={90} fill="transparent" />
                                </g>
                            );
                        })}

                    </svg>
                </div>
            </div>
        </div>
    );
};

export default React.memo(UMLDiagram);
