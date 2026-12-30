
import React, { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Shield,
  Activity,
  Cpu,
  BarChart3,
  Menu,
  X,
  Moon,
  Sun,
  Bell
} from 'lucide-react';

import './Navbar.css';

const API_BASE = 'https://ai-cloud-intrusion-detection-ygkh.vercel.app';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [theme, setTheme] = useState(
    () => localStorage.getItem('aegis_theme') || 'dark'
  );

  const [apiStatus, setApiStatus] = useState('Checking');
  const [notifOpen, setNotifOpen] = useState(false);

  // Apply selected theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('aegis_theme', theme);
  }, [theme]);

  // Detect page scrolling
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Check actual backend health
  useEffect(() => {
    let mounted = true;

    const checkBackend = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/health`);

        if (!response.ok) {
          throw new Error('Backend health check failed');
        }

        const data = await response.json();

        if (mounted) {
          setApiStatus(
            data.success && data.status === 'healthy'
              ? 'Connected'
              : 'Unavailable'
          );
        }
      } catch (error) {
        if (mounted) {
          setApiStatus('Disconnected');
        }

        console.error('Backend connection error:', error);
      }
    };

    checkBackend();

    const interval = setInterval(checkBackend, 15000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const toggleMenu = () => {
    setIsOpen(prev => !prev);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <>
      {/* Backend Status Banner */}
      <aside className="top-banner">
        <div className="container banner-flex">

          <div className="banner-item">
            <span className="pulse-dot"></span>

            <span className="banner-label">
              Backend API:
            </span>

            <strong
              className={`font-mono ${
                apiStatus === 'Connected'
                  ? 'text-emerald'
                  : 'text-amber'
              }`}
            >
              {apiStatus.toUpperCase()}
            </strong>
          </div>

          <div className="banner-sep">|</div>

          <div className="banner-item">
            <span className="banner-label">
              Traffic Analysis:
            </span>

            <strong className="text-cyan font-mono">
              AVAILABLE
            </strong>
          </div>

          <div className="banner-sep">|</div>

          <div className="banner-item">
            <span className="banner-label">
              Incident Management:
            </span>

            <strong className="text-emerald font-mono">
              ENABLED
            </strong>
          </div>

          <div className="banner-sep">|</div>

          <div className="banner-item">
            <span className="banner-label">
              Security Monitoring:
            </span>

            <span className="badge badge-cyan font-mono">
              READY
            </span>
          </div>

        </div>
      </aside>

      {/* Main Navigation */}
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>

        <div className="container navbar-container">

          {/* Project Logo */}
          <Link
            to="/"
            className="navbar-logo"
            onClick={closeMenu}
          >

            <div className="logo-shield-box">
              <Shield
                className="logo-icon text-cyan"
                size={26}
              />

              <span className="logo-ping"></span>
            </div>

            <div className="logo-text-box">

              <span className="logo-title">
                AegisCloud <span className="text-cyan">AI</span>
              </span>

              <span className="logo-subtitle">
                Cloud Security Monitoring
              </span>

            </div>
          </Link>

          {/* Navigation Links */}
          <ul className={`nav-menu ${isOpen ? 'active' : ''}`}>

            <li className="nav-item">
              <NavLink
                to="/"
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
                onClick={closeMenu}
              >
                Home
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/about"
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
                onClick={closeMenu}
              >
                Info / Architecture
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/features"
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
                onClick={closeMenu}
              >
                Features
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/system"
                className={({ isActive }) =>
                  `nav-link highlight-link ${isActive ? 'active' : ''}`
                }
                onClick={closeMenu}
              >
                <Cpu size={16} />
                Threat Inspector
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
                onClick={closeMenu}
              >
                <BarChart3 size={16} />
                Security Dashboard
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/contact"
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active' : ''}`
                }
                onClick={closeMenu}
              >
                About & Contact
              </NavLink>
            </li>

          </ul>

          {/* Navigation Actions */}
          <div className="navbar-actions">

            {/* Information Button */}
            <button
              className="icon-btn"
              onClick={() => setNotifOpen(prev => !prev)}
              title="System Status Information"
              aria-label="System status information"
            >
              <Bell size={18} />
            </button>

            {/* Theme Switcher */}
            <button
              className="icon-btn"
              onClick={toggleTheme}
              title="Toggle Dark/Light Mode"
              aria-label="Toggle theme"
            >
              {theme === 'dark'
                ? <Sun size={18} className="text-amber" />
                : <Moon size={18} />
              }
            </button>

            {/* Main Action */}
            <Link
              to="/system"
              className="btn btn-primary btn-sm cta-btn"
              onClick={closeMenu}
            >
              <Activity size={15} />
              Analyze Traffic
            </Link>

            {/* Mobile Menu */}
            <button
              className="mobile-toggle-btn"
              onClick={toggleMenu}
              aria-label="Toggle navigation menu"
              aria-expanded={isOpen}
            >
              {isOpen
                ? <X size={24} />
                : <Menu size={24} />
              }
            </button>

          </div>

        </div>

        {/* System Information Popup */}
        {notifOpen && (
          <div className="notif-popover">

            <div className="popover-header">

              <h4>System Status</h4>

              <button
                className="btn-text"
                onClick={() => setNotifOpen(false)}
              >
                Close
              </button>

            </div>

            <div className="popover-body">

              <div className="popover-alert alert-info">

                <strong>Backend API</strong>

                <p>
                  {apiStatus === 'Connected'
                    ? 'The Flask backend is responding to health checks.'
                    : apiStatus === 'Checking'
                      ? 'Checking the backend connection.'
                      : 'The backend is currently unavailable. Check that Flask is running.'
                  }
                </p>

                <span className="font-mono text-muted text-xs">
                  {apiStatus.toUpperCase()}
                </span>

              </div>

              <div className="popover-alert alert-info">

                <strong>Traffic Analysis</strong>

                <p>
                  The traffic analysis interface is available
                  for submitting analysis requests.
                </p>

              </div>

              <div className="popover-alert alert-info">

                <strong>Incident Management</strong>

                <p>
                  Incident records can be reviewed through
                  the security dashboard.
                </p>

              </div>

            </div>

          </div>
        )}

      </header>
    </>
  );
};

export default Navbar;

