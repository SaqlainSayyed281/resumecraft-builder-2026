import React, { useState } from 'react';
import { ResumeData, CustomSection, CustomField, FieldType } from '../../types/resume';
import { Plus, Trash2, ArrowUp, ArrowDown, Eye, EyeOff, PlusCircle, Settings, User, FileText, Check, AlertTriangle } from 'lucide-react';
import { PersonalInfoEditor } from './PersonalInfoEditor';
import { ThemeSettingsEditor } from './ThemeSettingsEditor';

interface DynamicSectionsEditorProps {
  data: ResumeData;
  onChange: (updated: ResumeData) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const DynamicSectionsEditor: React.FC<DynamicSectionsEditorProps> = ({ data, onChange, activeTab, setActiveTab }) => {
  const sections = [...data.sections].sort((a, b) => a.order - b.order);

  const [isAddingSectionModal, setIsAddingSectionModal] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState('');

  const [sectionToDelete, setSectionToDelete] = useState<CustomSection | null>(null);

  const [addingFieldToSectionId, setAddingFieldToSectionId] = useState<string | null>(null);
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<FieldType>('short_text');

  const handleCreateSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectionTitle.trim()) return;

    const newSec: CustomSection = {
      id: `sec-${Date.now()}`,
      title: newSectionTitle.trim(),
      order: sections.length + 1,
      visible: true,
      fields: []
    };

