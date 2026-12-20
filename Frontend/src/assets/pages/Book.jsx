import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import RoomCard from '../components/RoomCard';
import { useAuth } from '../context/AuthContext';

const today = new Date().toISOString().split('T')[0];

export default function Book() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [search, setSearch] = useState({ checkIn: '', checkOut: '', roomType: '' });
  const [rooms, setRooms] = useState([]);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => setSearch({ ...search, [e.target.name]: e.target.value });

  const runSearch = async () => {
    const params = { checkIn: search.checkIn, checkOut: search.checkOut };
    if (search.roomType) params.roomType = search.roomType;
    const { data } = await api.get('/bookings/available', { params });
    setRooms(data);
    setSearched(true);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await runSearch();
    } catch (err) {
      setError(err.response?.data?.message || 'Search failed');
    }
  };

  const handleBook = async (room) => {
    if (!user) return navigate('/login');
    if (!window.confirm(`Room ${room.roomNumber} book karna hai?`)) return;

    try {
      setError('');
      const { data } = await api.post('/bookings', {
        roomId: room._id,
        checkIn: search.checkIn,
        checkOut: search.checkOut,
      });
      setSuccess(`Booking confirmed! Total: ₹${data.totalPrice}`);
      await runSearch();
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    }
  };

  return (
    <div>
      <h1>Book a Room</h1>

      <form className="form" onSubmit={handleSearch}>
        <label>
          Check-in
          <input type="date" name="checkIn" min={today} value={search.checkIn} onChange={handleChange} required />
        </label>
        <label>
          Check-out
          <input type="date" name="checkOut" min={search.checkIn || today} value={search.checkOut} onChange={handleChange} required />
        </label>
        <label>
          Room type
          <select name="roomType" value={search.roomType} onChange={handleChange}>
            <option value="">All</option>
            <option>Single</option>
            <option>Double</option>
            <option>Suite</option>
            <option>Deluxe</option>
          </select>
        </label>
        <div className="actions">
          <button type="submit">Search Rooms</button>
        </div>
      </form>

      {error && <p className="error">{error}</p>}
      {success && <p className="success">{success}</p>}

      <div className="grid">
        {rooms.map((room) => (
          <RoomCard key={room._id} room={room} onBook={handleBook} />
        ))}
      </div>
      {searched && rooms.length === 0 && <p>In dates me koi room available nahi hai.</p>}
    </div>
  );
}