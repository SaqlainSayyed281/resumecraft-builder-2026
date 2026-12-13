import React from 'react';
import { CustomField, CustomSection, PersonalInfo, ResumeData, TemplateId } from '../types/resume';
import { Mail, Phone, MapPin, Linkedin, Globe, Github } from 'lucide-react';
import { getFontOption } from '../utils/fonts';
import { getTemplateDefinition, normalizeTemplateId } from './templateRegistry';

interface ResumeTemplateDocumentProps {
  data: ResumeData;
  templateIdOverride?: TemplateId;
  fontFamilyOverride?: string;
  id?: string;
  documentRef?: React.Ref<HTMLDivElement>;
  className?: string;
}

interface ContactItem {
  key: string;
  value: string;
  href?: string;
  external?: boolean;
  alwaysShowIcon?: boolean;
  icon: React.ComponentType<{ className?: string }>;
}

function normalizeExternalUrl(rawUrl?: string): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return null;
  return `https://${trimmed}`;
}

function getContactItems(personalInfo: PersonalInfo): ContactItem[] {
  const items: ContactItem[] = [];
  const email = personalInfo.email?.trim();
  const phone = personalInfo.phone?.trim();
  const location = personalInfo.location?.trim();
  const linkedinHref = normalizeExternalUrl(personalInfo.linkedin);
  const portfolioHref = normalizeExternalUrl(personalInfo.portfolio);
  const github = personalInfo.github?.trim();
  const githubHref = normalizeExternalUrl(github);

  if (email) {
    items.push({
      key: 'email',
      value: email,
      href: `mailto:${email}`,
      icon: Mail,
    });
  }
  if (phone) {
    items.push({
      key: 'phone',
      value: phone,
      href: `tel:${phone}`,
      icon: Phone,
    });
  }
  if (location) {
    items.push({
      key: 'location',
      value: location,
      icon: MapPin,
    });
  }
  if (linkedinHref) {
    items.push({
      key: 'linkedin',
      value: 'LinkedIn',
      href: linkedinHref,
      external: true,
      alwaysShowIcon: true,
      icon: Linkedin,
    });
  }
  if (portfolioHref) {
    items.push({
      key: 'portfolio',
      value: 'Portfolio',
      href: portfolioHref,
      external: true,
      alwaysShowIcon: true,
      icon: Globe,
    });
  }
  if (github && githubHref) {
    items.push({
      key: 'github',
      value: github,
      href: githubHref,
      external: true,
      icon: Github,
    });
  }
  return items;
}

function getValidFields(section: CustomSection): CustomField[] {
  return section.fields.filter((f) => {
    if (f.type === 'multiple_entries') {
      return f.entries && f.entries.length > 0 && f.entries.some((e) => e.trim() !== '');
    }
    return f.value && f.value.trim() !== '';
  });
}

function parseCommaTags(value: string): string[] | null {
  if (!value.includes(',')) return null;
  const parts = value
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 3 && parts.every((p) => p.length <= 42)) {
    return parts;
  }
  return null;
}

function renderContactLinkContent(
  item: ContactItem,
  showIcon: boolean,
  iconClassName: string,
  linkClassName: string
) {
  const Icon = item.icon;
  const shouldShowIcon = showIcon || Boolean(item.alwaysShowIcon);
  const resolvedIconClass = iconClassName || 'w-3.5 h-3.5 text-blue-600 shrink-0';
  const resolvedLinkClass =
    shouldShowIcon && !/\bflex\b|\binline-flex\b/.test(linkClassName)
      ? `inline-flex items-center gap-1.5 ${linkClassName}`
      : linkClassName;

  const inner = (
    <>
      {shouldShowIcon && <Icon className={resolvedIconClass} />}
      <span>{item.value}</span>
    </>
  );

  if (item.href) {
    return (
      <a
        key={item.key}
        href={item.href}
        target={item.external ? '_blank' : undefined}
        rel={item.external ? 'noopener noreferrer' : undefined}
        title={item.external ? item.href : undefined}
        aria-label={item.external ? `${item.value} (${item.href})` : undefined}
        className={resolvedLinkClass}
      >
        {inner}
      </a>
    );
  }

  return (
    <div key={item.key} className={resolvedLinkClass}>
      {inner}
    </div>
  );
}

