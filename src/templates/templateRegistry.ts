import { TemplateId } from '../types/resume';

export interface ResumeTemplateDefinition {
  id: TemplateId;
  name: string;
  description: string;
  category: string;
  defaultFont: string;
  accentHex: string;
}

export const RESUME_TEMPLATES: ResumeTemplateDefinition[] = [
  {
    id: 'modern',
    name: 'Modern Professional',
    description: 'Blue divider lines, clean layout, and crisp left-aligned structure.',
    category: 'Sans-Serif · Clean',
    defaultFont: 'Inter',
    accentHex: '#2563eb',
  },
  {
    id: 'executive',
    name: 'Executive Minimal',
    description: 'Elegant typography with a centered header and balanced hairline rules.',
    category: 'Leadership · Centered',
    defaultFont: 'Lora',
    accentHex: '#0f172a',
  },
  {
    id: 'tech',
    name: 'Tech Developer',
    description: 'Modern developer-focused layout with split header and skill tags.',
    category: 'Engineering · Split',
    defaultFont: 'IBM Plex Sans',
    accentHex: '#059669',
  },
  {
    id: 'classic',
    name: 'Traditional ATS',
    description: 'Simple single-column professional layout built for ATS clarity.',
    category: 'Single-Column · ATS',
    defaultFont: 'Source Sans 3',
    accentHex: '#111827',
  },
  {
    id: 'corporate',
    name: 'Corporate Professional',
    description: 'Formal business resume with structured navy rules and contact band.',
    category: 'Business · Structured',
    defaultFont: 'Lato',
    accentHex: '#1e3a8a',
  },
  {
    id: 'minimal',
    name: 'Modern Minimal',
    description: 'Clean spacing and minimal styling in a two-column editorial grid.',
    category: 'Minimal · Swiss Grid',
    defaultFont: 'Nunito Sans',
    accentHex: '#334155',
  },
  {
    id: 'serif',
    name: 'Classic Serif',
    description: 'Traditional serif typography with double header rules and timeless rhythm.',
    category: 'Editorial · Serif',
    defaultFont: 'Libre Baskerville',
    accentHex: '#292524',
  },
  {
    id: 'creative',
    name: 'Creative Professional',
    description: 'Modern architectural header banner paired with clean two-column sections.',
    category: 'Modern · Architectural',
    defaultFont: 'Poppins',
    accentHex: '#4f46e5',
  },
];

export function normalizeTemplateId(templateId?: string | null): TemplateId {
  const found = RESUME_TEMPLATES.find((t) => t.id === templateId);
  return found ? found.id : 'modern';
}

export function getTemplateDefinition(templateId?: string | null): ResumeTemplateDefinition {
  const id = normalizeTemplateId(templateId);
  return RESUME_TEMPLATES.find((t) => t.id === id) || RESUME_TEMPLATES[0];
}
