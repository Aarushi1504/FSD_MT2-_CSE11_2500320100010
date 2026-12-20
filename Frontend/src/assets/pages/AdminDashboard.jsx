import { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const [s, b] = await Promise.all([api.get('/dashboard'), api.get('/bookings')]);
      setStats(s.data);
      setBookings(b.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Data load nahi hua');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const doAction = async (id, action) => {
    try {
      setError('');
      await api.put(`/bookings/${id}/${action}`);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    }
  };

  const fmt = (d) => new Date(d).toLocaleDateString('en-IN');

  return (
    <div>
      <h1>Admin Dashboard</h1>
      {error && <p className="error">{error}</p>}

      {stats && (
        <div className="stats">
          <div className="stat"><h2>{stats.totalRooms}</h2><p>Total Rooms</p></div>
          <div className="stat"><h2>{stats.available}</h2><p>Available</p></div>
          <div className="stat"><h2>{stats.occupied}</h2><p>Occupied</p></div>
          <div className="stat"><h2>{stats.maintenance}</h2><p>Maintenance</p></div>
          <div className="stat"><h2>{stats.occupancyRate}%</h2><p>Occupancy</p></div>
          <div className="stat"><h2>{stats.totalBookings}</h2><p>Bookings</p></div>
          <div className="stat"><h2>{stats.totalUsers}</h2><p>Users</p></div>
          <div className="stat"><h2>₹{stats.totalRevenue}</h2><p>Revenue</p></div>
        </div>
      )}

      <h2 style={{ margin: '24px 0 12px' }}>All Bookings</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Guest</th><th>Room</th><th>Check-in</th><th>Check-out</th>
              <th>Total</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b._id}>
                <td>{b.user?.name || '-'}<br /><small>{b.user?.email}</small></td>
                <td>{b.room?.roomNumber || '-'}</td>
                <td>{fmt(b.checkIn)}</td>
                <td>{fmt(b.checkOut)}</td>
                <td>₹{b.totalPrice}</td>
                <td><span className={`badge ${b.status}`}>{b.status.replace('_', ' ')}</span></td>
                <td>
                  <div className="actions">
                    {b.status === 'confirmed' && (
                      <>
                        <button onClick={() => doAction(b._id, 'checkin')}>Check-in</button>
                        <button className="danger" onClick={() => doAction(b._id, 'cancel')}>Cancel</button>
                      </>
                    )}
                    {b.status === 'checked_in' && (
                      <button onClick={() => doAction(b._id, 'checkout')}>Check-out</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {bookings.length === 0 && <p>Abhi koi booking nahi hai.</p>}
      </div>
    </div>
  );
}