'use client';

import type { ChangeEvent } from 'react';
import type { FilterSelectProps } from './FilterSelect.types';

import { NavigationLoader } from '@/components/lib/ui/NavigationLoader/NavigationLoader';

import { useNavigationLoader } from '@/hooks/ui/useNavigationLoader';

import { buildUrl, getParam } from '@/lib/utils/searchParams';

const withCount = (label: string, count?: number) =>
  count === undefined ? label : `${label} (${count})`;

export function FilterSelect({
  label,
  name,
  options,
  pathname,
  params,
  allLabel,
  allCount,
  className,
}: FilterSelectProps) {
  const { isPending, navigate } = useNavigationLoader();
  const activeValue = getParam(params, name);
  const selectedValue = options.some((option) => option.value === activeValue) ? activeValue : '';

  const applyFilter = (event: ChangeEvent<HTMLSelectElement>) => {
    navigate(buildUrl(pathname, params, { [name]: event.target.value }), { scroll: false });
  };

  return (
    <div className={className ? `form-select ${className}` : 'form-select'}>
      <select aria-label={label} value={selectedValue} onChange={applyFilter}>
        <option value="">{withCount(allLabel, allCount)}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {withCount(option.label, option.count)}
          </option>
        ))}
      </select>
      <NavigationLoader isPending={isPending} />
    </div>
  );
}
