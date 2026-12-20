import { useEffect, useState } from 'react';
import api from '../services/api';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  const fetchBookings = async () => {
    try {
      const { data } = await api.get('/bookings/my');
      setBookings(data);
    } catch {
      setError('Bookings load nahi hui');
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Booking cancel karni hai?')) return;
    try {
      await api.put(`/bookings/${id}/cancel`);
      fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Cancel failed');
    }
  };

  const fmt = (d) => new Date(d).toLocaleDateString('en-IN');

  return (
    <div>
      <h1>My Bookings</h1>
      {error && <p className="error">{error}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Room</th><th>Type</th><th>Check-in</th><th>Check-out</th>
              <th>Total</th><th>Status</th><th>Action</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b._id}>
                <td>{b.room?.roomNumber || '-'}</td>
                <td>{b.room?.roomType || '-'}</td>
                <td>{fmt(b.checkIn)}</td>
                <td>{fmt(b.checkOut)}</td>
                <td>₹{b.totalPrice}</td>
                <td><span className={`badge ${b.status}`}>{b.status.replace('_', ' ')}</span></td>
                <td>
                  {b.status === 'confirmed' && (
                    <button className="danger" onClick={() => handleCancel(b._id)}>Cancel</button>
                  )}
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