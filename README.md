import { useEffect, useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, ArrowUpDown } from 'lucide-react'
import { supabase } from '../lib/supabase'
import ProductCard from '../components/ProductCard'
import ScrollReveal from '../components/ScrollReveal'

const categories = ['All', 'Anime', 'Tees', 'Hoodies', 'Sweatshirts', 'Accessories']

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('newest')

  const activeCategory = searchParams.get('category') || 'All'

  useEffect(() => {
    async function load() {
      let query = supabase.from('products').select('*')
      if (activeCategory !== 'All') {
        query = query.eq('category', activeCategory.toLowerCase())
      }
      const { data } = await query
      setProducts(data || [])
      setLoading(false)
    }
    load()
  }, [activeCategory])

  const sortedProducts = useMemo(() => {
    const list = [...products]
    switch (sortBy) {
      case 'price-low':
        return list.sort((a, b) => a.price - b.price)
      case 'price-high':
        return list.sort((a, b) => b.price - a.price)
      case 'newest':
      default:
        return list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    }
  }, [products, sortBy])

  const setCategory = (cat) => {
    if (cat === 'All') {
      searchParams.delete('category')
    } else {
      searchParams.set('category', cat.toLowerCase())
    }
    setSearchParams(searchParams)
  }

  return (
    <div className="pt-24 pb-20 px-6 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <ScrollReveal>
          <h1 className="text-3xl md:text-4xl font-bold text-off-white mb-2 tracking-tight">
            Shop All
          </h1>
          <p className="text-muted text-sm mb-8">
            {sortedProducts.length} product{sortedProducts.length !== 1 ? 's' : ''}
          </p>
        </ScrollReveal>

        {/* Filters */}
        <ScrollReveal delay={0.1}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium tracking-wide rounded-full border transition-all ${
                    activeCategory === cat || (cat === 'All' && !searchParams.get('category'))
                      ? 'bg-off-white text-near-black border-off-white'
                      : 'bg-transparent text-muted border-white/10 hover:border-white/25 hover:text-off-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <ArrowUpDown size={14} className="text-muted" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-layer-1 border border-white/10 text-off-white text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-white/25"
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>
        </ScrollReveal>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-layer-1 rounded-xl h-96 animate-pulse" />
            ))}
          </div>
        ) : sortedProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {sortedProducts.map((product, i) => (
              <ScrollReveal key={product.id} delay={i * 0.05}>
                <ProductCard product={product} />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <SlidersHorizontal size={40} className="mx-auto mb-4 text-muted/40" />
            <p className="text-muted">No products found in this category.</p>
          </div>
        )}
      </div>
    </div>
  )
}
