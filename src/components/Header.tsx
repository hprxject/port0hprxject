'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Route } from 'next'
import { AdminPasscodeModal } from './AdminPasscodeModal'

interface HeaderProps {
  siteName: string
  nameShort: string
}

export function Header({ siteName }: HeaderProps) {
  const [passcodeOpen, setPasscodeOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()

  // Scroll shadow
  useEffect(() => {
    function onScroll() { setScrolled(window.scrollY > 4) }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function handleLogoClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (pathname === '/') {
      e.preventDefault()
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
    }
  }

  function handleSectionScroll(e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) {
    if (pathname === '/') {
      e.preventDefault()
      const target = document.getElementById(sectionId)
      if (target) {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
      }
    }
  }

  return (
    <>
      <header
        id="site-header"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          backgroundColor: 'var(--bg)',
          borderBottom: scrolled ? '1px solid var(--line)' : '1px solid transparent',
          transition: 'border-color var(--transition-base)',
        }}
      >
        <div
          className="container header-inner"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '4.5rem',
            gap: 'var(--space-3)',
          }}
        >
          {/* Site logo (PNG) */}
          <Link
            href="/"
            onClick={handleLogoClick}
            aria-label={`${siteName} — home`}
            className="header-logo-link"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              minHeight: 44,
              flexShrink: 0,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt={siteName}
              className="header-logo-img"
            />
          </Link>

          {/* Direct navigation + admin lock */}
          <nav
            aria-label="Main navigation"
            className="header-nav"
          >
            <Link
              href={'/work' as Route}
              className={`label header-nav-btn${pathname?.startsWith('/work') ? ' is-active' : ''}`}
            >
              PROJECT
            </Link>

            <Link
              href={'/#about' as Route}
              onClick={(e) => handleSectionScroll(e, 'about')}
              className="label header-nav-btn"
            >
              ABOUT
            </Link>

            <Link
              href={'/#contact' as Route}
              onClick={(e) => handleSectionScroll(e, 'contact')}
              className="label header-nav-btn"
            >
              CONTACT
            </Link>

            {/* Lock button for admin access */}
            <button
              type="button"
              onClick={() => setPasscodeOpen(true)}
              className="label header-menu-btn header-lock-btn"
              aria-label="Admin Terminal Authentication"
              title="Admin Terminal"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="square"
                strokeLinejoin="miter"
                aria-hidden="true"
              >
                <rect x="3" y="11" width="18" height="11" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </button>
          </nav>
        </div>
      </header>

      <AdminPasscodeModal
        isOpen={passcodeOpen}
        onClose={() => setPasscodeOpen(false)}
      />
    </>
  )
}
