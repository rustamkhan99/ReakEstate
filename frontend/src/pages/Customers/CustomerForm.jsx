import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, Save } from 'lucide-react'
import { customerService } from '../../services/customer.service'

const INIT = {
  full_name:'', father_husband_name:'', cnic:'', dob:'',
  phone_primary:'', phone_alternate:'', email:'', address:'',
  city:'', nominee_name:'', nominee_cnic:'', nominee_relation:''
}

export default function CustomerForm() {
  const { id } = useParams()
  const isEdit = !!id
  const [form, setForm] = useState(INIT)
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(isEdit)
  const navigate = useNavigate()

  useEffect(() => {
    if (isEdit) {
      customerService.getById(id).then(r => {
        const d = r.data.data
        setForm({ ...INIT, ...d })
      }).finally(() => setFetchLoading(false))
    }
  }, [id])

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (isEdit) {
        await customerService.update(id, form)
        toast.success('Customer updated!')
        navigate(`/customers/${id}`)
      } else {
        const res = await customerService.create(form)
        toast.success('Customer added!')
        navigate(`/customers/${res.data.data.id}`)
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save')
    } finally { setLoading(false) }
  }

  if (fetchLoading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"/></div>

  const field = (key, label, type='text', placeholder='', required=false) => (
    <div className="form-group">
      <label className="label">{label}{required && ' *'}</label>
      <input className="input" type={type} required={required} placeholder={placeholder}
        value={form[key] || ''} onChange={e=>set(key,e.target.value)}/>
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/customers" className="btn-secondary btn-sm"><ArrowLeft size={14}/></Link>
        <h2 className="page-title">{isEdit ? 'Edit Customer' : 'Add Customer'}</h2>
      </div>
      <form onSubmit={handle} className="space-y-6">
        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-800">Personal Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {field('full_name','Full Name','text','Muhammad Ali',true)}
            {field('father_husband_name',"Father's / Husband's Name",'text',"Father's name")}
            <div className="form-group">
              <label className="label">CNIC * <span className="text-gray-400 font-normal text-xs">(XXXXX-XXXXXXX-X)</span></label>
              <input className="input" required pattern="\d{5}-\d{7}-\d" placeholder="35202-1234567-8"
                value={form.cnic} onChange={e=>set('cnic',e.target.value)}/>
            </div>
            {field('dob','Date of Birth','date')}
            {field('phone_primary','Phone (Primary)','tel','0300-1234567',true)}
            {field('phone_alternate','Phone (Alternate)','tel','0321-7654321')}
            {field('email','Email','email','email@example.com')}
            {field('city','City')}
          </div>
          <div className="form-group">
            <label className="label">Permanent Address</label>
            <textarea className="input min-h-[72px] resize-none" value={form.address||''} onChange={e=>set('address',e.target.value)} placeholder="House #5, Street 3, DHA"/>
          </div>
        </div>

        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-800">Nominee Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {field('nominee_name','Nominee Name')}
            {field('nominee_cnic','Nominee CNIC')}
            {field('nominee_relation','Relation','text','Son / Wife / Brother')}
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn-primary">
            <Save size={16}/>{loading?'Saving...':'Save Customer'}
          </button>
          <Link to="/customers" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
