import React from 'react';
import ReactPaginate from 'react-paginate';

interface IProps {
  pageCount: number;
  onPageChange?: (selectedItem: { selected: number }) => void;
  // The current page, counted from 0, for a list that can change page
  // without a click here, such as after a search.
  forcePage?: number;
}

const Pagination = ({ pageCount, onPageChange, forcePage }: IProps) => {
  // Left out when there are no pages: react-paginate warns of a current page
  // past the last one, as after a search that finds nothing.
  const currentPage = pageCount > 0 ? forcePage : undefined;

  return (
    <ReactPaginate
      nextLabel="next >"
      onPageChange={onPageChange}
      forcePage={currentPage}
      pageRangeDisplayed={3}
      marginPagesDisplayed={2}
      pageCount={pageCount}
      previousLabel="< previous"
      containerClassName="flex"
      pageLinkClassName="relative block rounded bg-transparent px-3 py-1.5 text-sm text-muted transition-all duration-300 hover:bg-page"
      previousClassName="relative block rounded bg-transparent px-3 py-1.5 text-sm text-muted transition-all duration-300 hover:bg-page"
      nextClassName="relative block rounded bg-transparent px-3 py-1.5 text-sm text-muted transition-all duration-300 hover:bg-page"
      activeLinkClassName="relative block rounded bg-tint-green px-3 py-1.5 text-sm font-medium text-correct transition-all duration-300"
      disabledClassName="pointer-events-none relative block rounded bg-transparent px-3 py-1.5 text-sm text-muted transition-all duration-300"
      breakLabel="..."
      renderOnZeroPageCount={null}
    />
  );
};

export default Pagination;
