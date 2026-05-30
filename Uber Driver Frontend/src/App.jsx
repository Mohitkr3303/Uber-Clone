import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'
import DriverHome from './DriverHome'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

function App() {
  const [count, setCount] = useState(0)

  return (
    <BrowserRouter>
      {/* Navigation */}
      <nav>
        <Link to="/">Home</Link> |{" "}
      </nav>

      {/* Routes */}
      <Routes>
        <Route path="/" element={<DriverHome />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
