# Async MultiSelect Component

A custom React component based on Mantine's `MultiSelect` with async data loading, infinite scrolling, and React Query integration.

## Features

- ✅ Async Data Loading (URL or function)
- ✅ Infinite Scrolling
- ✅ Search Debouncing
- ✅ Selected Items Caching
- ✅ React Query Integration
- ✅ Custom Rendering
- ✅ TypeScript Support

## Quick Start

```tsx
import { AsyncMultiSelect } from './components/AsyncMultiSelect';

<AsyncMultiSelect
  label="Select Users"
  dataSource="https://api.example.com/users"
  value={selectedUsers}
  onChange={setSelectedUsers}
/>
```

## API

```tsx
interface AsyncMultiSelectProps {
  dataSource: string | AsyncMultiSelectDataFetcher;
  value?: string[];
  onChange?: (value: string[]) => void;
  pageSize?: number;           // Default: 20
  searchDebounceMs?: number;   // Default: 300
  initialSearch?: string;      // Default: ""
  selectedItemsFetcher?: (values: string[]) => Promise<AsyncMultiSelectOption[]>;
  renderOption?: (option: AsyncMultiSelectOption) => React.ReactNode;
  renderSelected?: (option: AsyncMultiSelectOption) => React.ReactNode;
}
```

## Examples

### Function-based Data Source
```tsx
const fetchUsers = async ({ search, page, limit }) => ({
  data: users,
  hasMore: hasMore,
  total: total
});

<AsyncMultiSelect
  dataSource={fetchUsers}
  value={selectedUsers}
  onChange={setSelectedUsers}
/>
```

### Custom Rendering
```tsx
<AsyncMultiSelect
  dataSource={fetchUsers}
  renderOption={(option) => (
    <div>
      <div>{option.label}</div>
      <div>{option.email}</div>
    </div>
  )}
/>
```

## Installation

```bash
npm install @mantine/core @mantine/hooks @tanstack/react-query @emotion/react
```
