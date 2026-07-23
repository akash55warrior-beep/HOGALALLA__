import ScrollReveal from '../components/ScrollReveal'

export default function About() {
  return (
    <div className="pt-24 pb-20 px-6 min-h-screen">
      <div className="max-w-3xl mx-auto">
        <ScrollReveal>
          <h1 className="text-3xl md:text-4xl font-bold text-off-white mb-6 tracking-tight">
            About HOGALALLA
          </h1>
        </ScrollReveal>
        <ScrollReveal delay={0.1}>
          <div className="space-y-6 text-muted leading-relaxed">
            <p>
              HOGALALLA is a premium print-on-demand streetwear brand built for those who refuse to blend in. 
              Every design is original — created in-house, never mass-produced, never borrowed.
            </p>
            <p>
              We operate on a zero-inventory model. That means no waste, no overproduction, and no compromise 
              on quality. When you order, Printify handles the printing, packing, and shipping — so we can focus 
              entirely on what matters: the art.
            </p>
            <p>
              Our visual language is monochrome by choice. Black, white, and the space between them. 
              The drama comes from contrast, glow, and motion — not loud colors. Every piece is designed 
              to feel cinematic, premium, and unmistakably HOGALALLA.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.2}>
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { label: 'Zero Inventory', desc: 'Print-on-demand means no waste, no dead stock.' },
              { label: 'Original Art', desc: 'Every print is designed by us, for you.' },
              { label: 'Premium Quality', desc: 'High-grade fabrics and archival inks.' },
            ].map(item => (
              <div key={item.label} className="bg-layer-1 rounded-xl p-5 glow-border">
                <h3 className="text-sm font-semibold text-off-white mb-1">{item.label}</h3>
                <p className="text-xs text-muted">{item.desc}</p>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </div>
  )
}
