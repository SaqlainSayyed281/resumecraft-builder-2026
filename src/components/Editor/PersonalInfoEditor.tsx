import React from 'react';
import { ResumeData } from '../../types/resume';
import { User, Mail, Phone, MapPin, Globe, Github, Linkedin } from 'lucide-react';

interface PersonalInfoEditorProps {
  data: ResumeData;
  onChange: (updated: ResumeData) => void;
}

const INPUT_BASE_CLASS =
  'w-full py-2 text-[14px] font-normal bg-white text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none';

export const PersonalInfoEditor: React.FC<PersonalInfoEditorProps> = ({ data, onChange }) => {
  const handleChange = (field: keyof ResumeData['personalInfo'], value: string) => {
    onChange({
      ...data,
      personalInfo: {
        ...data.personalInfo,
        [field]: value
      }
    });
  };

  return (
    <div className="space-y-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
      <h3 className="font-semibold text-slate-800 text-base border-b border-slate-100 pb-2 flex items-center gap-2">
        <User className="w-4 h-4 text-blue-600" /> Personal Information
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Full Name</label>
          <input
            type="text"
            value={data.personalInfo.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
            className={`${INPUT_BASE_CLASS} px-3`}
            placeholder="e.g. Alex Morgan"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Professional Title</label>
          <input
            type="text"
            value={data.personalInfo.professionalTitle}
            onChange={(e) => handleChange('professionalTitle', e.target.value)}
            className={`${INPUT_BASE_CLASS} px-3`}
            placeholder="e.g. Senior Full Stack Engineer"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Email Address</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="email"
              value={data.personalInfo.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className={`${INPUT_BASE_CLASS} pl-9 pr-3`}
              placeholder="alex@example.com"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Phone Number</label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={data.personalInfo.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              className={`${INPUT_BASE_CLASS} pl-9 pr-3`}
              placeholder="+1 (555) 000-0000"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Location</label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={data.personalInfo.location}
              onChange={(e) => handleChange('location', e.target.value)}
              className={`${INPUT_BASE_CLASS} pl-9 pr-3`}
              placeholder="San Francisco, CA"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">LinkedIn Profile</label>
          <div className="relative">
            <Linkedin className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={data.personalInfo.linkedin}
              onChange={(e) => handleChange('linkedin', e.target.value)}
              className={`${INPUT_BASE_CLASS} pl-9 pr-3`}
              placeholder="linkedin.com/in/username"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Portfolio / Website</label>
          <div className="relative">
            <Globe className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={data.personalInfo.portfolio}
              onChange={(e) => handleChange('portfolio', e.target.value)}
              className={`${INPUT_BASE_CLASS} pl-9 pr-3`}
              placeholder="portfolio.dev"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">GitHub / Code Repository</label>
          <div className="relative">
            <Github className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={data.personalInfo.github}
              onChange={(e) => handleChange('github', e.target.value)}
              className={`${INPUT_BASE_CLASS} pl-9 pr-3`}
              placeholder="github.com/username"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
