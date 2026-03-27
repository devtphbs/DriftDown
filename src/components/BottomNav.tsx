'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { Home, Moon, Clock, FileText, Sparkles } from 'lucide-react'

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/sleep', label: 'Sleep', icon: Moon },
  { href: '/alarm', label: 'Alarm', icon: Clock },
  { href: '/log', label: 'Log', icon: FileText },
  { href: '/coach', label: 'Coach', icon: Sparkles },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-deep-navy border-t border-soft-white border-opacity-10 z-50">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center min-w-[48px] min-h-[48px] transition-all duration-200 ${
                isActive 
                  ? 'text-warm-amber' 
                  : 'text-soft-white opacity-60 hover:opacity-90'
              }`}
            >
              <Icon size={20} className="mb-1" />
              <span className="text-xs">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
