'use client';

import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { queryKeys } from '@/lib/query-keys';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { Spinner } from '@/components/ui/spinner';
import {
  useAIConfig,
  useAIModels,
  useAIUsage,
  useDeleteAIKey,
  useReindexDocuments,
  useUpdateAIConfig,
} from '../hooks/use-ai-config';
import {
  AIAuthType,
  AIEmbeddingProvider,
  AIKeyStatus,
  AIProvider,
} from '../enums/ai-config.enum';
import { aiConfigApi } from '../services/ai-config.api';
import {
  IAISettingsFormProps,
  IUpdateAIConfigPayload,
} from '../types/ai-config.types';

const PROVIDER_META: Record<
  AIProvider,
  { name: string; subtitle: string; badge: string; supportsOAuth: boolean }
> = {
  [AIProvider.GEMINI]: {
    name: 'Google Gemini',
    subtitle: 'Gemini 2.5 Flash / Pro',
    badge: 'Chat + Embeddings · API Key',
    supportsOAuth: false,
  },
  [AIProvider.OPENAI]: {
    name: 'OpenAI',
    subtitle: 'GPT-4o / GPT-4.1',
    badge: 'Chat + Embeddings · API Key',
    supportsOAuth: false,
  },
  [AIProvider.ANTHROPIC]: {
    name: 'Anthropic',
    subtitle: 'Claude 3.5 / 3.7',
    badge: 'Chat Only · API Key',
    supportsOAuth: false,
  },
  [AIProvider.GROQ]: {
    name: 'Groq',
    subtitle: 'Llama 3.3 / Mixtral',
    badge: 'Chat Only · API Key',
    supportsOAuth: false,
  },
  [AIProvider.OPENROUTER]: {
    name: 'OpenRouter',
    subtitle: '100+ Unified Models',
    badge: 'OAuth + API Key',
    supportsOAuth: true,
  },
};