export const ResumeTemplateDocument: React.FC<ResumeTemplateDocumentProps> = ({
  data,
  templateIdOverride,
  fontFamilyOverride,
  id,
  documentRef,
  className = '',
}) => {
  const activeTemplateId = normalizeTemplateId(templateIdOverride ?? data.templateId);
  const templateMeta = getTemplateDefinition(activeTemplateId);
  const { personalInfo, sections, themeSettings } = data;

  const sortedSections = [...sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const resolvedFont = getFontOption(
    fontFamilyOverride ?? themeSettings?.fontFamily ?? templateMeta.defaultFont
  );

  const density = themeSettings?.spacingDensity ?? 'normal';
  const sectionGapClass =
    density === 'compact'
      ? 'space-y-3'
      : density === 'spacious'
      ? 'space-y-5'
      : 'space-y-4';

  const bodyTextClass =
    density === 'compact'
      ? 'text-[11.5px] leading-snug'
      : density === 'spacious'
      ? 'text-[13.5px] leading-relaxed'
      : 'text-[12.5px] leading-normal';

  const contactItems = getContactItems(personalInfo);
  const candidateName = personalInfo.fullName || 'Your Full Name';
  const candidateTitle = personalInfo.professionalTitle || 'Professional Title';

  const renderField = (field: CustomField, variant: TemplateId) => {
    const labelColor =
      variant === 'classic'
        ? 'text-black'
        : variant === 'serif'
        ? 'text-stone-900'
        : 'text-slate-900';

    const textColor =
      variant === 'classic'
        ? 'text-neutral-900'
        : variant === 'serif'
        ? 'text-stone-700'
        : 'text-slate-700';

    const tagParts =
      variant === 'tech' && field.type === 'short_text'
        ? parseCommaTags(field.value)
        : null;

    return (
      <div key={field.id} className="space-y-0.5">
        {field.label && (
          <div
            className={`font-semibold ${labelColor} ${
              density === 'compact' ? 'text-[12px]' : 'text-[13px]'
            }`}
          >
            {field.label}
          </div>
        )}

        {(field.type === 'short_text' || field.type === 'date') &&
          (tagParts ? (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {tagParts.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 text-[11px] font-mono bg-slate-100 text-slate-800 border border-slate-200 rounded"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : (
            <p className={textColor}>{field.value}</p>
          ))}

        {field.type === 'long_text' && (
          <p className={`${textColor} text-justify leading-relaxed whitespace-pre-line`}>
            {field.value}
          </p>
        )}

        {field.type === 'multiple_entries' && field.entries && (
          <ul
            className={`space-y-1 ${textColor} ${
              variant === 'tech' || variant === 'creative'
                ? 'list-none pl-0'
                : 'list-disc list-inside pl-1'
            }`}
          >
            {field.entries
              .filter((e) => e.trim() !== '')
              .map((entry, idx) => (
                <li
                  key={idx}
                  className={
                    variant === 'tech'
                      ? 'flex items-start gap-2'
                      : variant === 'creative'
                      ? 'flex items-start gap-2'
                      : 'pl-1'
                  }
                >
                  {variant === 'tech' && (
                    <span
                      aria-hidden="true"
                      className="mt-[6px] w-1.5 h-1.5 bg-emerald-600 shrink-0 rounded-[1px]"
                    />
                  )}
                  {variant === 'creative' && (
                    <span
                      aria-hidden="true"
                      className="mt-[6px] w-1.5 h-1.5 bg-indigo-600 shrink-0 rounded-full"
                    />
                  )}
                  <span>{entry}</span>
                </li>
              ))}
          </ul>
        )}
      </div>
    );
  };

  const renderHeader = () => {
    switch (activeTemplateId) {
      case 'modern':
        return (
          <header className="text-left border-b-2 border-blue-600 pb-4 space-y-1.5">
            <h1 className="text-[25px] font-bold tracking-tight text-slate-900 uppercase">
              {candidateName}
            </h1>
            <p className="text-[13px] font-semibold uppercase tracking-widest text-blue-700">
              {candidateTitle}
            </p>
            {contactItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-slate-600 pt-1">
                {contactItems.map((item) =>
                  renderContactLinkContent(
                    item,
                    true,
                    'w-3.5 h-3.5 text-blue-600 shrink-0',
                    'flex items-center gap-1.5 hover:text-blue-600 transition'
                  )
                )}
              </div>
            )}
          </header>
        );

      case 'executive':
        return (
          <header className="text-center border-b border-slate-300 pb-4 space-y-1.5">
            <h1
              className="text-[27px] font-semibold tracking-wide text-slate-900"
              style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
            >
              {candidateName}
            </h1>
            <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-slate-600">
              {candidateTitle}
            </p>
            {contactItems.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11.5px] text-slate-600 pt-1.5">
                {contactItems.map((item, idx) => (
                  <React.Fragment key={item.key}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                    )}
                    {renderContactLinkContent(
                      item,
                      false,
                      '',
                      'hover:text-slate-900 transition'
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </header>
        );

      case 'tech':
        return (
          <header className="border-t-4 border-emerald-600 border-b border-slate-200 pt-3.5 pb-4 flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1 min-w-[220px] flex-1">
              <h1 className="text-[24px] font-bold tracking-tight text-slate-900">
                {candidateName}
              </h1>
              <p className="text-[13px] font-semibold text-emerald-700 font-mono">
                {candidateTitle}
              </p>
            </div>
            {contactItems.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-slate-600">
                {contactItems.map((item) =>
                  renderContactLinkContent(
                    item,
                    true,
                    'w-3 h-3 text-emerald-600 shrink-0',
                    'flex items-center gap-1.5 hover:text-emerald-700 transition'
                  )
                )}
              </div>
            )}
          </header>
        );

      case 'classic':
        return (
          <header className="text-center border-b-[1.5px] border-black pb-3 space-y-1">
            <h1 className="text-[23px] font-bold uppercase tracking-wide text-black">
              {candidateName}
            </h1>
            <p className="text-[13px] font-semibold text-neutral-800">
              {candidateTitle}
            </p>
            {contactItems.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[11.5px] text-neutral-800 pt-1">
                {contactItems.map((item, idx) => (
                  <React.Fragment key={item.key}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-neutral-400">
                        |
                      </span>
                    )}
                    {renderContactLinkContent(
                      item,
                      false,
                      '',
                      'hover:underline'
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </header>
        );

      case 'corporate':
        return (
          <header className="border-t-[5px] border-blue-900 pt-3 space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="text-[24px] font-bold tracking-tight text-slate-900">
                {candidateName}
              </h1>
              <p className="text-[12.5px] font-bold uppercase tracking-wider text-blue-900">
                {candidateTitle}
              </p>
            </div>
            {contactItems.length > 0 && (
              <div className="bg-slate-50 border-y border-slate-200 px-3 py-1.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] text-slate-700">
                {contactItems.map((item) =>
                  renderContactLinkContent(
                    item,
                    true,
                    'w-3 h-3 text-blue-900 shrink-0',
                    'flex items-center gap-1.5 hover:text-blue-900 transition'
                  )
                )}
              </div>
            )}
          </header>
        );

      case 'minimal':
        return (
          <header className="text-left pb-3 space-y-1.5">
            <h1 className="text-[26px] font-semibold tracking-tight text-slate-900">
              {candidateName}
            </h1>
            <p className="text-[13px] font-medium text-slate-500">
              {candidateTitle}
            </p>
            {contactItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 pt-1">
                {contactItems.map((item, idx) => (
                  <React.Fragment key={item.key}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-slate-300">
                        /
                      </span>
                    )}
                    {renderContactLinkContent(
                      item,
                      false,
                      '',
                      'hover:text-slate-900 transition'
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </header>
        );

      case 'serif':
        return (
          <header className="text-center border-b-4 border-double border-stone-400 pb-4 space-y-1">
            <h1 className="text-[24px] font-bold tracking-normal text-stone-900">
              {candidateName}
            </h1>
            <p className="text-[13px] italic text-stone-700">
              {candidateTitle}
            </p>
            {contactItems.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] text-stone-600 pt-1.5">
                {contactItems.map((item, idx) => (
                  <React.Fragment key={item.key}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-stone-400">
                        •
                      </span>
                    )}
                    {renderContactLinkContent(
                      item,
                      false,
                      '',
                      'hover:text-stone-900 transition'
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </header>
        );

      case 'creative':
        return (
          <header className="-mx-[15mm] -mt-[15mm] px-[15mm] pt-[12mm] pb-[9mm] mb-1 bg-slate-900 text-white space-y-2">
            <div className="space-y-0.5">
              <h1 className="text-[25px] font-bold tracking-tight text-white">
                {candidateName}
              </h1>
              <p className="text-[12.5px] font-medium uppercase tracking-[0.16em] text-indigo-300">
                {candidateTitle}
              </p>
            </div>
            {contactItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-200 pt-1">
                {contactItems.map((item) =>
                  renderContactLinkContent(
                    item,
                    true,
                    'w-3 h-3 text-indigo-300 shrink-0',
                    'flex items-center gap-1.5 hover:text-white transition'
                  )
                )}
              </div>
            )}
          </header>
        );
    }
  };

  const renderSection = (sec: CustomSection) => {
    const validFields = getValidFields(sec);
    if (validFields.length === 0) return null;

    if (activeTemplateId === 'minimal') {
      return (
        <section
          key={sec.id}
          className="grid grid-cols-[135px_1fr] gap-x-6 pt-3 border-t border-slate-200/80 items-start"
        >
          <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400 pt-0.5">
            {sec.title}
          </h2>
          <div className="space-y-2">
            {validFields.map((field) => renderField(field, activeTemplateId))}
          </div>
        </section>
      );
    }

    if (activeTemplateId === 'creative') {
      return (
        <section
          key={sec.id}
          className="grid grid-cols-[142px_1fr] gap-x-5 items-start"
        >
          <div className="pt-0.5">
            <div className="w-6 h-[3px] bg-indigo-600 rounded-full mb-1.5" />
            <h2 className="text-[11.5px] font-bold uppercase tracking-wider text-slate-900">
              {sec.title}
            </h2>
          </div>
          <div className="space-y-2 pl-4 border-l border-indigo-200">
            {validFields.map((field) => renderField(field, activeTemplateId))}
          </div>
        </section>
      );
    }

    if (activeTemplateId === 'executive') {
      return (
        <section key={sec.id} className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-300" />
            <h2 className="text-[11.5px] font-bold uppercase tracking-[0.18em] text-slate-900">
              {sec.title}
            </h2>
            <div className="h-px flex-1 bg-slate-300" />
          </div>
          <div className="space-y-2">
            {validFields.map((field) => renderField(field, activeTemplateId))}
          </div>
        </section>
      );
    }

    if (activeTemplateId === 'tech') {
      return (
        <section key={sec.id} className="space-y-2">
          <div className="border-b border-slate-200">
            <h2 className="inline-block text-[12px] font-bold uppercase tracking-wider text-slate-900 border-b-2 border-emerald-600 pb-0.5 -mb-px">
              {sec.title}
            </h2>
          </div>
          <div className="space-y-2">
            {validFields.map((field) => renderField(field, activeTemplateId))}
          </div>
        </section>
      );
    }

    if (activeTemplateId === 'classic') {
      return (
        <section key={sec.id} className="space-y-1.5">
          <h2 className="text-[12px] font-bold uppercase tracking-wider text-black border-b border-black pb-0.5">
            {sec.title}
          </h2>
          <div className="space-y-2">
            {validFields.map((field) => renderField(field, activeTemplateId))}
          </div>
        </section>
      );
    }

    if (activeTemplateId === 'corporate') {
      return (
        <section key={sec.id} className="space-y-2">
          <h2 className="text-[12px] font-bold uppercase tracking-wider text-blue-900 border-b-2 border-blue-900 pb-0.5">
            {sec.title}
          </h2>
          <div className="space-y-2">
            {validFields.map((field) => renderField(field, activeTemplateId))}
          </div>
        </section>
      );
    }

    if (activeTemplateId === 'serif') {
      return (
        <section key={sec.id} className="space-y-1.5">
          <h2 className="text-[12.5px] font-bold tracking-wide text-stone-900 border-b border-stone-300 pb-0.5">
            {sec.title}
          </h2>
          <div className="space-y-2">
            {validFields.map((field) => renderField(field, activeTemplateId))}
          </div>
        </section>
      );
    }

    // Default: modern
    return (
      <section key={sec.id} className="space-y-1.5">
        <h2 className="text-[12px] font-bold uppercase tracking-wider text-blue-700 border-b-2 border-blue-600 pb-0.5">
          {sec.title}
        </h2>
        <div className="space-y-2">
          {validFields.map((field) => renderField(field, activeTemplateId))}
        </div>
      </section>
    );
  };

  return (
    <div
      ref={documentRef}
      id={id}
      className={`w-[210mm] min-h-[297mm] bg-white text-slate-800 p-[15mm] flex flex-col justify-between shrink-0 ${bodyTextClass} ${className}`.trim()}
      style={{ boxSizing: 'border-box', fontFamily: resolvedFont.cssFamily }}
    >
      <div className={sectionGapClass}>
        {renderHeader()}
        {sortedSections.map((sec) => renderSection(sec))}
      </div>
    </div>
  );
};
