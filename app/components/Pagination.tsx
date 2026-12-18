import React from 'react';
import ReactPaginate from 'react-paginate';

interface IProps {
  pageCount: number;
  onPageChange?: (selectedItem: { selected: number }) => void;
}

const Pagination = ({ pageCount, onPageChange }: IProps) => {
  return (
    <ReactPaginate
      nextLabel="next >"
      onPageChange={onPageChange}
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
