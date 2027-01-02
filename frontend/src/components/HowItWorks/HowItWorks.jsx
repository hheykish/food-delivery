import './HowItWorks.css'

const STEPS = [
  {
    step: '01',
    title: 'Browse & Customize',
    desc: 'Explore curated categories or search your favourite dish and add it to your bag in seconds.',
    illustration: (
      <svg viewBox="0 0 64 64" fill="none">
        <rect x="10" y="10" width="44" height="44" rx="14" fill="#FFF4F2" />
        <path d="M22 26h20l-2 16H24l-2-16z" stroke="#FF4C24" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M27 26v-3a5 5 0 0 1 10 0v3" stroke="#FF4C24" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="44" cy="20" r="6" fill="#FF4C24" />
        <path d="M41.5 20l1.8 1.8 3.2-3.3" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  },
  {
    step: '02',
    title: 'Chef Prepares Fresh',
    desc: 'Your order goes straight to our partner kitchen where chefs cook it fresh with hygienic packaging.',
    illustration: (
      <svg viewBox="0 0 64 64" fill="none">
        <rect x="10" y="10" width="44" height="44" rx="14" fill="#FFF4F2" />
        <path d="M20 36h24v4a8 8 0 0 1-8 8h-8a8 8 0 0 1-8-8v-4z" stroke="#FF4C24" strokeWidth="2.4" />
        <path d="M25 27c0-2 2-3 2-5M32 27c0-2 2-3 2-5M39 27c0-2 2-3 2-5" stroke="#FF4C24" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    )
  },
  {
    step: '03',
    title: '30-Min Doorstep Drop',
    desc: 'Pay securely with Razorpay and track your rider live from the kitchen right to your door.',
    illustration: (
      <svg viewBox="0 0 64 64" fill="none">
        <rect x="10" y="10" width="44" height="44" rx="14" fill="#FFF4F2" />
        <path d="M18 38h18l4-10h8l4 6v4h-4" stroke="#FF4C24" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="24" cy="42" r="4" stroke="#FF4C24" strokeWidth="2.4" fill="#fff" />
        <circle cx="44" cy="42" r="4" stroke="#FF4C24" strokeWidth="2.4" fill="#fff" />
      </svg>
    )
  }
]

const HowItWorks = () => {
  return (
    <section className='how-it-works'>
      <div className='how-header'>
        <span className='section-eyebrow'>HOW IT WORKS</span>
        <h2>From craving to doorstep in 3 simple steps</h2>
      </div>
      <div className='how-grid'>
        {STEPS.map((item, idx) => (
          <div className='how-card' key={item.step} style={{ animationDelay: `${idx * 100}ms` }}>
            <div className='how-card-top'>
              <div className='how-illustration'>{item.illustration}</div>
              <span className='how-step-num'>{item.step}</span>
            </div>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default HowItWorks
