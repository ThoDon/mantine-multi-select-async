import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useInfiniteQuery, useQueries } from '@tanstack/react-query';
import type { AsyncMultiSelectOption, AsyncMultiSelectDataFetcher } from '../components/AsyncMultiSelect';

export interface UseAsyncMultiSelectOptions {
  dataSource: string | AsyncMultiSelectDataFetcher;
  value?: string[];
  pageSize?: number;
  searchDebounceMs?: number;
  initialSearch?: string;
  selectedItemsFetcher?: (values: string[]) => Promise<AsyncMultiSelectOption[]>;
}

export interface UseAsyncMultiSelectReturn {
  // Data
  allOptions: AsyncMultiSelectOption[];
  combinedOptions: AsyncMultiSelectOption[];
  selectedItemsData: AsyncMultiSelectOption[];
  
  // Search state
  search: string;
  debouncedSearch: string;
  setSearch: (search: string) => void;
  
  // Loading states
  isLoading: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  error: Error | null;
  
  // Actions
  fetchNextPage: () => void;
  handleDropdownScroll: (event: React.UIEvent<HTMLDivElement>) => void;
  
  // Data fetcher
  dataFetcher: AsyncMultiSelectDataFetcher;
}

// Default data fetcher for URL-based data source
const createUrlDataFetcher = (url: string): AsyncMultiSelectDataFetcher => {
  return async ({ search, page = 1, limit = 20 }) => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(search && { search }),
    });
    
    const response = await fetch(`${url}?${params}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch data: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      data: data.items || data.data || data,
      hasMore: data.hasMore || data.next_page || false,
      total: data.total,
    };
  };
};

export const useAsyncMultiSelect = ({
  dataSource,
  value = [],
  pageSize = 20,
  searchDebounceMs = 300,
  initialSearch = '',
  selectedItemsFetcher,
}: UseAsyncMultiSelectOptions): UseAsyncMultiSelectReturn => {
  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Create data fetcher function
  const dataFetcher = useMemo(() => {
    return typeof dataSource === 'string' 
      ? createUrlDataFetcher(dataSource)
      : dataSource;
  }, [dataSource]);

  // Debounce search
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearch(search);
    }, searchDebounceMs);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [search, searchDebounceMs]);

  // Infinite query for options data
  const {
    data: optionsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
  } = useInfiniteQuery({
    queryKey: ['async-multi-select', dataSource, debouncedSearch],
    queryFn: ({ pageParam = 1 }) => 
      dataFetcher({
        search: debouncedSearch,
        page: pageParam,
        limit: pageSize,
      }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.hasMore) return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Individual queries for each selected item
  const selectedItemsQueries = useQueries({
    queries: value.map((itemValue) => ({
      queryKey: ['async-multi-select-selected-item', itemValue],
      queryFn: () => selectedItemsFetcher?.([itemValue]) || Promise.resolve([]),
      enabled: !!selectedItemsFetcher && itemValue.length > 0,
      staleTime: 10 * 60 * 1000, // 10 minutes
    })),
  });

  // Combine all selected items data
  const selectedItemsData = useMemo(() => {
    if (!selectedItemsFetcher || value.length === 0) return [];
    
    return selectedItemsQueries
      .map(query => query.data)
      .filter((data): data is AsyncMultiSelectOption[] => Array.isArray(data))
      .flat();
  }, [selectedItemsQueries, selectedItemsFetcher, value.length]);

  // Flatten all pages of options data
  const allOptions = useMemo(() => optionsData?.pages.flatMap(page => page.data) || [], [optionsData]);

  // Combine options with selected items data
  const combinedOptions = useMemo(() => {
    const optionsMap = new Map<string, AsyncMultiSelectOption>();
    
    // Add all fetched options
    allOptions.forEach(option => {
      optionsMap.set(option.value, option);
    });
    
    // Add selected items data (overriding if exists)
    selectedItemsData.forEach(option => {
      optionsMap.set(option.value, option);
    });
    
    return Array.from(optionsMap.values());
  }, [allOptions, selectedItemsData]);

  // Handle infinite scroll
  const handleDropdownScroll = useCallback((event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    const threshold = 50; // pixels from bottom
    
    if (
      scrollHeight - scrollTop - clientHeight < threshold &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  return {
    allOptions,
    combinedOptions,
    selectedItemsData,
    search,
    debouncedSearch,
    setSearch,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    error,
    fetchNextPage,
    handleDropdownScroll,
    dataFetcher,
  };
};
