
import React, { useState } from 'react';
import { Language, UserSettings } from './types';
import { TRANSLATIONS } from './constants';

interface Props {
  language: Language;
  settings: UserSettings;
  onUpdate: (lang: Language, settings: UserSettings) => void;
  onBack: () => void;
}

const SettingsView: React.FC<Props> = ({ language, settings, onUpdate, onBack }) => {
  const [localLang, setLocalLang] = useState<Language>(language);
  const [localSettings, setLocalSettings] = useState<UserSettings>(settings);
  const t = TRANSLATIONS[localLang];
  const isRtl = localLang === 'ar';

  return (
    <div className={`min-h-screen bg-black p-6 flex flex-col items-center justify-center ${isRtl ? 'rtl' : ''} typewriter`}>
      <div className="max-w-2xl w-full bg-[#0a0a0a] border-2 border-slate-900 p-10 shadow-2xl relative">
        <header className="mb-12 border-b-2 border-slate-900 pb-6 flex justify-between items-center">
          <h1 className="text-4xl font-black text-white uppercase tracking-tighter">{t.settings}</h1>
          <button onClick={onBack} className="text-red-700 hover:text-white">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </header>
        <div className="space-y-8">
          <div className="space-y-4">
            <label className="text-xs font-bold text-red-700 uppercase tracking-widest">{t.language}</label>
            <div className="grid grid-cols-3 gap-2">
              {(['en', 'fr', 'ar'] as Language[]).map(l => (
                <button
                  key={l}
                  onClick={() => setLocalLang(l)}
                  className={`py-3 px-4 text-xs font-black border transition-all ${localLang === l ? 'bg-red-700 border-red-700 text-black' : 'bg-black border-slate-900 text-slate-500 hover:border-slate-700'}`}
                >
                  {l === 'en' ? 'English' : l === 'fr' ? 'Français' : 'العربية'}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <button onClick={() => setLocalSettings(s => ({...s, soundEnabled: !s.soundEnabled}))} className={`py-4 border uppercase text-xs font-black ${localSettings.soundEnabled ? 'border-red-700 text-red-500' : 'border-slate-900 text-slate-700'}`}>
              {t.soundEffects}: {localSettings.soundEnabled ? t.on : t.off}
            </button>
            <button onClick={() => setLocalSettings(s => ({...s, visualEffects: !s.visualEffects}))} className={`py-4 border uppercase text-xs font-black ${localSettings.visualEffects ? 'border-red-700 text-red-500' : 'border-slate-900 text-slate-700'}`}>
              {t.visualFX}: {localSettings.visualEffects ? t.on : t.off}
            </button>
          </div>
        </div>
        <button onClick={() => { onUpdate(localLang, localSettings); onBack(); }} className="mt-12 w-full py-5 bg-red-700 hover:bg-red-600 text-black font-black uppercase tracking-widest shadow-xl transition-all">{t.save}</button>
      </div>
    </div>
  );
};

export default SettingsView;
