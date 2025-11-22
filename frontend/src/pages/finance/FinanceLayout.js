import { Outlet } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';


export default function FinanceLayout() {
  return (
    <div className="d-flex" style={{
      overflowY: 'hidden',
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
    }}>
      <Sidebar />
      <div className="flex-grow-1" style={{
        overflowY: 'auto',
        height: '100vh',
      }}>

        <Outlet /> {/* This renders the nested routes */}
      </div>
    </div>
  );
}