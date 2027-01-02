import './LiveAnimation.css'
import { useLocation } from 'react-router-dom'

// Decorative live scene: a rider crossing an animated road under drifting
// clouds, between two location pins. Pure SVG/CSS motion, no assets.
// Rendered full-width in App (outside the centered container) on Home only,
// sitting flush above the footer's top edge.
const LiveAnimation = () => {
  const location = useLocation()
  if (location.pathname !== '/') return null

  return (
    <section className='live-anim' aria-hidden='true'>
      <svg className='live-anim-svg' viewBox="0 0 1200 260" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id='laSky' x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF3E8" />
            <stop offset="100%" stopColor="#FFF9F4" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="1200" height="200" fill="url(#laSky)" />

        {/* sun */}
        <circle className='la-sun' cx="1045" cy="52" r="30" fill="#FFD9BE" />
        <circle cx="1045" cy="52" r="20" fill="#FFB37E" />

        {/* clouds */}
        <g className='la-cloud la-cloud-1' fill="#FFFFFF" opacity="0.9">
          <ellipse cx="180" cy="52" rx="52" ry="16" /><ellipse cx="215" cy="42" rx="36" ry="14" />
        </g>
        <g className='la-cloud la-cloud-2' fill="#FFFFFF" opacity="0.75">
          <ellipse cx="640" cy="36" rx="44" ry="13" /><ellipse cx="668" cy="28" rx="28" ry="11" />
        </g>
        <g className='la-cloud la-cloud-3' fill="#FFFFFF" opacity="0.6">
          <ellipse cx="920" cy="78" rx="38" ry="11" /><ellipse cx="944" cy="70" rx="24" ry="9" />
        </g>

        {/* skyline silhouette */}
        <g fill="#FFDFC9">
          <rect x="30" y="118" width="54" height="82" rx="4" />
          <rect x="96" y="92" width="40" height="108" rx="4" />
          <rect x="252" y="128" width="64" height="72" rx="4" />
          <rect x="470" y="104" width="48" height="96" rx="4" />
          <rect x="822" y="120" width="58" height="80" rx="4" />
          <rect x="1000" y="96" width="46" height="104" rx="4" />
          <rect x="1096" y="130" width="66" height="70" rx="4" />
        </g>
        <g fill="#FFFFFF" opacity="0.85">
          <rect x="44" y="134" width="10" height="12" rx="2" /><rect x="62" y="134" width="10" height="12" rx="2" />
          <rect x="44" y="156" width="10" height="12" rx="2" /><rect x="62" y="156" width="10" height="12" rx="2" />
          <rect x="108" y="110" width="9" height="11" rx="2" /><rect x="121" y="132" width="9" height="11" rx="2" />
          <rect x="108" y="154" width="9" height="11" rx="2" />
          <rect x="270" y="144" width="11" height="12" rx="2" /><rect x="289" y="144" width="11" height="12" rx="2" />
          <rect x="270" y="166" width="11" height="12" rx="2" />
          <rect x="484" y="122" width="10" height="12" rx="2" /><rect x="484" y="146" width="10" height="12" rx="2" />
          <rect x="838" y="138" width="11" height="12" rx="2" /><rect x="858" y="138" width="11" height="12" rx="2" />
          <rect x="1014" y="114" width="9" height="11" rx="2" /><rect x="1014" y="136" width="9" height="11" rx="2" /><rect x="1028" y="136" width="9" height="11" rx="2" />
          <rect x="1112" y="148" width="11" height="12" rx="2" /><rect x="1132" y="148" width="11" height="12" rx="2" />
        </g>

        {/* route dashes between pins */}
        <path className='la-route' d="M78 176 Q600 96 1122 176" fill="none" stroke="#FF4C24" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 14" opacity="0.75" />

        {/* location pins */}
        <g transform="translate(78 176)"><g className='la-pin'>
          <path d="M0 6 C-14 -8 -14 -26 0 -26 C14 -26 14 -8 0 6Z" fill="#FF4C24" />
          <circle cx="0" cy="-16" r="5" fill="#FFFFFF" />
        </g></g>
        <g transform="translate(1122 176)"><g className='la-pin la-pin-delay'>
          <path d="M0 6 C-14 -8 -14 -26 0 -26 C14 -26 14 -8 0 6Z" fill="#23262F" />
          <circle cx="0" cy="-16" r="5" fill="#FFFFFF" />
        </g></g>

        {/* delivered badge */}
        <g transform="translate(1122 86)"><g className='la-badge'>
          <circle r="17" fill="#1E9E4A" />
          <path d="M-7 0 L-2 6 L8 -7" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g></g>

        {/* ground + road */}
        <rect x="0" y="196" width="1200" height="64" fill="#F3E7DC" />
        <rect x="0" y="202" width="1200" height="58" fill="#262933" />
        <line className='la-road-dash' x1="-20" y1="231" x2="1220" y2="231" stroke="#FFD9BE" strokeWidth="4" strokeLinecap="round" strokeDasharray="34 26" />

        {/* rider + scooter (travels across) */}
        <g className='la-rider-pan'>
         <g transform="translate(0 59)">
          <g className='la-rider-bob'>
            {/* delivery box */}
            <rect x="18" y="96" width="46" height="38" rx="7" fill="#FF4C24" />
            <rect x="18" y="96" width="46" height="10" rx="5" fill="#E63E18" />
            <text x="41" y="122" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF" fontFamily="Outfit, sans-serif">EatSure</text>
            {/* steam over the box */}
            <path className='la-steam' d="M32 88c-4-6 4-8 0-14" fill="none" stroke="#FF4C24" strokeWidth="2.5" strokeLinecap="round" />
            <path className='la-steam la-steam-2' d="M47 88c-4-6 4-8 0-14" fill="none" stroke="#FF4C24" strokeWidth="2.5" strokeLinecap="round" />
            {/* rider body */}
            <circle cx="88" cy="92" r="12" fill="#C4854F" />
            <path d="M76 86a12 10 0 0 1 24 0z" fill="#FF4C24" />
            <rect x="96" y="82" width="16" height="5" rx="2.5" fill="#E63E18" />
            <path d="M84 102 L78 136 L62 150" fill="none" stroke="#2E3A59" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M90 106 L114 124" fill="none" stroke="#2E3A59" strokeWidth="8" strokeLinecap="round" />
            <circle cx="88" cy="92" r="12" fill="none" />
            <path d="M80 104 L96 108 L98 132 L84 136 Z" fill="#FF4C24" />
            {/* scooter */}
            <path d="M40 158 L96 158 L118 128 L126 152" fill="none" stroke="#FF4C24" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M52 140 L84 140 L88 158 L56 158 Z" fill="#23262F" />
            <rect x="60" y="128" width="34" height="9" rx="4.5" fill="#23262F" />
            <path d="M118 128 L112 104" stroke="#23262F" strokeWidth="6" strokeLinecap="round" />
            <path d="M104 100 L120 104" stroke="#23262F" strokeWidth="6" strokeLinecap="round" />
            <circle cx="118" cy="100" r="5" fill="#FFD9BE" />
            {/* wheels */}
            <g className='la-wheel'>
              <circle cx="48" cy="166" r="15" fill="#14161C" />
              <circle cx="48" cy="166" r="7" fill="#FFD9BE" />
              <circle cx="48" cy="166" r="2.6" fill="#FF4C24" />
              <path d="M48 153v6M48 173v6M35 166h6M55 166h6" stroke="#FFD9BE" strokeWidth="2.4" strokeLinecap="round" />
            </g>
            <g className='la-wheel'>
              <circle cx="120" cy="166" r="15" fill="#14161C" />
              <circle cx="120" cy="166" r="7" fill="#FFD9BE" />
              <circle cx="120" cy="166" r="2.6" fill="#FF4C24" />
              <path d="M120 153v6M120 173v6M107 166h6M127 166h6" stroke="#FFD9BE" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          </g>
         </g>
        </g>
      </svg>
    </section>
  )
}

export default LiveAnimation
