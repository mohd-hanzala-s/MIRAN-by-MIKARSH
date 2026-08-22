import React from 'react';
import { Plus, Edit2, Trash2, Flag, Check, ChevronDown, ChevronRight, User } from 'lucide-react';
import { UniversalOrgNode } from '../engine/universalExcelParser';

export type BlockStyleType = 'card' | 'compact' | 'minimal' | 'executive' | 'pill' | 'node' | 'outline' | 'avatar';
export type BlockShapeType = 'rounded' | 'rectangle' | 'pill' | 'capsule' | 'hexagon' | 'diamond' | 'circle' | 'outline';

interface OrgNodeBlockProps {
  node: UniversalOrgNode;
  parentName?: string | null;
  isSelected?: boolean;
  isMultiSelected?: boolean;
  isCollapsed?: boolean;
  hasChildren?: boolean;
  blockStyle?: BlockStyleType;
  shape?: BlockShapeType;
  accentColor?: string;
  onSelect: (node: UniversalOrgNode, isCtrlPressed?: boolean) => void;
  onAddChild: (parentNodeId: string) => void;
  onAddSibling: (parentNodeId: string | null) => void;
  onEdit: (node: UniversalOrgNode) => void;
  onDelete: (nodeId: string) => void;
  onToggleVacant: (nodeId: string) => void;
  onToggleCollapse?: (nodeId: string) => void;
}

