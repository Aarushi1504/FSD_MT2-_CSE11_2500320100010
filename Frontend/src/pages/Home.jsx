import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div>
      <h1>Room Management System</h1>
      <p>Manage rooms, bookings and availability in one place.</p>
      <br />
      <Link to="/rooms"><button>View Rooms</button></Link>{' '}
      <Link to="/book"><button>Book a Room</button></Link>
    </div>
  );
}