import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

const COMMON_LANGUAGES: { code: string; label: string }[] = [
  { code: 'system', label: 'System' },
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'pt', label: 'Português' },
  { code: 'it', label: 'Italiano' },
  { code: 'ru', label: 'Русский' },
  { code: 'zh', label: '中文' },
  { code: 'ja', label: '日本語' },
  { code: 'ar', label: 'العربية' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'ko', label: '한국어' },
  { code: 'nl', label: 'Nederlands' },
  { code: 'sv', label: 'Svenska' },
  { code: 'pl', label: 'Polski' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'vi', label: 'Tiếng Việt' },
];

export default function LanguageSelector() {
  const { i18n } = useTranslation();
  const [customOpen, setCustomOpen] = useState(false);
  const [customCode, setCustomCode] = useState('');

  const stored = typeof window !== 'undefined' ? localStorage.getItem('i18nextLng') : null;
  const navLang = typeof navigator !== 'undefined' ? navigator.language.split('-')[0] : 'en';
  const currentRaw = (i18n.resolvedLanguage || i18n.language || stored || navLang) as string;
  const currentBase = currentRaw.split('-')[0];

  const options = useMemo(() => COMMON_LANGUAGES, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = i18n.language || currentBase || 'en';
    }
  }, [i18n.language, currentBase]);

  useEffect(() => {
    const found = COMMON_LANGUAGES.some((s) => s.code === currentBase);
    if (!found && currentRaw) {
      setCustomOpen(true);
      setCustomCode(currentRaw);
    }
  }, [currentRaw, currentBase]);

  async function applyLanguage(code: string) {
    if (code === 'system') {
      const nav = typeof navigator !== 'undefined' ? navigator.language.split('-')[0] : 'en';
      try {
        const mod = await import(`../locales/${nav}.json`);
        const msgs = mod && (mod.default || mod);
        if (msgs) i18n.addResourceBundle(nav, 'translation', msgs, true, true);
      } catch (err) {
        // ignore
      }
      await i18n.changeLanguage(nav);
      if (typeof document !== 'undefined') document.documentElement.lang = nav;
      localStorage.removeItem('i18nextLng');
      return;
    }

    try {
      const mod = await import(`../locales/${code}.json`);
      const msgs = mod && (mod.default || mod);
      if (msgs) i18n.addResourceBundle(code, 'translation', msgs, true, true);
    } catch (err) {
      // no local file — still change language to allow fallback
    }

    await i18n.changeLanguage(code);
    if (typeof document !== 'undefined') document.documentElement.lang = code;
    localStorage.setItem('i18nextLng', code);
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={options.some((s) => s.code === currentBase) ? currentBase : 'other'}
        onChange={async (e) => {
          const v = e.target.value;
          if (v === 'other') {
            setCustomOpen(true);
            return;
          }
          setCustomOpen(false);
          await applyLanguage(v);
        }}
        className="px-2 py-1 border rounded text-sm"
      >
        {options.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
        <option value="other">Other...</option>
      </select>

      {customOpen && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const code = customCode.trim();
            if (!code) return;
            await applyLanguage(code);
            setCustomOpen(false);
            setCustomCode('');
          }}
          className="flex items-center gap-2"
        >
          <input
            value={customCode}
            onChange={(e) => setCustomCode(e.target.value)}
            placeholder="e.g. fr or pt-BR"
            className="px-2 py-1 border rounded text-sm"
          />
          <button type="submit" className="px-2 py-1 bg-blue-600 text-white rounded text-sm">
            Apply
          </button>
        </form>
      )}
    </div>
  );
}

