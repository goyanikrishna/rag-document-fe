import { AISettingsManager } from '@/features/ai-config/components/ai-settings-manager';

export default function AISettingsPage() {
  return (
    <div className='flex flex-col flex-1 min-h-0 w-full space-y-6 pb-16'>
      <div>
        <h1 className='text-2xl font-bold text-slate-100 tracking-tight'>AI Settings</h1>
        <p className='text-sm text-slate-400 mt-1'>
          Configure your AI provider, models, fallback model, and encrypted API keys (BYOK).
        </p>
      </div>

      <AISettingsManager />
    </div>
  );
}
