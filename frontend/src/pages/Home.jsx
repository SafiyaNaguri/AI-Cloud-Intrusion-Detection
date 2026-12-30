
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  Zap,
  Activity,
  Cpu,
  Lock,
  Eye
} from 'lucide-react';
import './Home.css';

const API_BASE = 'https://ai-cloud-intrusion-detection-ygkh.vercel.app';

const Home = () => {
  const [metrics, setMetrics] = useState({
    incidents_recorded: 0,
    high_risk_incidents: 0,
    medium_risk_incidents: 0,
    low_risk_incidents: 0,
    firewall_rule_records: 0
  });

  const [apiStatus, setApiStatus] = useState('Checking');

  useEffect(() => {
    let mounted = true;

    const fetchDashboardData = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/metrics`);

        if (!response.ok) {
          throw new Error('Unable to fetch metrics');
        }

        const data = await response.json();

        if (mounted && data.success && data.metrics) {
          setMetrics(data.metrics);
          setApiStatus('Connected');
        } else if (mounted) {
          setApiStatus('Unavailable');
        }
      } catch (error) {
        if (mounted) {
          setApiStatus('Disconnected');
        }

        console.error('Dashboard metrics error:', error);
      }
    };

    fetchDashboardData();

    const interval = setInterval(fetchDashboardData, 10000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="home-page">

      {/* Ambient background */}
      <div className="home-glow orb-1"></div>
      <div className="home-glow orb-2"></div>
      <div className="cyber-grid"></div>

      <div className="container hero-container">

        {/* Left Hero Content */}
        <div className="hero-left">

          <div className="academic-badge">
            <span className="badge-dot"></span>
            <span>Independent Cybersecurity Project</span>
          </div>

          <h1 className="hero-title">
            AI-Assisted Cloud Intrusion Detection &{' '}
            <span className="gradient-text">
              Security Monitoring
            </span>
          </h1>

          <p className="hero-abstract-summary">
            A cloud security prototype designed to analyze network
            traffic, identify potentially suspicious activity,
            assess threat risk, and maintain incident records
            through an interactive security monitoring dashboard.
            Explore traffic analysis, incident management, and
            firewall-rule record workflows in one interface.
          </p>

          <div className="hero-actions">

            <Link to="/system" className="btn btn-primary btn-lg">
              <Cpu size={18} />
              Launch Threat Inspector
            </Link>

            <Link to="/dashboard" className="btn btn-secondary btn-lg">
              <Activity size={18} />
              Open Security Dashboard
            </Link>

          </div>

          {/* Actual Database Metrics */}
          <div className="metrics-strip">

            <div className="metric-box glass-card">
              <span className="metric-num font-mono text-cyan">
                {metrics.incidents_recorded.toLocaleString()}
              </span>
              <span className="metric-lbl">
                Recorded Incidents
              </span>
            </div>

            <div className="metric-box glass-card">
              <span className="metric-num font-mono text-rose">
                {metrics.high_risk_incidents.toLocaleString()}
              </span>
              <span className="metric-lbl">
                High-Risk Incidents
              </span>
            </div>

            <div className="metric-box glass-card">
              <span className="metric-num font-mono text-amber">
                {metrics.medium_risk_incidents.toLocaleString()}
              </span>
              <span className="metric-lbl">
                Medium-Risk Incidents
              </span>
            </div>

            <div className="metric-box glass-card">
              <span className="metric-num font-mono text-emerald">
                {metrics.firewall_rule_records.toLocaleString()}
              </span>
              <span className="metric-lbl">
                Firewall Rule Records
              </span>
            </div>

          </div>

        </div>

        {/* Right Hero Visual */}
        <div className="hero-right">

          <div className="radar-screen glass-card">

            <div className="radar-screen-header">

              <div className="radar-status">
                <span className="pulse-dot"></span>
                <span>SECURITY MONITORING OVERVIEW</span>
              </div>

              <span className="badge badge-cyan font-mono">
                {apiStatus === 'Connected'
                  ? 'API CONNECTED'
                  : apiStatus.toUpperCase()}
              </span>

            </div>

            {/* Decorative Radar Visualization */}
            <div className="radar-scope">

              <div className="scope-ring ring-1"></div>
              <div className="scope-ring ring-2"></div>
              <div className="scope-ring ring-3"></div>

              <div className="scope-crosshair cross-h"></div>
              <div className="scope-crosshair cross-v"></div>

              <div className="radar-sweeper"></div>

              <div
                className="scope-blip blip-ddos"
                title="Illustrative threat indicator"
              ></div>

              <div
                className="scope-blip blip-brute"
                title="Illustrative threat indicator"
              ></div>

              <div
                className="scope-blip blip-scan"
                title="Illustrative activity indicator"
              ></div>

              <div
                className="scope-blip blip-benign"
                title="Illustrative activity indicator"
              ></div>

            </div>

            {/* Database Summary */}
            <div className="radar-log-tray">

              <div className="tray-title">
                <span>Security Activity Summary</span>
                <span className="badge-live">STATUS</span>
              </div>

              <div className="tray-stream">

                <div className="tray-item item-danger">
                  <span className="font-mono text-xs">
                    HIGH
                  </span>

                  <span className="badge badge-danger">
                    {metrics.high_risk_incidents}
                  </span>

                  <span className="tray-text">
                    High-risk incidents recorded
                  </span>
                </div>

                <div className="tray-item item-warning">
                  <span className="font-mono text-xs">
                    MEDIUM
                  </span>

                  <span className="badge badge-warning">
                    {metrics.medium_risk_incidents}
                  </span>

                  <span className="tray-text">
                    Medium-risk incidents recorded
                  </span>
                </div>

                <div className="tray-item item-info">
                  <span className="font-mono text-xs">
                    RULES
                  </span>

                  <span className="badge badge-cyan">
                    {metrics.firewall_rule_records}
                  </span>

                  <span className="tray-text">
                    Firewall rule records stored
                  </span>
                </div>

              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Core Features */}
      <section className="pillars-section">

        <div className="container">

          <div className="section-header">

            <span className="section-tag">
              <Zap size={14} />
              Core Features
            </span>

            <h2 className="section-title">
              Intelligent Traffic Analysis and Security Monitoring
            </h2>

            <p className="section-subtitle">
              A unified interface for examining network traffic,
              reviewing potential security threats, and managing
              incident and response records.
            </p>

          </div>

          <div className="pillars-grid">

            <div className="pillar-card glass-card">

              <div className="pillar-icon icon-cyan">
                <Activity size={24} />
              </div>

              <h3>Traffic Analysis</h3>

              <p>
                Submit network traffic information for analysis
                and identify potentially suspicious activity
                using the project's configured analysis logic.
              </p>

            </div>

            <div className="pillar-card glass-card">

              <div className="pillar-icon icon-emerald">
                <Cpu size={24} />
              </div>

              <h3>Risk Assessment</h3>

              <p>
                Evaluate traffic analysis results and organize
                potential security events into risk categories
                for easier investigation.
              </p>

            </div>

            <div className="pillar-card glass-card">

              <div className="pillar-icon icon-amber">
                <ShieldAlert size={24} />
              </div>

              <h3>Incident Management</h3>

              <p>
                Record and review detected incidents through
                the backend database, providing a centralized
                view of security activity.
              </p>

            </div>

            <div className="pillar-card glass-card">

              <div className="pillar-icon icon-rose">
                <Lock size={24} />
              </div>

              <h3>Response Record Management</h3>

              <p>
                Create, review, and manage firewall-rule records
                associated with security events. These records
                do not by themselves enforce operating-system
                firewall changes.
              </p>

            </div>

          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;

