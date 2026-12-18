'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" aria-label="Shree Shyam home" className="flex shrink-0 items-center gap-2">
            <Image src="/logo.png" alt="" width={48} height={48} className="h-12 w-12 object-contain" />
            <span className="text-xl font-black bg-gradient-to-r from-blue-700 to-indigo-900 bg-clip-text text-transparent sm:text-2xl">
              ShreeShyam<span className="text-amber-600">s.in</span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-8 text-sm font-semibold text-gray-700 md:flex">
            <Link href="/" className="transition hover:text-blue-700">Home</Link>
            <Link href="/#about" className="transition hover:text-blue-700">About Us</Link>
          </nav>

          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 md:hidden"
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isOpen}
            aria-controls="mobile-main-navigation"
          >
            {isOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {isOpen && (
        <nav id="mobile-main-navigation" aria-label="Mobile main navigation" className="space-y-1 border-t border-gray-100 bg-white px-4 py-3 md:hidden">
          <Link href="/" onClick={() => setIsOpen(false)} className="block rounded-lg px-3 py-2 font-medium text-gray-700 hover:bg-gray-50">Home</Link>
          <Link href="/#about" onClick={() => setIsOpen(false)} className="block rounded-lg px-3 py-2 font-medium text-gray-700 hover:bg-gray-50">About Us</Link>
        </nav>
      )}
    </header>
  )
}
