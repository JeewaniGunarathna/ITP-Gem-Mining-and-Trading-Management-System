import { useState } from 'react';
import { 
  FaChartBar, 
  FaDollarSign, 
  FaFileAlt, 
  FaUser, 
  FaSignOutAlt, 
  FaBars 
} from 'react-icons/fa';
import { RiMenuUnfold4Line } from 'react-icons/ri';
import { Link } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css'; // Ensure Bootstrap is imported

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(true);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const menuItems = [
    { name: 'Dashboard', icon: <FaChartBar className="h-6 w-6" />, path: '/finance/financeDashboard' },
    { name: 'Incomes', icon: <FaDollarSign className="h-6 w-6" />, path: '/finance/incomes' },
    { name: 'Expenses', icon: <FaDollarSign className="h-6 w-6" />, path: '/finance/expenses' },
    { name: 'Balance Sheet', icon: <FaFileAlt className="h-6 w-6" />, path: '/finance/balance-sheet' },
    { name: 'Salary', icon: <FaUser className="h-6 w-6" />, path: '/finance/salary' },
    { name: 'Bankbook', icon: <FaFileAlt className="h-6 w-6" />, path: '/finance/bankbook' },
    { name: 'Petty Cash', icon: <FaDollarSign className="h-6 w-6" />, path: '/finance/peti' },
    { name: 'Sign Out', icon: <FaSignOutAlt className="h-6 w-6" />, path: '/finance/peti' }, // Fixed typo
  ];

  return (
    <div
      className={`text-white h-100 d-flex flex-column justify-content-between transition-all ${
        isOpen ? 'w-20' : 'w-auto'
      }`}
      style={{
        transition: 'all 0.3s ease',
        overflow: 'hidden',
        backgroundColor: 'rgba(30, 21, 74, 0.97)',
        // backgroundColor: '#251c50',
        width: isOpen ? '250px' : '60px',
      }}
    >
      <div className="logo p-3">{isOpen ? 'CrystalCore' : 'CC'}</div>

      {/* Toggle Button */}
      <div className="p-3">
        <button onClick={toggleSidebar} className="btn btn-link text-white p-0">
          {isOpen ? <RiMenuUnfold4Line className="h-6 w-6" /> : <FaBars className="h-6 w-6" />}
        </button>
      </div>

      {/* Menu Items */}
      <nav className="flex-grow-1">
        <ul className="list-unstyled">
          {menuItems.map((item, index) => (
            <li key={index} className="d-flex align-items-center p-3 hover-bg">
              <Link
                to={item.path}
                className="d-flex align-items-center text-white text-decoration-none w-100"
              >
                {item.icon}
                {isOpen && <span className="ms-3">{item.name}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Sign Out */}
      <div className="p-3">
        <button
          onClick={() => console.log('Sign out clicked')} // Replace with actual sign-out logic
          style={{
            width: '100%',
            border: 'none',
            backgroundColor: 'transparent',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <FaSignOutAlt className="h-6 w-6" />
          {isOpen && <span className="ms-3">Sign Out</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;