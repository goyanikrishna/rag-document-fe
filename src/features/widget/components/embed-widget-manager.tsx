'use client';

import { useEffect, useState } from 'react';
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
  const [errors, setErrors] = useState<{
    widgetTitle?: string;
    welcomeMessage?: string;
    primaryColor?: string;
    allowedOrigins?: string;
  }>({});

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = widgetTitle.trim();
    const trimmedWelcome = welcomeMessage.trim();
    const trimmedColor = primaryColor.trim();
    const origins = allowedOriginsText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const nextErrors: typeof errors = {};
    if (!trimmedTitle) {
      nextErrors.widgetTitle = 'Modal Title is required.';
    } else if (trimmedTitle.length > 80) {
      nextErrors.widgetTitle = 'Modal Title must be at most 80 characters.';
    }

    if (!/^#[0-9a-fA-F]{6}$/.test(trimmedColor)) {
      nextErrors.primaryColor =
        'Primary Color must be a fixed 6-digit hex color (e.g. #2563eb).';
    }

    if (!trimmedWelcome) {
      nextErrors.welcomeMessage = 'Welcome Message is required.';
    } else if (trimmedWelcome.length > 300) {
      nextErrors.welcomeMessage =
        'Welcome Message must be at most 300 characters.';
    }

    if (origins.length > 20) {
      nextErrors.allowedOrigins = 'You can specify at most 20 allowed origins.';
    } else {
      const normalizedOrigins: string[] = [];
      for (const rawOrigin of origins) {
        const cleaned = rawOrigin.replace(/\/+$/, '');
        if (cleaned === '*') {
          normalizedOrigins.push('*');
          continue;
        }
        try {
          const parsed = new URL(cleaned);
          if (
            (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') ||
            parsed.origin !== cleaned
          ) {
            nextErrors.allowedOrigins = `Invalid origin "${rawOrigin}". Use only scheme and domain (e.g. https://myapp.com).`;
            break;
          }
          normalizedOrigins.push(parsed.origin);
        } catch {
          nextErrors.allowedOrigins = `Invalid origin "${rawOrigin}". Use http:// or https:// (e.g. https://myapp.com).`;
          break;
        }
      }
      if (!nextErrors.allowedOrigins) {
        origins.splice(0, origins.length, ...normalizedOrigins);
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    updateMutation.mutate({
      widget_enabled: widgetEnabled,
      widget_title: trimmedTitle,
      welcome_message: trimmedWelcome,
      primary_color: trimmedColor,
      allowed_origins: origins,
    });
  };

  return (
    <form
      noValidate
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
            Modal Title <span className='text-red-400'>*</span>
          </label>
          <Input
            value={widgetTitle}
            onChange={(e) => {
              setWidgetTitle(e.target.value);
              if (errors.widgetTitle)
                setErrors((prev) => ({ ...prev, widgetTitle: undefined }));
            }}
            placeholder='Ask AI Assistant'
            error={errors.widgetTitle}
          />
        </div>

        <div>
          <label className='block text-xs font-medium text-slate-300 mb-1.5'>
            Primary Color <span className='text-red-400'>*</span>
          </label>
          <div className='flex items-start gap-2'>
            <input
              type='color'
              value={
                /^#[0-9a-fA-F]{6}$/.test(primaryColor)
                  ? primaryColor
                  : '#2563eb'
              }
              onChange={(e) => {
                setPrimaryColor(e.target.value.toLowerCase());
                if (errors.primaryColor)
                  setErrors((prev) => ({ ...prev, primaryColor: undefined }));
              }}
              className='h-10 w-12 rounded-lg border border-slate-700 bg-slate-950 cursor-pointer p-1 shrink-0'
            />
            <Input
              value={primaryColor}
              maxLength={7}
              onChange={(e) => {
                let val = e.target.value.replace(/[^#0-9a-fA-F]/g, '');
                if (val && !val.startsWith('#')) {
                  val = `#${val.replace(/#/g, '')}`;
                } else if (val.length > 1) {
                  val = `#${val.slice(1).replace(/#/g, '')}`;
                }
                setPrimaryColor(val.slice(0, 7).toLowerCase());
                if (errors.primaryColor)
                  setErrors((prev) => ({ ...prev, primaryColor: undefined }));
              }}
              placeholder='#2563eb'
              error={errors.primaryColor}
            />
          </div>
        </div>
      </div>

      <div>
        <label className='block text-xs font-medium text-slate-300 mb-1.5'>
          Welcome Message <span className='text-red-400'>*</span>
        </label>
        <Input
          value={welcomeMessage}
          onChange={(e) => {
            setWelcomeMessage(e.target.value);
            if (errors.welcomeMessage)
              setErrors((prev) => ({ ...prev, welcomeMessage: undefined }));
          }}
          placeholder='Hi! Ask me anything about our documents.'
          error={errors.welcomeMessage}
        />
      </div>

      <div>
        <label className='block text-xs font-medium text-slate-300 mb-1.5'>
          Allowed Origins (comma-separated, leave blank to allow all domains)
        </label>
        <Input
          value={allowedOriginsText}
          onChange={(e) => {
            setAllowedOriginsText(e.target.value);
            if (errors.allowedOrigins)
              setErrors((prev) => ({ ...prev, allowedOrigins: undefined }));
          }}
          placeholder='https://myapp.com, http://localhost:3000'
          error={errors.allowedOrigins}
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

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const host = document.getElementById('doc-intel-widget-host');
      if (!host) return;
      const modal = host.shadowRoot?.getElementById('di-modal');
      if (!modal || !modal.classList.contains('open')) return;
      if (e.composedPath().includes(host)) return;
      host.shadowRoot?.getElementById('di-close')?.click();
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.getElementById('doc-intel-widget-host')?.remove();
      document.getElementById('doc-intel-preview-script')?.remove();
    };
  }, []);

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
            className='w-full sm:w-auto shrink-0'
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
          <div className='flex items-center gap-2 text-xs text-slate-400 min-w-0 flex-1'>
            <KeyRound className='w-4 h-4 text-slate-500 shrink-0' />
            <span className='shrink-0'>Encrypted Key:</span>
            <code className='px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-300 truncate min-w-0 max-w-full sm:max-w-md'>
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
