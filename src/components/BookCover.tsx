import { BookOpen } from 'lucide-react';
export function BookCover({ cover, title, className = '' }: { cover: string | null; title: string; className?: string }) {
  return cover ? <img src={cover} alt={`Cover ${title}`} width={200} height={290} loading="lazy" className={`aspect-[20/29] rounded-sm object-cover ${className}`} /> : <div className={`grid aspect-[20/29] place-items-center rounded-sm bg-secondary text-primary ${className}`}><BookOpen /></div>;
}