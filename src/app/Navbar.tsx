import Link from 'next/link'

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-blue-700 tracking-tight">
          SolveEase Workers
        </Link>
        <div className="flex gap-6">
          <Link href="/" className="text-gray-700 hover:text-blue-600 font-medium transition">Home</Link>
          <Link href="#services" className="text-gray-700 hover:text-blue-600 font-medium transition">Services</Link>
          <Link href="#about" className="text-gray-700 hover:text-blue-600 font-medium transition">About</Link>
        </div>
      </div>
    </nav>
  )
}
