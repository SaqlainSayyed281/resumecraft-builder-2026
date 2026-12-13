export interface FontOption {
  name: string;
  cssFamily: string;
  category: 'Sans Serif' | 'Serif';
  weights: number[];
  isSystem?: boolean;
}

export const FONT_OPTIONS: FontOption[] = [
  {
    name: 'Arial',
    cssFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif',
    category: 'Sans Serif',
    weights: [400, 700],
    isSystem: true,
  },
  {
    name: 'Roboto',
    cssFamily: '"Roboto", sans-serif',
    category: 'Sans Serif',
    weights: [400, 500, 600, 700],
  },
  {
    name: 'Open Sans',
    cssFamily: '"Open Sans", sans-serif',
    category: 'Sans Serif',
    weights: [400, 500, 600, 700],
  },
  {
    name: 'Lato',
    cssFamily: '"Lato", sans-serif',
    category: 'Sans Serif',
    weights: [400, 700],
  },
  {
    name: 'Montserrat',
    cssFamily: '"Montserrat", sans-serif',
    category: 'Sans Serif',
    weights: [400, 500, 600, 700],
  },
  {
    name: 'Poppins',
    cssFamily: '"Poppins", sans-serif',
    category: 'Sans Serif',
    weights: [400, 500, 600, 700],
  },
  {
    name: 'Inter',
    cssFamily: '"Inter", sans-serif',
    category: 'Sans Serif',
    weights: [400, 500, 600, 700],
  },
  {
    name: 'Merriweather',
    cssFamily: '"Merriweather", serif',
    category: 'Serif',
    weights: [400, 500, 600, 700],
  },
  {
    name: 'Lora',
    cssFamily: '"Lora", serif',
    category: 'Serif',
    weights: [400, 500, 600, 700],
  },
  {
    name: 'Source Sans 3',
    cssFamily: '"Source Sans 3", sans-serif',
    category: 'Sans Serif',
    weights: [400, 500, 600, 700],
  },
  {
    name: 'Nunito Sans',
    cssFamily: '"Nunito Sans", sans-serif',
    category: 'Sans Serif',
    weights: [400, 500, 600, 700],
  },
  {
    name: 'IBM Plex Sans',
    cssFamily: '"IBM Plex Sans", sans-serif',
    category: 'Sans Serif',
    weights: [400, 500, 600, 700],
  },
  {
    name: 'Playfair Display',
    cssFamily: '"Playfair Display", serif',
    category: 'Serif',
    weights: [400, 500, 600, 700],
  },
  {
    name: 'Libre Baskerville',
    cssFamily: '"Libre Baskerville", serif',
    category: 'Serif',
    weights: [400, 500, 600, 700],
  },
  {
    name: 'Georgia',
    cssFamily: 'Georgia, "Times New Roman", serif',
    category: 'Serif',
    weights: [400, 700],
    isSystem: true,
  },
];

export const DEFAULT_FONT_NAME = 'Inter';
export const FONT_STORAGE_KEY = 'resumecraft_font_family_v1';

const LEGACY_FONT_MAP: Record<string, string> = {
  'font-sans': 'Inter',
  'font-serif': 'Georgia',
  'font-mono': 'IBM Plex Sans',
};

export function normalizeFontFamily(value?: string | null): string {
  if (!value || typeof value !== 'string') {
    return DEFAULT_FONT_NAME;
  }

  const trimmed = value.trim();
  if (!trimmed) return DEFAULT_FONT_NAME;

  if (LEGACY_FONT_MAP[trimmed]) {
    return LEGACY_FONT_MAP[trimmed];
  }

  const exact = FONT_OPTIONS.find((f) => f.name.toLowerCase() === trimmed.toLowerCase());
  if (exact) {
    return exact.name;
  }

  return DEFAULT_FONT_NAME;
}

export function getFontOption(value?: string | null): FontOption {
  const normalized = normalizeFontFamily(value);
  return FONT_OPTIONS.find((f) => f.name === normalized) || FONT_OPTIONS.find((f) => f.name === DEFAULT_FONT_NAME)!;
}

export async function ensureFontLoaded(fontValue?: string | null): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) {
    return;
  }

  const option = getFontOption(fontValue);

  if (!option.isSystem) {
    const loadTasks = option.weights.map((weight) =>
      document.fonts.load(`${weight} 14px "${option.name}"`)
    );
    await Promise.allSettled(loadTasks);
  }

  await document.fonts.ready;
}

export async function printResumeWithFont(fontValue?: string | null): Promise<void> {
  await ensureFontLoaded(fontValue);

  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });

  window.print();
}
