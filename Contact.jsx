import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import gsap from 'gsap'
import Product3D from '../three/Product3D'
import { formatPrice } from '../lib/utils'

export default function ProductCard({ product }) {
  const [hovered, setHovered] = useState(false)
  const cardRef = useRef(null)

  useEffect(() => {
    if (!cardRef.current) return
    gsap.to(cardRef.current, {
      scale: hovered ? 1.04 : 1,
      duration: 0.4,
      ease: 'power2.out',
    })
  }, [hovered])

  const garmentType =
    product.category === 'tees' ? 'tee' :
    product.category === 'hoodies' ? 'hoodie' :
    product.category === 'sweatshirts' ? 'sweatshirt' :
    product.category === 'accessories' ? 'cap' :
    product.category === 'anime' ? 'tee' : 'tee'

  return (
    <Link to={`/product/${product.id}`} className="block">
      <div
        ref={cardRef}
        className="group relative bg-layer-1 rounded-xl overflow-hidden glow-border"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* 3D Preview */}
        <div className="relative aspect-[4/5] flex items-center justify-center bg-layer-2">
          <Product3D
            type={garmentType}
            width={260}
            height={300}
            className="w-full h-full"
            onHoverChange={setHovered}
          />
          {product.badge && (
            <span className="absolute top-3 left-3 px-2 py-1 text-[10px] font-bold tracking-wider uppercase bg-off-white text-near-black rounded">
              {product.badge}
            </span>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-[10px] tracking-widest uppercase text-muted mb-1">
            {product.category}
          </p>
          <h3 className="text-sm font-medium text-off-white mb-2 line-clamp-1">
            {product.name}
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-off-white">
              {formatPrice(product.price)}
            </span>
            {product.old_price && (
              <span className="text-xs text-muted line-through">
                {formatPrice(product.old_price)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
