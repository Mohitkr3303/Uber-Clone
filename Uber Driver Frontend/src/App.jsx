
import './App.css'
import DriverHome from './pages/DriverHome'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Register from './pages/Register'
import Login from './pages/Login'

function App() {

  const DriverID = JSON.parse(sessionStorage.getItem("driver"))?._id;
  return (
    <>
    {DriverID ? (
    <BrowserRouter>
      {/* Navigation */}
      <nav>
        <Link to="/">Home</Link> |{" "}
        <Link to="/login">Login</Link> |{" "}
        <Link to="/register">Register</Link> |{" "}
      </nav>

      {/* Routes */}
      <Routes>
        <Route path="/" element={<DriverHome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </BrowserRouter>

    ) : <Login/>
    }
    </>
  )
}

export default App
