import { FaUserCircle } from "react-icons/fa";

const Header = ({ title, subtitle }) => {
  return (
    <div className="d-flex justify-content-between align-items-center p-3 bg-white shadow" style={{marginBottom: '5px', overflowX: 'hidden'}}>
      {/* Title and Subtitle */}
      <div>
        <div className="h4 fw-bold" style={{color:'#251c50'}}>{title}</div>
        <div className="text-muted small">{subtitle}</div>
      </div>

      {/* Profile Image */}
      <div className="d-flex align-items-center justify-content-center gap-3">
        <div className="d-flex flex-column justify-content-center">
          <div style={{fontSize:'20px', fontWeight: 700}}>Olivia Charlotte</div>
          <div>Financial Manager</div>
        </div>
        <FaUserCircle style={{fontSize:'60px'}}/>
      </div>
    </div>
  );
};

export default Header;