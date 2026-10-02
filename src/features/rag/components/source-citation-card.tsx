import { ISourceCitation, ISourceCitationCardProps } from '../types/rag.types';
import { FileText, Bookmark, Target } from 'lucide-react';
import Link from 'next/link';

export type SourceCitationCardProps = ISourceCitationCardProps;

export function SourceCitationCard({ citation }: ISourceCitationCardProps) {
  const percentage = citation.similarity_score
    ? Math.round(citation.similarity_score * 100)
    : null;

  return (
    <div className='p-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/40 transition-colors space-y-1.5 group text-xs'>
      <div className='flex items-center justify-between gap-2'>
        <Link
          href={`/documents/${citation.document_id}`}
          className='flex items-center gap-1.5 font-medium text-slate-200 hover:text-blue-400 truncate group-hover:underline'
        >
          <FileText className='w-3.5 h-3.5 text-blue-400 shrink-0' />
          <span className='truncate'>{citation.document_name}</span>
        </Link>
        {percentage !== null && (
          <div className='flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-[10px] font-mono text-blue-400 shrink-0'>
            <Target className='w-2.5 h-2.5' />
            <span>{percentage}% match</span>
          </div>
        )}
      </div>

      <div className='flex items-center gap-3 text-[11px] text-slate-400'>
        {citation.page_number && (
          <span className='flex items-center gap-1'>
            <Bookmark className='w-3 h-3 text-slate-500' />
            Page {citation.page_number}
          </span>
        )}
      </div>

      {citation.snippet && (
        <p className='text-[11px] text-slate-400 bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 font-mono italic line-clamp-3'>
          &quot;{citation.snippet}&quot;
        </p>
      )}
    </div>
  );
}
