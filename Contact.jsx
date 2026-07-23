import { createContext, useContext, useState, useCallback } from 'react'

const CartContext = createContext({})

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('hogalalla-cart')) || []
    } catch {
      return []
    }
  })

  const saveCart = useCallback((newItems) => {
    setItems(newItems)
    localStorage.setItem('hogalalla-cart', JSON.stringify(newItems))
  }, [])

  const addItem = (product, size, quantity = 1) => {
    setItems(prev => {
      const existing = prev.find(
        i => i.product.id === product.id && i.size === size
      )
      let next
      if (existing) {
        next = prev.map(i =>
          i.product.id === product.id && i.size === size
            ? { ...i, quantity: i.quantity + quantity }
            : i
        )
      } else {
        next = [...prev, { product, size, quantity }]
      }
      localStorage.setItem('hogalalla-cart', JSON.stringify(next))
      return next
    })
  }

  const removeItem = (productId, size) => {
    setItems(prev => {
      const next = prev.filter(
        i => !(i.product.id === productId && i.size === size)
      )
      localStorage.setItem('hogalalla-cart', JSON.stringify(next))
      return next
    })
  }

  const updateQuantity = (productId, size, quantity) => {
    if (quantity < 1) {
      removeItem(productId, size)
      return
    }
    setItems(prev => {
      const next = prev.map(i =>
        i.product.id === productId && i.size === size
          ? { ...i, quantity }
          : i
      )
      localStorage.setItem('hogalalla-cart', JSON.stringify(next))
      return next
    })
  }

  const clearCart = () => {
    setItems([])
    localStorage.removeItem('hogalalla-cart')
  }

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0)
  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0)
  const shipping = subtotal >= 1500 ? 0 : 99
  const total = subtotal + shipping

  return (
    <CartContext.Provider value={{
      items, addItem, removeItem, updateQuantity, clearCart,
      totalItems, subtotal, shipping, total
    }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
