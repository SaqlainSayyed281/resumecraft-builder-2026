import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ResumeData } from '../../types/resume';
import { Sliders, Type, Maximize2, ChevronDown, Search, Check, X } from 'lucide-react';
import { FONT_OPTIONS, getFontOption, ensureFontLoaded, FontOption } from '../../utils/fonts';

interface ThemeSettingsEditorProps {
  data: ResumeData;
  onChange: (updated: ResumeData) => void;
}

export const ThemeSettingsEditor: React.FC<ThemeSettingsEditorProps> = ({ data, onChange }) => {
  const settings = data.themeSettings || {
    fontFamily: 'Inter',
    accentColor: '#2563eb',
    spacingDensity: 'normal',
    showPhoto: false,
  };

  const selectedFont = getFontOption(settings.fontFamily);

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const filteredFonts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return FONT_OPTIONS;
    return FONT_OPTIONS.filter(
      (font) =>
        font.name.toLowerCase().includes(q) ||
        font.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  useEffect(() => {
    if (isOpen) {
      setHighlightedIndex(
        Math.max(
          0,
          filteredFonts.findIndex((f) => f.name === selectedFont.name)
        )
      );
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    }
  }, [isOpen]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleUpdate = (field: keyof ResumeData['themeSettings'], value: string | boolean) => {
    onChange({
      ...data,
      themeSettings: {
        ...settings,
        [field]: value,
      },
    });
  };

  const handleSelectFont = (font: FontOption) => {
    ensureFontLoaded(font.name);
    handleUpdate('fontFamily', font.name);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filteredFonts.length === 0) return;
      const next = (highlightedIndex + 1) % filteredFonts.length;
      setHighlightedIndex(next);
      listRef.current?.children[next]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filteredFonts.length === 0) return;
      const prev = (highlightedIndex - 1 + filteredFonts.length) % filteredFonts.length;
      setHighlightedIndex(prev);
      listRef.current?.children[prev]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredFonts[highlightedIndex];
      if (target) {
        handleSelectFont(target);
      }
    }
  };

  return (
    <div className="space-y-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="font-semibold text-slate-800 text-base border-b border-slate-100 pb-2 flex items-center gap-2">
        <Sliders className="w-4 h-4 text-blue-600" /> Layout & Typography Settings
      </h3>
      <p className="text-xs text-slate-500">
        Fine-tune font family and spacing density to ensure your resume fits perfectly on one A4 page.
      </p>

      <div className="space-y-4">
        {/* Searchable Font Family Dropdown */}
        <div ref={containerRef} className="relative" onKeyDown={handleKeyDown}>
          <label
            id="font-family-label"
            className="block text-xs font-medium text-slate-700 mb-1 flex items-center gap-1.5"
          >
            <Type className="w-3.5 h-3.5 text-blue-600" /> Font Family
          </label>

          <button
            type="button"
            aria-labelledby="font-family-label"
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            onClick={() => setIsOpen((prev) => !prev)}
            className="w-full px-3.5 py-2.5 text-[14px] bg-white text-[#111827] border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none flex items-center justify-between gap-2 hover:border-slate-400 transition cursor-pointer"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span
                className="text-[15px] font-medium text-[#111827] truncate"
                style={{ fontFamily: selectedFont.cssFamily }}
              >
                {selectedFont.name}
              </span>
              <span className="text-[11px] font-medium text-[#6B7280] bg-slate-100 px-2 py-0.5 rounded shrink-0">
                {selectedFont.category}
              </span>
            </span>
            <ChevronDown
              className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {isOpen && (
            <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-300 rounded-xl shadow-xl z-50 overflow-hidden">
              {/* Search Input */}
              <div className="p-2 border-b border-slate-200 bg-white">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search font family..."
                    aria-label="Search font family"
                    className="w-full pl-9 pr-8 py-2 text-[14px] font-normal bg-white text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        searchInputRef.current?.focus();
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5"
                      aria-label="Clear font search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Font Options List */}
              <div
                ref={listRef}
                role="listbox"
                aria-labelledby="font-family-label"
                className="max-h-64 overflow-y-auto divide-y divide-slate-100 bg-white"
              >
                {filteredFonts.length === 0 ? (
                  <div className="px-4 py-6 text-center text-[14px] text-[#6B7280]">
                    No fonts matching "{searchQuery}"
                  </div>
                ) : (
                  filteredFonts.map((font, index) => {
                    const isSelected = font.name === selectedFont.name;
                    const isHighlighted = index === highlightedIndex;

                    return (
                      <button
                        key={font.name}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => setHighlightedIndex(index)}
                        onClick={() => handleSelectFont(font)}
                        className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50 text-blue-700'
                            : isHighlighted
                            ? 'bg-slate-100 text-[#111827]'
                            : 'bg-white text-[#111827] hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center justify-between flex-1 min-w-0 gap-3">
                          <span
                            className="text-[15px] font-medium truncate"
                            style={{ fontFamily: font.cssFamily }}
                          >
                            {font.name}
                          </span>
                          <span className="text-[11px] text-[#6B7280] shrink-0">
                            {font.category}
                          </span>
                        </span>
                        {isSelected && (
                          <Check className="w-4 h-4 text-blue-600 shrink-0" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1 flex items-center gap-1.5">
            <Maximize2 className="w-3.5 h-3.5 text-blue-600" /> Spacing Density (Page Fit Optimizer)
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'compact', label: 'Compact' },
              { id: 'normal', label: 'Normal' },
              { id: 'spacious', label: 'Spacious' },
            ].map((density) => (
              <button
                key={density.id}
                type="button"
                onClick={() => handleUpdate('spacingDensity', density.id)}
                className={`py-2 px-3 text-xs font-medium rounded-lg border transition ${
                  settings.spacingDensity === density.id
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {density.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Use Compact if your content is long to guarantee one-page fit.
          </p>
        </div>
      </div>
    </div>
  );
};
