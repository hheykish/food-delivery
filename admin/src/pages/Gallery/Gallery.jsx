import { useEffect, useState } from 'react';
import './Gallery.css'
import { url } from '../../assets/assets'
import axios from 'axios'
import { toast } from 'react-toastify'
import ImageCropper from '../../components/ImageCropper/ImageCropper'

const Gallery = () => {
  const [photos, setPhotos] = useState([])
  const [readyFiles, setReadyFiles] = useState([])
  const [cropQueue, setCropQueue] = useState([])
  const [uploading, setUploading] = useState(false)
  const [banner, setBanner] = useState("")
  const [bannerUploading, setBannerUploading] = useState(false)

  const fetchBanner = async () => {
    try {
      const r = await axios.get(`${url}/api/settings/banner`)
      if (r.data.success) setBanner(r.data.data.image || "")
    } catch { /* preview is optional */ }
  }

  const [bannerCrop, setBannerCrop] = useState(null)

  const uploadBanner = async (file) => {
    setBannerUploading(true)
    try {
      const formData = new FormData()
      formData.append("image", file)
      const r = await axios.post(`${url}/api/settings/banner`, formData)
      if (r.data.success) {
        setBanner(r.data.data.image)
        toast.success("Banner updated — live on the storefront now")
      } else toast.error(r.data.message || "Banner update failed")
    } catch { toast.error("Banner update failed. Please try again.") }
    finally {
      setBannerUploading(false)
    }
  }

  const fetchPhotos = async () => {
    try {
      const r = await axios.get(`${url}/api/gallery/list`)
      if (r.data.success) setPhotos(r.data.data)
      else toast.error("Error")
    } catch { toast.error("Couldn't load gallery photos") }
  }

  useEffect(() => { fetchPhotos(); fetchBanner() }, [])

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!readyFiles.length) return
    setUploading(true)
    try {
      for (const file of readyFiles) {
        const formData = new FormData()
        formData.append("image", file)
        const r = await axios.post(`${url}/api/gallery/add`, formData)
        if (!r.data.success) throw new Error(r.data.message || "Upload failed")
      }
      toast.success(readyFiles.length > 1 ? `${readyFiles.length} photos added to Gallery` : "Photo added to Gallery")
      setReadyFiles([])
      await fetchPhotos()
    } catch {
      toast.error("Upload failed. Please try again.")
    } finally {
      setUploading(false)
    }
  }

  const onCropConfirm = (f) => {
    setReadyFiles((prev) => [...prev, f])
    setCropQueue((q) => q.slice(1))
  }
  const onCropCancel = () => setCropQueue((q) => q.slice(1))

  const removePhoto = async (id) => {
    const r = await axios.post(`${url}/api/gallery/remove`, { id })
    if (r.data.success) { toast.success(r.data.message); fetchPhotos() }
    else toast.error("Error")
  }

  return (
    <div className='add flex-col admin-gallery'>
      <p className='admin-gallery-title'>Gallery Photos</p>
      <p className='admin-gallery-sub'>Choose photos, crop each one, then add — they appear instantly in the storefront Gallery.</p>

      <div className='banner-row'>
        {banner
          ? <img className='banner-thumb' src={`${url}/images/` + banner} alt="Current storefront banner" />
          : <span className='banner-thumb banner-thumb-empty'>Default</span>}
        <div className='banner-text'>
          <p className='banner-label'>Storefront Banner</p>
          <p className='banner-sub'>The big hero image on the home page.</p>
        </div>
        <label className='banner-change-btn' htmlFor="banner-image">
          {bannerUploading ? "Updating…" : "Change Banner Image"}
        </label>
        <input onChange={(e) => { setBannerCrop(e.target.files[0] || null); e.target.value = "" }} type="file" id="banner-image" accept="image/*" hidden disabled={bannerUploading} />
      </div>

      <form onSubmit={onSubmit} className='admin-gallery-form'>
        <label className='admin-gallery-drop' htmlFor="gallery-image">
          {readyFiles.length
            ? `${readyFiles.length} photo${readyFiles.length > 1 ? 's' : ''} ready to add`
            : "Choose photo(s) to add"}
        </label>
        <input
          onChange={(e) => { setCropQueue([...e.target.files]); e.target.value = "" }}
          type="file"
          id="gallery-image"
          accept="image/*"
          multiple
          hidden
        />
        <button type='submit' className='gallery-add-btn' disabled={uploading || !readyFiles.length}>
          {uploading ? "Adding…" : "Add Photos to Gallery"}
        </button>
      </form>

      {photos.length === 0 ? (
        <p className='admin-gallery-empty'>No gallery photos yet — add your first one above.</p>
      ) : (
        <div className='admin-gallery-grid'>
          {photos.map((photo) => (
            <figure key={photo._id} className='admin-gallery-item'>
              <img src={`${url}/images/` + photo.image} alt="Gallery" loading="lazy" />
              <button
                type='button'
                className='admin-gallery-remove'
                onClick={() => removePhoto(photo._id)}
                aria-label="Remove photo"
                title="Remove photo"
              >×</button>
            </figure>
          ))}
        </div>
      )}

      {cropQueue.length > 0 && (
        <ImageCropper
          file={cropQueue[0]}
          aspect={4 / 3}
          onConfirm={onCropConfirm}
          onCancel={onCropCancel}
        />
      )}
      {bannerCrop && (
        <ImageCropper
          file={bannerCrop}
          aspect={2 / 1}
          onConfirm={(f) => { setBannerCrop(null); uploadBanner(f) }}
          onCancel={() => setBannerCrop(null)}
        />
      )}
    </div>
  )
}

export default Gallery
