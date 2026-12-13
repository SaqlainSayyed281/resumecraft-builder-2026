import React, { useState } from 'react';
import { ResumeData, CustomSection, CustomField, FieldType } from '../../types/resume';
import { Plus, Trash2, Eye, EyeOff, GraduationCap, Briefcase, Award, Wrench, FolderGit2, Trophy, Languages, Info, ChevronLeft, ChevronRight, AlertTriangle, FileText } from 'lucide-react';
import { PersonalInfoEditor } from './PersonalInfoEditor';
import { ThemeSettingsEditor } from './ThemeSettingsEditor';
import { TemplateGallery } from '../Templates/TemplateGallery';

interface SectionDetailEditorProps {
  data: ResumeData;
  onChange: (updated: ResumeData) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const SectionDetailEditor: React.FC<SectionDetailEditorProps> = ({ data, onChange, activeTab, setActiveTab }) => {
  const sections = [...data.sections].sort((a, b) => a.order - b.order);

  const [sectionToDelete, setSectionToDelete] = useState<CustomSection | null>(null);
  const [addingFieldToSectionId, setAddingFieldToSectionId] = useState<string | null>(null);
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<FieldType>('short_text');

  const currentSection = sections.find((s) => s.id === activeTab);
  const currentIndex = sections.findIndex((s) => s.id === activeTab);

  const handlePrevSection = () => {
    if (activeTab === 'theme') {
      if (sections.length > 0) setActiveTab(sections[sections.length - 1].id);
      else setActiveTab('personal');
      return;
    }
    if (activeTab === 'personal') {
      return;
    }
    if (currentIndex > 0) {
      setActiveTab(sections[currentIndex - 1].id);
    } else {
      setActiveTab('personal');
    }
  };

  const handleNextSection = () => {
    if (activeTab === 'personal') {
      if (sections.length > 0) setActiveTab(sections[0].id);
      else setActiveTab('theme');
      return;
    }
    if (currentIndex >= 0 && currentIndex < sections.length - 1) {
      setActiveTab(sections[currentIndex + 1].id);
    } else {
      setActiveTab('theme');
    }
  };

  const executeDeleteSection = () => {
    if (!sectionToDelete) return;
    const secId = sectionToDelete.id;
    const remaining = data.sections.filter((s) => s.id !== secId);
    const reordered = remaining.map((s, idx) => ({ ...s, order: idx + 1 }));

    onChange({ ...data, sections: reordered });

    if (activeTab === secId) {
      if (reordered.length > 0) {
        setActiveTab(reordered[0].id);
      } else {
        setActiveTab('personal');
      }
    }
    setSectionToDelete(null);
  };

  const handleUpdateSectionTitle = (title: string) => {
    if (!currentSection) return;
    const updated = data.sections.map((s) => (s.id === currentSection.id ? { ...s, title } : s));
    onChange({ ...data, sections: updated });
  };

  const handleToggleVisible = () => {
    if (!currentSection) return;
    const updated = data.sections.map((s) => (s.id === currentSection.id ? { ...s, visible: !s.visible } : s));
    onChange({ ...data, sections: updated });
  };

  const handleUpdateField = (fieldId: string, updatedField: Partial<CustomField>) => {
    if (!currentSection) return;
    const updated = data.sections.map((sec) => {
      if (sec.id === currentSection.id) {
        const fields = sec.fields.map((f) => (f.id === fieldId ? { ...f, ...updatedField } : f));
        return { ...sec, fields };
      }
      return sec;
    });
    onChange({ ...data, sections: updated });
  };

  const handleDeleteField = (fieldId: string) => {
    if (!currentSection) return;
    const updated = data.sections.map((sec) => {
      if (sec.id === currentSection.id) {
        return { ...sec, fields: sec.fields.filter((f) => f.id !== fieldId) };
      }
      return sec;
    });
    onChange({ ...data, sections: updated });
  };

  const handleAddField = () => {
    if (!currentSection || !newFieldLabel.trim()) return;
    const newField: CustomField = {
      id: `field-${Date.now()}`,
      label: newFieldLabel.trim(),
      type: newFieldType,
      value: newFieldType === 'multiple_entries' ? '' : '',
      entries: newFieldType === 'multiple_entries' ? [''] : undefined
    };
    const updated = data.sections.map((sec) => {
      if (sec.id === currentSection.id) {
        return { ...sec, fields: [...sec.fields, newField] };
      }
      return sec;
    });
    onChange({ ...data, sections: updated });
    setNewFieldLabel('');
    setAddingFieldToSectionId(null);
  };

  const handleAddEntry = (fieldId: string) => {
    if (!currentSection) return;
    const updated = data.sections.map((sec) => {
      if (sec.id === currentSection.id) {
        const fields = sec.fields.map((f) => {
          if (f.id === fieldId) {
            const entries = [...(f.entries || []), ''];
            return { ...f, entries };
          }
          return f;
        });
        return { ...sec, fields };
      }
      return sec;
    });
    onChange({ ...data, sections: updated });
  };

  const handleUpdateEntry = (fieldId: string, entryIndex: number, text: string) => {
    if (!currentSection) return;
    const updated = data.sections.map((sec) => {
      if (sec.id === currentSection.id) {
        const fields = sec.fields.map((f) => {
          if (f.id === fieldId && f.entries) {
            const entries = [...f.entries];
            entries[entryIndex] = text;
            return { ...f, entries };
          }
          return f;
        });
        return { ...sec, fields };
      }
      return sec;
    });
    onChange({ ...data, sections: updated });
  };

  const handleDeleteEntry = (fieldId: string, entryIndex: number) => {
    if (!currentSection) return;
    const updated = data.sections.map((sec) => {
      if (sec.id === currentSection.id) {
        const fields = sec.fields.map((f) => {
          if (f.id === fieldId && f.entries) {
            const entries = f.entries.filter((_, idx) => idx !== entryIndex);
            return { ...f, entries };
          }
          return f;
        });
        return { ...sec, fields };
      }
      return sec;
    });
    onChange({ ...data, sections: updated });
  };

  const getSectionIcon = (title: string) => {
    const t = title.toLowerCase();
    if (t.includes('education') || t.includes('university') || t.includes('study')) return GraduationCap;
    if (t.includes('experience') || t.includes('work') || t.includes('employment')) return Briefcase;
    if (t.includes('cert') || t.includes('award')) return Award;
    if (t.includes('skill') || t.includes('tech')) return Wrench;
    if (t.includes('project')) return FolderGit2;
    if (t.includes('achiev')) return Trophy;
    if (t.includes('lang')) return Languages;
    return FileText;
  };

  if (activeTab === 'personal') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Personal Information</h2>
          <p className="text-xs text-slate-500 mt-0.5">Enter your contact details and professional links.</p>
        </div>
        <PersonalInfoEditor data={data} onChange={onChange} />
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <button
            type="button"
            disabled
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 text-slate-400 rounded-xl text-xs font-semibold cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>
          <button
            type="button"
            onClick={handleNextSection}
            className="flex items-center gap-1.5 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/20 transition"
          >
            Next Section <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (activeTab === 'theme') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Layout & Typography</h2>
          <p className="text-xs text-slate-500 mt-0.5">Customize font family and spacing density.</p>
        </div>
        <ThemeSettingsEditor data={data} onChange={onChange} />
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={handlePrevSection}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
          >
            <ChevronLeft className="w-4 h-4" /> Previous Section
          </button>
          <button
            type="button"
            disabled
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 text-slate-400 rounded-xl text-xs font-semibold cursor-not-allowed"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (activeTab === 'templates') {
    return <TemplateGallery data={data} onChange={onChange} />;
  }

