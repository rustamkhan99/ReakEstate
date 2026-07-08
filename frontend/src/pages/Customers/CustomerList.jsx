import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, User } from 'lucide-react'
import { customerService } from '../../services/customer.service'
import { formatDate } from '../../utils/format'

export default function CustomerList() {
  const [customers, setCustomers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const load = (s = '') => {
    setLoading(true)
    customerService.getAll(s).then(r => setCustomers(r.data.data)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    load(search)
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Customers</h2>
          <p className="text-gray-500 text-sm mt-1">{customers.length} registered</p>
        </div>
        <Link to="/customers/new" className="btn-primary"><Plus size={16}/>Add Customer</Link>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"/>
          <input className="input pl-9" placeholder="Search by name, CNIC, phone..." value={search} onChange={e=>setSearch(e.target.value)}/>
        </div>
        <button type="submit" className="btn-primary">Search</button>
        {search && <button type="button" onClick={() => { setSearch(''); load('') }} className="btn-secondary">Clear</button>}
      </form>

      <div className="table-container bg-white">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th><th>CNIC</th><th>Phone</th><th>City</th><th>Joined</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" className="text-center py-12"><div className="w-6 h-6 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"/></td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan="6" className="text-center py-12 text-gray-400">No customers found</td></tr>
            ) : customers.map(c => (
              <tr key={c.id}>
                <td>
                  <div className="flex items-center gap-3">
                    {c.photo
                      ? <img src={c.photo} className="w-8 h-8 rounded-full object-cover" alt=""/>
                      : <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-400"><User size={14}/></div>
                    }
                    <div>
                      <div className="font-medium text-gray-900">{c.full_name}</div>
                      <div className="text-xs text-gray-400">{c.father_husband_name || '—'}</div>
                    </div>
                  </div>
                </td>
                <td className="font-mono text-sm">{c.cnic}</td>
                <td>{c.phone_primary}</td>
                <td>{c.city || '—'}</td>
                <td>{formatDate(c.created_at)}</td>
                <td>
                  <Link to={`/customers/${c.id}`} className="btn-secondary btn-sm">View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
