import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, Truck } from 'lucide-react'
import { useCart } from '../contexts/CartContext'
import { formatPrice } from '../lib/utils'
import ScrollReveal from '../components/ScrollReveal'
import Toast from '../components/Toast'

export default function Cart() {
  const { items, removeItem, updateQuantity, subtotal, shipping, total, clearCart } = useCart()
  const navigate = useNavigate()
  const [toast, setToast] = useState(null)

  if (items.length === 0) {
    return (
      <div className="pt-24 pb-20 px-6 min-h-screen flex flex-col items-center justify-center">
        <ShoppingBag size={48} className="text-muted/30 mb-4" />
        <h1 className="text-xl font-bold text-off-white mb-2">Your cart is empty</h1>
        <p className="text-muted text-sm mb-6">Looks like you haven't added anything yet.</p>
        <Link
          to="/shop"
          className="px-6 py-3 bg-off-white text-near-black text-sm font-semibold rounded-lg hover:bg-white transition-colors"
        >
          Start Shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="pt-24 pb-20 px-6 min-h-screen">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <div className="max-w-5xl mx-auto">
        <ScrollReveal>
          <h1 className="text-2xl md:text-3xl font-bold text-off-white mb-8 tracking-tight">
            Shopping Cart ({items.length} item{items.length !== 1 ? 's' : ''})
          </h1>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item, i) => (
              <ScrollReveal key={`${item.product.id}-${item.size}`} delay={i * 0.05}>
                <div className="bg-layer-1 rounded-xl p-4 flex gap-4 glow-border">
                  <div className="w-20 h-24 bg-layer-2 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-[10px] text-muted uppercase tracking-wider">
                      {item.product.category}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${item.product.id}`}
                      className="text-sm font-medium text-off-white hover:underline line-clamp-1"
                    >
                      {item.product.name}
                    </Link>
                    <p className="text-xs text-muted mt-0.5">Size: {item.size}</p>
                    <p className="text-sm font-semibold text-off-white mt-2">
                      {formatPrice(item.product.price)}
                    </p>
                    <div className="flex items-center gap-2 mt-3">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.size, item.quantity - 1)}
                        className="w-7 h-7 rounded border border-white/10 text-muted hover:text-off-white hover:border-white/25 flex items-center justify-center transition-all"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-sm text-off-white w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.size, item.quantity + 1)}
                        className="w-7 h-7 rounded border border-white/10 text-muted hover:text-off-white hover:border-white/25 flex items-center justify-center transition-all"
                      >
                        <Plus size={12} />
                      </button>
                      <button
                        onClick={() => {
                          removeItem(item.product.id, item.size)
                          setToast({ message: 'Item removed', type: 'success' })
                        }}
                        className="ml-auto p-1.5 text-muted hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>

          {/* Summary */}
          <ScrollReveal delay={0.2}>
            <div className="bg-layer-1 rounded-xl p-6 glow-border h-fit sticky top-24">
              <h2 className="text-sm font-semibold text-off-white mb-4 tracking-wide uppercase">
                Order Summary
              </h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span className="flex items-center gap-1">
                    <Truck size={12} /> Shipping
                  </span>
                  <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
                </div>
                {shipping > 0 && (
                  <p className="text-xs text-muted/60">
                    Free shipping on orders over ₹1,500
                  </p>
                )}
                <div className="border-t border-white/10 pt-3 flex justify-between">
                  <span className="font-semibold text-off-white">Total</span>
                  <span className="font-bold text-off-white">{formatPrice(total)}</span>
                </div>
              </div>
              <button
                onClick={() => navigate('/checkout')}
                className="w-full mt-6 flex items-center justify-center gap-2 px-6 py-3 bg-off-white text-near-black text-sm font-semibold rounded-lg hover:bg-white transition-colors"
              >
                Checkout <ArrowRight size={16} />
              </button>
              <button
                onClick={() => navigate('/shop')}
                className="w-full mt-3 text-center text-xs text-muted hover:text-off-white transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </div>
  )
}
