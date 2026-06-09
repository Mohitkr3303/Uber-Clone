import {BrowserRouter,Routes,Route} from "react-router-dom"
import UserHome from './pages/UserHome'
import Login from './pages/Login'
import Register from './pages/Register'
import NavBar from "./components/NavBar"
import ProfileSettings from "./pages/ProfileSettings"
import SavedLocations from "./pages/SavedLocations"
import PaymentMethods from "./pages/PaymentMethods"
import RideManagement from "./pages/RideManagement"

function App() {
  return (
    <BrowserRouter>
      {/* Navigation */}
      <NavBar/>

      {/* Routes */}
      <Routes>
        <Route path="/" element={<UserHome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile-settings" element={<ProfileSettings/>} />
        <Route path="/savedLocations" element={<SavedLocations/>} />
        <Route path="/paymentMethods" element={<PaymentMethods/>} />
        <Route path="/rideManagement" element={<RideManagement/>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App