import { fireEvent, render, screen } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SearchBar } from './SearchBar';

vi.mock('next/image', () => ({ default: ({ alt }: { alt: string }) => <img alt={alt} /> }));
vi.mock('next/navigation', () => ({ useRouter: vi.fn() }));

const push = vi.fn();

const makeCollapsible = (container: HTMLElement) => {
  container.querySelector('search')?.style.setProperty('--search-bar-collapsible', '1');
};

const searchBar = (params = {}) => (
  <SearchBar
    label="Rechercher une campagne"
    name="search"
    pathname="/dashboard/campaigns"
    params={params}
  />
);

const renderSearchBar = (params = {}) => render(searchBar(params));

describe('SearchBar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>);
  });

  it('is a search landmark with a labelled search field', () => {
    const { container } = renderSearchBar();

    expect(container.querySelector('search')).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Rechercher une campagne' })).toHaveAttribute(
      'name',
      'search',
    );
    expect(screen.getByRole('button', { name: 'Rechercher' })).toHaveAttribute('type', 'submit');
  });

  it('sends the form to the page address', () => {
    const { container } = renderSearchBar();

    expect(container.querySelector('form')).toHaveAttribute('action', '/dashboard/campaigns');
  });

  it('shows the current search without keeping the other parameters', () => {
    const { container } = renderSearchBar({ search: 'dragon', status: 'NEW' });

    expect(screen.getByRole('searchbox')).toHaveValue('dragon');
    expect(container.querySelectorAll('input[type="hidden"]')).toHaveLength(0);
  });

  it('opens the field on the first click instead of searching when the bar is collapsible', () => {
    const { container } = renderSearchBar();
    makeCollapsible(container);
    const search = container.querySelector('search');

    expect(search).not.toHaveClass('search-bar--open');
    expect(fireEvent.click(screen.getByRole('button', { name: 'Rechercher' }))).toBe(false);
    expect(search).toHaveClass('search-bar--open');
    expect(screen.getByRole('searchbox')).toHaveFocus();
  });

  it('searches on click once the field is open', () => {
    const { container } = renderSearchBar();
    makeCollapsible(container);
    container.querySelector('form')?.addEventListener('submit', (event) => event.preventDefault());
    const button = screen.getByRole('button', { name: 'Rechercher' });

    fireEvent.click(button);

    expect(fireEvent.click(button)).toBe(true);
  });

  it('searches on the first click when the bar is not collapsible', () => {
    renderSearchBar({ status: 'NEW' });
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'liche' } });

    fireEvent.click(screen.getByRole('button', { name: 'Rechercher' }));

    expect(push).toHaveBeenCalledWith('/dashboard/campaigns?search=liche', { scroll: false });
  });

  it('starts open and marked active when a search is active', () => {
    const { container } = renderSearchBar({ search: 'dragon' });

    expect(container.querySelector('search')).toHaveClass('search-bar--open', 'search-bar--active');
  });

  it('closes on a click outside even with an active search', () => {
    const { container } = renderSearchBar({ search: 'dragon' });

    fireEvent.pointerDown(document.body);

    expect(container.querySelector('search')).not.toHaveClass('search-bar--open');
    expect(container.querySelector('search')).toHaveClass('search-bar--active');
  });

  it('offers to clear the search only when one is active', () => {
    renderSearchBar();

    expect(screen.queryByRole('button', { name: 'Effacer la recherche' })).not.toBeInTheDocument();
  });

  it('clears the search: back to every campaign and closed', () => {
    const { container } = renderSearchBar({ search: 'dragon' });

    fireEvent.click(screen.getByRole('button', { name: 'Effacer la recherche' }));

    expect(push).toHaveBeenCalledWith('/dashboard/campaigns', { scroll: false });
    expect(container.querySelector('search')).not.toHaveClass('search-bar--open');
  });

  it('closes with Escape and gives the focus back to the search button', () => {
    const { container } = renderSearchBar();
    makeCollapsible(container);
    const button = screen.getByRole('button', { name: 'Rechercher' });

    fireEvent.click(button);
    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Escape' });

    expect(container.querySelector('search')).not.toHaveClass('search-bar--open');
    expect(button).toHaveFocus();
  });

  it('searches without reloading the page and drops the status filter', () => {
    const { container } = renderSearchBar({ search: 'dragon', status: 'NEW' });
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '  liche ' } });

    expect(fireEvent.submit(container.querySelector('form') as HTMLFormElement)).toBe(false);
    expect(push).toHaveBeenCalledWith('/dashboard/campaigns?search=liche', { scroll: false });
  });

  it('removes the search from the address when the field is sent empty', () => {
    const { container } = renderSearchBar({ search: 'dragon', status: 'NEW' });
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '' } });

    fireEvent.submit(container.querySelector('form') as HTMLFormElement);

    expect(push).toHaveBeenCalledWith('/dashboard/campaigns', { scroll: false });
  });

  it('keeps the focus and the typed text once the search is in the address', () => {
    const { container, rerender } = renderSearchBar({ status: 'NEW' });
    const field = screen.getByRole('searchbox');
    field.focus();
    fireEvent.change(field, { target: { value: 'liche' } });
    fireEvent.submit(container.querySelector('form') as HTMLFormElement);

    rerender(searchBar({ search: 'liche' }));

    expect(screen.getByRole('searchbox')).toBe(field);
    expect(field).toHaveFocus();
    expect(field).toHaveValue('liche');
  });

  it('empties the field when the search leaves the address', () => {
    const { rerender } = renderSearchBar({ search: 'dragon' });

    rerender(searchBar({ status: 'NEW' }));

    expect(screen.getByRole('searchbox')).toHaveValue('');
  });
});
