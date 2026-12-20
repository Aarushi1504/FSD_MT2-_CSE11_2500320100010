import { useEffect, useState } from 'react';
import api from '../services/api';
import RoomCard from '../components/RoomCard';
import RoomForm from '../components/RoomForm';
import { useAuth } from '../context/AuthContext';

export default function Rooms() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [rooms, setRooms] = useState([]);
  const [editingRoom, setEditingRoom] = useState(null);
  const [error, setError] = useState('');

  const fetchRooms = async () => {
    try {
      const { data } = await api.get('/rooms');
      setRooms(data);
    } catch {
      setError('Rooms load nahi ho paye. Backend chal raha hai?');
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleSubmit = async (roomData) => {
    try {
      setError('');
      if (editingRoom) {
        await api.put(`/rooms/${editingRoom._id}`, roomData);
        setEditingRoom(null);
      } else {
        await api.post('/rooms', roomData);
      }
      fetchRooms();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Is room ko delete karna hai?')) return;
    try {
      await api.delete(`/rooms/${id}`);
      fetchRooms();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <h1>Rooms</h1>
      {error && <p className="error">{error}</p>}

      {isAdmin && (
        <RoomForm
          onSubmit={handleSubmit}
          editingRoom={editingRoom}
          onCancel={() => setEditingRoom(null)}
        />
      )}

      <div className="grid">
        {rooms.map((room) => (
          <RoomCard
            key={room._id}
            room={room}
            onEdit={isAdmin ? setEditingRoom : undefined}
            onDelete={isAdmin ? handleDelete : undefined}
          />
        ))}
        {rooms.length === 0 && <p>Abhi koi room nahi hai.</p>}
      </div>
    </div>
  );
}