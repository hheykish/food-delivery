import './Testimonials.css'

const REVIEWS = [
  {
    name: 'Aarav Sharma',
    initials: 'AS',
    role: 'Verified Order • Bengaluru',
    dish: 'Peri Peri Rolls',
    quote: 'Arrived piping hot in 24 minutes. Packaging was super clean and Razorpay checkout was effortless.'
  },
  {
    name: 'Priya Nair',
    initials: 'PN',
    role: 'Verified Order • Mumbai',
    dish: 'Greek Salad & Pasta',
    quote: 'Finally a food delivery app where the food actually tastes fresh out of the kitchen. EatSure is my daily go-to.'
  },
  {
    name: 'Rohan Verma',
    initials: 'RV',
    role: 'Verified Order • Delhi',
    dish: 'Veg Pulao Bowl',
    quote: 'Live order tracking and super consistent portion sizes. Everything from menu browsing to delivery feels seamless.'
  }
]

const Testimonials = () => {
  return (
    <section className='testimonials'>
      <div className='testimonials-header'>
        <span className='section-eyebrow'>LOVED BY FOODIES</span>
        <h2>What our customers say</h2>
      </div>
      <div className='testimonials-grid'>
        {REVIEWS.map((rev, idx) => (
          <div className='testimonial-card' key={rev.name} style={{ animationDelay: `${idx * 90}ms` }}>
            <div className='testimonial-stars' aria-label='5 out of 5 stars'>
              {'★★★★★'}
            </div>
            <p className='testimonial-quote'>&ldquo;{rev.quote}&rdquo;</p>
            <div className='testimonial-footer'>
              <div className='testimonial-author'>
                <span className='testimonial-avatar'>{rev.initials}</span>
                <div>
                  <strong>{rev.name}</strong>
                  <span>{rev.role}</span>
                </div>
              </div>
              <span className='testimonial-dish'>{rev.dish}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Testimonials
