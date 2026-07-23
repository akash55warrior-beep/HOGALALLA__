import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { LogOut, Package, MapPin, Shield, User } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import ScrollReveal from '../components/ScrollReveal'

export default function Account() {
  const { user, signOut, loading } = useAuth()
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [savedAddress, setSavedAddress] = useState(null)

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login')
    }
  }, [user, loading, navigate])

  useEffect(() => {
    if (!user) return
    const addr = user.user_metadata?.address
    if (addr) setSavedAddress(addr)
  }, [user])

  if (loading) {
    return (
      <div className="pt-24 px-6 min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-off-white/20 border-t-off-white rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="pt-24 pb-20 px-6 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <ScrollReveal>
          <h1 className="text-2xl md:text-3xl font-bold text-off-white mb-8 tracking-tight">
            My Account
          </h1>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ScrollReveal delay={0.05}>
            <div className="bg-layer-1 rounded-xl p-6 glow-border">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-layer-2 flex items-center justify-center">
                  <User size={20} className="text-muted" />
                </div>
                <div>
                  <p className="text-sm font-medium text-off-white">{user.user_metadata?.full_name || 'User'}</p>
                  <p className="text-xs text-muted">{user.email}</p>
                </div>
              </div>
              <button
                onClick={signOut}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-white/10 text-muted text-xs font-medium rounded-lg hover:border-white/25 hover:text-off-white transition-all"
              >
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <div className="bg-layer-1 rounded-xl p-6 glow-border">
              <div className="flex items-center gap-2 mb-4">
                <MapPin size={16} className="text-muted" />
                <h2 className="text-sm font-semibold text-off-white tracking-wide uppercase">Saved Address</h2>
              </div>
              {savedAddress ? (
                <div className="text-sm text-muted space-y-1">
                  <p className="text-off-white font-medium">{savedAddress.fullName}</p>
                  <p>{savedAddress.line1}</p>
                  {savedAddress.line2 && <p>{savedAddress.line2}</p>}
                  <p>{savedAddress.city}, {savedAddress.state} {savedAddress.pincode}</p>
                  <p>{savedAddress.phone}</p>
                </div>
              ) : (
                <p className="text-sm text-muted">No saved address yet. It will be saved at checkout.</p>
              )}
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.15}>
            <div className="bg-layer-1 rounded-xl p-6 glow-border">
              <div className="flex items-center gap-2 mb-4">
                <Package size={16} className="text-muted" />
                <h2 className="text-sm font-semibold text-off-white tracking-wide uppercase">Order History</h2>
              </div>
              {orders.length > 0 ? (
                <div className="space-y-3">
                  {orders.map(order => (
                    <div key={order.id} className="text-sm">
                      <p className="text-off-white font-medium">Order #{order.id.slice(0, 8)}</p>
                      <p className="text-muted text-xs">{new Date(order.created_at).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">No orders yet. Start shopping!</p>
              )}
            </div>
          </ScrollReveal>
        </div>

        <ScrollReveal delay={0.2}>
          <div className="mt-6 bg-layer-1 rounded-xl p-6 glow-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield size={18} className="text-muted" />
                <div>
                  <h2 className="text-sm font-semibold text-off-white">Admin Panel</h2>
                  <p className="text-xs text-muted">Manage products, reviews, and inventory</p>
                </div>
              </div>
              <Link
                to="/admin"
                className="px-4 py-2 bg-off-white text-near-black text-xs font-semibold rounded-lg hover:bg-white transition-colors"
              >
                Open Admin
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  )
}
