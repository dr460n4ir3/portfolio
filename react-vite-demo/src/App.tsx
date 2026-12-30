import { BrowserRouter, Routes, Route } from 'react-router'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
//import Header from './components/Header'
import Home from './pages/Home'
import Hire from './pages/Hire'
import Uploads from './pages/Uploads'
import About from './pages/About'
import Members from './pages/Members'
import { AuthProvider } from './components/AuthContext'

export default function App() {
  return (
    <BrowserRouter>
    <AuthProvider>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/hire" element={<Hire />} />
        <Route path="/uploads" element={<Uploads />} />
        <Route path="/members" element={<Members />} />
        <Route path="/about" element={<About />} />
      </Routes>
      <br />
      <Footer />
    </AuthProvider>
    </BrowserRouter>
  )
}