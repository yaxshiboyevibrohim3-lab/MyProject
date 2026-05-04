import type { Product } from '../types/product'
import { calcDiscountedPrice, formatMoneyUsd } from '../utils/price'
import { Link } from 'react-router-dom'

export function ProductCard({ product }: { product: Product }) {
  const discounted = calcDiscountedPrice(product.price, product.discountPercentage)

  return (
    <Link to={`/products/${product.id}`} className="card">
      <div className="card__media">
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="card__img"
        />
      </div>
      <div className="card__body">
        <div className="card__title" title={product.title}>
          {product.title}
        </div>
        <div className="card__desc">{product.description}</div>

        <div className="card__meta">
          <div className="price">
            <span className="price__now">{formatMoneyUsd(discounted)}</span>
            {discounted !== product.price ? (
              <span className="price__old">{formatMoneyUsd(product.price)}</span>
            ) : null}
            <span className="price__badge">-{product.discountPercentage.toFixed(0)}%</span>
          </div>
          <div className="stock">Stock: {product.stock}</div>
        </div>
      </div>
    </Link>
  )
}

