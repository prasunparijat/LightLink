import React, { createContext, useCallback, useContext, useState } from 'react';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '../pages/Items';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    page: DEFAULT_PAGE,
    pageSize: DEFAULT_PAGE_SIZE,
    total: 0,
    totalPages: 0
  });
  const [searchQuery, setSearchQuery] = useState('');

  const fetchItems = useCallback(async (page = DEFAULT_PAGE, pageSize = DEFAULT_PAGE_SIZE, query = '', signal) => {
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('pageSize', pageSize);
    if (query) params.append('q', query);

    const res = await fetch(`/api/items?${params.toString()}`, { signal });
    
    if (!res.ok) {
      throw new Error(`Items request failed: ${res.status} ${res.statusText}`);
    }

    if (signal?.aborted) return;
    
    const response = await res.json();
    
    if (signal?.aborted) return;
    
    setItems(response.data);
    setPagination(response.pagination);
    setSearchQuery(query);
  }, []);

  return (
    <DataContext.Provider value={{ 
      items, 
      pagination,
      searchQuery,
      fetchItems 
    }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);