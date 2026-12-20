export default function RoomCard({ room, onEdit, onDelete, onBook }) {
  return (
    <div className="card">
      <div className="card-head">
        <h3>Room {room.roomNumber}</h3>
        <span className={`badge ${room.status}`}>{room.status}</span>
      </div>
      <p><b>Type:</b> {room.roomType}</p>
      <p><b>Price:</b> ₹{room.pricePerNight} / night</p>
      <p><b>Capacity:</b> {room.capacity}</p>
      <p><b>Amenities:</b> {room.amenities?.join(', ') || '-'}</p>
      <div className="actions">
        {onBook && <button onClick={() => onBook(room)}>Book Now</button>}
        {onEdit && <button onClick={() => onEdit(room)}>Edit</button>}
        {onDelete && <button className="danger" onClick={() => onDelete(room._id)}>Delete</button>}
      </div>
    </div>
  );
}