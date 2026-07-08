import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { Plus, Edit2, Trash2, Users } from 'lucide-react'
import api from '../../services/api'
import Modal from '../../components/Common/Modal'
import StatusBadge from '../../components/Common/StatusBadge'
import { formatDate } from '../../utils/format'

const INIT = { name:'', email:'', password:'', role:'data_entry', status:'active' }

export default function UserManagement() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(INIT)
  const [saving, setSaving] = useState(false)

  const load = () => {
    api.get('/users').then(r => setUsers(r.data.data)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const open = (user = null) => {
    setEditing(user)
    setForm(user ? { ...user, password: '' } : INIT)
    setModal(true)
  }

  const save = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      if (editing) {
        await api.put(`/users/${editing.id}`, form)
        toast.success('User updated!')
      } else {
        await api.post('/users', form)
        toast.success('User created!')
      }
      setModal(false); load()
    } catch(err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const del = async (id) => {
    if (!confirm('Delete this user?')) return
    try {
      await api.delete(`/users/${id}`)
      toast.success('User deleted'); load()
    } catch(err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="page-header">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-primary-600"/>
          </div>
          <div>
            <h2 className="page-title">User Management</h2>
            <p className="text-gray-500 text-sm">{users.length} staff accounts</p>
          </div>
        </div>
        <button onClick={() => open()} className="btn-primary"><Plus size={16}/>Add User</button>
      </div>

      <div className="table-container bg-white">
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" className="text-center py-12"><div className="w-6 h-6 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"/></td></tr>
            ) : users.map(u => (
              <tr key={u.id}>
                <td className="font-medium">{u.name}</td>
                <td className="text-gray-500">{u.email}</td>
                <td><span className="badge bg-purple-100 text-purple-700 capitalize">{u.role?.replace('_',' ')}</span></td>
                <td><StatusBadge status={u.status}/></td>
                <td>{formatDate(u.created_at)}</td>
                <td>
                  <div className="flex gap-2">
                    <button onClick={() => open(u)} className="btn-secondary btn-sm"><Edit2 size={12}/></button>
                    <button onClick={() => del(u.id)} className="btn-danger btn-sm"><Trash2 size={12}/></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit User' : 'Add User'}>
        <form onSubmit={save} className="space-y-4">
          <div className="form-group">
            <label className="label">Name *</label>
            <input className="input" required value={form.name} onChange={e=>set('name',e.target.value)}/>
          </div>
          <div className="form-group">
            <label className="label">Email *</label>
            <input className="input" type="email" required value={form.email} onChange={e=>set('email',e.target.value)}/>
          </div>
          <div className="form-group">
            <label className="label">{editing ? 'New Password (leave blank to keep)' : 'Password *'}</label>
            <input className="input" type="password" required={!editing} value={form.password} onChange={e=>set('password',e.target.value)}/>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">Role</label>
              <select className="input" value={form.role} onChange={e=>set('role',e.target.value)}>
                {['super_admin','admin','manager','accountant','data_entry'].map(r=><option key={r} value={r}>{r.replace('_',' ')}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={e=>set('status',e.target.value)}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full justify-center">
            {saving ? 'Saving...' : editing ? 'Update User' : 'Create User'}
          </button>
        </form>
      </Modal>
    </div>
  )
}
