import { MultiSelect, Loader } from '@mantine/core';
import type { MultiSelectProps } from '@mantine/core';
import { useAsyncMultiSelect } from '../hooks/useAsyncMultiSelect';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';

// Types for the component
export interface AsyncMultiSelectOption {
  value: string;
  label: string;
  [key: string]: any; // Allow additional properties
}

export interface AsyncMultiSelectDataFetcher {
  (params: {
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    data: AsyncMultiSelectOption[];
    hasMore: boolean;
    total?: number;
  }>;
}

export interface AsyncMultiSelectProps extends Omit<MultiSelectProps, 'data' | 'renderOption' | 'valueComponent'> {
  // Data source - either URL or function
  dataSource: string | AsyncMultiSelectDataFetcher;
  
  // Selected values (controlled component)
  value?: string[];
  onChange?: (value: string[]) => void;
  
  // Configuration
  pageSize?: number;
  searchDebounceMs?: number;
  initialSearch?: string;
  
  // Selected items data fetcher (for loading full data of selected items)
  selectedItemsFetcher?: (values: string[]) => Promise<AsyncMultiSelectOption[]>;
}

export const AsyncMultiSelect: React.FC<AsyncMultiSelectProps> = ({
  dataSource,
  value = [],
  onChange,
  pageSize = 20,
  searchDebounceMs = 300,
  initialSearch = '',
  selectedItemsFetcher,
  ...multiSelectProps
}) => {
  const {
    combinedOptions,
    search,
    setSearch,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useAsyncMultiSelect({
    dataSource,
    value,
    pageSize,
    searchDebounceMs,
    initialSearch,
    selectedItemsFetcher,
  });

  // Use the custom infinite scroll hook
  useInfiniteScroll({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  });

  return (
    <MultiSelect
      {...multiSelectProps}
      data={combinedOptions}
      value={value}
      onChange={onChange}
      searchValue={search}
      onSearchChange={setSearch}
      searchable
      rightSection={
        isLoading || isFetchingNextPage ? (
          <Loader size="xs" />
        ) : (
          multiSelectProps.rightSection
        )
      }
    />
  );
};