  if (!currentSection) {
    return <div className="p-6 text-center text-slate-500 text-sm">Select a section from the sidebar or click "+ Add Section".</div>;
  }

  const IconComp = getSectionIcon(currentSection.title);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Build Your Resume</h2>
        <p className="text-xs text-slate-500 mt-0.5">Add and edit your resume information. Changes reflect in real-time.</p>
      </div>

      {/* Main Section Card matching reference screenshot */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
        {/* Top Header Bar inside Section Card */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <IconComp className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base sm:text-lg">{currentSection.title || 'Untitled Section'}</h3>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              <span className="text-xs font-medium text-slate-600">Show in Resume</span>
              <button
                type="button"
                onClick={handleToggleVisible}
                className={`w-9 h-5 flex items-center rounded-full p-1 transition ${
                  currentSection.visible ? 'bg-blue-600 justify-end' : 'bg-slate-300 justify-start'
                }`}
              >
                <div className="bg-white w-3.5 h-3.5 rounded-full shadow-sm" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSectionToDelete(currentSection)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-semibold transition border border-red-200"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Delete Section</span>
            </button>
          </div>
        </div>

        {/* Section Heading Input */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Section Heading</label>
          <input
            type="text"
            value={currentSection.title}
            onChange={(e) => handleUpdateSectionTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 text-[14px] font-semibold bg-white text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="e.g. Education, Work Experience"
          />
        </div>

        {/* Section Fields & Entries */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">{currentSection.title || 'Entries'}</h4>
          </div>

          {currentSection.fields.length === 0 && (
            <div className="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-300 p-4">
              <p className="text-xs text-slate-500 mb-2">No fields added to this section yet.</p>
              <button
                type="button"
                onClick={() => setAddingFieldToSectionId(currentSection.id)}
                className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Add First Field
              </button>
            </div>
          )}

          {currentSection.fields.map((field) => (
            <div key={field.id} className="p-4 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-3 relative">
              <button
                type="button"
                onClick={() => handleDeleteField(field.id)}
                className="absolute top-3 right-3 text-slate-400 hover:text-red-600 transition"
                title="Delete Field"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 pr-8">
                <input
                  type="text"
                  value={field.label}
                  onChange={(e) => handleUpdateField(field.id, { label: e.target.value })}
                  className="text-[14px] font-semibold text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal bg-white px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none flex-1"
                  placeholder="Field Label (e.g. Degree / Qualification)"
                />
                <select
                  value={field.type}
                  onChange={(e) => handleUpdateField(field.id, { type: e.target.value as FieldType })}
                  className="text-xs bg-white text-[#111827] px-3 py-2 border border-slate-300 rounded-xl focus:outline-none font-medium shrink-0"
                >
                  <option value="short_text">Short Text</option>
                  <option value="long_text">Long Text</option>
                  <option value="date">Date</option>
                  <option value="multiple_entries">Multiple Entries</option>
                </select>
              </div>

              {field.type === 'short_text' && (
                <input
                  type="text"
                  value={field.value}
                  onChange={(e) => handleUpdateField(field.id, { value: e.target.value })}
                  className="w-full text-[14px] font-normal bg-white px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal"
                  placeholder="Enter value..."
                />
              )}

              {field.type === 'long_text' && (
                <textarea
                  rows={3}
                  value={field.value}
                  onChange={(e) => handleUpdateField(field.id, { value: e.target.value })}
                  className="w-full text-[14px] font-normal bg-white p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none leading-relaxed text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal"
                  placeholder="Enter description..."
                />
              )}

              {field.type === 'date' && (
                <input
                  type="text"
                  value={field.value}
                  onChange={(e) => handleUpdateField(field.id, { value: e.target.value })}
                  className="w-full text-[14px] font-normal bg-white px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal"
                  placeholder="e.g. 2020 - 2023"
                />
              )}

              {field.type === 'multiple_entries' && (
                <div className="space-y-2 pt-1">
                  {field.entries?.map((entry, eIdx) => (
                    <div key={eIdx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={entry}
                        onChange={(e) => handleUpdateEntry(field.id, eIdx, e.target.value)}
                        className="w-full text-[14px] font-normal bg-white px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal"
                        placeholder="Bullet point or detail..."
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteEntry(field.id, eIdx)}
                        className="text-slate-400 hover:text-red-600 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleAddEntry(field.id)}
                    className="text-xs text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1 pt-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Entry Item
                  </button>
                </div>
              )}
            </div>
          ))}

          {/* Add Field Trigger */}
          {addingFieldToSectionId === currentSection.id ? (
            <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-xl space-y-3 mt-3">
              <div className="text-xs font-bold text-blue-900">Add New Field</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newFieldLabel}
                  onChange={(e) => setNewFieldLabel(e.target.value)}
                  placeholder="Field Label (e.g. Institution)"
                  className="text-[14px] font-normal bg-white text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal px-3 py-2 border border-slate-300 rounded-xl focus:outline-none"
                />
                <select
                  value={newFieldType}
                  onChange={(e) => setNewFieldType(e.target.value as FieldType)}
                  className="text-xs bg-white text-[#111827] px-3 py-2 border border-slate-300 rounded-xl focus:outline-none font-medium"
                >
                  <option value="short_text">Short Text</option>
                  <option value="long_text">Long Text</option>
                  <option value="date">Date</option>
                  <option value="multiple_entries">Multiple Entries</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setAddingFieldToSectionId(null)}
                  className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs rounded-xl font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddField}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs rounded-xl font-bold"
                >
                  Add Field
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAddingFieldToSectionId(currentSection.id);
                setNewFieldLabel('');
                setNewFieldType('short_text');
              }}
              className="w-full py-3 bg-white hover:bg-slate-50 text-blue-600 border-2 border-dashed border-blue-300 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-xs"
            >
              <Plus className="w-4 h-4" /> Add {currentSection.title || 'Section'} Entry
            </button>
          )}
        </div>
      </div>

      {/* Bottom Pagination / Navigation matching reference image */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={handlePrevSection}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold transition shadow-xs"
        >
          <ChevronLeft className="w-4 h-4" /> Previous Section
        </button>

        <button
          type="button"
          onClick={handleNextSection}
          className="flex items-center gap-1.5 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/20 transition"
        >
          Next Section <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Delete Confirmation Modal */}
      {sectionToDelete && (
        <div className="fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4 border border-slate-200 text-slate-900 animate-in fade-in duration-200">
            <div className="flex items-center gap-3 text-red-600">
              <div className="p-2.5 bg-red-100 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg">Delete Section?</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to delete <strong className="text-slate-900">"{sectionToDelete.title || 'Untitled Section'}"</strong>? This will permanently remove the section and all its entries.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSectionToDelete(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeDeleteSection}
                className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-semibold shadow transition flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" /> Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
