'use client';

import { type SubmitEvent, useState } from 'react';

import type { SearchBarProps } from './SearchBar.types';

import { Button } from '@/components/lib/Button/Button';
import { Input } from '@/components/lib/form/Input/Input';
import { NavigationLoader } from '@/components/lib/ui/NavigationLoader/NavigationLoader';

import { useNavigationLoader } from '@/hooks/ui/useNavigationLoader';
import { useSearchBar } from '@/hooks/ui/useSearchBar';
import { buildUrl, getParam } from '@/lib/utils/searchParams';
import styles from './SearchBar.module.scss';

export function SearchBar({
  label,
  name,
  pathname,
  params,
  placeholder,
  className,
}: SearchBarProps) {
  const currentSearch = getParam(params, name);
  const { isExpanded, containerRef, openOnFirstClick, closeOnEscape, close } = useSearchBar(
    Boolean(currentSearch),
  );
  const { isPending, navigate } = useNavigationLoader();
  const [value, setValue] = useState(currentSearch ?? '');
  const [previousSearch, setPreviousSearch] = useState(currentSearch);

  if (currentSearch !== previousSearch) {
    setPreviousSearch(currentSearch);
    setValue(currentSearch ?? '');
  }

  const classes = [
    styles['search-bar'],
    isExpanded && styles['search-bar--open'],
    currentSearch && styles['search-bar--active'],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigate(buildUrl(pathname, { [name]: value.trim() }), { scroll: false });
  };

  const clearSearch = () => {
    close();
    navigate(pathname, { scroll: false });
  };

  return (
    <search
      ref={containerRef}
      className={classes}
      data-open={isExpanded || undefined}
      onKeyDown={closeOnEscape}
    >
      <form action={pathname} className={styles['search-bar__form']} onSubmit={handleSubmit}>
        <Input
          label={label}
          srOnly
          inputType="search"
          name={name}
          value={value}
          handleChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          className={styles['search-bar__input']}
        />
        {currentSearch && (
          <Button
            color="primary"
            transparent
            iconOnly
            icon="material-symbols-light-close"
            buttonText="Effacer la recherche"
            className={styles['search-bar__clear']}
            handleClick={clearSearch}
          />
        )}
        <Button
          color="primary"
          buttonType="submit"
          icon="search-sharp"
          iconOnly
          buttonText="Rechercher"
          className={styles['search-bar__button']}
          handleClick={openOnFirstClick}
        />
      </form>
      <NavigationLoader isPending={isPending} />
    </search>
  );
}
