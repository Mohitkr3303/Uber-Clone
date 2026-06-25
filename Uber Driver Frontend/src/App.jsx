
import './App.css'
import DriverHome from './pages/DriverHome'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Register from './pages/Register'
import Login from './pages/Login'
import NavBar from './components/NavBar';
import VehicleManagement from './pages/VehicleManagement';
import DriverProfile from './pages/DriverProfile';
import MyRide from './pages/MyRide';

function App() {

  const Driver = JSON.parse(sessionStorage.getItem("driver"));
  
  return (
    <>
    {Driver ? (
    
      <>
      {/* Navigation */}
     <NavBar/>

      {/* Routes */}
      <Routes>
        <Route path="/" element={<DriverHome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/VehicleManagement" element={<VehicleManagement />} />
        <Route path="/driverProfile" element={<DriverProfile />} />
        <Route path="/myRide" element={<MyRide />} />
      </Routes>
      </>

    ) : <Login/>
    }
    </>
  )
}

export default App
