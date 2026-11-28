'use client';

import { useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Eye,
  KeyRound,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Spinner } from '@/components/ui/spinner';
import {
  useRotateWidgetKey,
  useUpdateWidgetSettings,
  useWidgetSettings,
} from '../hooks/use-widget';
import { IWidgetSettings } from '../types/widget.types';

function WidgetSettingsForm({ settings }: { settings: IWidgetSettings }) {
  const updateMutation = useUpdateWidgetSettings();

  const [widgetEnabled, setWidgetEnabled] = useState(settings.widget_enabled);
  const [widgetTitle, setWidgetTitle] = useState(settings.widget_title);
  const [welcomeMessage, setWelcomeMessage] = useState(
    settings.welcome_message,
  );
  const [primaryColor, setPrimaryColor] = useState(settings.primary_color);
  const [allowedOriginsText, setAllowedOriginsText] = useState(
    (settings.allowed_origins || []).join(', '),
  );

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const origins = allowedOriginsText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    updateMutation.mutate({
      widget_enabled: widgetEnabled,
      widget_title: widgetTitle.trim(),
      welcome_message: welcomeMessage.trim(),
      primary_color: primaryColor,
      allowed_origins: origins,
    });
  };

  return (
    <form
      onSubmit={handleSaveSettings}
      className='rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-5'
    >
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-3'>
          <div className='p-2.5 rounded-xl bg-emerald-600/15 text-emerald-400 border border-emerald-500/20'>
            <ShieldCheck className='w-5 h-5' />
          </div>
          <div>
            <h2 className='text-lg font-semibold text-slate-100'>
              Widget Configuration
            </h2>
            <p className='text-sm text-slate-400'>
              Customize the chat modal appearance and restrict which domains can
              load it.
            </p>
          </div>
        </div>

        <label className='inline-flex items-center gap-2.5 cursor-pointer select-none'>
          <input
            type='checkbox'
            checked={widgetEnabled}
            onChange={(e) => setWidgetEnabled(e.target.checked)}
            className='h-4 w-4 rounded border-slate-700 bg-slate-950 text-blue-600 focus:ring-blue-500'
          />
          <span className='text-sm font-medium text-slate-200'>
            Widget Enabled
          </span>
        </label>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
        <div>
          <label className='block text-xs font-medium text-slate-300 mb-1.5'>
            Modal Title
          </label>
          <Input
            value={widgetTitle}
            onChange={(e) => setWidgetTitle(e.target.value)}
            placeholder='Ask AI Assistant'
            required
          />
        </div>

        <div>
          <label className='block text-xs font-medium text-slate-300 mb-1.5'>
            Primary Color
          </label>
          <div className='flex items-center gap-2'>
            <input
              type='color'
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className='h-10 w-12 rounded-lg border border-slate-700 bg-slate-950 cursor-pointer p-1'
            />
            <Input
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              placeholder='#2563eb'
              pattern='^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$'
              required
            />
          </div>
        </div>
      </div>

      <div>
        <label className='block text-xs font-medium text-slate-300 mb-1.5'>
          Welcome Message
        </label>
        <Input
          value={welcomeMessage}
          onChange={(e) => setWelcomeMessage(e.target.value)}
          placeholder='Hi! Ask me anything about our documents.'
          required
        />
      </div>

      <div>
        <label className='block text-xs font-medium text-slate-300 mb-1.5'>
          Allowed Origins (comma-separated, leave blank to allow all domains)
        </label>
        <Input
          value={allowedOriginsText}
          onChange={(e) => setAllowedOriginsText(e.target.value)}
          placeholder='https://myapp.com, http://localhost:3000'
        />
        <p className='text-xs text-slate-500 mt-1'>
          Example:{' '}
          <code>https://docs.example.com, https://app.example.com</code>
        </p>
      </div>

      <div className='flex justify-end pt-2'>
        <Button type='submit' isLoading={updateMutation.isPending}>
          Save Settings
        </Button>
      </div>
    </form>
  );
}

