import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { Save, Building2 } from 'lucide-react'
import { companyService } from '../../services/company.service'

export default function CompanyProfile() {
  const [form, setForm] = useState({
    name:'', registration_number:'', ntn:'', strn:'', address:'',
    city:'', province:'', country:'Pakistan', phone:'', phone_alternate:'',
    email:'', website:'', tagline:''
  })
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)

  useEffect(() => {
    companyService.get().then(r => {
      if (r.data.data && Object.keys(r.data.data).length > 0) {
        setForm(p => ({ ...p, ...r.data.data }))
      }
    }).finally(() => setFetching(false))
  }, [])

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await companyService.save(form)
      toast.success('Company profile saved!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save')
    } finally { setLoading(false) }
  }

  if (fetching) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"/></div>

  const field = (key, label, type='text', placeholder='') => (
    <div className="form-group">
      <label className="label">{label}</label>
      <input className="input" type={type} placeholder={placeholder} value={form[key]||''} onChange={e=>set(key,e.target.value)}/>
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <Building2 className="w-5 h-5 text-primary-600"/>
        </div>
        <div>
          <h2 className="page-title">Company Profile</h2>
          <p className="text-gray-500 text-sm">This info appears on all generated documents</p>
        </div>
      </div>

      <form onSubmit={handle} className="space-y-5">
        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-800">Company Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">{field('name','Company Name *','text','ABC Real Estate')}</div>
            {field('registration_number','Registration Number')}
            {field('ntn','NTN (National Tax Number)')}
            {field('strn','STRN (Sales Tax Reg. Number)')}
            {field('tagline','Tagline / Slogan')}
          </div>
        </div>

        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-800">Contact Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {field('phone','Phone (Primary)','tel','0300-1234567')}
            {field('phone_alternate','Phone (Alternate)','tel')}
            {field('email','Email','email','info@company.com')}
            {field('website','Website','url','https://company.com')}
          </div>
        </div>

        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-800">Address</h3>
          <div className="form-group">
            <label className="label">Office Address</label>
            <textarea className="input min-h-[80px] resize-none" value={form.address||''} onChange={e=>set('address',e.target.value)} placeholder="Office #5, Business Centre, Lahore"/>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {field('city','City')}
            {field('province','Province')}
            {field('country','Country')}
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary btn-lg">
          <Save size={16}/>{loading ? 'Saving...' : 'Save Company Profile'}
        </button>
      </form>
    </div>
  )
}
