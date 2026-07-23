import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CreditCard, AlertCircle, MessageCircle } from 'lucide-react'
import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'
import { formatPrice } from '../lib/utils'
import ScrollReveal from '../components/ScrollReveal'
import Toast from '../components/Toast'

export default function Checkout() {
  const { items, subtotal, shipping, total, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [toast, setToast] = useState(null)
  const [step, setStep] = useState('address') // address | payment
  const [address, setAddress] = useState({
    fullName: user?.user_metadata?.full_name || '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
  })
  const [processing, setProcessing] = useState(false)

  if (items.length === 0) {
    return (
      <div className="pt-24 pb-20 px-6 min-h-screen flex flex-col items-center justify-center text-muted">
        <p>Your cart is empty.</p>
        <button onClick={() => navigate('/shop')} className="mt-4 text-off-white hover:underline">
          Go to Shop
        </button>
      </div>
    )
  }

  const handleAddressSubmit = (e) => {
    e.preventDefault()
    if (!address.fullName || !address.phone || !address.line1 || !address.city || !address.state || !address.pincode) {
      setToast({ message: 'Please fill all required fields', type: 'error' })
      return
    }
    setStep('payment')
  }

  const handlePlaceOrder = () => {
    setProcessing(true)

    /*
    ╔══════════════════════════════════════════════════════════════╗
    ║  RAZORPAY INTEGRATION — PENDING REAL CREDENTIALS            ║
    ║  Add your Razorpay key ID to .env: VITE_RAZORPAY_KEY_ID    ║
    ║  Server-side secret goes in a Supabase Edge Function only.  ║
    ╚══════════════════════════════════════════════════════════════╝

    // Real integration (uncomment when keys are ready):

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: total * 100, // paise
      currency: 'INR',
      name: 'HOGALALLA',
      description: `Order #${Date.now()}`,
      handler: function (response) {
        // Send payment_id to your Supabase Edge Function to verify
        // Then call Printify API to create the order
        console.log(response.razorpay_payment_id)
      },
      prefill: {
        name: address.fullName,
        email: user?.email || '',
        contact: address.phone,
      },
      theme: { color: '#0A0A0B' }
    }
    const rzp = new window.Razorpay(options)
    rzp.open()
    */

    // Until Razorpay is configured, redirect to WhatsApp
    setTimeout(() => {
      setProcessing(false)
      const phone = import.meta.env.VITE_WHATSAPP_NUMBER || '919999999999'
      const itemsList = items.map(i => `${i.product.name} (${i.size}) x${i.quantity}`).join(', ')
      const message = encodeURIComponent(
        `New Order from HOGALALLA:

` +
        `Items: ${itemsList}
` +
        `Total: ${formatPrice(total)}

` +
        `Shipping to:
${address.fullName}
${address.line1}
${address.line2 ? address.line2 + '\n' : ''}${address.city}, ${address.state} ${address.pincode}
Phone: ${address.phone}

` +
        `(Razorpay payment pending — this is a WhatsApp order)`
      )
      window.open(`https://wa.me/${phone}?text=${message}`, '_blank')
      clearCart()
      navigate('/')
      setToast({ message: 'Order sent via WhatsApp!', type: 'success' })
    }, 800)
  }

  return (
    <div className="pt-24 pb-20 px-6 min-h-screen">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <div className="max-w-4xl mx-auto">
        <ScrollReveal>
          <button
            onClick={() => step === 'payment' ? setStep('address') : navigate('/cart')}
            className="flex items-center gap-1 text-muted hover:text-off-white text-sm mb-6 transition-colors"
          >
            <ArrowLeft size={16} /> {step === 'payment' ? 'Back to Address' : 'Back to Cart'}
          </button>
          <h1 className="text-2xl md:text-3xl font-bold text-off-white mb-8 tracking-tight">
            Checkout
          </h1>
        </ScrollReveal>

        {/* Progress */}
        <div className="flex items-center gap-4 mb-8">
          <div className={`flex items-center gap-2 text-xs font-medium ${step === 'address' ? 'text-off-white' : 'text-muted'}`}>
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${step === 'address' ? 'bg-off-white text-near-black' : 'bg-layer-2 text-muted'}`}>1</div>
            Shipping
          </div>
          <div className="flex-1 h-px bg-white/10" />
          <div className={`flex items-center gap-2 text-xs font-medium ${step === 'payment' ? 'text-off-white' : 'text-muted'}`}>
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${step === 'payment' ? 'bg-off-white text-near-black' : 'bg-layer-2 text-muted'}`}>2</div>
            Payment
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main form */}
          <div className="lg:col-span-2">
            {step === 'address' ? (
              <ScrollReveal>
                <form onSubmit={handleAddressSubmit} className="bg-layer-1 rounded-xl p-6 glow-border space-y-4">
                  <h2 className="text-sm font-semibold text-off-white tracking-wide uppercase mb-4">
                    Shipping Address
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      required
                      placeholder="Full Name *"
                      value={address.fullName}
                      onChange={e => setAddress({ ...address, fullName: e.target.value })}
                      className="bg-layer-2 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-off-white placeholder:text-muted focus:outline-none focus:border-white/25"
                    />
                    <input
                      required
                      placeholder="Phone Number *"
                      value={address.phone}
                      onChange={e => setAddress({ ...address, phone: e.target.value })}
                      className="bg-layer-2 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-off-white placeholder:text-muted focus:outline-none focus:border-white/25"
                    />
                  </div>
                  <input
                    required
                    placeholder="Address Line 1 *"
                    value={address.line1}
                    onChange={e => setAddress({ ...address, line1: e.target.value })}
                    className="w-full bg-layer-2 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-off-white placeholder:text-muted focus:outline-none focus:border-white/25"
                  />
                  <input
                    placeholder="Address Line 2 (Optional)"
                    value={address.line2}
                    onChange={e => setAddress({ ...address, line2: e.target.value })}
                    className="w-full bg-layer-2 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-off-white placeholder:text-muted focus:outline-none focus:border-white/25"
                  />
                  <div className="grid grid-cols-3 gap-4">
                    <input
                      required
                      placeholder="City *"
                      value={address.city}
                      onChange={e => setAddress({ ...address, city: e.target.value })}
                      className="bg-layer-2 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-off-white placeholder:text-muted focus:outline-none focus:border-white/25"
                    />
                    <input
                      required
                      placeholder="State *"
                      value={address.state}
                      onChange={e => setAddress({ ...address, state: e.target.value })}
                      className="bg-layer-2 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-off-white placeholder:text-muted focus:outline-none focus:border-white/25"
                    />
                    <input
                      required
                      placeholder="PIN Code *"
                      value={address.pincode}
                      onChange={e => setAddress({ ...address, pincode: e.target.value })}
                      className="bg-layer-2 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-off-white placeholder:text-muted focus:outline-none focus:border-white/25"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full mt-2 px-6 py-3 bg-off-white text-near-black text-sm font-semibold rounded-lg hover:bg-white transition-colors"
                  >
                    Continue to Payment
                  </button>
                </form>
              </ScrollReveal>
            ) : (
              <ScrollReveal>
                <div className="bg-layer-1 rounded-xl p-6 glow-border">
                  <h2 className="text-sm font-semibold text-off-white tracking-wide uppercase mb-4">
                    Payment Method
                  </h2>

                  {/* Razorpay pending notice */}
                  <div className="bg-layer-2 rounded-lg p-4 mb-4 border border-yellow-500/20">
                    <div className="flex items-start gap-3">
                      <AlertCircle size={16} className="text-yellow-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-off-white font-medium">Razorpay Integration Pending</p>
                        <p className="text-xs text-muted mt-1">
                          Add your <code className="bg-layer-1 px-1 rounded">VITE_RAZORPAY_KEY_ID</code> to .env and load the Razorpay script to enable card/UPI payments. Until then, orders route through WhatsApp.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3 p-3 rounded-lg border border-white/10 bg-layer-2">
                      <MessageCircle size={18} className="text-green-400" />
                      <div>
                        <p className="text-sm text-off-white font-medium">WhatsApp Order</p>
                        <p className="text-xs text-muted">Send order details via WhatsApp</p>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handlePlaceOrder}
                    disabled={processing}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-off-white text-near-black text-sm font-semibold rounded-lg hover:bg-white transition-colors disabled:opacity-50"
                  >
                    {processing ? 'Processing...' : (
                      <>
                        <CreditCard size={16} /> Place Order
                      </>
                    )}
                  </button>
                </div>
              </ScrollReveal>
            )}
          </div>

          {/* Order summary sidebar */}
          <ScrollReveal delay={0.15}>
            <div className="bg-layer-1 rounded-xl p-6 glow-border h-fit">
              <h2 className="text-sm font-semibold text-off-white mb-4 tracking-wide uppercase">
                Order Summary
              </h2>
              <div className="space-y-3 mb-4">
                {items.map(item => (
                  <div key={`${item.product.id}-${item.size}`} className="flex justify-between text-xs">
                    <span className="text-muted truncate max-w-[180px]">
                      {item.product.name} ({item.size}) × {item.quantity}
                    </span>
                    <span className="text-off-white font-medium">
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-white/10 pt-3 space-y-2 text-sm">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
                </div>
                <div className="flex justify-between text-off-white font-bold pt-2 border-t border-white/10">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </div>
  )
}
