import React, { useEffect, useState } from 'react';
import { FixedSizeList } from 'react-window';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 10;

const pageStyles = {
  maxWidth: 980,
  margin: '0 auto',
  padding: '30px 24px',
  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  color: '#1f2937',
  minHeight: '100vh',
  background: '#f6f8fb'
};

const headerStyles = {
  marginBottom: '24px',
  display: 'flex',
  flexWrap: 'wrap',
  gap: '18px',
  justifyContent: 'space-between',
  alignItems: 'flex-end'
};

const panelStyles = {
  background: '#ffffff',
  border: '1px solid #e5e7eb',
  borderRadius: '22px',
  boxShadow: '0 18px 60px rgba(15, 23, 42, 0.08)',
  padding: '24px'
};

const Row = ({ index, style, data }) => {
  const item = data[index];
  return (
    <div
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        padding: '0 18px',
        borderBottom: '1px solid #f1f3f5',
        background: index % 2 === 0 ? '#ffffff' : '#fafbff'
      }}
    >
      <Link to={`/items/${item.id}`} style={{ textDecoration: 'none', color: '#2563eb', fontWeight: 500 }}>
        {item.name}
      </Link>
    </div>
  );
};

function Items() {
  const { items, pagination, fetchItems } = useData();
  const [currentPage, setCurrentPage] = useState(DEFAULT_PAGE);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setIsLoading(true);

    fetchItems(currentPage, pageSize, search, controller.signal)
      .catch((e) => {
        if (e.name === 'AbortError') {
          console.log('Fetch aborted');
        } else {
          console.error('Fetch error:', e);
        }
      })
      .finally(() => {
        if (active && !controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [currentPage, pageSize, search, fetchItems]);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (e) => {
    setPageSize(parseInt(e.target.value, 10));
    setCurrentPage(1);
  };

  const ITEM_HEIGHT = 42;
  const LIST_HEIGHT = Math.min(items.length * ITEM_HEIGHT, 520);
  const skeletonRows = Array.from({ length: 6 }, (_, idx) => (
    <div
      key={idx}
      style={{
        height: ITEM_HEIGHT - 10,
        margin: '8px 0',
        borderRadius: '12px',
        background: '#e5e7eb'
      }}
    />
  ));

  return (
    <div style={pageStyles}>
      <div style={headerStyles}>
        <div>
          <h1 style={{ margin: 0, fontSize: '2rem', letterSpacing: '-0.03em' }}>Item catalog</h1>
          <p style={{ marginTop: '10px', color: '#4b5563', maxWidth: 560 }}>
            Browse the catalog with search and pagination. Virtualized rendering keeps performance smooth even with larger datasets.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', color: '#374151', fontSize: '0.95rem' }}>
            Search
            <input
              type="text"
              placeholder="Search items..."
              aria-label="Search items"
              value={search}
              onChange={handleSearch}
              style={{
                minWidth: 260,
                padding: '12px 14px',
                borderRadius: '12px',
                border: '1px solid #d1d5db',
                outline: 'none',
                transition: 'border-color 150ms ease-in-out',
                fontSize: '1rem'
              }}
              onFocus={(e) => (e.target.style.borderColor = '#2563eb')}
              onBlur={(e) => (e.target.style.borderColor = '#d1d5db')}
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', color: '#374151', fontSize: '0.95rem' }}>
            Page size
            <select
              value={pageSize}
              onChange={handlePageSizeChange}
              style={{
                minWidth: 140,
                padding: '12px 14px',
                borderRadius: '12px',
                border: '1px solid #d1d5db',
                background: '#fff',
                fontSize: '1rem'
              }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={500}>500</option>
            </select>
          </label>
        </div>
      </div>

      <div style={panelStyles}>
        {isLoading ? (
          <div role="status" aria-live="polite" style={{ borderRadius: '14px', padding: '18px', background: '#f8fafc' }}>
            <div style={{ marginBottom: '12px', color: '#111827', fontWeight: 600 }}>Loading items</div>
            {skeletonRows}
          </div>
        ) : items.length === 0 ? (
          <div style={{ padding: '32px 0', textAlign: 'center', color: '#6b7280' }}>
            <p style={{ margin: 0, fontSize: '1rem' }}>No items match your search.</p>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', gap: '12px' }}>
              <div style={{ color: '#374151', fontSize: '0.95rem' }}>
                <strong>{pagination.total}</strong> item{pagination.total === 1 ? '' : 's'} found
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.95rem' }}>
                Showing {items.length} of {pagination.total}
              </div>
            </div>

            <div style={{ borderRadius: '16px', overflow: 'hidden', background: '#ffffff', border: '1px solid #e5e7eb' }}>
              <FixedSizeList
                height={LIST_HEIGHT}
                itemCount={items.length}
                itemSize={ITEM_HEIGHT}
                width="100%"
                itemData={items}
              >
                {Row}
              </FixedSizeList>
            </div>

            <div style={{ marginTop: '24px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '12px', alignItems: 'center' }}>
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                style={{
                  padding: '12px 18px',
                  borderRadius: '12px',
                  border: '1px solid #d1d5db',
                  background: currentPage === 1 ? '#f9fafb' : '#2563eb',
                  color: currentPage === 1 ? '#9ca3af' : '#ffffff',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  minWidth: 120
                }}
              >
                Previous
              </button>

              <span style={{ color: '#4b5563' }}>
                Page {pagination.page} of {pagination.totalPages}
              </span>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= pagination.totalPages}
                style={{
                  padding: '12px 18px',
                  borderRadius: '12px',
                  border: '1px solid #d1d5db',
                  background: currentPage >= pagination.totalPages ? '#f9fafb' : '#2563eb',
                  color: currentPage >= pagination.totalPages ? '#9ca3af' : '#ffffff',
                  cursor: currentPage >= pagination.totalPages ? 'not-allowed' : 'pointer',
                  minWidth: 120
                }}
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Items;
