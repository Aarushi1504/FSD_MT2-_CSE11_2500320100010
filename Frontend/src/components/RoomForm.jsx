import { useState, useEffect } from 'react';

const empty = {
  roomNumber: '',
  roomType: 'Single',
  pricePerNight: '',
  capacity: '',
  status: 'available',
  amenities: '',
};

export default function RoomForm({ onSubmit, editingRoom, onCancel }) {
  const [form, setForm] = useState(empty);

  useEffect(() => {
    if (editingRoom) {
      setForm({
        ...editingRoom,
        amenities: editingRoom.amenities?.join(', ') || '',
      });
    } else {
      setForm(empty);
    }
  }, [editingRoom]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      roomNumber: form.roomNumber,
      roomType: form.roomType,
      pricePerNight: Number(form.pricePerNight),
      capacity: Number(form.capacity),
      status: form.status,
      amenities: form.amenities
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
    });
    setForm(empty);
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h3>{editingRoom ? 'Edit Room' : 'Add Room'}</h3>

      <input name="roomNumber" placeholder="Room Number" value={form.roomNumber} onChange={handleChange} required />

      <select name="roomType" value={form.roomType} onChange={handleChange}>
        <option>Single</option>
        <option>Double</option>
        <option>Suite</option>
        <option>Deluxe</option>
      </select>

      <input name="pricePerNight" type="number" placeholder="Price per night" value={form.pricePerNight} onChange={handleChange} required />

      <input name="capacity" type="number" placeholder="Capacity" value={form.capacity} onChange={handleChange} required />

      <select name="status" value={form.status} onChange={handleChange}>
        <option value="available">Available</option>
        <option value="occupied">Occupied</option>
        <option value="maintenance">Maintenance</option>
        <option value="reserved">Reserved</option>
      </select>

      <input name="amenities" placeholder="Amenities (comma separated: WiFi, AC, TV)" value={form.amenities} onChange={handleChange} />

      <div className="actions">
        <button type="submit">{editingRoom ? 'Update' : 'Add Room'}</button>
        {editingRoom && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}