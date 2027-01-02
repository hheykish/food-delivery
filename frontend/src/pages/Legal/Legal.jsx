import './Legal.css'

// Privacy Policy + Terms pages. Business details are placeholders —
// replace the bracketed items with EatSure's registered information
// before production launch and have legal counsel review.
export const PrivacyPolicy = () => (
  <div className='legal'>
    <h1>Privacy Policy</h1>
    <p className='legal-updated'>Last updated: [insert date]</p>
    <h2>What we collect</h2>
    <p>When you order from EatSure we collect your name, email address, phone number, delivery address, order contents and payment status. Payments are processed by Razorpay; we do not store your card details.</p>
    <h2>How we use it</h2>
    <p>Your data is used to prepare and deliver your orders, provide live order tracking and support chat, process refunds, prevent fraud, and — only with your subscription — send offers by email. We never sell personal data.</p>
    <h2>Sharing</h2>
    <p>Order details are shared with the kitchen/rider fulfilling your order and with Razorpay for payment processing. Live order updates are sent only to your signed-in account.</p>
    <h2>Security &amp; retention</h2>
    <p>Passwords are stored hashed (bcrypt). Authentication tokens expire and can be revoked on logout. Order records are retained for [insert period, e.g. 24 months] for accounting and dispute handling, then deleted or anonymised.</p>
    <h2>Your rights</h2>
    <p>You may request access, correction or deletion of your personal data at any time via the Contact page ([insert grievance contact]).</p>
    <h2>Operator</h2>
    <p>EatSure is operated by [legal entity name, registered address, and contact email to be inserted].</p>
  </div>
)

export const TermsOfService = () => (
  <div className='legal'>
    <h1>Terms of Service</h1>
    <p className='legal-updated'>Last updated: [insert date]</p>
    <h2>Orders &amp; pricing</h2>
    <p>Prices are shown in INR and may change without notice. An order is confirmed only after successful payment verification. If an item becomes unavailable after ordering, we will contact you and offer a refund or replacement.</p>
    <h2>Coupons</h2>
    <p>Coupon codes apply only to eligible orders meeting their minimum-order and validity conditions, are calculated server-side at checkout, and cannot be combined unless stated. Usage limits (total and per-customer) apply.</p>
    <h2>Delivery &amp; refunds</h2>
    <p>Delivery times are estimates. If your order arrives damaged or incorrect, contact support promptly; eligible refunds are processed to the original payment method via Razorpay within [insert timeline] business days.</p>
    <h2>Accounts</h2>
    <p>You are responsible for keeping your account credentials confidential and for activity under your account. Misuse, including payment fraud, may result in suspension.</p>
    <h2>Operator</h2>
    <p>These terms are governed by the laws of [insert jurisdiction]. Operator: [legal entity name and registered address to be inserted].</p>
  </div>
)
