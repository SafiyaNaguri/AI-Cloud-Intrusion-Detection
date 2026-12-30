
import React from 'react';
import {
  Layers,
  Network,
  Brain,
  Sliders,
  ShieldCheck,
  Database,
  FileText,
  Activity
} from 'lucide-react';

import './Features.css';

const Features = () => {
  return (
    <div className="features-page page-container">

      <div className="container">

        {/* Page Header */}
        <div className="section-header">

          <span className="section-tag">
            <Layers size={14} />
            System Capabilities
          </span>

          <h1 className="section-title">
            Core Features & Security Capabilities
          </h1>

          <p className="section-subtitle">
            Explore the traffic analysis, risk assessment,
            incident management, and security monitoring
            capabilities implemented in AegisCloud AI.
          </p>

        </div>

        {/* Core Feature Cards */}
        <div className="features-grid">

          {/* Feature 1 */}
          <div className="feat-box glass-card">

            <div className="feat-icon-wrap icon-cyan">
              <Network size={26} />
            </div>

            <h3>Network Traffic Analysis</h3>

            <p>
              Accepts network traffic information through
              the backend API and processes the submitted
              data using the project's configured analysis
              logic to identify potentially suspicious
              activity.
            </p>

            <div className="feat-footer font-mono text-cyan">
              Traffic Analysis API
            </div>

          </div>

          {/* Feature 2 */}
          <div className="feat-box glass-card">

            <div className="feat-icon-wrap icon-emerald">
              <Brain size={26} />
            </div>

            <h3>Rule-Based Threat Classification</h3>

            <p>
              Uses the configured traffic analysis logic
              to examine submitted network information
              and produce security assessment results.
              The current implementation uses rule-based
              heuristics rather than a trained neural
              network model.
            </p>

            <div className="feat-footer font-mono text-emerald">
              Heuristic Analysis
            </div>

          </div>

          {/* Feature 3 */}
          <div className="feat-box glass-card">

            <div className="feat-icon-wrap icon-amber">
              <Sliders size={26} />
            </div>

            <h3>Risk Assessment</h3>

            <p>
              Organizes traffic analysis results into
              risk categories to help users understand
              potentially suspicious activity and
              prioritize security events for review.
            </p>

            <div className="feat-footer font-mono text-amber">
              Risk Categorization
            </div>

          </div>

          {/* Feature 4 */}
          <div className="feat-box glass-card">

            <div className="feat-icon-wrap icon-rose">
              <ShieldCheck size={26} />
            </div>

            <h3>Firewall Rule Record Management</h3>

            <p>
              Supports creating, retrieving, and removing
              firewall-rule records through the backend.
              High-risk analysis results can also generate
              corresponding records when a valid source
              IP address is available. These records do
              not directly modify the operating-system
              firewall.
            </p>

            <div className="feat-footer font-mono text-rose">
              Response Record Management
            </div>

          </div>

          {/* Feature 5 */}
          <div className="feat-box glass-card">

            <div className="feat-icon-wrap icon-purple">
              <Database size={26} />
            </div>

            <h3>Incident Records Management</h3>

            <p>
              Stores traffic analysis results and related
              incident information in an SQLite database.
              Recorded incidents can be retrieved through
              the API for security review and monitoring.
            </p>

            <div className="feat-footer font-mono text-purple">
              SQLite Database
            </div>

          </div>

          {/* Feature 6 */}
          <div className="feat-box glass-card">

            <div className="feat-icon-wrap icon-blue">
              <FileText size={26} />
            </div>

            <h3>Incident Data Export</h3>

            <p>
              Provides JSON and CSV export functionality
              for stored incident records. This allows
              users to retrieve security information
              for further analysis, reporting, and
              documentation.
            </p>

            <div className="feat-footer font-mono text-cyan">
              JSON / CSV Export
            </div>

          </div>

        </div>

        {/* Implementation Overview */}
        <div className="benchmark-card glass-card mt-xl">

          <div className="benchmark-header">

            <div>
              <h3>Implementation Overview</h3>

              <p className="text-muted text-xs">
                Technologies and functional components
                used in the current project.
              </p>
            </div>

            <span className="badge badge-cyan font-mono">
              PROJECT STACK
            </span>

          </div>

          <div className="table-wrap">

            <table className="benchmark-tbl">

              <thead>
                <tr>
                  <th>Component</th>
                  <th>Technology</th>
                  <th>Purpose</th>
                </tr>
              </thead>

              <tbody>

                <tr>
                  <td>Frontend</td>
                  <td>React</td>
                  <td>
                    User interface and interactive
                    security dashboard
                  </td>
                </tr>

                <tr>
                  <td>Frontend Tooling</td>
                  <td>Vite</td>
                  <td>
                    Frontend development and build tooling
                  </td>
                </tr>

                <tr>
                  <td>Backend</td>
                  <td>Python / Flask</td>
                  <td>
                    REST API and application logic
                  </td>
                </tr>

                <tr>
                  <td>Traffic Analysis</td>
                  <td>Python Heuristics</td>
                  <td>
                    Analysis of submitted traffic information
                  </td>
                </tr>

                <tr>
                  <td>Database</td>
                  <td>SQLite</td>
                  <td>
                    Incident and firewall-rule record storage
                  </td>
                </tr>

                <tr>
                  <td>Data Export</td>
                  <td>JSON / CSV</td>
                  <td>
                    Export of stored incident information
                  </td>
                </tr>

              </tbody>

            </table>

          </div>

        </div>

        {/* Technical Scope Notice */}
        <div className="benchmark-card glass-card mt-xl">

          <div className="benchmark-header">

            <div>
              <h3>
                Current Project Scope
              </h3>

              <p className="text-muted text-xs">
                Understanding the implemented capabilities
                and their limitations.
              </p>
            </div>

            <span className="badge badge-cyan font-mono">
              PROTOTYPE
            </span>

          </div>

          <p>
            AegisCloud AI is currently an application-level
            cybersecurity prototype. It provides API-based
            traffic analysis, risk categorization, incident
            storage, dashboard monitoring, and firewall-rule
            record management.
          </p>

          <p>
            The current implementation does not establish
            live packet capture, eBPF-based monitoring,
            trained deep-learning detection, or automatic
            operating-system firewall enforcement.
          </p>

          <p>
            These capabilities would require additional
            implementation, integration, and testing before
            they could be presented as supported features.
          </p>

        </div>

      </div>

    </div>
  );
};

export default Features;
