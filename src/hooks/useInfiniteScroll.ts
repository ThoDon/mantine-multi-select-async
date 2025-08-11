import { useEffect, useRef } from 'react';

interface UseInfiniteScrollOptions {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  enabled?: boolean;
}

export const useInfiniteScroll = ({
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  enabled = true,
}: UseInfiniteScrollOptions) => {
  const triggerStateRef = useRef({ hasTriggeredInitial: false, lastTriggerTime: 0 });

  useEffect(() => {
    if (!enabled) return;

    const handleInfiniteScroll = () => {
      // Find the actual scrollable container - Mantine uses ScrollArea
      let scrollableElement = document.querySelector('[data-mantine-scroll-area-viewport]') ||
                             document.querySelector('.mantine-ScrollArea-viewport') ||
                             document.querySelector('[data-mantine-scroll-area]') ||
                             document.querySelector('.mantine-ScrollArea');
      
      // If no ScrollArea found, look for the options container
      if (!scrollableElement) {
        scrollableElement = document.querySelector('[data-mantine-combobox-options]') ||
                           document.querySelector('.mantine-Combobox-options') ||
                           document.querySelector('.mantine-MultiSelect-options') ||
                           document.querySelector('[role="listbox"]');
      }
      
      // If still no scrollable element found, check if the dropdown itself is scrollable
      if (!scrollableElement) {
        const dropdown = document.querySelector('[data-mantine-combobox-dropdown]') ||
                        document.querySelector('[data-mantine-dropdown]') ||
                        document.querySelector('.mantine-Combobox-dropdown') ||
                        document.querySelector('.mantine-MultiSelect-dropdown');
        
        if (dropdown) {
          const dropdownStyle = window.getComputedStyle(dropdown as Element);
          if (dropdownStyle.overflow === 'auto' || dropdownStyle.overflow === 'scroll' || 
              dropdownStyle.overflowY === 'auto' || dropdownStyle.overflowY === 'scroll') {
            scrollableElement = dropdown;
          }
        }
      }
      
      if (!scrollableElement) return;
      
      if (!hasNextPage || isFetchingNextPage) return;

      const handleScroll = () => {
        const { scrollTop, scrollHeight, clientHeight } = scrollableElement as HTMLElement;
        const threshold = 50; // pixels from bottom
        const distanceFromBottom = scrollHeight - scrollTop - clientHeight;

        if (distanceFromBottom < threshold && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      };

      scrollableElement.addEventListener('scroll', handleScroll);
      
      // Check if we need to load more content immediately
      const { scrollHeight, clientHeight } = scrollableElement as HTMLElement;
      const isScrollable = scrollHeight > clientHeight;
      
      // If not scrollable and we have more pages, trigger loading (only once per session)
      const now = Date.now();
      const timeSinceLastTrigger = now - triggerStateRef.current.lastTriggerTime;
      
      if (!isScrollable && hasNextPage && !isFetchingNextPage && 
          !triggerStateRef.current.hasTriggeredInitial && timeSinceLastTrigger > 1000) {
        triggerStateRef.current.hasTriggeredInitial = true;
        triggerStateRef.current.lastTriggerTime = now;
        fetchNextPage();
      }
      
      return () => {
        scrollableElement.removeEventListener('scroll', handleScroll);
      };
    };

    // Use MutationObserver to detect when dropdown is added to DOM
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList') {
          // Check for added nodes (dropdown opening)
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const element = node as Element;
              
              // Check for any dropdown-related attributes or classes
              if (element.getAttribute('data-mantine-combobox-dropdown') ||
                  element.getAttribute('data-mantine-dropdown') ||
                  element.className?.includes('mantine-Combobox-dropdown') ||
                  element.className?.includes('mantine-MultiSelect-dropdown')) {
                
                // Reset trigger state when dropdown opens
                triggerStateRef.current.hasTriggeredInitial = false;
                triggerStateRef.current.lastTriggerTime = 0;
                
                // Add a small delay to ensure the dropdown content is fully rendered
                setTimeout(handleInfiniteScroll, 100);
                
                // Also trigger immediate load if we have more pages (only once per dropdown)
                if (hasNextPage && !isFetchingNextPage) {
                  setTimeout(() => {
                    if (hasNextPage && !isFetchingNextPage) {
                      fetchNextPage();
                    }
                  }, 200);
                }
              }
            }
          });
          
          // Check for removed nodes (dropdown closing)
          mutation.removedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const element = node as Element;
              if (element.getAttribute('data-mantine-combobox-dropdown') ||
                  element.getAttribute('data-mantine-dropdown') ||
                  element.className?.includes('mantine-Combobox-dropdown') ||
                  element.className?.includes('mantine-MultiSelect-dropdown')) {
                triggerStateRef.current.hasTriggeredInitial = false;
                triggerStateRef.current.lastTriggerTime = 0;
              }
            }
          });
        }
      });
    });

    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, enabled]);
};
