import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Star, ShoppingBag, Zap, ChevronLeft, Send, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useCart } from '../contexts/CartContext'
import { formatPrice } from '../lib/utils'
import Product3D from '../three/Product3D'
import ScrollReveal from '../components/ScrollReveal'
import Toast from '../components/Toast'

function StarRating({ rating, onRate, interactive = false }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() => onRate?.(star)}
          className={`${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-transform`}
        >
          <Star
            size={interactive ? 20 : 14}
            className={star <= rating ? 'fill-off-white text-off-white' : 'text-white/20'}
          />
        </button>
      ))}
    </div>
  )
}

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedSize, setSelectedSize] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [toast, setToast] = useState(null)
  const [reviewForm, setReviewForm] = useState({ name: '', rating: 5, comment: '' })
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    async function load() {
      const [{ data: prod }, { data: revs }] = await Promise.all([
        supabase.from('products').select('*').eq('id', id).single(),
        supabase.from('reviews').select('*').eq('product_id', id).order('created_at', { ascending: false }),
      ])
      setProduct(prod)
      setReviews(revs || [])
      if (prod?.sizes?.length) setSelectedSize(prod.sizes[0])
      setLoading(false)
    }
    load()
  }, [id])

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : 0

  const garmentType =
    product?.category === 'tees' ? 'tee' :
    product?.category === 'hoodies' ? 'hoodie' :
    product?.category === 'sweatshirts' ? 'sweatshirt' :
    product?.category === 'accessories' ? 'cap' :
    product?.category === 'anime' ? 'tee' : 'tee'

  const handleAddToCart = () => {
    if (!selectedSize) {
      setToast({ message: 'Please select a size', type: 'error' })
      return
    }
    addItem(product, selectedSize, quantity)
    setToast({ message: 'Added to cart', type: 'success' })
  }

  const handleBuyNow = () => {
    if (!selectedSize) {
      setToast({ message: 'Please select a size', type: 'error' })
      return
    }
    const phone = import.meta.env.VITE_WHATSAPP_NUMBER || '919999999999'
    const message = encodeURIComponent(
      `Hi! I'm interested in buying:

` +
      `Product: ${product.name}
` +
      `Size: ${selectedSize}
` +
      `Qty: ${quantity}
` +
      `Price: ${formatPrice(product.price * quantity)}

` +
      `Link: ${window.location.origin}/product/${product.id}`
    )
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank')
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!reviewForm.name.trim()) {
      setToast({ message: 'Please enter your name', type: 'error' })
      return
    }
    setSubmittingReview(true)
    const { data, error } = await supabase.from('reviews').insert({
      product_id: id,
      name: reviewForm.name,
      rating: reviewForm.rating,
      comment: reviewForm.comment,
    }).select()
    setSubmittingReview(false)
    if (error) {
      setToast({ message: 'Failed to submit review', type: 'error' })
    } else {
      setReviews([data[0], ...reviews])
      setReviewForm({ name: '', rating: 5, comment: '' })
      setToast({ message: 'Review submitted!', type: 'success' })
    }
  }

  if (loading) {
    return (
      <div className="pt-24 px-6 min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-off-white/20 border-t-off-white rounded-full animate-spin" />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="pt-24 px-6 min-h-screen flex flex-col items-center justify-center text-muted">
        <p>Product not found.</p>
        <button onClick={() => navigate('/shop')} className="mt-4 text-off-white hover:underline">
          Back to Shop
        </button>
      </div>
    )
  }

  return (
    <div className="pt-20 pb-20 px-6 min-h-screen">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-muted hover:text-off-white text-sm mb-6 transition-colors"
        >
          <ChevronLeft size={16} /> Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          {/* 3D Preview */}
          <ScrollReveal>
            <div className="bg-layer-1 rounded-2xl p-6 flex items-center justify-center aspect-square glow-border">
              <Product3D type={garmentType} width={400} height={450} />
            </div>
          </ScrollReveal>

          {/* Details */}
          <ScrollReveal delay={0.15}>
            <div className="flex flex-col h-full justify-center">
              <p className="text-[10px] tracking-widest uppercase text-muted mb-2">
                {product.category}
              </p>
              <h1 className="text-2xl md:text-3xl font-bold text-off-white mb-3">
                {product.name}
              </h1>

              <div className="flex items-center gap-3 mb-4">
                <StarRating rating={Math.round(avgRating)} />
                <span className="text-sm text-muted">
                  {avgRating} ({reviews.length} review{reviews.length !== 1 ? 's' : ''})
                </span>
              </div>

              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-2xl font-bold text-off-white">
                  {formatPrice(product.price)}
                </span>
                {product.old_price && (
                  <span className="text-lg text-muted line-through">
                    {formatPrice(product.old_price)}
                  </span>
                )}
              </div>

              <p className="text-sm text-muted leading-relaxed mb-6">
                {product.description || 'Premium streetwear piece with original artwork. Printed on-demand with high-quality materials.'}
              </p>

              {/* Size selector */}
              <div className="mb-6">
                <label className="text-xs font-medium text-off-white tracking-wide uppercase mb-2 block">
                  Size
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes?.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`w-10 h-10 rounded-lg text-xs font-medium border transition-all ${
                        selectedSize === size
                          ? 'bg-off-white text-near-black border-off-white'
                          : 'bg-transparent text-muted border-white/10 hover:border-white/25 hover:text-off-white'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div className="mb-8">
                <label className="text-xs font-medium text-off-white tracking-wide uppercase mb-2 block">
                  Quantity
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-8 h-8 rounded-lg border border-white/10 text-muted hover:text-off-white hover:border-white/25 flex items-center justify-center transition-all"
                  >
                    −
                  </button>
                  <span className="text-sm font-medium text-off-white w-8 text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-8 h-8 rounded-lg border border-white/10 text-muted hover:text-off-white hover:border-white/25 flex items-center justify-center transition-all"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-off-white text-near-black text-sm font-semibold rounded-lg hover:bg-white transition-colors"
                >
                  <ShoppingBag size={16} /> Add to Cart
                </button>
                <button
                  onClick={handleBuyNow}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 border border-white/15 text-off-white text-sm font-medium rounded-lg hover:border-white/30 transition-colors"
                >
                  <Zap size={16} /> Buy Now
                </button>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Reviews Section */}
        <div className="mt-20 max-w-3xl">
          <ScrollReveal>
            <h2 className="text-xl font-bold text-off-white mb-6">Reviews</h2>
          </ScrollReveal>

          {/* Review form */}
          <ScrollReveal delay={0.1}>
            <form onSubmit={handleReviewSubmit} className="bg-layer-1 rounded-xl p-6 mb-8 glow-border">
              <h3 className="text-sm font-medium text-off-white mb-4">Write a Review</h3>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Your name"
                  value={reviewForm.name}
                  onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                  className="w-full bg-layer-2 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-off-white placeholder:text-muted focus:outline-none focus:border-white/25"
                />
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted">Rating:</span>
                  <StarRating
                    rating={reviewForm.rating}
                    interactive
                    onRate={(r) => setReviewForm({ ...reviewForm, rating: r })}
                  />
                </div>
                <textarea
                  placeholder="Your review..."
                  rows={3}
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  className="w-full bg-layer-2 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-off-white placeholder:text-muted focus:outline-none focus:border-white/25 resize-none"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-4 py-2 bg-off-white text-near-black text-xs font-semibold rounded-lg hover:bg-white transition-colors disabled:opacity-50"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </ScrollReveal>

          {/* Review list */}
          <div className="space-y-4">
            {reviews.length > 0 ? (
              reviews.map((review, i) => (
                <ScrollReveal key={review.id} delay={i * 0.05}>
                  <div className="bg-layer-1 rounded-xl p-5 glow-border">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-off-white">{review.name}</span>
                      <span className="text-xs text-muted">
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <StarRating rating={review.rating} />
                    {review.comment && (
                      <p className="text-sm text-muted mt-2 leading-relaxed">{review.comment}</p>
                    )}
                  </div>
                </ScrollReveal>
              ))
            ) : (
              <p className="text-muted text-sm text-center py-8">No reviews yet. Be the first!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
