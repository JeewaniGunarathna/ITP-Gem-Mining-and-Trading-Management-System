import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/login.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await axios.post("http://localhost:5001/user/login", {
        email,
        password,
      });

      const user = response.data.user;
      localStorage.setItem("user", JSON.stringify(user));

      const role = user.userRole;

      switch (role) {
        case "Investor":
          navigate("/homepage");
          break;
        case "ProjectManager":
          navigate("/dashboard/overview");
          break;
        case "FinanceManager":
          navigate("/finance/financeDashboard");
          break;
        case "HROfficer":
          navigate("/worker-dashboard");
          break;
        case "MachineResourceManager":
          navigate("/machine-dashboard");
          break;
        case "InvestorManager":
          navigate("/customer");
          break;
        default:
          navigate("/homepage");
          break;
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Login to <span>CrystalCore</span></h2>
        {error && <p className="error-message">{error}</p>}

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="login-btn">Login</button>
        </form>

        <p className="signup-text">
          Don't have an account? <a href="/signup" className="signup-link">Sign up</a>
        </p>
      </div>
    </div>
  );
};

export default Login;
