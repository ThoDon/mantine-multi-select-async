import { useState } from 'react';
import { MantineProvider, Container, Title, Paper, Stack, Text, Code } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { AsyncMultiSelect } from './components/AsyncMultiSelect';
import type { AsyncMultiSelectOption } from './components/AsyncMultiSelect';
import '@mantine/core/styles.css';
import './App.css';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
  },
});

// Mock data for demonstration
const mockData: AsyncMultiSelectOption[] = Array.from({ length: 5000 }, (_, i) => ({
  value: `user-${i + 1}`,
  label: `User ${i + 1}`,
  email: `user${i + 1}@example.com`,
  department: i % 5 === 0 ? 'Engineering' : i % 5 === 1 ? 'Marketing' : i % 5 === 2 ? 'Sales' : i % 5 === 3 ? 'HR' : 'Finance',
}));

// Mock API function
const mockApiCall = async ({ search = '', page = 1, limit = 20 }: {
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{
  data: AsyncMultiSelectOption[];
  hasMore: boolean;
  total?: number;
}> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 500));
  
  let filteredData = mockData;
  
  // Apply search filter
  if (search) {
    filteredData = mockData.filter(item => 
      item.label.toLowerCase().includes(search.toLowerCase()) ||
      item.email.toLowerCase().includes(search.toLowerCase()) ||
      item.department.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  // Apply pagination
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedData = filteredData.slice(startIndex, endIndex);
  
  return {
    data: paginatedData,
    hasMore: endIndex < filteredData.length,
    total: filteredData.length,
  };
};

// Mock selected items fetcher - now called individually for each item
const mockSelectedItemsFetcher = async (values: string[]): Promise<AsyncMultiSelectOption[]> => {
  // Simulate network delay for each individual request
  await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));
  
  // This function is now called with a single value array for each selected item
  const value = values[0]; // Since we're calling it individually
  
  const item = mockData.find(item => item.value === value);
  return item ? [item] : [{ value, label: `Unknown User (${value})`, email: 'unknown@example.com', department: 'Unknown' }];
};

function App() {
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

    return (
    <QueryClientProvider client={queryClient}>
      <MantineProvider>
        <Container size="lg" py="xl">
          <Stack gap="xl">
            <div>
              <Title order={1} mb="md">
                Async MultiSelect Component Demo
              </Title>
              <Text c="dimmed" size="sm">
                A custom Mantine MultiSelect component with async data loading, infinite scrolling, and React Query integration.
              </Text>
            </div>

            <Paper p="xl" withBorder>
              <Stack gap="md">
                
                <div>
                  
                  
                  <Stack gap="lg">
                    {/* Example 1: Basic Usage */}
                    <div>
                      <Text fw={500} mb="xs">1. Basic Usage with Function Data Source</Text>
                      <AsyncMultiSelect
                        label="Select Users (Function) - Test Infinite Scroll"
                        placeholder="Search and select users... (scroll to load more)"
                        dataSource={mockApiCall}
                        value={selectedUsers}
                        onChange={setSelectedUsers}
                        pageSize={10}
                        searchDebounceMs={300}
                        initialSearch=""
                        selectedItemsFetcher={mockSelectedItemsFetcher}
                      />
                      <Text size="xs" c="dimmed" mt="xs">
                        💡 Tip: Open the dropdown and scroll to the bottom to test infinite scrolling. 
                        Each selected item will trigger its own individual query for full data.
                      </Text>
                    </div>

                    {/* Example 2: URL-based data source (commented out for demo) */}
                    <div>
                      <Text fw={500} mb="xs">2. URL-based Data Source (Example)</Text>
                      <Text size="sm" c="dimmed" mb="xs">
                        This would work with a real API endpoint that supports pagination and search.
                      </Text>
                      <Code block>
                        {`<AsyncMultiSelect
  label="Select Users (URL)"
  dataSource="https://api.example.com/users"
  value={selectedUsers}
  onChange={setSelectedUsers}
  pageSize={20}
/>`}
                      </Code>
                    </div>

                    {/* Example 3: Configuration Options */}
                    <div>
                      <Text fw={500} mb="xs">3. Configuration Options</Text>
                      <Code block>
                        {`interface AsyncMultiSelectProps {
  // Data source - either URL or function
  dataSource: string | AsyncMultiSelectDataFetcher;
  
  // Selected values (controlled component)
  value?: string[];
  onChange?: (value: string[]) => void;
  
  // Configuration
  pageSize?: number;           // Default: 20
  searchDebounceMs?: number;   // Default: 300
  initialSearch?: string;      // Default: ""
  
  // Selected items data fetcher
  selectedItemsFetcher?: (values: string[]) => Promise<AsyncMultiSelectOption[]>;
  
  // Custom rendering
  renderOption?: (option: AsyncMultiSelectOption) => React.ReactNode;
  renderSelected?: (option: AsyncMultiSelectOption) => React.ReactNode;
}`}
                      </Code>
                    </div>
                  </Stack>
                </div>

                <div>
                  <Title order={3} mb="xs">
                    Selected Values
                  </Title>
                  <Text size="sm">
                    {selectedUsers.length > 0 
                      ? `Selected ${selectedUsers.length} user(s): ${selectedUsers.join(', ')}`
                      : 'No users selected'
                    }
                  </Text>
                </div>
              </Stack>
            </Paper>
          </Stack>
        </Container>
      </MantineProvider>
      
      {/* React Query DevTools - only shown in development */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
