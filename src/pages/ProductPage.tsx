import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Pagination } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'

import { useAppDispatch, useAppSelector } from '../app/hooks'
import { loadProductById } from '../features/products/productsSlice'
import { calcDiscountedPrice, formatMoneyUsd } from '../utils/price'

export default function ProductPage() {
  const dispatch = useAppDispatch()
  const { id } = useParams()
  const productId = Number(id)

  const product = useAppSelector((s) => (Number.isFinite(productId) ? s.products.productById[productId] : undefined))
  const status = useAppSelector((s) =>
    Number.isFinite(productId) ? s.products.productStatusById[productId] : undefined,
  )
  const error = useAppSelector((s) =>
    Number.isFinite(productId) ? s.products.productErrorById[productId] : undefined,
  )

  useEffect(() => {
    if (!Number.isFinite(productId)) return
    if (product) return
    void dispatch(loadProductById(productId))
  }, [dispatch, product, productId])

  if (!Number.isFinite(productId)) {
    return (
      <div className="page">
        <div className="notice notice--error">Некорректный id товара.</div>
        <Link className="btn btn--ghost" to="/">
          На главную
        </Link>
      </div>
    )
  }

  if (!product || status === 'loading') {
    return (
      <div className="page">
        <Link className="btn btn--ghost" to="/">
          ← Назад
        </Link>
        <div className="notice">Загрузка товара…</div>
      </div>
    )
  }

  if (status === 'failed') {
    return (
      <div className="page">
        <Link className="btn btn--ghost" to="/">
          ← Назад
        </Link>
        <div className="notice notice--error">
          Ошибка: {error ?? 'неизвестно'}
          <button className="btn btn--ghost" onClick={() => dispatch(loadProductById(productId))}>
            Повторить
          </button>
        </div>
      </div>
    )
  }

  const discounted = calcDiscountedPrice(product.price, product.discountPercentage)

  return (
    <div className="page">
      <header className="page__header">
        <Link className="btn btn--ghost" to="/">
          ← Назад
        </Link>
      </header>

      <div className="product">
        <div className="product__gallery">
          <Swiper
            modules={[Navigation, Pagination]}
            navigation
            pagination={{ clickable: true }}
            spaceBetween={12}
          >
            {product.images.map((src) => (
              <SwiperSlide key={src}>
                <img className="product__img" src={src} alt={product.title} loading="lazy" />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        <div className="product__info">
          <h1 className="h1 product__title">{product.title}</h1>
          <div className="muted">{product.description}</div>

          <div className="product__meta">
            <div className="price price--big">
              <span className="price__now">{formatMoneyUsd(discounted)}</span>
              {discounted !== product.price ? (
                <span className="price__old">{formatMoneyUsd(product.price)}</span>
              ) : null}
              <span className="price__badge">-{product.discountPercentage.toFixed(0)}%</span>
            </div>

            <div className="stock">Stock: {product.stock}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

