import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { classroomAPI, departmentAPI } from '../api';
import '../styles/main.css';

function Admin({ user }) {
  const [departments, setDepartments] = useState([]);
  const [classrooms, setClassrooms] = useState([]);

  // New entry states
  const [newDept, setNewDept] = useState({ name: '', code: '' });
  const [newClass, setNewClass] = useState({ name: '', building: '', capacity: '', departmentId: '' });

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [isVerified, setIsVerified] = useState(false);
  const [adminPass, setAdminPass] = useState('');

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
  }, []);

  const handleVerify = (e) => {
    e.preventDefault();
    if (adminPass === 'admin3392') {
      setIsVerified(true);
      fetchData();
    } else {
      alert('Incorrect Admin Code');
    }
  };

  if (!isVerified) {
    return (
      <div className="admin-login-section">
        <h2>Admin Authentication</h2>
        <p>Accessing the management dashboard requires an admin key.</p>
        <form onSubmit={handleVerify}>
          <div className="form-group">
            <label>Admin Access Code</label>
            <input 
              type="password" 
              placeholder="Enter Code" 
              value={adminPass}
              onChange={(e) => setAdminPass(e.target.value)}
              className="dept-select"
            />
          </div>
          <button type="submit" className="form-btn">Verify & Enter</button>
        </form>
      </div>
    );
  }

  const fetchData = async () => {
    setLoading(true);
    try {
      const [deptRes, classRes] = await Promise.all([
        departmentAPI.list(),
        classroomAPI.list(),
      ]);
      setDepartments(deptRes.data);
      setClassrooms(classRes.data);
    } catch (err) {
      alert('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  // --- Department Actions ---
  const handleAddDept = async () => {
    if (!newDept.name || !newDept.code) return;
    try {
      const res = await departmentAPI.create(newDept);
      setDepartments([...departments, res.data]);
      setNewDept({ name: '', code: '' });
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add department');
    }
  };

  const handleRemoveDept = async id => {
    if (!window.confirm('Remove this department?')) return;
    try {
      await departmentAPI.delete(id);
      setDepartments(departments.filter(d => d._id !== id));
    } catch (err) {
      alert('Failed to remove department');
    }
  };

  // --- Classroom Actions ---
  const handleAddClass = async () => {
    if (!newClass.name || !newClass.building || !newClass.capacity || !newClass.departmentId) {
      alert('Please fill all classroom fields');
      return;
    }
    try {
      const res = await classroomAPI.create(newClass);
      setClassrooms([...classrooms, res.data]);
      setNewClass({ name: '', building: '', capacity: '', departmentId: '' });
    } catch (err) {
      alert('Failed to add classroom');
    }
  };

  const handleRemoveClass = async id => {
    if (!window.confirm('Remove this classroom?')) return;
    try {
      await classroomAPI.delete(id);
      setClassrooms(classrooms.filter(c => c._id !== id));
    } catch (err) {
      alert('Failed to remove classroom');
    }
  };

  return (
    <div className="admin-dashboard-section full-width">
      <h2>Admin Dashboard</h2>

      <div className="admin-grid">
        {/* Department Management */}
        <section className="admin-card">
          <h3>Manage Departments</h3>
          <div className="admin-controls-inline">
            <input
              type="text"
              placeholder="Dept Name"
              value={newDept.name}
              onChange={e => setNewDept({ ...newDept, name: e.target.value })}
            />
            <input
              type="text"
              placeholder="Code (e.g. CE)"
              value={newDept.code}
              onChange={e => setNewDept({ ...newDept, code: e.target.value.toUpperCase() })}
            />
            <button className="form-btn" onClick={handleAddDept}>Add</button>
          </div>
          <table className="admin-table mini">
            <thead>
              <tr><th>Code</th><th>Name</th><th>Action</th></tr>
            </thead>
            <tbody>
              {departments.map(d => (
                <tr key={d._id}>
                  <td>{d.code}</td>
                  <td>{d.name}</td>
                  <td><button className="table-btn-danger" onClick={() => handleRemoveDept(d._id)}>×</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Classroom Management */}
        <section className="admin-card">
          <h3>Manage Classrooms</h3>
          <div className="admin-controls-grid">
            <input
              type="text"
              placeholder="Room Name"
              value={newClass.name}
              onChange={e => setNewClass({ ...newClass, name: e.target.value })}
            />
            <input
              type="text"
              placeholder="Building"
              value={newClass.building}
              onChange={e => setNewClass({ ...newClass, building: e.target.value })}
            />
            <input
              type="number"
              placeholder="Capacity"
              value={newClass.capacity}
              onChange={e => setNewClass({ ...newClass, capacity: e.target.value })}
            />
            <select
              value={newClass.departmentId}
              onChange={e => setNewClass({ ...newClass, departmentId: e.target.value })}
            >
              <option value="">Select Department</option>
              {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
            <button className="form-btn full-span" onClick={handleAddClass}>Add Classroom</button>
          </div>
          <table className="admin-table">
            <thead>
              <tr><th>Room</th><th>Building</th><th>Cap</th><th>Dept</th><th>Action</th></tr>
            </thead>
            <tbody>
              {classrooms.map(c => (
                <tr key={c._id}>
                  <td>{c.name}</td>
                  <td>{c.building}</td>
                  <td>{c.capacity}</td>
                  <td>{c.departmentId?.code || 'N/A'}</td>
                  <td><button className="table-btn-danger" onClick={() => handleRemoveClass(c._id)}>×</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

export default Admin;