export const OrgNodeBlock: React.FC<OrgNodeBlockProps> = ({
  node,
  parentName,
  isSelected,
  isMultiSelected,
  isCollapsed,
  hasChildren,
  blockStyle = 'card',
  shape = 'rounded',
  accentColor,
  onSelect,
  onAddChild,
  onAddSibling,
  onEdit,
  onDelete,
  onToggleVacant,
  onToggleCollapse
}) => {
  const directs = node.directReportIds ? node.directReportIds.length : 0;
  const totalGov = node.totalSubordinates ?? directs;
  const isVacant = node.isVacant;

  const getNLevel = (n: UniversalOrgNode): string => {
    const desig = (n.designation || '').toLowerCase();
    const lvl = (n.careerLevel || '').toLowerCase();

    if (desig.includes('ceo') || desig.includes('chief executive') || desig.includes('managing director') || lvl.includes('l10') || lvl.includes('l9 executive')) return 'N (Apex)';
    if (desig.includes('business head') || desig.includes('president') || desig.includes('evp') || lvl.includes('l9') || lvl.includes('l8 executive')) return 'N-1';
    if (desig.includes('head of') || desig.includes('vp') || desig.includes('vice president') || desig.includes('director') || desig.includes('general manager') || lvl.includes('l8') || lvl.includes('l7')) return 'N-2';
    if (desig.includes('principal') || desig.includes('lead') || desig.includes('project manager') || desig.includes('senior manager') || desig.includes('team lead') || lvl.includes('l6') || lvl.includes('l5')) return 'N-3';
    if (desig.includes('senior') || desig.includes('specialist') || desig.includes('consultant ii') || lvl.includes('l4')) return 'N-4';
    if (desig.includes('engineer') || desig.includes('consultant') || desig.includes('analyst') || desig.includes('developer') || lvl.includes('l3') || lvl.includes('l2')) return 'N-5';
    return 'N-6';
  };


  const getDynamicColor = () => {
    if (accentColor) return accentColor;
    const nLvl = getNLevel(node);
    if (nLvl.includes('Apex')) return '#0B132B'; // Deep Navy
    if (nLvl.includes('N-1')) return '#1E293B'; // Slate Navy
    if (nLvl.includes('N-2')) return '#2563EB'; // Corporate Blue
    if (nLvl.includes('N-3')) return '#4F46E5'; // Indigo
    if (nLvl.includes('N-4')) return '#0D9488'; // Teal
    return '#64748B'; // Slate
  };

  // Shape class mapping
  const getShapeClasses = () => {
    switch (shape) {
      case 'rectangle': return 'rounded-none';
      case 'pill': return 'rounded-full px-5';
      case 'capsule': return 'rounded-3xl';
      case 'circle': return 'rounded-full aspect-square flex flex-col justify-center items-center p-4';
      case 'diamond': return 'rotate-45 transform p-4 origin-center';
      case 'hexagon': return 'rounded-xl';
      case 'outline': return 'bg-transparent border-2';
      case 'rounded':
      default: return 'rounded-2xl';
    }
  };

  const activeColor = getDynamicColor();

  // Selection states
  const selectionClass = isMultiSelected
    ? 'ring-4 ring-[#2563EB] shadow-lg border-[#2563EB] scale-[1.02]'
    : isSelected
    ? 'ring-3 ring-[#2563EB]/80 shadow-md border-[#2563EB]'
    : 'border-slate-200/90 dark:border-slate-800 hover:border-blue-400 hover:shadow-md';

  const cardBg = isVacant
    ? 'bg-red-50/90 dark:bg-red-950/40'
    : blockStyle === 'outline'
    ? 'bg-transparent'
    : 'bg-white dark:bg-slate-900';

  // 1. MINIMAL STYLE
  if (blockStyle === 'minimal') {
    return (
      <div
        onClick={(e) => onSelect(node, e.ctrlKey || e.metaKey)}
        className={`w-[220px] p-2.5 ${getShapeClasses()} ${cardBg} border ${selectionClass} text-left cursor-pointer transition-all relative group select-none`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="truncate min-w-0">
            <div className="font-bold text-xs text-slate-900 dark:text-white truncate">{node.name}</div>
            <div className="text-[10px] text-slate-500 truncate">{node.designation}</div>
          </div>
          <span className="text-[8.5px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
            {node.careerLevel || 'L4'}
          </span>
        </div>
      </div>
    );
  }

  // 2. PILL STYLE
  if (blockStyle === 'pill') {
    return (
      <div
        onClick={(e) => onSelect(node, e.ctrlKey || e.metaKey)}
        className={`w-[260px] py-2 px-4 rounded-full ${cardBg} border ${selectionClass} flex items-center justify-between gap-2 cursor-pointer transition-all shadow-xs select-none`}
      >
        <div className="flex items-center gap-2 truncate">
          <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
            {node.name.charAt(0)}
          </div>
          <div className="truncate">
            <div className="font-bold text-xs text-slate-900 dark:text-white truncate">{node.name}</div>
            <div className="text-[9.5px] text-slate-500 truncate">{node.designation}</div>
          </div>
        </div>
        <span className="text-[8.5px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
          {node.careerLevel || 'L4'}
        </span>
      </div>
    );
  }

  // 3. EXECUTIVE STYLE
  if (blockStyle === 'executive') {
    return (
      <div
        onClick={(e) => onSelect(node, e.ctrlKey || e.metaKey)}
        className={`w-[320px] p-4 ${getShapeClasses()} ${cardBg} border-2 ${selectionClass} text-left flex flex-col justify-between cursor-pointer transition-all shadow-sm relative group select-none`}
        style={{ borderTopColor: activeColor, borderTopWidth: 4 }}
      >
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <span className="text-[8.5px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
              {node.department || 'Executive Leadership'}
            </span>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white tracking-tight leading-tight">{node.name}</h3>
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-0.5">{node.designation}</p>
          </div>
          <span className="px-2 py-0.5 rounded-md font-mono text-[9px] font-extrabold bg-[#0B132B] text-white shrink-0">
            {getNLevel(node)}
          </span>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[9.5px] font-mono text-slate-500">
          <span>Tier: <strong className="text-slate-700 dark:text-slate-300">{node.careerLevel || 'L10'}</strong></span>
          <span>Span: <strong className="text-blue-600">{directs} Directs</strong> ({totalGov} Total)</span>
        </div>
      </div>
    );
  }

  // 4. STANDARD CARD (Default NASAQ Card)
  return (
    <div
      onClick={(e) => onSelect(node, e.ctrlKey || e.metaKey)}
      className={`w-[290px] p-3.5 ${getShapeClasses()} ${cardBg} border-2 ${selectionClass} text-left flex flex-col justify-between shrink-0 cursor-pointer relative group transition-all duration-150 select-none`}
    >
      {/* Top Action Hover Bar */}
      <div className="absolute -top-3.5 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 bg-[#0B132B] text-white px-2.5 py-0.5 rounded-full shadow-xl z-20 text-[10px] font-bold">
        <button
          onClick={(e) => { e.stopPropagation(); onAddChild(node.id); }}
          className="hover:text-blue-400 p-0.5 flex items-center gap-0.5 cursor-pointer"
          title="Add Direct Subordinate (+ Child)"
        >
          <Plus className="w-3 h-3" />
          <span>Child</span>
        </button>
        <span className="text-slate-600">|</span>
        <button
          onClick={(e) => { e.stopPropagation(); onAddSibling(node.reportsToId); }}
          className="hover:text-purple-400 p-0.5 flex items-center gap-0.5 cursor-pointer"
          title="Add Peer/Sibling (+ Peer)"
        >
          <Plus className="w-3 h-3" />
          <span>Peer</span>
        </button>
        <span className="text-slate-600">|</span>
        <button
          onClick={(e) => { e.stopPropagation(); onEdit(node); }}
          className="hover:text-amber-400 p-0.5 cursor-pointer"
          title="Edit Details"
        >
          <Edit2 className="w-3 h-3" />
        </button>
        <span className="text-slate-600">|</span>
        <button
          onClick={(e) => { e.stopPropagation(); onToggleVacant(node.id); }}
          className="hover:text-red-400 p-0.5 cursor-pointer"
          title={isVacant ? "Mark as Filled" : "Mark as Vacant"}
        >
          <Flag className="w-3 h-3" />
        </button>
        <span className="text-slate-600">|</span>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(node.id); }}
          className="hover:text-red-400 p-0.5 cursor-pointer"
          title="Delete Node"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>

      {/* Multi-Selection Checkbox Indicator */}
      {isMultiSelected && (
        <div className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-[#2563EB] text-white flex items-center justify-center shadow-md text-[10px] z-20">
          <Check className="w-3 h-3 stroke-[3]" />
        </div>
      )}

      {/* Card Header */}
      <div className={`flex items-center justify-between border-b ${isVacant ? 'border-red-200' : 'border-slate-100 dark:border-slate-800'} pb-1.5 mb-1.5`}>
        <div className="flex items-center gap-1.5 truncate max-w-[165px]">
          <span className="text-xs">{isVacant ? '🚨' : '👤'}</span>
          <span className={`text-[11.5px] font-bold ${isVacant ? 'text-red-700 dark:text-red-400' : 'text-slate-900 dark:text-white'} truncate`} title={node.name}>
            {node.name}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <span className="px-1.5 py-0.5 rounded font-mono text-[8px] font-black bg-blue-50 dark:bg-blue-900/60 text-blue-700 dark:text-blue-200 border border-blue-200 dark:border-blue-700">
            {getNLevel(node)}
          </span>
          <span
            className={`px-1.5 py-0.5 rounded font-mono text-[8.5px] font-bold ${
              isVacant ? 'bg-red-100 text-red-800 border border-red-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {node.careerLevel || 'L4'}
          </span>
        </div>
      </div>

      {/* Designation */}
      <div className="py-0.5">
        <h4 className={`text-xs font-extrabold ${isVacant ? 'text-red-900 dark:text-red-300' : 'text-slate-900 dark:text-white'} truncate leading-tight`} title={node.designation}>
          {node.designation}
        </h4>
        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mt-0.5">
          <span className="font-medium truncate">{node.department}</span>
          {parentName && (
            <span className="text-slate-400 font-mono text-[9px] truncate">
              → {parentName}
            </span>
          )}
        </div>
      </div>

      {/* Card Footer: Metrics & Details */}
      <div className={`pt-1.5 mt-1 border-t ${isVacant ? 'border-red-200' : 'border-slate-100 dark:border-slate-800'} flex items-center justify-between text-[9px] font-mono`}>
        <span className={isVacant ? 'text-red-600' : 'text-slate-500'}>
          Direct: <b className={isVacant ? 'text-red-900' : 'text-slate-900 dark:text-slate-100'}>{directs}</b> | Sub: <b className={isVacant ? 'text-red-900' : 'text-slate-900 dark:text-slate-100'}>{node.totalSubordinates || 0}</b>
        </span>
        
        {hasChildren && onToggleCollapse && (
          <button
            onClick={(e) => { e.stopPropagation(); onToggleCollapse(node.id); }}
            className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[8px] font-bold flex items-center gap-0.5 cursor-pointer"
            title={isCollapsed ? "Expand Sub-tree" : "Collapse Sub-tree"}
          >
            {isCollapsed ? <ChevronRight className="w-2.5 h-2.5" /> : <ChevronDown className="w-2.5 h-2.5" />}
            <span>{isCollapsed ? `+${directs}` : '−'}</span>
          </button>
        )}

        <span
          className={`px-1.5 py-0.2 rounded text-[8.5px] font-bold ${
            isVacant ? 'bg-red-100 text-red-800' : 'bg-blue-50 text-blue-700 border border-blue-200'
          }`}
        >
          Gov: {totalGov}
        </span>
      </div>
    </div>
  );
};

export default OrgNodeBlock;
