export type SearchParams = Record<string, string | string[] | undefined>;

export type SearchParamChanges = Record<string, string | undefined>;

export const getParam = (params: SearchParams, name: string): string | undefined => {
  const value = params[name];
  return typeof value === 'string' ? value : undefined;
};

export const buildUrl = (pathname: string, query: SearchParamChanges) => {
  const search = new URLSearchParams();

  for (const [name, value] of Object.entries(query)) {
    if (value) {
      search.set(name, value);
    }
  }

  const queryString = search.toString();
  return queryString ? `${pathname}?${queryString}` : pathname;
};
