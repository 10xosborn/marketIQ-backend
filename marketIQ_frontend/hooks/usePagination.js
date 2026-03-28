'use client';

import { useState } from 'react';

export function usePagination(initialPage = 1, initialLimit = 10, initialTotalPages = 1) {
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [totalPages, setTotalPages] = useState(initialTotalPages);

  const nextPage = () => setPage((p) => Math.min(p + 1, totalPages));
  const prevPage = () => setPage((p) => Math.max(p - 1, 1));
  const goToPage = (p) => {
    if (p >= 1 && p <= totalPages) {
      setPage(p);
    }
  };

  return {
    page,
    limit,
    totalPages,
    setPage,
    setLimit,
    setTotalPages,
    nextPage,
    prevPage,
    goToPage,
  };
}
