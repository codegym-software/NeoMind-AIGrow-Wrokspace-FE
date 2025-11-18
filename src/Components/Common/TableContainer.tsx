import React, { Fragment, useEffect, useState } from "react";
import { CardBody, Col, Row, Table } from "reactstrap";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  Column,
  Table as ReactTable,
  ColumnFiltersState,
  FilterFn,
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender
} from '@tanstack/react-table';

import { rankItem } from '@tanstack/match-sorter-utils';

import {
  ProductsGlobalFilter,
  CustomersGlobalFilter,
  OrderGlobalFilter,
  ContactsGlobalFilter,
  CompaniesGlobalFilter,
  LeadsGlobalFilter,
  CryptoOrdersGlobalFilter,
  InvoiceListGlobalSearch,
  TicketsListGlobalFilter,
  NFTRankingGlobalFilter,
  TaskListGlobalFilter,
} from "../../Components/Common/GlobalSearchFilter";

// Column Filter
const Filter = ({
  column
}: {
  column: Column<any, unknown>;
  table: ReactTable<any>;
}) => {
  const columnFilterValue = column.getFilterValue();

  return (
    <>
      <DebouncedInput
        type="text"
        value={(columnFilterValue ?? '') as string}
        onChange={value => column.setFilterValue(value)}
        placeholder="Search..."
        className="w-36 border shadow rounded"
        list={column.id + 'list'}
      />
      <div className="h-1" />
    </>
  );
};

// Global Filter
const DebouncedInput = ({
  value: initialValue,
  onChange,
  debounce = 500,
  ...props
}: {
  value: string | number;
  onChange: (value: string | number) => void;
  debounce?: number;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'>) => {
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(value);
    }, debounce);

    return () => clearTimeout(timeout);
  }, [debounce, onChange, value]);

  return (
    <input {...props} value={value} id="search-bar-0" className="form-control search" onChange={e => setValue(e.target.value)} />
  );
};

interface TableContainerProps {
  columns?: any;
  data?: any;
  isGlobalFilter?: any;
  isProductsFilter?: any;
  isCustomerFilter?: any;
  isOrderFilter?: any;
  isContactsFilter?: any;
  isCompaniesFilter?: any;
  isLeadsFilter?: any;
  iscustomPageSize?: any;
  isCryptoOrdersFilter?: any;
  isInvoiceListFilter?: any;
  isTicketsListFilter?: any;
  isNFTRankingFilter?: any;
  isTaskListFilter?: any;
  handleTaskClick?: any;
  customPageSize?: any;
  tableClass?: any;
  theadClass?: any;
  trClass?: any;
  thClass?: any;
  divClass?: any;
  SearchPlaceholder?: any;
  handleLeadClick?: any;
  handleCompanyClick?: any;
  handleContactClick?: any;
  handleTicketClick?: any;
  hidePagination?: boolean;
  // --- Server side pagination ---
  isServerSidePagination?: boolean;
  pageCount?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
}

