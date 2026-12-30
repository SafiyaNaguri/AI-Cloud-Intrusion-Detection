
import React from 'react';
import { Shield, Activity, LayoutDashboard, Cpu } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-grid">

        {/* Project branding */}
        <div className="footer-col brand-col">
          <div className="footer-logo">
            <Shield className="text-cyan" size={24} />
            <span className="footer-title">
              AegisCloud <span className="text-cyan">AI</span>
            </span>
          </div>

          <p className="footer-desc">
            A cloud security monitoring prototype for
            network traffic classification, risk assessment,
            and incident record management.
          </p>

          <div className="institution-tag">
            <Activity size={16} className="text-emerald" />
            <span>Independent Cybersecurity Project</span>
          </div>
        </div>

        {/* Navigation */}
        <div className="footer-col">
          <h4>Navigation</h4>

          <ul className="footer-links">
            <li><a href="/">Home</a></li>
            <li><a href="/about">Architecture</a></li>
            <li><a href="/features">Project Features</a></li>
            <li><a href="/system">Threat Inspector</a></li>
          </ul>
        </div>

        {/* Security operations */}
        <div className="footer-col">
          <h4>Security Operations</h4>

          <ul className="footer-links">
            <li>
              <a href="/dashboard">
                <LayoutDashboard size={14} />
                Security Dashboard
              </a>
            </li>

            <li>
              <a href="/contact">
                Contact & Feedback
              </a>
            </li>

            <li>
              <a href="/features">
                <Cpu size={14} />
                Analysis Method
              </a>
            </li>
          </ul>
        </div>

        {/* Project information */}
        <div className="footer-col">
          <h4>Project Information</h4>

          <p className="academic-p">
            <strong>Project:</strong> AegisCloud AI<br />
            <strong>Category:</strong> Cloud Security<br />
            <strong>Analysis:</strong> Rule-Based Heuristics<br />
            <strong>Storage:</strong> SQLite
          </p>

          <p className="academic-p">
            Prototype for application-level traffic
            analysis and security incident monitoring.
          </p>

          <span className="copyright-text">
            &copy; {new Date().getFullYear()} AegisCloud AI.
            All rights reserved.
          </span>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
