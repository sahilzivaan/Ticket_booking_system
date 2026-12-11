import React, { useState, useMemo } from 'react';
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Inbox,
} from 'lucide-react';
import SearchableSelect from './SearchableSelect';

function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);

  if (left > 2) {
    pages.push('ellipsis-left');
  }
  for (let p = left; p <= right; p += 1) {
    pages.push(p);
  }
  if (right < totalPages - 1) {
    pages.push('ellipsis-right');
  }
  pages.push(totalPages);

  return pages;
}

export default function DataTable({
  columns = [],
  data = [],
  keyExtractor,
  renderMobileCard,
  emptyState,
  header,
  toolbar,
  initialPageSize = 10,
  pageSizeOptions = [5, 10, 25, 50],
  stickyFirstColumn = true,
  stickyLastColumn = true,
  tableMinWidth = 'min-w-[880px]',
  rowHoverClassName = 'hover:bg-slate-50',
  stickyCellHoverClassName = 'group-hover:bg-slate-50',
  itemLabel = 'entries',
  resetPageKey,
}) {
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [currentPage, setCurrentPage] = useState(1);
  const [prevResetKey, setPrevResetKey] = useState(resetPageKey);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: null });

  if (prevResetKey !== resetPageKey) {
    setPrevResetKey(resetPageKey);
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  }

  const sortedData = useMemo(() => {
    if (!sortConfig.key || !sortConfig.direction) return data;
    const col = columns.find((c) => c.key === sortConfig.key);
    if (!col) return data;

    const getVal = col.sortValue || ((row) => row[col.key]);
    const dir = sortConfig.direction === 'asc' ? 1 : -1;

    return [...data].sort((a, b) => {
      const valA = getVal(a);
      const valB = getVal(b);

      if (valA == null && valB == null) return 0;
      if (valA == null) return 1;
      if (valB == null) return -1;

      if (typeof valA === 'number' && typeof valB === 'number') {
        return (valA - valB) * dir;
      }

      return (
        String(valA).localeCompare(String(valB), undefined, {
          numeric: true,
          sensitivity: 'base',
        }) * dir
      );
    });
  }, [data, columns, sortConfig]);

  const totalItems = sortedData.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedData = useMemo(() => {
    const startIdx = (safePage - 1) * pageSize;
    return sortedData.slice(startIdx, startIdx + pageSize);
  }, [sortedData, safePage, pageSize]);

  const handleSort = (col) => {
    if (!col.sortable) return;
    setCurrentPage(1);
    setSortConfig((prev) => {
      if (prev.key !== col.key) return { key: col.key, direction: 'asc' };
      if (prev.direction === 'asc') return { key: col.key, direction: 'desc' };
      return { key: null, direction: null };
    });
  };

  const handlePageSizeChange = (nextSize) => {
    const parsed = Number(nextSize);
    if (!Number.isNaN(parsed) && parsed > 0) {
      setPageSize(parsed);
      setCurrentPage(1);
    }
  };

  const perPageOptions = useMemo(
    () =>
      pageSizeOptions.map((size) => ({
        label: `${size} / page`,
        value: size,
      })),
    [pageSizeOptions]
  );

  const pageNumbers = useMemo(
    () => getPageNumbers(safePage, totalPages),
    [safePage, totalPages]
  );

  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);

  const EmptyIcon = emptyState?.icon || Inbox;
  const emptyTitle = emptyState?.title || 'No records found';
  const emptyDescription =
    emptyState?.description ||
    'There are currently no records to display in this table.';

  const renderEmptyContent = () => (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center py-8 px-4 text-center">
      <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400">
        <EmptyIcon className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-semibold text-slate-900">{emptyTitle}</h3>
      <p className="mt-1 text-xs sm:text-sm text-slate-500 leading-relaxed">
        {emptyDescription}
      </p>
      {emptyState?.action && <div className="mt-4">{emptyState.action}</div>}
    </div>
  );

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      {header && (
        <div className="rounded-t-2xl border-b border-slate-200 px-4 py-3.5 sm:px-6 sm:py-4">
          {header}
        </div>
      )}

      {toolbar && (
        <div
          className={`border-b border-slate-200/80 bg-slate-50/40 px-4 py-3 sm:px-6 ${
            !header ? 'rounded-t-2xl' : ''
          }`}
        >
          {toolbar}
        </div>
      )}

      {/* Mobile Card View */}
      {renderMobileCard && (
        <div className="divide-y divide-slate-200/80 md:hidden">
          {paginatedData.length === 0 ? (
            <div className="px-4 py-6">{renderEmptyContent()}</div>
          ) : (
            paginatedData.map((row) => (
              <React.Fragment key={keyExtractor(row)}>
                {renderMobileCard(row)}
              </React.Fragment>
            ))
          )}
        </div>
      )}

      {/* Desktop / Tablet Table View */}
      <div
        className={`${
          renderMobileCard ? 'hidden md:block' : 'block'
        } overflow-x-auto`}
      >
        <table
          className={`w-full ${tableMinWidth} border-separate border-spacing-0 text-left text-sm`}
        >
          <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
            <tr>
              {columns.map((col, idx) => {
                const isFirstSticky = stickyFirstColumn && idx === 0;
                const isLastSticky =
                  stickyLastColumn &&
                  columns.length > 1 &&
                  idx === columns.length - 1;
                const isSorted = sortConfig.key === col.key;

                let stickyClasses = '';
                if (isFirstSticky) {
                  stickyClasses =
                    'sticky left-0 z-20 bg-slate-50 border-r border-slate-200/80 shadow-[4px_0_8px_-4px_rgba(15,23,42,0.08)]';
                } else if (isLastSticky) {
                  stickyClasses =
                    'sticky right-0 z-20 bg-slate-50 border-l border-slate-200/80 shadow-[-4px_0_8px_-4px_rgba(15,23,42,0.08)]';
                }

                const alignClass =
                  col.align === 'right'
                    ? 'text-right'
                    : col.align === 'center'
                    ? 'text-center'
                    : 'text-left';

                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={`border-b border-slate-200 px-4 py-3.5 whitespace-nowrap ${alignClass} ${stickyClasses} ${
                      col.headerClassName || ''
                    }`}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col)}
                        className={`inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-slate-600 transition-colors hover:text-slate-900 cursor-pointer ${
                          col.align === 'right' ? 'flex-row-reverse' : ''
                        }`}
                      >
                        <span>{col.label}</span>
                        {isSorted && sortConfig.direction === 'asc' ? (
                          <ArrowUp className="h-3.5 w-3.5 text-teal-600" />
                        ) : isSorted && sortConfig.direction === 'desc' ? (
                          <ArrowDown className="h-3.5 w-3.5 text-teal-600" />
                        ) : (
                          <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                        )}
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="bg-white">
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-6 py-10 text-center"
                >
                  {renderEmptyContent()}
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIdx) => {
                const isLastRow = rowIdx === paginatedData.length - 1;
                const rowBorderClass = isLastRow
                  ? ''
                  : 'border-b border-slate-200/70';

                return (
                  <tr
                    key={keyExtractor(row)}
                    className={`group transition-colors ${rowHoverClassName}`}
                  >
                    {columns.map((col, idx) => {
                      const isFirstSticky = stickyFirstColumn && idx === 0;
                      const isLastSticky =
                        stickyLastColumn &&
                        columns.length > 1 &&
                        idx === columns.length - 1;

                      let stickyClasses = '';
                      if (isFirstSticky) {
                        stickyClasses = `sticky left-0 z-10 bg-white ${stickyCellHoverClassName} border-r border-slate-200/70 shadow-[4px_0_8px_-4px_rgba(15,23,42,0.08)]`;
                      } else if (isLastSticky) {
                        stickyClasses = `sticky right-0 z-10 bg-white ${stickyCellHoverClassName} border-l border-slate-200/70 shadow-[-4px_0_8px_-4px_rgba(15,23,42,0.08)]`;
                      }

                      const alignClass =
                        col.align === 'right'
                          ? 'text-right'
                          : col.align === 'center'
                          ? 'text-center'
                          : 'text-left';

                      return (
                        <td
                          key={col.key}
                          className={`${rowBorderClass} px-4 py-3.5 transition-colors ${alignClass} ${stickyClasses} ${
                            col.cellClassName || ''
                          }`}
                        >
                          {col.render ? col.render(row) : row[col.key]}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination & Items Per Page Footer */}
      <div className="flex flex-col gap-3 rounded-b-2xl border-t border-slate-200 bg-slate-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-start">
          <p className="text-xs text-slate-600">
            Showing{' '}
            <span className="font-semibold text-slate-900">{startItem}</span>
            {'–'}
            <span className="font-semibold text-slate-900">{endItem}</span> of{' '}
            <span className="font-semibold text-slate-900">{totalItems}</span>{' '}
            {itemLabel}
          </p>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 whitespace-nowrap">
              Rows:
            </span>
            <div className="w-28">
              <SearchableSelect
                options={perPageOptions}
                value={pageSize}
                onChange={handlePageSizeChange}
                placeholder="Rows"
                menuPlacement="top"
                compact
              />
            </div>
          </div>
        </div>

        <nav
          aria-label="Table pagination"
          className="flex flex-wrap items-center justify-center gap-1 sm:justify-end"
        >
          <button
            type="button"
            onClick={() => setCurrentPage(1)}
            disabled={safePage <= 1}
            aria-label="First page"
            title="First page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
          >
            <ChevronsLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={safePage <= 1}
            aria-label="Previous page"
            title="Previous page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          {pageNumbers.map((page) => {
            if (typeof page === 'string') {
              return (
                <span
                  key={page}
                  className="inline-flex h-8 min-w-[28px] items-center justify-center px-1 text-xs font-medium text-slate-400 select-none"
                >
                  ...
                </span>
              );
            }

            const isActive = page === safePage;
            return (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={`Page ${page}`}
                className={`inline-flex h-8 min-w-[32px] items-center justify-center rounded-lg border px-2.5 text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'border-teal-600 bg-teal-600 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {page}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage >= totalPages}
            aria-label="Next page"
            title="Next page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setCurrentPage(totalPages)}
            disabled={safePage >= totalPages}
            aria-label="Last page"
            title="Last page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
          >
            <ChevronsRight className="h-3.5 w-3.5" />
          </button>
        </nav>
      </div>
    </div>
  );
}
