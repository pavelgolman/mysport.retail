import { useApp } from '../AppContext'
import { CardSkeletons, Empty, TopBar } from '../components/Blocks'
import { ProductCard } from '../components/ProductCard'
import { useI18n } from '../i18n/I18nContext'
import { useGo } from '../lib/transition'

export function WishlistPage() {
  const { t, tn } = useI18n()
  const { go } = useGo()
  const { wishlist, listsReady } = useApp()

  return (
    <div className="screen">
      <TopBar title={t('wishlist.title')} back={false}>{wishlist.length > 0 ? <span className="count">{tn('goods', wishlist.length)}</span> : null}</TopBar>
      {listsReady && wishlist.length === 0 ? (
        <Empty icon="heart" title={t('wishlist.empty')} hint={t('wishlist.empty_hint')} action={{ label: t('cart.continue'), run: () => go('/shop', { kind: 'tab', state: { tab: true } }) }} />
      ) : (
        <div className="grid">{listsReady ? wishlist.map((product) => <ProductCard key={product.id} product={product} swipe />) : <CardSkeletons count={4} />}</div>
      )}
    </div>
  )
}
