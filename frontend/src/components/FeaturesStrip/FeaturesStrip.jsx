import './FeaturesStrip.css'

const FEATURES = [
  {
    title: '30-Min Express Delivery',
    desc: 'Hot, fresh meals dispatched straight from nearby kitchens.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    )
  },
  {
    title: '100% Hygienic Kitchens',
    desc: 'Quality-checked ingredients and tamper-proof packaging.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <polyline points="9 12 11 14 15 10" />
      </svg>
    )
  },
  {
    title: 'Live Order Tracking',
    desc: 'Follow your meal from kitchen prep right to your doorstep.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    )
  },
  {
    title: 'Secure Razorpay Checkout',
    desc: 'Fast, encrypted payments via UPI, cards, and wallets.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
        <line x1="1" y1="10" x2="23" y2="10" />
      </svg>
    )
  }
]

const FeaturesStrip = () => {
  return (
    <section className='features-strip' aria-label='Why choose EatSure'>
      {FEATURES.map((item, idx) => (
        <div
          className='feature-card'
          key={item.title}
          style={{ animationDelay: `${idx * 80}ms` }}
        >
          <div className='feature-icon'>{item.icon}</div>
          <div className='feature-text'>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </div>
        </div>
      ))}
    </section>
  )
}

export default FeaturesStrip