function AISettingsForm({ config }: IAISettingsFormProps) {
  const queryClient = useQueryClient();
  const updateMutation = useUpdateAIConfig();
  const deleteMutation = useDeleteAIKey();
  const reindexMutation = useReindexDocuments();
  const { data: usage } = useAIUsage();

  const [provider, setProvider] = useState<AIProvider>(config.provider);
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [llmModel, setLlmModel] = useState(config.llm_model);
  const [fallbackLlmModel, setFallbackLlmModel] = useState(
    config.fallback_llm_model || '',
  );
  const [embeddingProvider, setEmbeddingProvider] =
    useState<AIEmbeddingProvider>(config.embedding_provider);
  const [embeddingModel, setEmbeddingModel] = useState(config.embedding_model);
  const [embeddingApiKey, setEmbeddingApiKey] = useState('');
  const [showEmbeddingKey, setShowEmbeddingKey] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isOAuthRedirecting, setIsOAuthRedirecting] = useState(false);
  const [formErrors, setFormErrors] = useState<{
    apiKey?: string;
    embeddingApiKey?: string;
  }>({});

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const channel =
      typeof BroadcastChannel !== 'undefined'
        ? new BroadcastChannel('ai-oauth-sync')
        : null;

    if (channel) {
      channel.onmessage = (event) => {
        if (event.data?.status === 'success') {
          void queryClient.invalidateQueries({
            queryKey: queryKeys.aiConfig.detail,
          });
          toast.success('OpenRouter connected via OAuth!');
        } else if (event.data?.status === 'error') {
          toast.error('OpenRouter OAuth connection failed. Please try again.');
        }
      };
    }

    const params = new URLSearchParams(window.location.search);
    const oauthStatus = params.get('oauth');
    if (oauthStatus === 'success') {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.aiConfig.detail,
      });
      channel?.postMessage({ status: 'success' });
      toast.success('OpenRouter connected via OAuth!');
      window.history.replaceState({}, '', '/ai-settings');
    } else if (oauthStatus === 'error') {
      channel?.postMessage({ status: 'error' });
      toast.error('OpenRouter OAuth connection failed. Please try again.');
      window.history.replaceState({}, '', '/ai-settings');
    }

    return () => {
      channel?.close();
    };
  }, [queryClient]);

  const handleOpenRouterOAuth = async (
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      setIsOAuthRedirecting(true);
      const url = await aiConfigApi.getOpenRouterAuthorizeUrl();
      if (url) {
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        link.remove();
      } else {
        toast.error('Failed to start OpenRouter OAuth.');
      }
    } catch {
      toast.error('Failed to start OpenRouter OAuth.');
    } finally {
      setIsOAuthRedirecting(false);
    }
  };

  const { data: catalog, isLoading: isLoadingModels } = useAIModels(provider);
  const { data: embCatalog } = useAIModels(
    embeddingProvider as unknown as AIProvider,
  );

  const supportsEmbeddings =
    provider === AIProvider.GEMINI || provider === AIProvider.OPENAI;
  const reusesPrimaryKeyForEmbeddings =
    (provider as string) === (embeddingProvider as string);

  const discoveredModels = catalog?.llm_models ?? [];

  const handleProviderChange = (nextProvider: AIProvider) => {
    setProvider(nextProvider);
    if (nextProvider === AIProvider.GEMINI) {
      setLlmModel('gemini-2.5-flash');
      setEmbeddingProvider(AIEmbeddingProvider.GEMINI);
      setEmbeddingModel('gemini-embedding-001');
    } else if (nextProvider === AIProvider.OPENAI) {
      setLlmModel('gpt-4o-mini');
      setEmbeddingProvider(AIEmbeddingProvider.OPENAI);
      setEmbeddingModel('text-embedding-3-small');
    } else if (nextProvider === AIProvider.ANTHROPIC) {
      setLlmModel('claude-3-5-sonnet-latest');
      if (
        embeddingProvider === AIEmbeddingProvider.OPENAI &&
        !config.has_embedding_key
      ) {
        setEmbeddingProvider(AIEmbeddingProvider.GEMINI);
        setEmbeddingModel('gemini-embedding-001');
      }
    } else if (nextProvider === AIProvider.GROQ) {
      setLlmModel('llama-3.3-70b-versatile');
      if (
        embeddingProvider === AIEmbeddingProvider.OPENAI &&
        !config.has_embedding_key
      ) {
        setEmbeddingProvider(AIEmbeddingProvider.GEMINI);
        setEmbeddingModel('gemini-embedding-001');
      }
    } else if (nextProvider === AIProvider.OPENROUTER) {
      setLlmModel('openai/gpt-4o-mini');
      if (
        embeddingProvider === AIEmbeddingProvider.OPENAI &&
        !config.has_embedding_key
      ) {
        setEmbeddingProvider(AIEmbeddingProvider.GEMINI);
        setEmbeddingModel('gemini-embedding-001');
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedKey = apiKey.trim();
    const trimmedEmbKey = embeddingApiKey.trim();
    const nextErrors: { apiKey?: string; embeddingApiKey?: string } = {};

    const needsKey =
      (provider !== config.provider || !config.has_api_key) &&
      !config.platform_fallback_enabled;

    if (needsKey && !trimmedKey) {
      nextErrors.apiKey = `Please enter your ${PROVIDER_META[provider].name} API key.`;
    } else if (
      trimmedKey &&
      (trimmedKey.length < 20 || !/^[A-Za-z0-9._-]+$/.test(trimmedKey))
    ) {
      nextErrors.apiKey = 'API key must be at least 20 valid characters.';
    }

    const needsEmbeddingKey =
      !reusesPrimaryKeyForEmbeddings &&
      (embeddingProvider !== config.embedding_provider ||
        !config.has_embedding_key);

    if (needsEmbeddingKey && !trimmedEmbKey) {
      nextErrors.embeddingApiKey = `Please enter your ${embeddingProvider} embedding API key.`;
    } else if (
      trimmedEmbKey &&
      (trimmedEmbKey.length < 20 || !/^[A-Za-z0-9._-]+$/.test(trimmedEmbKey))
    ) {
      nextErrors.embeddingApiKey =
        'Embedding API key must be at least 20 valid characters.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    const payload: IUpdateAIConfigPayload = {
      provider,
      llm_model: llmModel.trim(),
      fallback_llm_model: fallbackLlmModel.trim() || null,
      embedding_provider: embeddingProvider,
      embedding_model: embeddingModel.trim(),
    };
    if (trimmedKey) payload.api_key = trimmedKey;
    if (trimmedEmbKey) payload.embedding_api_key = trimmedEmbKey;

    updateMutation.mutate(payload, {
      onSuccess: () => {
        setApiKey('');
        setEmbeddingApiKey('');
      },
    });
  };

  const statusColor =
    config.key_status === AIKeyStatus.ACTIVE
      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
      : 'bg-amber-500/15 text-amber-300 border-amber-500/30';

  return (
    <div className='space-y-6'>
      {/* Usage Summary Strip */}
      {usage && (
        <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
          <div className='rounded-xl border border-slate-800 bg-slate-900/60 p-4'>
            <p className='text-xs text-slate-400 flex items-center gap-1.5'>
              <Activity className='w-3.5 h-3.5 text-blue-400' /> Total AI
              Requests
            </p>
            <p className='text-2xl font-bold text-slate-100 mt-1'>
              {usage.total_requests}
            </p>
          </div>
          <div className='rounded-xl border border-slate-800 bg-slate-900/60 p-4'>
            <p className='text-xs text-slate-400'>Chat Queries</p>
            <p className='text-2xl font-bold text-slate-100 mt-1'>
              {usage.chat_requests}
            </p>
          </div>
          <div className='rounded-xl border border-slate-800 bg-slate-900/60 p-4'>
            <p className='text-xs text-slate-400'>Embedding Batches</p>
            <p className='text-2xl font-bold text-slate-100 mt-1'>
              {usage.embedding_requests}
            </p>
          </div>
          <div className='rounded-xl border border-slate-800 bg-slate-900/60 p-4'>
            <p className='text-xs text-slate-400'>Avg Latency</p>
            <p className='text-2xl font-bold text-slate-100 mt-1'>
              {usage.avg_latency_ms} ms
            </p>
          </div>
        </div>
      )}

      {/* Alerts */}
      {config.has_api_key && config.key_status !== AIKeyStatus.ACTIVE && (
        <div className='rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3 text-sm text-amber-200'>
          <AlertTriangle className='w-5 h-5 text-amber-400 shrink-0 mt-0.5' />
          <div>
            <p className='font-medium'>
              Action Required: API Key Status is {config.key_status}
            </p>
            <p className='text-amber-300/80 text-xs mt-0.5'>
              Your stored API key or model failed a recent request. Update your
              key or model below.
            </p>
          </div>
        </div>
      )}

      {config.needs_reindex && (
        <div className='rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-blue-200'>
          <div className='flex items-start gap-3'>
            <RefreshCw className='w-5 h-5 text-blue-400 shrink-0 mt-0.5' />
            <div>
              <p className='font-medium'>
                Embedding Model Changed — Re-index Recommended
              </p>
              <p className='text-blue-300/80 text-xs mt-0.5'>
                Existing documents were indexed with a previous embedding model.
                Re-index them for accurate vector search.
              </p>
            </div>
          </div>
          <Button
            type='button'
            size='sm'
            isLoading={reindexMutation.isPending}
            onClick={() => reindexMutation.mutate()}
            className='shrink-0'
          >
            Re-index Documents
          </Button>
        </div>
      )}

      {/* Active Provider Summary Card */}
      <div className='rounded-2xl border border-slate-800 bg-slate-900/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
        <div className='flex items-start gap-3.5'>
          <div className='p-2.5 rounded-xl bg-blue-600/15 text-blue-400 border border-blue-500/20'>
            <ShieldCheck className='w-5 h-5' />
          </div>
          <div>
            <div className='flex flex-wrap items-center gap-2.5'>
              <h2 className='text-base font-semibold text-slate-100'>
                Active Provider:{' '}
                {PROVIDER_META[config.provider]?.name ?? config.provider}
              </h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${statusColor}`}
              >
                {config.has_api_key ? config.key_status : 'NOT CONFIGURED'}
              </span>
              {config.has_api_key && (
                <span className='px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700'>
                  {config.auth_type === AIAuthType.OAUTH
                    ? 'OAUTH'
                    : 'DIRECT KEY'}
                </span>
              )}
            </div>
            <p className='text-sm text-slate-400 mt-1'>
              {config.has_api_key ? (
                <span className='inline-flex flex-wrap items-center gap-1.5 text-slate-300'>
                  <CheckCircle2 className='w-4 h-4 text-emerald-400' />
                  Encrypted key ending in{' '}
                  <code className='px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-xs'>
                    ••••{config.key_last4}
                  </code>
                  {config.has_embedding_key && config.embedding_key_last4 && (
                    <span className='ml-1 text-xs text-slate-400'>
                      · Embedding key: ••••{config.embedding_key_last4}
                    </span>
                  )}
                </span>
              ) : config.platform_fallback_enabled ? (
                'No personal key saved. Using platform fallback key.'
              ) : (
                'No AI API key configured. Add your key below to upload and query documents.'
              )}
            </p>
          </div>
        </div>

        {(config.has_api_key || config.has_embedding_key) && (
          <Button
            type='button'
            variant='ghost'
            size='sm'
            onClick={() => setIsDeleteModalOpen(true)}
            className='text-red-400 hover:text-red-300 hover:bg-red-500/10 shrink-0'
          >
            <Trash2 className='w-4 h-4 mr-1.5' />
            Remove Keys
          </Button>
        )}
      </div>

      {/* Main Configuration Form */}
      <form
        noValidate
        onSubmit={handleSubmit}
        className='rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-6'
      >
        {/* Step 1: Provider Cards */}
        <div className='space-y-3'>
          <div className='flex items-center gap-2.5'>
            <Sparkles className='w-4 h-4 text-blue-400' />
            <h3 className='text-sm font-semibold text-slate-100'>
              1. Select Chat AI Provider
            </h3>
          </div>

          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3'>
            {Object.values(AIProvider).map((p) => {
              const meta = PROVIDER_META[p];
              const isSelected = provider === p;
              return (
                <button
                  key={p}
                  type='button'
                  onClick={() => handleProviderChange(p)}
                  className={`text-left rounded-xl border p-3.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-blue-500 bg-blue-600/15 shadow-sm shadow-blue-500/10'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900/80'
                  }`}
                >
                  <div className='flex items-center justify-between gap-2'>
                    <span
                      className={`text-sm font-semibold ${
                        isSelected ? 'text-white' : 'text-slate-200'
                      }`}
                    >
                      {meta.name}
                    </span>
                  </div>
                  <p className='text-[11px] text-slate-400 mt-1'>
                    {meta.subtitle}
                  </p>
                  <span
                    className={`inline-block mt-2.5 px-2 py-0.5 rounded text-[10px] font-medium ${
                      meta.supportsOAuth
                        ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                        : meta.badge.includes('Embeddings')
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    {meta.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Key & Models */}
        <div className='pt-5 border-t border-slate-800/80 space-y-4'>
          <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
            <div className='flex items-center gap-2.5'>
              <KeyRound className='w-4 h-4 text-indigo-400' />
              <h3 className='text-sm font-semibold text-slate-100'>
                2. {PROVIDER_META[provider].name} Credentials &amp; Models
              </h3>
            </div>

            {PROVIDER_META[provider].supportsOAuth && (
              <Button
                type='button'
                variant='secondary'
                size='sm'
                isLoading={isOAuthRedirecting}
                onClick={handleOpenRouterOAuth}
                className='shrink-0'
              >
                <ExternalLink className='w-3.5 h-3.5 mr-1.5' />
                Connect with OpenRouter (OAuth)
              </Button>
            )}
          </div>

          <div>
            <label className='block text-xs font-medium text-slate-300 mb-1.5'>
              {PROVIDER_META[provider].name} API Key{' '}
              {config.has_api_key && provider === config.provider
                ? '(leave blank to keep current)'
                : '*'}
            </label>
            <div className='relative'>
              <Input
                type={showApiKey ? 'text' : 'password'}
                autoComplete='off'
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  if (formErrors.apiKey) setFormErrors({});
                }}
                placeholder='Paste your provider API key'
                className='pr-10'
                error={formErrors.apiKey}
              />
              <button
                type='button'
                onClick={() => setShowApiKey((prev) => !prev)}
                className='absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-200 transition-colors cursor-pointer'
                aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
              >
                {showApiKey ? (
                  <EyeOff className='w-4 h-4' />
                ) : (
                  <Eye className='w-4 h-4' />
                )}
              </button>
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <label className='block text-xs font-medium text-slate-300 mb-1.5'>
                Primary Chat Model
              </label>
              <SearchableSelect
                value={llmModel}
                onChange={setLlmModel}
                disabled={isLoadingModels}
                allowCustom
                placeholder='Select or search model...'
                searchPlaceholder='Search models or type custom ID...'
                options={discoveredModels.map((m) => ({
                  value: m.id,
                  label: m.label,
                  description: m.id,
                }))}
              />
            </div>

            <div>
              <label className='block text-xs font-medium text-slate-300 mb-1.5'>
                Fallback Chat Model (optional — used if primary fails)
              </label>
              <SearchableSelect
                value={fallbackLlmModel}
                onChange={setFallbackLlmModel}
                disabled={isLoadingModels}
                allowCustom
                allowClear
                placeholder='None (optional)'
                searchPlaceholder='Search fallback model or type custom ID...'
                options={discoveredModels.map((m) => ({
                  value: m.id,
                  label: m.label,
                  description: m.id,
                }))}
              />
            </div>
          </div>
        </div>

        {/* Step 3: Embedding Configuration */}
        <div className='pt-5 border-t border-slate-800/80 space-y-4'>
          <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-2'>
            <div className='flex items-center gap-2.5'>
              <Cpu className='w-4 h-4 text-emerald-400' />
              <div>
                <h3 className='text-sm font-semibold text-slate-100'>
                  3. Document Embedding Engine (768-dim Vector Index)
                </h3>
                <p className='text-xs text-slate-400'>
                  {supportsEmbeddings
                    ? `${PROVIDER_META[provider].name} supports embeddings natively.`
                    : `${PROVIDER_META[provider].name} is chat-only. Pick Gemini or OpenAI for document indexing.`}
                </p>
              </div>
            </div>

            {reusesPrimaryKeyForEmbeddings && (
              <span className='px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-300 shrink-0'>
                Auto-reuses primary {PROVIDER_META[provider].name} key
              </span>
            )}
          </div>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div>
              <label className='block text-xs font-medium text-slate-300 mb-1.5'>
                Embedding Provider
              </label>
              <div className='grid grid-cols-2 gap-2'>
                {Object.values(AIEmbeddingProvider).map((ep) => (
                  <button
                    key={ep}
                    type='button'
                    onClick={() => {
                      setEmbeddingProvider(ep);
                      setEmbeddingModel(
                        ep === AIEmbeddingProvider.OPENAI
                          ? 'text-embedding-3-small'
                          : 'gemini-embedding-001',
                      );
                    }}
                    className={`py-2.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                      embeddingProvider === ep
                        ? 'border-blue-500 bg-blue-600/15 text-white'
                        : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    {ep}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className='block text-xs font-medium text-slate-300 mb-1.5'>
                Embedding Model
              </label>
              <SearchableSelect
                value={embeddingModel}
                onChange={setEmbeddingModel}
                placement='top'
                placeholder='Select embedding model...'
                searchPlaceholder='Search embedding models...'
                options={(embCatalog?.embedding_models ?? []).map((m) => ({
                  value: m.id,
                  label: m.label,
                  description: m.id,
                }))}
              />
            </div>

            <div>
              <label className='block text-xs font-medium text-slate-300 mb-1.5'>
                Separate Embedding Key{' '}
                {reusesPrimaryKeyForEmbeddings ? '(optional)' : '*'}
              </label>
              <div className='relative'>
                <Input
                  type={showEmbeddingKey ? 'text' : 'password'}
                  autoComplete='off'
                  value={embeddingApiKey}
                  onChange={(e) => {
                    setEmbeddingApiKey(e.target.value);
                    if (formErrors.embeddingApiKey) {
                      setFormErrors((prev) => ({
                        ...prev,
                        embeddingApiKey: undefined,
                      }));
                    }
                  }}
                  placeholder={
                    reusesPrimaryKeyForEmbeddings
                      ? 'Uses primary key by default'
                      : `Paste ${embeddingProvider} key`
                  }
                  className='pr-10'
                  error={formErrors.embeddingApiKey}
                />
                <button
                  type='button'
                  onClick={() => setShowEmbeddingKey((prev) => !prev)}
                  className='absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-200 transition-colors'
                  aria-label={
                    showEmbeddingKey
                      ? 'Hide embedding key'
                      : 'Show embedding key'
                  }
                >
                  {showEmbeddingKey ? (
                    <EyeOff className='w-4 h-4' />
                  ) : (
                    <Eye className='w-4 h-4' />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className='flex justify-end pt-2 border-t border-slate-800/80'>
          <Button type='submit' isLoading={updateMutation.isPending}>
            {apiKey.trim() || embeddingApiKey.trim()
              ? 'Verify & Save Configuration'
              : 'Save Settings'}
          </Button>
        </div>
      </form>

      {/* Delete Key Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title='Remove Stored AI API Keys'
        maxWidth='sm'
      >
        <div className='space-y-4'>
          <p className='text-sm text-slate-300'>
            Removing your stored AI API keys will immediately stop document
            uploads and AI queries unless platform fallback is enabled.
          </p>
          <div className='flex justify-end gap-2'>
            <Button
              type='button'
              variant='ghost'
              onClick={() => setIsDeleteModalOpen(false)}
            >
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
              Remove Keys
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
      key={`${config.provider}-${config.has_api_key}-${config.key_last4}-${config.llm_model}-${config.embedding_provider}-${config.embedding_model}-${config.key_status}-${config.needs_reindex}`}
      config={config}
    />
  );
}
