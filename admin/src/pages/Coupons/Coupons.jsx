import { useEffect, useState } from 'react';
import './Coupons.css'
import axios from 'axios'
import { toast } from 'react-toastify'
import { url } from '../../assets/assets'

const blankForm = {
  code: '', description: '', discountType: 'percentage', discountValue: '',
  minOrderAmount: '', maxDiscountAmount: '', firstOrderOnly: false,
  isActive: true, startsAt: '', expiresAt: '', maxTotalUsage: '', perUserLimit: '1',
}

const Coupons = () => {
  const [coupons, setCoupons] = useState([])
  const [form, setForm] = useState(blankForm)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)

  const fetchCoupons = async () => {
    try {
      const r = await axios.get(`${url}/api/coupon/admin/list`)
      if (r.data.success) setCoupons(r.data.data)
      else toast.error(r.data.message || 'Error')
    } catch { toast.error('Could not load coupons') }
  }

  useEffect(() => { fetchCoupons() }, [])

  const onChange = (e) => {
    const { name, type, checked, value } = e.target
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  const resetForm = () => { setForm(blankForm); setEditingId(null) }

  const onSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...form,
        discountValue: Number(form.discountValue) || 0,
        minOrderAmount: Number(form.minOrderAmount) || 0,
        maxDiscountAmount: Number(form.maxDiscountAmount) || 0,
        maxTotalUsage: Number(form.maxTotalUsage) || 0,
        perUserLimit: Number(form.perUserLimit) || 0,
        startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : undefined,
        expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : undefined,
      }
      const r = editingId
        ? await axios.put(`${url}/api/coupon/admin/${editingId}`, payload)
        : await axios.post(`${url}/api/coupon/admin/create`, payload)
      if (r.data.success) {
        toast.success(r.data.message || 'Saved')
        resetForm()
        fetchCoupons()
      } else toast.error(r.data.message || 'Could not save coupon')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save coupon')
    } finally { setSaving(false) }
  }

  const onEdit = (c) => {
    setEditingId(c._id)
    setForm({
      code: c.code, description: c.description || '', discountType: c.discountType,
      discountValue: c.discountValue ?? '', minOrderAmount: c.minOrderAmount ?? '',
      maxDiscountAmount: c.maxDiscountAmount ?? '', firstOrderOnly: !!c.firstOrderOnly,
      isActive: c.isActive !== false,
      startsAt: c.startsAt ? new Date(c.startsAt).toISOString().slice(0, 10) : '',
      expiresAt: c.expiresAt ? new Date(c.expiresAt).toISOString().slice(0, 10) : '',
      maxTotalUsage: c.maxTotalUsage ?? '', perUserLimit: c.perUserLimit ?? '1',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const onDelete = async (id) => {
    const r = await axios.delete(`${url}/api/coupon/admin/${id}`)
    if (r.data.success) { toast.success(r.data.message); fetchCoupons() }
    else toast.error(r.data.message || 'Error')
  }

  const describe = (c) =>
    c.discountType === 'free_delivery' ? 'Free delivery'
    : c.discountType === 'percentage' ? `${c.discountValue}% off${c.maxDiscountAmount ? ` up to ₹${c.maxDiscountAmount}` : ''}`
    : `₹${c.discountValue} off`

  return (
    <div className='add flex-col coupons-page'>
      <p className='coupons-title'>{editingId ? 'Edit Coupon' : 'Create Coupon'}</p>
      <form className='coupon-form' onSubmit={onSubmit}>
        <div className='coupon-form-row'>
          <label>Code<input name='code' value={form.code} onChange={onChange} placeholder='WELCOME10' required disabled={!!editingId} /></label>
          <label>Discount type
            <select name='discountType' value={form.discountType} onChange={onChange}>
              <option value='percentage'>Percentage %</option>
              <option value='fixed'>Fixed ₹ off</option>
              <option value='free_delivery'>Free delivery</option>
            </select>
          </label>
          <label>Value<input name='discountValue' type='number' min='0' value={form.discountValue} onChange={onChange} required={form.discountType !== 'free_delivery'} placeholder='10' /></label>
        </div>
        <div className='coupon-form-row'>
          <label>Min order ₹<input name='minOrderAmount' type='number' min='0' value={form.minOrderAmount} onChange={onChange} placeholder='199' /></label>
          <label>Max discount ₹ (0 = no cap)<input name='maxDiscountAmount' type='number' min='0' value={form.maxDiscountAmount} onChange={onChange} placeholder='50' /></label>
          <label>Description<input name='description' value={form.description} onChange={onChange} placeholder='10% off your order' /></label>
        </div>
        <div className='coupon-form-row'>
          <label>Starts<input name='startsAt' type='date' value={form.startsAt} onChange={onChange} /></label>
          <label>Expires<input name='expiresAt' type='date' value={form.expiresAt} onChange={onChange} required /></label>
          <label>Max total uses (0 = ∞)<input name='maxTotalUsage' type='number' min='0' value={form.maxTotalUsage} onChange={onChange} placeholder='0' /></label>
          <label>Per customer (0 = ∞)<input name='perUserLimit' type='number' min='0' value={form.perUserLimit} onChange={onChange} /></label>
        </div>
        <div className='coupon-form-checks'>
          <label><input type='checkbox' name='firstOrderOnly' checked={form.firstOrderOnly} onChange={onChange} /> First order only</label>
          <label><input type='checkbox' name='isActive' checked={form.isActive} onChange={onChange} /> Active</label>
        </div>
        <div className='coupon-form-actions'>
          <button type='submit' className='coupon-save-btn' disabled={saving}>{saving ? 'Saving…' : editingId ? 'Update Coupon' : 'Create Coupon'}</button>
          {editingId && <button type='button' className='coupon-cancel-btn' onClick={resetForm}>Cancel edit</button>}
        </div>
      </form>

      <p className='coupons-title'>All Coupons ({coupons.length})</p>
      {coupons.length === 0 ? (
        <p className='coupons-empty'>No coupons yet — create your first one above.</p>
      ) : (
        <div className='coupon-admin-list'>
          {coupons.map((c) => (
            <article key={c._id} className={`coupon-admin-card ${c.isActive ? '' : 'is-inactive'}`}>
              <div className='coupon-admin-main'>
                <p className='coupon-admin-code'>{c.code}</p>
                <p className='coupon-admin-desc'>{describe(c)}{c.description ? ` · ${c.description}` : ''}</p>
                <p className='coupon-admin-meta'>
                  Min ₹{c.minOrderAmount} · Expires {new Date(c.expiresAt).toLocaleDateString('en-IN')}
                  {c.firstOrderOnly ? ' · First order only' : ''}
                </p>
              </div>
              <div className='coupon-admin-side'>
                <span className='coupon-admin-usage'>Used {c.usageCount || 0}×</span>
                <span className={`coupon-admin-status ${c.isActive ? 'is-on' : 'is-off'}`}>{c.isActive ? 'Active' : 'Inactive'}</span>
                <div className='coupon-admin-actions'>
                  <button type='button' onClick={() => onEdit(c)}>Edit</button>
                  <button type='button' className='coupon-delete-btn' onClick={() => onDelete(c._id)}>Delete</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default Coupons
