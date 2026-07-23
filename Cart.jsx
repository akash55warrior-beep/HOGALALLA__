import { Link } from 'react-router-dom'
import { Instagram, Twitter, Mail } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-layer-1 mt-20">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <h3 className="text-xl font-bold tracking-widest text-off-white mb-3">HOGALALLA</h3>
            <p className="text-muted text-sm leading-relaxed max-w-sm">
              Premium print-on-demand streetwear. Designed by us, printed by Printify, worn by you.
              No inventory. No compromise on quality.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-off-white mb-3 tracking-wide">SHOP</h4>
            <div className="space-y-2">
              <Link to="/shop?category=tees" className="block text-sm text-muted hover:text-off-white transition-colors">Tees</Link>
              <Link to="/shop?category=hoodies" className="block text-sm text-muted hover:text-off-white transition-colors">Hoodies</Link>
              <Link to="/shop?category=sweatshirts" className="block text-sm text-muted hover:text-off-white transition-colors">Sweatshirts</Link>
              <Link to="/shop?category=accessories" className="block text-sm text-muted hover:text-off-white transition-colors">Accessories</Link>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-off-white mb-3 tracking-wide">CONNECT</h4>
            <div className="flex gap-3">
              <a href="#" className="p-2 border border-white/10 rounded text-muted hover:text-off-white hover:border-white/25 transition-all">
                <Instagram size={16} />
              </a>
              <a href="#" className="p-2 border border-white/10 rounded text-muted hover:text-off-white hover:border-white/25 transition-all">
                <Twitter size={16} />
              </a>
              <a href="#" className="p-2 border border-white/10 rounded text-muted hover:text-off-white hover:border-white/25 transition-all">
                <Mail size={16} />
              </a>
            </div>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-white/5 text-center text-xs text-muted/60">
          © {new Date().getFullYear()} HOGALALLA. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
