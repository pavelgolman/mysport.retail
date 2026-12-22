import './ShopSpinner.css'

export function ShopSpinner() {
  return (
    <div className="shop-spinner-page" role="status" aria-live="polite" aria-label="Loading">
      <div className="shop-spinner" />
    </div>
  )
}
