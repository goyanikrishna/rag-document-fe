'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Spinner } from '@/components/ui/spinner';
import { useAIConfig, useDeleteAIKey, useUpdateAIConfig } from '../hooks/use-ai-config';
import { AIKeyStatus } from '../enums/ai-config.enum';
import { IAISettingsFormProps, IUpdateAIConfigPayload } from '../types/ai-config.types';

function AISettingsForm({ config }: IAISettingsFormProps) {
  const updateMutation = useUpdateAIConfig();
  const deleteMutation = useDeleteAIKey();

  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [llmModel, setLlmModel] = useState(config.llm_model);
  const [embeddingModel, setEmbeddingModel] = useState(config.embedding_model);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: IUpdateAIConfigPayload = {
      llm_model: llmModel.trim(),
      embedding_model: embeddingModel.trim(),
    };
    if (apiKey.trim()) {
      payload.api_key = apiKey.trim();
    }

    updateMutation.mutate(payload, {
      onSuccess: () => setApiKey(''),
    });
  };

  const statusColor =
    config.key_status === AIKeyStatus.ACTIVE
      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
      : 'bg-amber-500/15 text-amber-300 border-amber-500/30';

  return (
    <div className='space-y-6'>
      {/* Status Banner */}
      {config.has_api_key && config.key_status !== AIKeyStatus.ACTIVE && (
        <div className='rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3 text-sm text-amber-200'>
          <AlertTriangle className='w-5 h-5 text-amber-400 shrink-0 mt-0.5' />
          <div>
            <p className='font-medium'>Action Required: API Key Status is {config.key_status}</p>
            <p className='text-amber-300/80 text-xs mt-0.5'>
              Your stored Gemini API key failed a recent request. Please replace it with an active
              key below.
            </p>
          </div>
        </div>
      )}

      {/* Current Key Status Card */}
      <div className='rounded-2xl border border-slate-800 bg-slate-900/60 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
        <div className='flex items-start gap-3'>
          <div className='p-2.5 rounded-xl bg-blue-600/15 text-blue-400 border border-blue-500/20'>
            <ShieldCheck className='w-5 h-5' />
          </div>
          <div>
            <div className='flex items-center gap-2.5'>
              <h2 className='text-lg font-semibold text-slate-100'>Gemini API Key (BYOK)</h2>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusColor}`}
              >
                {config.has_api_key ? config.key_status : 'NOT CONFIGURED'}
              </span>
            </div>
            <p className='text-sm text-slate-400 mt-1'>
              {config.has_api_key ? (
                <span className='inline-flex items-center gap-1.5 text-slate-300'>
                  <CheckCircle2 className='w-4 h-4 text-emerald-400' />
                  Encrypted key saved ending in{' '}
                  <code className='px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800'>
                    ••••{config.key_last4}
                  </code>
                </span>
              ) : config.platform_fallback_enabled ? (
                'No personal key saved. Using platform fallback key.'
              ) : (
                'No Gemini API key configured. Add your own key to upload and query documents.'
              )}
            </p>
          </div>
        </div>

        {config.has_api_key && (
          <Button
            type='button'
            variant='ghost'
            size='sm'
            onClick={() => setIsDeleteModalOpen(true)}
            className='text-red-400 hover:text-red-300 hover:bg-red-500/10 shrink-0'
          >
            <Trash2 className='w-4 h-4 mr-1.5' />
            Remove Key
          </Button>
        )}
      </div>

      {/* Update / Add Key Form */}
      <form
        onSubmit={handleSubmit}
        className='rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-5'
      >
        <div className='flex items-center gap-3'>
          <div className='p-2.5 rounded-xl bg-indigo-600/15 text-indigo-400 border border-indigo-500/20'>
            <KeyRound className='w-5 h-5' />
          </div>
          <div>
            <h2 className='text-lg font-semibold text-slate-100'>
              {config.has_api_key ? 'Replace Key or Update Models' : 'Connect Your Gemini API Key'}
            </h2>
            <p className='text-sm text-slate-400'>
              Your key is verified live and encrypted with AES-256-GCM before storage. It is never
              exposed back to the browser.
            </p>
          </div>
        </div>

        <div>
          <label className='block text-xs font-medium text-slate-300 mb-1.5'>
            Gemini API Key {config.has_api_key ? '(leave blank to keep current key)' : '*'}
          </label>
          <div className='relative'>
            <Input
              type={showApiKey ? 'text' : 'password'}
              autoComplete='off'
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder='AIza... or AQ...'
              className='pr-10'
              required={!config.has_api_key}
            />
            <button
              type='button'
              onClick={() => setShowApiKey((prev) => !prev)}
              className='absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-200 transition-colors'
              aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
              title={showApiKey ? 'Hide API key' : 'Show API key'}
            >
              {showApiKey ? <EyeOff className='w-4 h-4' /> : <Eye className='w-4 h-4' />}
            </button>
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          <div>
            <label className='block text-xs font-medium text-slate-300 mb-1.5'>
              Gemini Chat Model
            </label>
            <Input
              value={llmModel}
              onChange={(e) => setLlmModel(e.target.value)}
              placeholder='gemini-2.5-flash'
              required
            />
          </div>

          <div>
            <label className='block text-xs font-medium text-slate-300 mb-1.5'>
              Gemini Embedding Model
            </label>
            <Input
              value={embeddingModel}
              onChange={(e) => setEmbeddingModel(e.target.value)}
              placeholder='gemini-embedding-001'
              required
            />
          </div>
        </div>

        <div className='flex justify-end pt-2'>
          <Button type='submit' isLoading={updateMutation.isPending}>
            {apiKey.trim() ? 'Verify & Save Key' : 'Save Model Settings'}
          </Button>
        </div>
      </form>

      {/* Delete Key Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title='Remove Stored Gemini API Key'
        maxWidth='sm'
      >
        <div className='space-y-4'>
          <p className='text-sm text-slate-300'>
            Removing your stored Gemini API key will immediately stop document uploads and AI
            queries unless platform fallback is enabled.
          </p>
          <div className='flex justify-end gap-2'>
            <Button type='button' variant='ghost' onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type='button'
              variant='danger'
              isLoading={deleteMutation.isPending}
              onClick={() => {
                deleteMutation.mutate(undefined, {
                  onSuccess: () => setIsDeleteModalOpen(false),
                });
              }}
            >
              Remove Key
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export function AISettingsManager() {
  const { data: config, isLoading, isError } = useAIConfig();

  if (isLoading) {
    return (
      <div className='flex items-center justify-center py-20'>
        <Spinner size='lg' />
      </div>
    );
  }

  if (isError || !config) {
    return (
      <div className='rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-300'>
        Failed to load AI configuration. Please refresh and try again.
      </div>
    );
  }

  return (
    <AISettingsForm
      key={`${config.has_api_key}-${config.key_last4}-${config.llm_model}-${config.embedding_model}-${config.key_status}`}
      config={config}
    />
  );
}
