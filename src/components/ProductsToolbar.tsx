import type { ChangeEvent } from 'react'
import type { SortBy, SortOrder } from '../api/products'

type SortValue = `${SortBy}:${SortOrder}`

export function ProductsToolbar(props: {
  query: string
  onQueryChange: (next: string) => void
  sortBy: SortBy
  order: SortOrder
  onSortChange: (next: { sortBy: SortBy; order: SortOrder }) => void
}) {
  const sortValue: SortValue = `${props.sortBy}:${props.order}`

  function onSelectChange(e: ChangeEvent<HTMLSelectElement>) {
    const [sortBy, order] = e.target.value.split(':') as [SortBy, SortOrder]
    props.onSortChange({ sortBy, order })
  }

  return (
    <div className="toolbar">
      <div className="toolbar__left">
        <label className="field">
          <span className="field__label">Фильтр по названию</span>
          <input
            className="input"
            value={props.query}
            onChange={(e) => props.onQueryChange(e.target.value)}
            placeholder="Например: phone"
          />
        </label>
      </div>

      <div className="toolbar__right">
        <label className="field">
          <span className="field__label">Сортировка</span>
          <select className="select" value={sortValue} onChange={onSelectChange}>
            <option value="title:asc">Название (A → Z)</option>
            <option value="title:desc">Название (Z → A)</option>
            <option value="price:asc">Цена (дешевле → дороже)</option>
            <option value="price:desc">Цена (дороже → дешевле)</option>
            <option value="stock:asc">Кол-во (меньше → больше)</option>
            <option value="stock:desc">Кол-во (больше → меньше)</option>
          </select>
        </label>
      </div>
    </div>
  )
}

