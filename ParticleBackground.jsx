import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Plus, Trash2, Edit3, Image, Star, Lock, ArrowLeft, Save, X } from 'lucide-react'
import { supabase, getImageUrl } from '../lib/supabase'
import { formatPrice } from '../lib/utils'
import ScrollReveal from '../components/ScrollReveal'
import Toast from '../components/Toast'

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123'

const emptyProduct = {
  name: '',
  category: 'tees',
  price: '',
  old_price: '',
  badge: '',
  sizes: ['S', 'M', 'L', 'XL'],
  description: '',
  image_url: '',
}

export default function Admin() {
  const navigate = useNavigate()
  const [authenticated, setAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [products, setProducts] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyProduct)
  const [toast, setToast] = useState(null)
  const [activeTab, setActiveTab] = useState('products')
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (authenticated) loadData()
  }, [authenticated])

  async function loadData() {
    setLoading(true)
    const [{ data: prods }, { data: revs }] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('reviews').select('*, products(name)').order('created_at', { ascending: false }),
    ])
    setProducts(prods || [])
    setReviews(revs || [])
    setLoading(false)
  }

  const handleLogin = (e) => {
    e.preventDefault()
    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true)
      localStorage.setItem('hogalalla-admin', 'true')
    } else {
      setToast({ message: 'Incorrect password', type: 'error' })
    }
  }

  useEffect(() => {
    if (localStorage.getItem('hogalalla-admin') === 'true') setAuthenticated(true)
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      price: parseFloat(form.price) || 0,
      old_price: form.old_price ? parseFloat(form.old_price) : null,
      sizes: form.sizes || ['S', 'M', 'L', 'XL'],
    }

    if (editing) {
      const { error } = await supabase.from('products').update(payload).eq('id', editing)
      if (error) setToast({ message: 'Update failed', type: 'error' })
      else {
        setToast({ message: 'Product updated', type: 'success' })
        setEditing(null)
        setForm(emptyProduct)
        loadData()
      }
    } else {
      const { error } = await supabase.from('products').insert(payload)
      if (error) setToast({ message: 'Create failed', type: 'error' })
      else {
        setToast({ message: 'Product created', type: 'success' })
        setForm(emptyProduct)
        loadData()
      }
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) setToast({ message: 'Delete failed', type: 'error' })
    else {
      setToast({ message: 'Product deleted', type: 'success' })
      loadData()
    }
  }

  const handleEdit = (product) => {
    setEditing(product.id)
    setForm({
      ...product,
      price: String(product.price),
      old_price: product.old_price ? String(product.old_price) : '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    const fileName = `${Date.now()}-${file.name}`
    const { error } = await supabase.storage.from('product-images').upload(fileName, file)
    setUploading(false)
    if (error) {
      setToast({ message: 'Upload failed', type: 'error' })
    } else {
      setForm({ ...form, image_url: fileName })
      setToast({ message: 'Image uploaded', type: 'success' })
    }
  }

  const toggleSize = (size) => {
    const current = form.sizes || []
    if (current.includes(size)) {
      setForm({ ...form, sizes: current.filter(s => s !== size) })
    } else {
      setForm({ ...form, sizes: [...current, size].sort() })
    }
  }

  if (!authenticated) {
    return (
      <div className="pt-24 pb-20 px-6 min-h-screen flex items-center justify-center">
        {toast && <Toast {...toast} onClose={() => setToast(null)} />}
        <ScrollReveal className="w-full max-w-sm">
          <Link to="/account" className="flex items-center gap-1 text-muted hover:text-off-white text-sm mb-8 transition-colors">
            <ArrowLeft size={16} /> Back
          </Link>
          <div className="bg-layer-1 rounded-2xl p-8 glow-border">
            <div className="flex items-center justify-center mb-4">
              <Lock size={32} className="text-muted" />
            </div>
            <h1 className="text-xl font-bold text-off-white text-center mb-2">Admin Access</h1>
            <p className="text-xs text-muted text-center mb-6">Enter the admin password to continue.</p>
            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="password"
                placeholder="Admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-layer-2 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-off-white placeholder:text-muted focus:outline-none focus:border-white/25"
              />
              <button
                type="submit"
                className="w-full px-6 py-3 bg-off-white text-near-black text-sm font-semibold rounded-lg hover:bg-white transition-colors"
              >
                Unlock
              </button>
            </form>
          </div>
        </ScrollReveal>
      </div>
    )
  }

  return (
    <div className="pt-24 pb-20 px-6 min-h-screen">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <div className="max-w-5xl mx-auto">
        <ScrollReveal>
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-off-white tracking-tight">
              Admin Panel
            </h1>
            <button
              onClick={() => { localStorage.removeItem('hogalalla-admin'); setAuthenticated(false); navigate('/account') }}
              className="text-xs text-muted hover:text-off-white transition-colors"
            >
              Lock Panel
            </button>
          </div>
        </ScrollReveal>

        {/* Tabs */}
        <div className="flex gap-2 mb-8">
          {['products', 'reviews'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-xs font-medium tracking-wide rounded-lg border transition-all capitalize ${
                activeTab === tab
                  ? 'bg-off-white text-near-black border-off-white'
                  : 'bg-transparent text-muted border-white/10 hover:border-white/25'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'products' && (
          <>
            {/* Product Form */}
            <ScrollReveal>
              <div className="bg-layer-1 rounded-xl p-6 glow-border mb-8">
                <h2 className="text-sm font-semibold text-off-white mb-4 tracking-wide uppercase">
                  {editing ? 'Edit Product' : 'Add Product'}
                </h2>
                <form onSubmit={handleSave} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      required
                      placeholder="Product Name *"
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      className="bg-layer-2 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-off-white placeholder:text-muted focus:outline-none focus:border-white/25"
                    />
                    <select
                      value={form.category}
                      onChange={e => setForm({ ...form, category: e.target.value })}
                      className="bg-layer-2 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-off-white focus:outline-none focus:border-white/25"
                    >
                      <option value="tees">Tees</option>
                      <option value="hoodies">Hoodies</option>
                      <option value="sweatshirts">Sweatshirts</option>
                      <option value="accessories">Accessories</option>
                      <option value="anime">Anime</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <input
                      required
                      type="number"
                      placeholder="Price *"
                      value={form.price}
                      onChange={e => setForm({ ...form, price: e.target.value })}
                      className="bg-layer-2 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-off-white placeholder:text-muted focus:outline-none focus:border-white/25"
                    />
                    <input
                      type="number"
                      placeholder="Old Price"
                      value={form.old_price}
                      onChange={e => setForm({ ...form, old_price: e.target.value })}
                      className="bg-layer-2 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-off-white placeholder:text-muted focus:outline-none focus:border-white/25"
                    />
                    <input
                      placeholder="Badge (e.g. NEW, SALE)"
                      value={form.badge}
                      onChange={e => setForm({ ...form, badge: e.target.value })}
                      className="bg-layer-2 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-off-white placeholder:text-muted focus:outline-none focus:border-white/25"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted mb-2 block">Sizes</label>
                    <div className="flex gap-2">
                      {['S', 'M', 'L', 'XL', 'XXL'].map(size => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => toggleSize(size)}
                          className={`w-9 h-9 rounded-lg text-xs font-medium border transition-all ${
                            (form.sizes || []).includes(size)
                              ? 'bg-off-white text-near-black border-off-white'
                              : 'bg-transparent text-muted border-white/10 hover:border-white/25'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    placeholder="Description"
                    rows={3}
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    className="w-full bg-layer-2 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-off-white placeholder:text-muted focus:outline-none focus:border-white/25 resize-none"
                  />
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 px-4 py-2.5 bg-layer-2 border border-white/10 rounded-lg text-xs text-muted hover:text-off-white hover:border-white/25 transition-all cursor-pointer">
                      <Image size={14} /> {uploading ? 'Uploading...' : 'Upload Image'}
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    </label>
                    {form.image_url && (
                      <span className="text-xs text-muted truncate max-w-[200px]">{form.image_url}</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-off-white text-near-black text-xs font-semibold rounded-lg hover:bg-white transition-colors flex items-center gap-1"
                    >
                      <Save size={14} /> {editing ? 'Update' : 'Create'}
                    </button>
                    {editing && (
                      <button
                        type="button"
                        onClick={() => { setEditing(null); setForm(emptyProduct) }}
                        className="px-6 py-2.5 border border-white/10 text-muted text-xs font-medium rounded-lg hover:border-white/25 hover:text-off-white transition-all flex items-center gap-1"
                      >
                        <X size={14} /> Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </ScrollReveal>

            {/* Product List */}
            <ScrollReveal delay={0.1}>
              <h2 className="text-sm font-semibold text-off-white mb-4 tracking-wide uppercase">
                All Products ({products.length})
              </h2>
            </ScrollReveal>
            <div className="space-y-3">
              {loading ? (
                <div className="bg-layer-1 rounded-xl h-20 animate-pulse" />
              ) : products.map((product, i) => (
                <ScrollReveal key={product.id} delay={i * 0.03}>
                  <div className="bg-layer-1 rounded-xl p-4 flex items-center gap-4 glow-border">
                    <div className="w-12 h-12 bg-layer-2 rounded-lg flex items-center justify-center flex-shrink-0">
                      {product.image_url ? (
                        <img src={getImageUrl(product.image_url)} alt="" className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <span className="text-[10px] text-muted uppercase">{product.category}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-off-white truncate">{product.name}</p>
                      <p className="text-xs text-muted">{formatPrice(product.price)} · {product.category}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(product)}
                        className="p-2 text-muted hover:text-off-white transition-colors"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="p-2 text-muted hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-3">
            {loading ? (
              <div className="bg-layer-1 rounded-xl h-20 animate-pulse" />
            ) : reviews.length > 0 ? reviews.map((review, i) => (
              <ScrollReveal key={review.id} delay={i * 0.03}>
                <div className="bg-layer-1 rounded-xl p-4 glow-border">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-off-white">{review.name}</span>
                    <span className="text-xs text-muted">{new Date(review.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} size={12} className={s <= review.rating ? 'fill-off-white text-off-white' : 'text-white/20'} />
                      ))}
                    </div>
                    <span className="text-xs text-muted">on {review.products?.name}</span>
                  </div>
                  {review.comment && <p className="text-xs text-muted">{review.comment}</p>}
                </div>
              </ScrollReveal>
            )) : (
              <p className="text-muted text-sm text-center py-12">No reviews yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