const TableContainer = ({
  columns,
  data,
  isGlobalFilter,
  isProductsFilter,
  isCustomerFilter,
  isOrderFilter,
  isContactsFilter,
  isCompaniesFilter,
  isLeadsFilter,
  isCryptoOrdersFilter,
  isInvoiceListFilter,
  isTicketsListFilter,
  isNFTRankingFilter,
  isTaskListFilter,
  customPageSize,
  tableClass,
  theadClass,
  trClass,
  thClass,
  divClass,
  SearchPlaceholder,
  hidePagination,
  // --- Server side pagination ---
  isServerSidePagination = false,
  pageCount: controlledPageCount,
  currentPage: controlledPageIndex,
  onPageChange: onControlledPageChange,
}: TableContainerProps) => {
  const { t } = useTranslation();
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    const cellValue = row.getValue(columnId);
    // Normalize both cell value and search value to lowercase for case-insensitive search
    const normalizedCellValue = typeof cellValue === 'string' ? cellValue.toLowerCase() : String(cellValue || '').toLowerCase();
    const normalizedSearchValue = typeof value === 'string' ? value.toLowerCase() : String(value || '').toLowerCase();
    const itemRank = rankItem(normalizedCellValue, normalizedSearchValue);
    addMeta({
      itemRank
    });
    return itemRank.passed;
  };

  // Custom global filter that searches across all searchable columns
  const globalFuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    if (!value || String(value).trim() === '') {
      return true;
    }

    const searchValue = String(value).toLowerCase().trim();
    
    // Get all searchable columns (columns with accessorKey or accessorFn, excluding action columns)
    const searchableColumns = columns.filter((col: any) => {
      return (col.accessorKey || col.accessorFn) && col.id !== 'action' && col.id !== 'serial';
    });

    // Check if search value matches any searchable column
    for (const column of searchableColumns) {
      let cellValue: any;
      
      if (column.accessorFn) {
        cellValue = column.accessorFn(row.original, row.index);
      } else if (column.accessorKey) {
        cellValue = row.getValue(column.accessorKey);
      } else {
        continue;
      }

      const normalizedCellValue = typeof cellValue === 'string' ? cellValue.toLowerCase() : String(cellValue || '').toLowerCase();
      
      // Check if search value matches:
      // 1. Starts with the search value (highest priority - for single character, only match if starts with)
      // 2. Contains the search value at word boundary (after space or at start)
      // 3. For longer search strings, allow contains anywhere
      if (searchValue.length === 1) {
        // For single character, only match if it starts with that character
        if (normalizedCellValue.startsWith(searchValue)) {
          const itemRank = rankItem(normalizedCellValue, searchValue);
          addMeta({
            itemRank
          });
          return true;
        }
      } else {
        // For longer strings, check starts with first
        if (normalizedCellValue.startsWith(searchValue)) {
          const itemRank = rankItem(normalizedCellValue, searchValue);
          addMeta({
            itemRank
          });
          return true;
        }
        
        // Check word boundary (space, start of string, or after space)
        const wordBoundaryRegex = new RegExp(`(^|\\s)${searchValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
        if (wordBoundaryRegex.test(normalizedCellValue)) {
          const itemRank = rankItem(normalizedCellValue, searchValue);
          addMeta({
            itemRank
          });
          return true;
        }
        
        // For longer strings, allow contains anywhere
        if (normalizedCellValue.includes(searchValue)) {
          const itemRank = rankItem(normalizedCellValue, searchValue);
          addMeta({
            itemRank
          });
          return true;
        }
      }
    }

    return false;
  };

  const table = useReactTable({
    columns,
    data,
    filterFns: {
      fuzzy: fuzzyFilter,
    },
    state: {
      columnFilters,
      globalFilter,
    },
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: globalFuzzyFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    ...(isServerSidePagination && {
      manualPagination: true,
      pageCount: controlledPageCount,
    })
  });

  const {
    getHeaderGroups,
    getRowModel,
    getCanPreviousPage,
    getCanNextPage,
    getPageOptions,
    setPageIndex,
    nextPage,
    previousPage,
    setPageSize,
    getState
  } = table;

  useEffect(() => {
    Number(customPageSize) && setPageSize(Number(customPageSize));
  }, [customPageSize, setPageSize]);

  useEffect(() => {
    if (isServerSidePagination && controlledPageIndex !== undefined) {
      setPageIndex(controlledPageIndex);
    }
  }, [controlledPageIndex, isServerSidePagination, setPageIndex]);

  return (
    <Fragment>
      {isGlobalFilter && <Row className="mb-3">
        <CardBody className="border border-dashed border-end-0 border-start-0">
          <form>
            <Row>
              <Col sm={5}>
                <div className={(isProductsFilter || isContactsFilter || isCompaniesFilter || isNFTRankingFilter) ? "search-box me-2 mb-2 d-inline-block" : "search-box me-2 mb-2 d-inline-block col-12"}>
                  <DebouncedInput
                    value={globalFilter ?? ''}
                    onChange={value => setGlobalFilter(String(value))}
                    placeholder={SearchPlaceholder}
                  />
                  <i className="bx bx-search-alt search-icon"></i>
                </div>
              </Col>
              {isProductsFilter && (
                <ProductsGlobalFilter />
              )}
              {isCustomerFilter && (
                <CustomersGlobalFilter />
              )}
              {isOrderFilter && (
                <OrderGlobalFilter />
              )}
              {isContactsFilter && (
                <ContactsGlobalFilter />
              )}
              {isCompaniesFilter && (
                <CompaniesGlobalFilter />
              )}
              {isLeadsFilter && (
                <LeadsGlobalFilter />
              )}
              {isCryptoOrdersFilter && (
                <CryptoOrdersGlobalFilter />
              )}
              {isInvoiceListFilter && (
                <InvoiceListGlobalSearch />
              )}
              {isTicketsListFilter && (
                <TicketsListGlobalFilter />
              )}
              {isNFTRankingFilter && (
                <NFTRankingGlobalFilter />
              )}
              {isTaskListFilter && (
                <TaskListGlobalFilter />
              )}
            </Row>
          </form>
        </CardBody>
      </Row>}


      <div className={divClass}>
        <Table hover className={tableClass}>
          <thead className={theadClass}>
            {getHeaderGroups().map((headerGroup: any) => (
              <tr className={trClass} key={headerGroup.id}>
                {headerGroup.headers.map((header: any) => (
                  <th key={header.id} className={thClass}  {...{
                    onClick: header.column.getToggleSortingHandler(),
                  }}>
                    {header.isPlaceholder ? null : (
                      <React.Fragment>
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                        {{
                          asc: ' ',
                          desc: ' ',
                        }
                        [header.column.getIsSorted() as string] ?? null}
                        {header.column.getCanFilter() ? (
                          <div>
                            <Filter column={header.column} table={table} />
                          </div>
                        ) : null}
                      </React.Fragment>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody>
            {getRowModel().rows.map((row: any) => {
              return (
                <tr key={row.id}>
                  {row.getVisibleCells().map((cell: any) => {
                    return (
                      <td key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </Table>
      </div>

      {!hidePagination && (
      <Row className="align-items-center mt-2 g-3 text-center text-sm-start">
        <div className="col-sm">
          <div className="text-muted">{t('Showing')}<span className="fw-semibold ms-1">{getState().pagination.pageSize}</span> {t('of')} <span className="fw-semibold">{data.length}</span> {t('Results')}
          </div>
        </div>
        <div className="col-sm-auto">
          <ul className="pagination pagination-separated pagination-md justify-content-center justify-content-sm-start mb-0">
            <li className={(!isServerSidePagination ? !getCanPreviousPage() : controlledPageIndex === 0) ? "page-item disabled" : "page-item"}>
              <Link to="#" className="page-link" onClick={() => isServerSidePagination ? onControlledPageChange?.(controlledPageIndex! - 1) : previousPage()}>{t('Previous')}</Link>
            </li>
            {isServerSidePagination ? (
              [...Array(controlledPageCount).keys()].map((p) => (
                  <li className="page-item" key={p}>
                      <Link to="#" className={controlledPageIndex === p ? "page-link active" : "page-link"} onClick={() => onControlledPageChange?.(p)}>{p + 1}</Link>
                  </li>
              ))
            ) : (
              getPageOptions().map((item: any, key: number) => (
                <React.Fragment key={key}>
                  <li className="page-item">
                    <Link to="#" className={getState().pagination.pageIndex === item ? "page-link active" : "page-link"} onClick={() => setPageIndex(item)}>{item + 1}</Link>
                  </li>
                </React.Fragment>
              ))
            )}
            <li className={(!isServerSidePagination ? !getCanNextPage() : controlledPageIndex! >= controlledPageCount! - 1) ? "page-item disabled" : "page-item"}>
              <Link to="#" className="page-link" onClick={() => isServerSidePagination ? onControlledPageChange?.(controlledPageIndex! + 1) : nextPage()}>{t('Next')}</Link>
            </li>
          </ul>
        </div>
      </Row>
      )}
    </Fragment>
  );
};

export default TableContainer;