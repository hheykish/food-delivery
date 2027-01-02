import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import './ImageCropper.css'

// Reusable photo cropper: drag to reposition, slider/buttons to zoom.
// The framed area is the crop — exactly what gets output.
// Props: file (File), aspect (w/h number), onConfirm(File), onCancel()
const ImageCropper = ({ file, aspect = 4 / 3, onConfirm, onCancel }) => {
  const frameRef = useRef(null)
  const imgRef = useRef(null)
  const dragRef = useRef(null)
  const [src, setSrc] = useState("")
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [natural, setNatural] = useState({ w: 0, h: 0 })
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setSrc(url)
    setZoom(1); setOffset({ x: 0, y: 0 }); setNatural({ w: 0, h: 0 }); setBox({ w: 0, h: 0 })
    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    const measure = () => setBox({ w: frame.clientWidth, h: frame.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(frame)
    return () => ro.disconnect()
  }, [aspect])

  const baseScale = natural.w && box.w ? Math.max(box.w / natural.w, box.h / natural.h) : 0
  const scale = baseScale * zoom
  const dispW = natural.w * scale
  const dispH = natural.h * scale

  const clampOffset = (x, y, w = dispW, h = dispH) => ({
    x: Math.min(0, Math.max(box.w - w, x)),
    y: Math.min(0, Math.max(box.h - h, y)),
  })

  useEffect(() => {
    if (natural.w && box.w) {
      const cx = box.w / 2, cy = box.h / 2
      const cover = Math.max(box.w / natural.w, box.h / natural.h)
      const s = cover * zoom
      const w = natural.w * s, h = natural.h * s
      setOffset((prev) => {
        const nx = cx - (cx - prev.x) * (s / (prev._s || cover))
        const ny = cy - (cy - prev.y) * (s / (prev._s || cover))
        return { ...clampOffset(nx, ny, w, h), _s: s }
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom, natural, box])

  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = { px: e.clientX, py: e.clientY, ox: offset.x, oy: offset.y }
  }
  const onPointerMove = (e) => {
    if (!dragRef.current) return
    const { px, py, ox, oy } = dragRef.current
    setOffset((prev) => ({ ...clampOffset(ox + e.clientX - px, oy + e.clientY - py), _s: prev._s }))
  }
  const endDrag = () => { dragRef.current = null }

  const applyCrop = () => {
    const img = imgRef.current
    if (!img || !scale) return
    const sx = -offset.x / scale, sy = -offset.y / scale
    const sw = box.w / scale, sh = box.h / scale
    const maxOut = 1600
    const outScale = Math.min(1, maxOut / sw)
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(sw * outScale))
    canvas.height = Math.max(1, Math.round(sh * outScale))
    canvas.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)
    const isPng = file.type === 'image/png'
    canvas.toBlob((blob) => {
      if (!blob) return
      const ext = isPng ? 'png' : 'jpg'
      const cleanName = `${file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9._-]/g, '-').slice(0, 40) || 'photo'}-crop.${ext}`
      onConfirm(new File([blob], cleanName, { type: isPng ? 'image/png' : 'image/jpeg' }))
    }, isPng ? 'image/png' : 'image/jpeg', 0.92)
  }

  if (!file) return null

  return (
    <div className='cropper-overlay' role='dialog' aria-modal='true' aria-label='Crop photo'>
      <div className='cropper-card'>
        <div className='cropper-head'>
          <p>Crop Photo</p>
          <span>Drag to position · slide to zoom</span>
        </div>

        <div
          ref={frameRef}
          className='cropper-frame'
          style={{ aspectRatio: `${aspect}` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          {src && (
            <img
              ref={imgRef}
              src={src}
              alt="Photo to crop"
              draggable={false}
              onLoad={(e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
              style={{ width: dispW || '100%', left: offset.x, top: offset.y }}
            />
          )}
        </div>

        <div className='cropper-controls'>
          <button type='button' className='cropper-zoom-btn' onClick={() => setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))} aria-label='Zoom out'>−</button>
          <input
            type='range'
            min='1' max='3' step='0.01'
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            aria-label='Zoom'
          />
          <button type='button' className='cropper-zoom-btn' onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))} aria-label='Zoom in'>+</button>
        </div>

        <div className='cropper-actions'>
          <button type='button' className='cropper-cancel' onClick={onCancel}>Cancel</button>
          <button type='button' className='cropper-apply' onClick={applyCrop}>Apply Crop</button>
        </div>
      </div>
    </div>
  )
}

ImageCropper.propTypes = {
    file: PropTypes.shape({ type: PropTypes.string, name: PropTypes.string }),
    aspect: PropTypes.number,
    onConfirm: PropTypes.func,
    onCancel: PropTypes.func,
};

export default ImageCropper
