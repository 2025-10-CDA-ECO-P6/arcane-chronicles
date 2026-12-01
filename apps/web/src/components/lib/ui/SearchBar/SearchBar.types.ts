import type { SearchParams } from '@/lib/utils/searchParams';

export interface SearchBarProps {
  label: string;
  name: string;
  pathname: string;
  params: SearchParams;
  placeholder?: string;
  className?: string;
}
