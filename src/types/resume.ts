export interface PersonalInfo {
  fullName: string;
  professionalTitle: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  portfolio: string;
  github: string;
  profilePhoto?: string;
}

export type FieldType = 'short_text' | 'long_text' | 'date' | 'multiple_entries';

export interface CustomField {
  id: string;
  label: string;
  type: FieldType;
  value: string;
  entries?: string[];
}

export interface CustomSection {
  id: string;
  title: string;
  order: number;
  visible: boolean;
  fields: CustomField[];
}

export type TemplateId =
  | 'modern'
  | 'executive'
  | 'tech'
  | 'classic'
  | 'corporate'
  | 'minimal'
  | 'serif'
  | 'creative';

export interface ResumeData {
  personalInfo: PersonalInfo;
  sections: CustomSection[];
  templateId: TemplateId;
  themeSettings: {
    fontFamily: string;
    accentColor: string;
    spacingDensity: 'compact' | 'normal' | 'spacious';
    showPhoto: boolean;
  };
}