    const updatedSections = [...data.sections, newSec];
    onChange({ ...data, sections: updatedSections });
    setActiveTab(newSec.id);
    setNewSectionTitle('');
    setIsAddingSectionModal(false);
  };

  const confirmDeleteSection = (sec: CustomSection) => {
    setSectionToDelete(sec);
  };

  const executeDeleteSection = () => {
    if (!sectionToDelete) return;

    const secId = sectionToDelete.id;
    const remainingSections = data.sections.filter((s) => s.id !== secId);
    const reordered = remainingSections.map((s, idx) => ({ ...s, order: idx + 1 }));

    onChange({
      ...data,
      sections: reordered
    });

    // Switch active tab immediately
    if (activeTab === secId) {
      if (reordered.length > 0) {
        setActiveTab(reordered[0].id);
      } else {
        setActiveTab('personal');
      }
    }

    setSectionToDelete(null);
  };

  const handleUpdateSectionTitle = (secId: string, title: string) => {
    const updated = data.sections.map((s) => (s.id === secId ? { ...s, title } : s));
    onChange({ ...data, sections: updated });
  };

  const handleToggleSectionVisible = (secId: string) => {
    const updated = data.sections.map((s) => (s.id === secId ? { ...s, visible: !s.visible } : s));
    onChange({ ...data, sections: updated });
  };

  const handleMoveSection = (secId: string, direction: 'up' | 'down') => {
    const index = sections.findIndex((s) => s.id === secId);
    const newIdx = direction === 'up' ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= sections.length) return;

    const list = [...sections];
    const temp = list[index];
    list[index] = list[newIdx];
    list[newIdx] = temp;

    const reordered = list.map((s, idx) => ({ ...s, order: idx + 1 }));
    onChange({ ...data, sections: reordered });
  };

  const handleAddField = (secId: string) => {
    if (!newFieldLabel.trim()) return;
    const updated = data.sections.map((sec) => {
      if (sec.id === secId) {
        const newField: CustomField = {
          id: `field-${Date.now()}`,
          label: newFieldLabel.trim(),
          type: newFieldType,
          value: '',
          entries: newFieldType === 'multiple_entries' ? [] : undefined
        };
        return { ...sec, fields: [...sec.fields, newField] };
      }
      return sec;
    });
    onChange({ ...data, sections: updated });
    setNewFieldLabel('');
    setAddingFieldToSectionId(null);
  };

  const handleDeleteField = (secId: string, fieldId: string) => {
    const updated = data.sections.map((sec) => {
      if (sec.id === secId) {
        return { ...sec, fields: sec.fields.filter((f) => f.id !== fieldId) };
      }
      return sec;
    });
    onChange({ ...data, sections: updated });
  };

  const handleUpdateField = (secId: string, fieldId: string, updatedField: Partial<CustomField>) => {
    const updated = data.sections.map((sec) => {
      if (sec.id === secId) {
        const fields = sec.fields.map((f) => (f.id === fieldId ? { ...f, ...updatedField } : f));
        return { ...sec, fields };
      }
      return sec;
    });
    onChange({ ...data, sections: updated });
  };

  const handleAddEntry = (secId: string, fieldId: string) => {
    const updated = data.sections.map((sec) => {
      if (sec.id === secId) {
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

  const handleUpdateEntry = (secId: string, fieldId: string, entryIndex: number, text: string) => {
    const updated = data.sections.map((sec) => {
      if (sec.id === secId) {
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

  const handleDeleteEntry = (secId: string, fieldId: string, entryIndex: number) => {
    const updated = data.sections.map((sec) => {
      if (sec.id === secId) {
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

  const currentSection = sections.find((s) => s.id === activeTab);

  return (
    <div className="h-full flex flex-col">
      {/* Editor Content Area */}
      <div className="flex-1 overflow-y-auto space-y-4">
        {activeTab === 'personal' && <PersonalInfoEditor data={data} onChange={onChange} />}
        {activeTab === 'theme' && <ThemeSettingsEditor data={data} onChange={onChange} />}

        {currentSection && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm space-y-4">
            {/* Section Header Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() => handleToggleSectionVisible(currentSection.id)}
                  className={`p-1.5 rounded-md transition shrink-0 ${
                    currentSection.visible ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' : 'bg-slate-200 text-slate-500'
                  }`}
                  title={currentSection.visible ? "Hide Section in Preview" : "Show Section in Preview"}
                >
                  {currentSection.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>

                <div className="flex-1 min-w-0">
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">Section Heading</label>
                  <input
                    type="text"
                    value={currentSection.title}
                    onChange={(e) => handleUpdateSectionTitle(currentSection.id, e.target.value)}
                    className="font-bold text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal text-[14px] bg-white px-3 py-1.5 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none w-full min-w-0 truncate"
                    placeholder="e.g. Professional Summary, Work History"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => confirmDeleteSection(currentSection)}
                className="flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 px-3 py-2 rounded-lg text-xs font-semibold transition border border-red-200 shrink-0 cursor-pointer"
                title="Delete Section"
              >
                <Trash2 className="w-4 h-4" /> Delete Section
              </button>
            </div>

            {/* Section Fields */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Section Fields</h4>
                <span className="text-xs text-slate-400">{currentSection.fields.length} fields</span>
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
                <div key={field.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2 relative">
                  <button
                    type="button"
                    onClick={() => handleDeleteField(currentSection.id, field.id)}
                    className="absolute top-2.5 right-2.5 text-slate-400 hover:text-red-600 transition"
                    title="Delete Field"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 pr-6">
                    <input
                      type="text"
                      value={field.label}
                      onChange={(e) => handleUpdateField(currentSection.id, field.id, { label: e.target.value })}
                      className="text-[14px] font-semibold text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal bg-white px-2.5 py-1.5 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none flex-1 min-w-0"
                      placeholder="Field Label (e.g. Job Title, Company)"
                    />
                    <select
                      value={field.type}
                      onChange={(e) => handleUpdateField(currentSection.id, field.id, { type: e.target.value as FieldType })}
                      className="text-[11px] bg-white text-[#111827] px-2 py-1.5 border border-slate-300 rounded focus:outline-none font-medium shrink-0"
                    >
                      <option value="short_text">Short Text</option>
                      <option value="long_text">Long Text</option>
                      <option value="date">Date</option>
                      <option value="multiple_entries">Multiple Entries</option>
                    </select>
                  </div>

                  {/* Field Value Input based on Type */}
                  {field.type === 'short_text' && (
                    <input
                      type="text"
                      value={field.value}
                      onChange={(e) => handleUpdateField(currentSection.id, field.id, { value: e.target.value })}
                      className="w-full text-[14px] font-normal bg-white text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      placeholder="Enter value..."
                    />
                  )}

                  {field.type === 'long_text' && (
                    <textarea
                      rows={3}
                      value={field.value}
                      onChange={(e) => handleUpdateField(currentSection.id, field.id, { value: e.target.value })}
                      className="w-full text-[14px] font-normal bg-white text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal p-2.5 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none leading-relaxed"
                      placeholder="Enter description..."
                    />
                  )}

                  {field.type === 'date' && (
                    <input
                      type="text"
                      value={field.value}
                      onChange={(e) => handleUpdateField(currentSection.id, field.id, { value: e.target.value })}
                      className="w-full text-[14px] font-normal bg-white text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      placeholder="e.g. Jan 2020 - Present"
                    />
                  )}

                  {field.type === 'multiple_entries' && (
                    <div className="space-y-2 pt-1">
                      {field.entries?.map((entry, eIdx) => (
                        <div key={eIdx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={entry}
                            onChange={(e) => handleUpdateEntry(currentSection.id, field.id, eIdx, e.target.value)}
                            className="w-full text-[14px] font-normal bg-white text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal px-3 py-1.5 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            placeholder="Bullet item..."
                          />
                          <button
                            type="button"
                            onClick={() => handleDeleteEntry(currentSection.id, field.id, eIdx)}
                            className="text-slate-400 hover:text-red-600 p-1"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => handleAddEntry(currentSection.id, field.id)}
                        className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 pt-1"
                      >
                        <PlusCircle className="w-3.5 h-3.5" /> Add Entry Item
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
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Field Label</label>
                      <input
                        type="text"
                        value={newFieldLabel}
                        onChange={(e) => setNewFieldLabel(e.target.value)}
                        placeholder="e.g. Company Name, Degree"
                        className="text-[14px] font-normal bg-white text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal px-3 py-2 border border-slate-300 rounded focus:outline-none w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Field Type</label>
                      <select
                        value={newFieldType}
                        onChange={(e) => setNewFieldType(e.target.value as FieldType)}
                        className="text-[14px] bg-white text-[#111827] px-3 py-2 border border-slate-300 rounded focus:outline-none w-full font-medium"
                      >
                        <option value="short_text">Short Text</option>
                        <option value="long_text">Long Text</option>
                        <option value="date">Date</option>
                        <option value="multiple_entries">Multiple Entries</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setAddingFieldToSectionId(null)}
                      className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs rounded font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddField(currentSection.id)}
                      className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs rounded font-semibold"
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
                  className="inline-flex items-center gap-1.5 text-xs bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg font-semibold shadow-sm transition mt-2"
                >
                  <Plus className="w-4 h-4" /> Add Field
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {sectionToDelete && (
        <div className="fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4 border border-slate-200 animate-in fade-in zoom-in duration-200 text-slate-900">
            <div className="flex items-center gap-3 text-red-600">
              <div className="p-2.5 bg-red-100 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg">Delete Section?</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to delete <strong className="text-slate-900">"{sectionToDelete.title || 'Untitled Section'}"</strong>? This will permanently remove the section and all its fields.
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

      {/* Add Section Modal */}
      {isAddingSectionModal && (
        <div className="fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 border border-slate-200 animate-in fade-in zoom-in duration-200 text-slate-900">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" /> Create New Resume Section
            </h3>
            <p className="text-xs text-slate-500">
              Enter a name for your new section (e.g., Professional Summary, Work History, Education, Certifications).
            </p>

            <form onSubmit={handleCreateSection} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Section Name</label>
                <input
                  type="text"
                  autoFocus
                  value={newSectionTitle}
                  onChange={(e) => setNewSectionTitle(e.target.value)}
                  placeholder="e.g. Work History"
                  className="w-full px-3.5 py-2.5 text-[14px] font-normal bg-white text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingSectionModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newSectionTitle.trim()}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow transition flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> Create Section
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
