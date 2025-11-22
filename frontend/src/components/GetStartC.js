import React from "react";
import { Link } from "react-router-dom";
import "../styles/getstart.css"; 

const GetStartedC = () => {
  return (
    <div className="get-started-container">
      <div className="get-started-box">
        <h1>Welcome to <span>CrystalCore</span></h1>
        <p>Your all-in-one platform for gem mining and trading.</p>
        <div className="button-group">
          <Link to="/signup" className="get-started-btn">Get Started</Link>
        </div>
        <br></br>
        <p className="signin-text">
          Already have an account?{" "}
          <Link to="/login" className="signin-link">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default GetStartedC;

