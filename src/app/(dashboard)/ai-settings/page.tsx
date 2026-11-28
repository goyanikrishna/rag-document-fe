import { AISettingsManager } from '@/features/ai-config/components/ai-settings-manager';

export default function AISettingsPage() {
  return (
    <div className='flex flex-col flex-1 min-h-0 w-full space-y-6'>
      <div>
        <h1 className='text-2xl font-bold text-slate-100 tracking-tight'>
          AI Settings
        </h1>
        <p className='text-sm text-slate-400 mt-1'>
          Bring your own Gemini API key to power document indexing, Q&amp;A, and
          your embedded chat widget.
        </p>
      </div>

      <AISettingsManager />
    </div>
  );
}
