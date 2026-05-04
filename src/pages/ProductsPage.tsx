import { useEffect, useMemo, useState } from 'react'
import ReactPaginate from 'react-paginate'
import { ProductsToolbar } from '../components/ProductsToolbar'
import { ProductCard } from '../components/ProductCard'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { loadProducts, setSkip, setSort } from '../features/products/productsSlice'

export default function ProductsPage() {
  const Pagination = ((ReactPaginate as unknown as { default?: unknown }).default ??
    ReactPaginate) as typeof ReactPaginate

  const dispatch = useAppDispatch()
  const { items, total, limit, skip, sortBy, order, status, error } = useAppSelector(
    (s) => s.products,
  )

  const [query, setQuery] = useState('')

  useEffect(() => {
    void dispatch(loadProducts({ limit, skip, sortBy, order }))
  }, [dispatch, limit, skip, sortBy, order])

  const pageCount = Math.max(1, Math.ceil(total / limit))
  const currentPage = Math.floor(skip / limit)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((p) => p.title.toLowerCase().includes(q))
  }, [items, query])

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1 className="h1">Products</h1>
          <div className="muted">DummyJSON · limit=30 · total={total}</div>
        </div>
      </header>

      <ProductsToolbar
        query={query}
        onQueryChange={setQuery}
        sortBy={sortBy}
        order={order}
        onSortChange={(next) => dispatch(setSort(next))}
      />

      {status === 'loading' ? <div className="notice">Загрузка…</div> : null}

      {status === 'failed' ? (
        <div className="notice notice--error">
          Ошибка загрузки: {error ?? 'неизвестно'}
          <button
            className="btn btn--ghost"
            onClick={() => dispatch(loadProducts({ limit, skip, sortBy, order }))}
          >
            Повторить
          </button>
        </div>
      ) : null}

      <div className="grid">
        {filtered.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>

      <div className="pager">
        <Pagination
          previousLabel="← Назад"
          nextLabel="Вперёд →"
          breakLabel="…"
          pageCount={pageCount}
          forcePage={currentPage}
          marginPagesDisplayed={1}
          pageRangeDisplayed={3}
          onPageChange={(e) => dispatch(setSkip(e.selected * limit))}
          containerClassName="pagination"
          activeClassName="pagination__item--active"
          pageClassName="pagination__item"
          previousClassName="pagination__item"
          nextClassName="pagination__item"
          breakClassName="pagination__item pagination__break"
          disabledClassName="pagination__item--disabled"
        />
      </div>
    </div>
  )
}