export function EmbedWidgetManager() {
  const { data: settings, isLoading, isError } = useWidgetSettings();
  const rotateMutation = useRotateWidgetKey();

  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [isRotateModalOpen, setIsRotateModalOpen] = useState(false);

  const handleCopy = async (text: string, type: 'script' | 'key') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'script') {
        setCopiedScript(true);
        setTimeout(() => setCopiedScript(false), 2000);
      } else {
        setCopiedKey(true);
        setTimeout(() => setCopiedKey(false), 2000);
      }
      toast.success(
        type === 'script' ? 'Embed script copied!' : 'Widget key copied!',
      );
    } catch {
      toast.error('Failed to copy to clipboard.');
    }
  };

  const handlePreviewWidget = () => {
    if (!settings) return;
    const existingHost = document.getElementById('doc-intel-widget-host');
    if (existingHost) existingHost.remove();
    const existingScript = document.getElementById('doc-intel-preview-script');
    if (existingScript) existingScript.remove();

    const match = settings.embed_script.match(/src="([^"]+)"/);
    const scriptSrc = match ? match[1] : '';
    if (!scriptSrc) {
      toast.error('Unable to determine widget script URL.');
      return;
    }

    const script = document.createElement('script');
    script.id = 'doc-intel-preview-script';
    script.src = `${scriptSrc}?t=${Date.now()}`;
    script.setAttribute('data-widget-key', settings.widget_key);
    script.defer = true;
    document.body.appendChild(script);
    toast.success('Live widget loaded in the bottom-right corner!');
  };

  if (isLoading) {
    return (
      <div className='flex items-center justify-center py-20'>
        <Spinner size='lg' />
      </div>
    );
  }

  if (isError || !settings) {
    return (
      <div className='rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-300'>
        Failed to load widget configuration. Please refresh and try again.
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Embed Script Card */}
      <div className='rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-5'>
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
          <div className='flex items-start gap-3'>
            <div className='p-2.5 rounded-xl bg-blue-600/15 text-blue-400 border border-blue-500/20'>
              <Code2 className='w-5 h-5' />
            </div>
            <div>
              <h2 className='text-lg font-semibold text-slate-100'>
                Embeddable JavaScript Snippet
              </h2>
              <p className='text-sm text-slate-400'>
                Paste this single script tag into any HTML, React, Next.js, or
                WordPress site to enable your document Q&amp;A chat modal.
              </p>
            </div>
          </div>

          <Button
            type='button'
            variant='secondary'
            onClick={handlePreviewWidget}
            className='shrink-0'
          >
            <Eye className='w-4 h-4 mr-2' />
            Preview Live Widget
          </Button>
        </div>

        <div className='relative rounded-xl bg-slate-950 border border-slate-800 p-4 font-mono text-xs text-blue-300 overflow-x-auto'>
          <pre className='pr-24 whitespace-pre-wrap break-all'>
            {settings.embed_script}
          </pre>
          <button
            type='button'
            onClick={() => handleCopy(settings.embed_script, 'script')}
            className='absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-sans transition-colors'
          >
            {copiedScript ? (
              <>
                <Check className='w-3.5 h-3.5 text-emerald-400' />
                Copied
              </>
            ) : (
              <>
                <Copy className='w-3.5 h-3.5' />
                Copy
              </>
            )}
          </button>
        </div>

        {/* Encrypted Key Row */}
        <div className='flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-slate-800/80'>
          <div className='flex items-center gap-2 text-xs text-slate-400 min-w-0'>
            <KeyRound className='w-4 h-4 text-slate-500 shrink-0' />
            <span className='shrink-0'>Encrypted Key:</span>
            <code className='px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-300 truncate max-w-md'>
              {settings.widget_key}
            </code>
            <button
              type='button'
              onClick={() => handleCopy(settings.widget_key, 'key')}
              className='p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors shrink-0'
              title='Copy key'
            >
              {copiedKey ? (
                <Check className='w-3.5 h-3.5 text-emerald-400' />
              ) : (
                <Copy className='w-3.5 h-3.5' />
              )}
            </button>
          </div>

          <Button
            type='button'
            variant='ghost'
            size='sm'
            onClick={() => setIsRotateModalOpen(true)}
            className='text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 shrink-0'
          >
            <RefreshCw className='w-3.5 h-3.5 mr-1.5' />
            Rotate Key
          </Button>
        </div>
      </div>

      {/* Widget Settings Form */}
      <WidgetSettingsForm
        key={`${settings.widget_key}-${settings.widget_enabled}-${settings.widget_title}-${settings.primary_color}`}
        settings={settings}
      />

      {/* Rotate Key Confirmation Modal */}
      <Modal
        isOpen={isRotateModalOpen}
        onClose={() => setIsRotateModalOpen(false)}
        title='Rotate Encrypted Widget Key'
        maxWidth='sm'
      >
        <div className='space-y-4'>
          <p className='text-sm text-slate-300'>
            Rotating your widget key immediately invalidates the current key.
            Any website using the old script tag will stop working until
            updated.
          </p>
          <div className='flex justify-end gap-2'>
            <Button
              type='button'
              variant='ghost'
              onClick={() => setIsRotateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type='button'
              variant='danger'
              isLoading={rotateMutation.isPending}
              onClick={() => {
                rotateMutation.mutate(undefined, {
                  onSuccess: () => setIsRotateModalOpen(false),
                });
              }}
            >
              Rotate Key
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
