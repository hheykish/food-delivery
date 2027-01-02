import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import './Gallery.css'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { StoreContext } from '../../Context/StoreContext'
import { menu_list } from '../../assets/assets'

const imgSrc = (image, url) =>
  typeof image === 'string' ? `${url}/images/${image}` : image

const Gallery = () => {
  const { food_list, url, socket } = useContext(StoreContext)
  const [category, setCategory] = useState('All')
  const [selected, setSelected] = useState(null)
  const [photos, setPhotos] = useState([])

  const fetchPhotos = useCallback(async () => {
    try {
      const r = await axios.get(`${url}/api/gallery/list`)
      if (r.data.success) setPhotos(r.data.data)
    } catch { /* gallery photos are an enhancement over dish photos */ }
  }, [url])

  useEffect(() => { fetchPhotos() }, [fetchPhotos])

  // admin uploads/removals appear here instantly
  useEffect(() => {
    if (!socket) return
    socket.on('gallery:changed', fetchPhotos)
    socket.on('connect', fetchPhotos)
    return () => { socket.off('gallery:changed', fetchPhotos); socket.off('connect', fetchPhotos) }
  }, [socket, fetchPhotos])

  useEffect(() => {
    if (!selected) return
    const onKey = (e) => { if (e.key === 'Escape') setSelected(null) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [selected])

  const foods = useMemo(() => food_list || [], [food_list])
  const shown = useMemo(
    () => (category === 'All' ? foods : foods.filter((f) => f.category === category)),
    [foods, category]
  )

  // unified image-only tiles: admin gallery photos first, then dish photos
  const tiles = [
    ...(category === 'All' ? photos.map((p) => ({ key: `g-${p._id}`, src: `${url}/images/${p.image}`, name: 'Gallery photo' })) : []),
    ...shown.map((f) => ({ key: f._id, src: imgSrc(f.image, url), name: f.name })),
  ]

  return (
    <div className='gallery'>
      <div className='gallery-head'>
        <h2>Gallery</h2>
        <p>A look at what comes out of our kitchen. Tap any photo to view it larger.</p>
      </div>

      <div className='gallery-chips' role='group' aria-label='Filter gallery by category'>
        {['All', ...menu_list.map((m) => m.menu_name)].map((name) => (
          <button
            key={name}
            type='button'
            className={`gallery-chip ${category === name ? 'is-active' : ''}`}
            onClick={() => setCategory(name)}
            aria-pressed={category === name}
          >
            {name}
          </button>
        ))}
      </div>

      {tiles.length === 0 ? (
        <div className='gallery-empty'>
          <p>Nothing in this category yet.</p>
          <button type='button' className='gallery-chip is-active' onClick={() => setCategory('All')}>Show everything</button>
        </div>
      ) : (
        <div className='gallery-grid'>
          {tiles.map((tile) => (
            <button
              key={tile.key}
              type='button'
              className='gallery-item'
              onClick={() => setSelected(tile)}
              aria-label={`View photo of ${tile.name}`}
            >
              <img src={tile.src} alt={tile.name} loading='lazy' />
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div className='gallery-lightbox' role='dialog' aria-modal='true' aria-label={`Photo of ${selected.name}`} onClick={() => setSelected(null)}>
          <figure className='gallery-lightbox-card' onClick={(e) => e.stopPropagation()}>
            <img src={selected.src} alt={selected.name} />
            <button type='button' className='gallery-close' onClick={() => setSelected(null)} aria-label='Close'>×</button>
          </figure>
        </div>
      )}

      <p className='gallery-more'><Link to='/menu'>See the full menu →</Link></p>
    </div>
  )
}

export default Gallery
