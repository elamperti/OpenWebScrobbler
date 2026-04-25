import { Pagination, Button } from 'react-daisyui';

import type { SyntheticEvent } from 'react';

const MAX_PAGE_ITEMS = 7; // ToDo: make it dynamic by viewport and/or currentPage digits' count

type PaginatorProps = {
  currentPage: number;
  pageCount: number;
  onPageChange: (page: number) => void;
};

export default function Paginator({ currentPage, pageCount, onPageChange }: PaginatorProps) {
  const minBound = Math.max(currentPage - Math.floor(MAX_PAGE_ITEMS / 2), 1);
  const maxBound = Math.min(minBound + MAX_PAGE_ITEMS, pageCount);

  const goToPage = (e: SyntheticEvent<HTMLElement>) => {
    const targetPage = e.currentTarget.dataset.page as string;
    onPageChange(parseInt(targetPage, 10));
  };

  const pageItems = Array(maxBound - minBound + 1)
    .fill(0)
    .map((_, i) => minBound + i);

  return (
    <div className="mt-3 flex justify-center w-full" data-cy="Paginator">
      <Pagination>
        {currentPage > Math.ceil(MAX_PAGE_ITEMS / 2) && (
          <Button className="join-item" onClick={goToPage} data-page={1}>
            «
          </Button>
        )}

        {pageItems.map((page) => (
          <Button
            className="join-item"
            key={page}
            active={page === currentPage}
            onClick={goToPage}
            data-page={page}
          >
            {page}
          </Button>
        ))}

        {maxBound < pageCount && (
          <Button className="join-item" onClick={goToPage} data-page={pageCount}>
            »
          </Button>
        )}
      </Pagination>
    </div>
  );
}
