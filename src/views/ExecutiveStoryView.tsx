import React from 'react';
import { useOrbit } from '../context/OrbitContext';
import {
  Play,
  Download,
  ArrowUp,
  ArrowDown
} from 'lucide-react';


export const ExecutiveStoryView: React.FC = () => {
  const {
    slides,
    setSlides,
    setIsPresentationMode,
    setCurrentSlideIndex,
    exportPptxDeck
  } = useOrbit();

  const moveSlide = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= slides.length) return;

    const newSlides = [...slides];
    const temp = newSlides[index];
    newSlides[index] = newSlides[targetIndex];
    newSlides[targetIndex] = temp;
    setSlides(newSlides);
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto text-slate-800">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-50 via-white to-indigo-50 border border-blue-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
              Module 11 — Executive Decision & Story
            </span>
            <span className="text-xs text-slate-500 font-medium">15-Slide Presentation Deck</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Executive Story & Presentation Architecture
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Transforming complex organizational analytics into an executive-ready strategic narrative. Reorder slides, present interactively in fullscreen mode, or export directly into Microsoft PowerPoint (.pptx).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={exportPptxDeck}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 transition-colors flex items-center gap-2 shadow-xs"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Export to PowerPoint (.pptx)</span>
          </button>
          <button
            onClick={() => {
              setCurrentSlideIndex(0);
              setIsPresentationMode(true);
            }}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xs shadow-blue-500/20 transition-all flex items-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Launch Presentation Mode</span>
          </button>
        </div>
      </div>

      {/* Slide Cards List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase font-bold tracking-wider text-slate-500">
            Slide Sequence ({slides.length} Slides)
          </span>
          <span className="text-[11px] text-slate-400">
            Use arrows to reorder slides. Click any slide to present from that step.
          </span>
        </div>

        <div className="space-y-3">
          {slides.map((slide, idx) => (
            <div
              key={slide.id}
              className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
            >
              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{slide.title}</h3>
                    <span className="text-[10px] text-slate-500 font-medium">({slide.subtitle})</span>
                  </div>
                  <p className="text-xs text-slate-700 font-medium">{slide.headline}</p>
                  <p className="text-[11px] text-slate-500 line-clamp-1">
                    {slide.keyTakeaways[0]}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                <button
                  disabled={idx === 0}
                  onClick={() => moveSlide(idx, 'up')}
                  aria-label={`Move slide ${slide.title} up`}
                  className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 disabled:opacity-20 hover:bg-slate-100"
                  title="Move Up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  disabled={idx === slides.length - 1}
                  onClick={() => moveSlide(idx, 'down')}
                  aria-label={`Move slide ${slide.title} down`}
                  className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 disabled:opacity-20 hover:bg-slate-100"
                  title="Move Down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    setCurrentSlideIndex(idx);
                    setIsPresentationMode(true);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Present Slide</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
