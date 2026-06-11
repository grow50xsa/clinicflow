import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { generateCampaignCopy, isCerebrasConfigured } from '../services/cerebrasClient';

interface SocialMediaStudioProps {
  theme: 'light' | 'dark';
}

const SocialMediaStudio: React.FC<SocialMediaStudioProps> = ({ theme }) => {
  const [photos, setPhotos] = useState<string[]>([]);
  const [selectedNetwork, setSelectedNetwork] = useState<'Instagram' | 'Facebook' | 'Twitter' | 'TikTok' | 'Snapchat'>('Instagram');
  const [socialTexts, setSocialTexts] = useState<Record<string, string>>({
    Instagram: '', Facebook: '', Twitter: '', TikTok: '', Snapchat: ''
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState('');
  const [campaignTreatment, setCampaignTreatment] = useState('Dental Veneers');

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newPhotos = Array.from(e.target.files as Iterable<File>).map(file => URL.createObjectURL(file));
      setPhotos(prev => [...prev, ...newPhotos]);
    }
  };

  const handleGenerate = async () => {
    setGenerationError('');
    if (!isCerebrasConfigured()) {
      setSocialTexts(prev => ({ ...prev, [selectedNetwork]: `[Demo fallback: ${selectedNetwork}] Exciting news about ${campaignTreatment}! #clinic` }));
      return;
    }
    setIsGenerating(true);
    try {
      const currentText = socialTexts[selectedNetwork];
      const generated = await generateCampaignCopy({
        targetTreatment: campaignTreatment,
        audienceNuance: 'Modern Standard Arabic (MSA)',
        regulatoryRegion: 'KSA - PDPL',
        mode: 'social-post',
        socialNetwork: selectedNetwork,
        existingCopy: currentText
      });
      setSocialTexts(prev => ({ ...prev, [selectedNetwork]: generated }));
    } catch (error) {
      setGenerationError(error instanceof Error ? error.message : 'Generation failed.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className={`rounded-2xl shadow-sm border overflow-hidden mt-6 ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
      <div className={`px-6 py-4 border-b flex items-center justify-between ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'}`}>
        <div>
          <h3 className={`text-sm font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>AI Social Media Studio (Cerebras)</h3>
          <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Upload media and auto-generate tailored posts for each network.</p>
        </div>
        <label className="cursor-pointer bg-teal-600 hover:bg-teal-500 text-white px-4 py-2 rounded-xl transition-colors text-xs font-bold shadow-sm">
          Upload Photos
          <input type="file" multiple accept="image/*" className="hidden" onChange={handlePhotoUpload} />
        </label>
      </div>

      <div className="p-6 space-y-6">
        <div className="flex gap-4 items-center">
          <label className={`text-[10px] font-bold uppercase tracking-widest ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Topic/Treatment:</label>
          <input 
            type="text" 
            value={campaignTreatment} 
            onChange={e => setCampaignTreatment(e.target.value)}
            className={`px-3 py-1.5 rounded-lg text-xs border focus:outline-none ${theme === 'dark' ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
          />
        </div>

        {photos.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {photos.map((photo, idx) => (
              <div key={idx} className={`relative group aspect-square rounded-xl overflow-hidden border ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                <img src={photo} alt={`Upload ${idx}`} className="object-cover w-full h-full" />
                <button onClick={() => setPhotos(prev => prev.filter((_, i) => i !== idx))} className="absolute top-2 right-2 bg-rose-500 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs">&times;</button>
              </div>
            ))}
          </div>
        )}

        <div className={`border rounded-xl overflow-hidden ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
          <div className={`flex border-b ${theme === 'dark' ? 'border-slate-700 bg-slate-800/50' : 'border-slate-200 bg-slate-50'}`}>
            {(['Instagram', 'Facebook', 'Twitter', 'TikTok', 'Snapchat'] as const).map(network => (
              <button
                key={network}
                onClick={() => setSelectedNetwork(network)}
                className={`flex-1 py-3 text-xs font-bold transition-colors ${selectedNetwork === network ? (theme === 'dark' ? 'bg-slate-700 text-white border-b-2 border-teal-500' : 'bg-white text-teal-700 border-b-2 border-teal-500') : (theme === 'dark' ? 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-200' : 'text-slate-500 hover:bg-slate-100')}`}
              >
                {network}
              </button>
            ))}
          </div>
          <div className={`p-4 ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'}`}>
            <div className="flex justify-between mb-3">
              <span className={`text-xs font-bold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>Draft for {selectedNetwork}</span>
              <button disabled={isGenerating} onClick={handleGenerate} className="bg-purple-600 hover:bg-purple-500 text-white px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 text-[10px] font-bold flex items-center gap-1.5 cursor-pointer">
                <Sparkles className="w-3.5 h-3.5" />
                {isGenerating ? 'Generating...' : `Auto-Generate via Llama 3.3 70B`}
              </button>
            </div>
            <textarea 
              value={socialTexts[selectedNetwork]} 
              onChange={e => setSocialTexts(prev => ({ ...prev, [selectedNetwork]: e.target.value }))} 
              rows={5} 
              className={`w-full p-3 rounded-xl text-sm border focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all resize-y ${theme === 'dark' ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-800'}`} 
              placeholder={`Generate or write your tailored post for ${selectedNetwork} here...`}
            />
            {generationError && (
              <div className="mt-2 rounded-md border border-rose-500/40 bg-rose-500/10 p-2 text-xs text-rose-400">
                {generationError}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SocialMediaStudio;
