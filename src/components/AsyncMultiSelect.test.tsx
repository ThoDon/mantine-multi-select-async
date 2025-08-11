import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MantineProvider } from '@mantine/core';
import { AsyncMultiSelect } from './AsyncMultiSelect';

// Mock data
const mockData = [
  { value: 'user-1', label: 'User 1', email: 'user1@example.com' },
  { value: 'user-2', label: 'User 2', email: 'user2@example.com' },
];

// Mock API function
const mockApiCall = async () => ({
  data: mockData,
  hasMore: false,
  total: 2,
});

// Test wrapper with providers
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      <MantineProvider>
        {children}
      </MantineProvider>
    </QueryClientProvider>
  );
};

describe('AsyncMultiSelect', () => {
  it('renders without crashing', () => {
    render(
      <TestWrapper>
        <AsyncMultiSelect
          label="Test Select"
          dataSource={mockApiCall}
          value={[]}
          onChange={() => {}}
        />
      </TestWrapper>
    );

    expect(screen.getByText('Test Select')).toBeInTheDocument();
  });

  it('accepts function data source', () => {
    render(
      <TestWrapper>
        <AsyncMultiSelect
          label="Function Data Source"
          dataSource={mockApiCall}
          value={[]}
          onChange={() => {}}
        />
      </TestWrapper>
    );

    expect(screen.getByText('Function Data Source')).toBeInTheDocument();
  });

  it('accepts URL data source', () => {
    render(
      <TestWrapper>
        <AsyncMultiSelect
          label="URL Data Source"
          dataSource="https://api.example.com/users"
          value={[]}
          onChange={() => {}}
        />
      </TestWrapper>
    );

    expect(screen.getByText('URL Data Source')).toBeInTheDocument();
  });
});
