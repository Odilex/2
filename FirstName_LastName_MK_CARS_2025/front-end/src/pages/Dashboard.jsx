import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, UserPlus, LogOut, LayoutDashboard, Search, Filter, Edit, Trash2, X, Check } from 'lucide-react';
import api from '../api';

const Dashboard = ({ user, onLogout }) => {
  const [employees, setEmployees] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const [form, setForm] = useState({
    FirstName: '', LastName: '', Gender: 'Male', DateOfBirth: '',
    Email: '', PhoneNumber: '', Position: '', PostID: '',
    HireDate: '', Salary: '', Status: 'Active', Department: '', Address: ''
  });

  useEffect(() => {
    getData();
    getPosts();
  }, []);

  const getData = async () => {
    try {
      const res = await api.get('/employees');
      setEmployees(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getPosts = async () => {
    try {
      const res = await api.get('/posts');
      setPosts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const doLogout = async () => {
    try {
      await api.post('/auth/logout');
      onLogout();
      navigate('/login');
    } catch (err) {
      console.error(err);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editItem) {
        await api.put(`/employees/${editItem.EmployeeID}`, form);
      } else {
        await api.post('/employees', form);
      }
      getData();
      close();
    } catch (err) {
      console.error(err);
    }
  };

  const del = async (id) => {
    if (confirm('Delete this employee?')) {
      try {
        await api.delete(`/employees/${id}`);
        getData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const open = (item = null) => {
    if (item) {
      setEditItem(item);
      const dob = item.DateOfBirth ? item.DateOfBirth.split('T')[0] : '';
      const hire = item.HireDate ? item.HireDate.split('T')[0] : '';
      setForm({ ...item, DateOfBirth: dob, HireDate: hire });
    } else {
      setEditItem(null);
      setForm({
        FirstName: '', LastName: '', Gender: 'Male', DateOfBirth: '',
        Email: '', PhoneNumber: '', Position: '', PostID: '',
        HireDate: '', Salary: '', Status: 'Active', Department: '', Address: ''
      });
    }
    setModal(true);
  };

  const close = () => {
    setModal(false);
    setEditItem(null);
  };

  const list = employees.filter(e => 
    `${e.FirstName} ${e.LastName} ${e.Position} ${e.Department}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-slate-900">
      <aside className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col">
        <div className="p-6">
          <div className="flex items-center space-x-3 text-blue-500 mb-8">
            <LayoutDashboard className="h-6 w-6" />
            <span className="text-lg font-bold">MK CARS</span>
          </div>
          
          <nav>
            <button className="flex items-center space-x-3 px-4 py-2 w-full rounded bg-blue-600 text-white">
              <Users className="h-4 w-4" />
              <span>Employees</span>
            </button>
          </nav>
        </div>
        
        <div className="mt-auto p-6 border-t border-slate-700">
          <p className="text-sm text-white mb-2">{user.username}</p>
          <button onClick={doLogout} className="text-xs text-slate-400 hover:text-white flex items-center space-x-1">
            <LogOut className="h-3 w-3" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-white">Employees</h1>
          <button onClick={() => open()} className="bg-blue-600 text-white px-4 py-2 rounded flex items-center space-x-2">
            <UserPlus className="h-4 w-4" />
            <span>Add New</span>
          </button>
        </header>

        <div className="mb-6">
          <input 
            type="text" 
            placeholder="Search..."
            className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="bg-slate-800 rounded border border-slate-700 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-700 text-slate-300 text-xs">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Position</th>
                <th className="p-4">Department</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-700">
              {list.map((e) => (
                <tr key={e.EmployeeID} className="text-slate-300">
                  <td className="p-4 font-medium text-white">{e.FirstName} {e.LastName}</td>
                  <td className="p-4">{e.Position}</td>
                  <td className="p-4">{e.Department}</td>
                  <td className="p-4">{e.Status}</td>
                  <td className="p-4 text-right">
                    <button onClick={() => open(e)} className="mr-2 text-blue-400"><Edit className="h-4 w-4" /></button>
                    <button onClick={() => del(e.EmployeeID)} className="text-red-400"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-lg w-full max-w-2xl p-6">
            <div className="flex justify-between mb-4">
              <h2 className="text-lg font-bold text-white">{editItem ? 'Edit' : 'New'} Employee</h2>
              <button onClick={close}><X /></button>
            </div>
            
            <form onSubmit={save} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input placeholder="First Name" required className="bg-slate-900 p-2 rounded" value={form.FirstName} onChange={a => setForm({...form, FirstName: a.target.value})} />
                <input placeholder="Last Name" required className="bg-slate-900 p-2 rounded" value={form.LastName} onChange={a => setForm({...form, LastName: a.target.value})} />
                <select className="bg-slate-900 p-2 rounded" value={form.Gender} onChange={a => setForm({...form, Gender: a.target.value})}>
                  <option>Male</option><option>Female</option>
                </select>
                <input type="date" className="bg-slate-900 p-2 rounded" value={form.DateOfBirth} onChange={a => setForm({...form, DateOfBirth: a.target.value})} />
                <input placeholder="Email" type="email" className="bg-slate-900 p-2 rounded" value={form.Email} onChange={a => setForm({...form, Email: a.target.value})} />
                <input placeholder="Phone" className="bg-slate-900 p-2 rounded" value={form.PhoneNumber} onChange={a => setForm({...form, PhoneNumber: a.target.value})} />
                <input placeholder="Position" className="bg-slate-900 p-2 rounded" value={form.Position} onChange={a => setForm({...form, Position: a.target.value})} />
                <select className="bg-slate-900 p-2 rounded" value={form.PostID} onChange={a => setForm({...form, PostID: a.target.value})}>
                  <option value="">Post</option>
                  {posts.map(p => <option key={p.PostID} value={p.PostID}>{p.PostName}</option>)}
                </select>
                <input placeholder="Department" className="bg-slate-900 p-2 rounded" value={form.Department} onChange={a => setForm({...form, Department: a.target.value})} />
                <input placeholder="Salary" type="number" className="bg-slate-900 p-2 rounded" value={form.Salary} onChange={a => setForm({...form, Salary: a.target.value})} />
              </div>
              <div className="flex justify-end space-x-2">
                <button type="button" onClick={close} className="px-4 py-2">Cancel</button>
                <button className="bg-blue-600 px-4 py-2 rounded text-white font-bold">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
