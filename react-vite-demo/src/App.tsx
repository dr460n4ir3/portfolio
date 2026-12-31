import { BrowserRouter, Routes, Route } from 'react-router'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
//import Header from './components/Header'
import Home from './pages/Home'
import Hire from './pages/Hire'
import Uploads from './pages/Uploads'
import About from './pages/About'
import Members from './pages/Members'
import Admin from './pages/Admin'
import Access from './pages/Access'
import { AuthProvider } from './components/AuthContext'
import FireClicks from './components/FireClicks'

export default function App() {
  return (
    <BrowserRouter>
    <AuthProvider>
      <FireClicks />
      <Navbar />
      <main className="w-full max-w-5xl mx-auto flex-1 pb-8">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/hire" element={<Hire />} />
        <Route path="/uploads" element={<Uploads />} />
        <Route path="/members" element={<Members />} />
        <Route path="/about" element={<About />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/access" element={<Access />} />
      </Routes>
      </main>
      <Footer />
    </AuthProvider>
    </BrowserRouter>
  )
}