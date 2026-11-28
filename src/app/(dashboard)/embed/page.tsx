import { EmbedWidgetManager } from '@/features/widget/components/embed-widget-manager';

export default function EmbedWidgetPage() {
  return (
    <div className='flex flex-col flex-1 min-h-0 w-full space-y-6'>
      <div>
        <h1 className='text-2xl font-bold text-slate-100 tracking-tight'>
          Embed Chat Widget
        </h1>
        <p className='text-sm text-slate-400 mt-1'>
          Share your uploaded knowledge base on any external website with a
          single script tag.
        </p>
      </div>

      <EmbedWidgetManager />
    </div>
  );
}
