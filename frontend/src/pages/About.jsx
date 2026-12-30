
import React, { useState } from 'react';
import {
  Info,
  BookOpen,
  Layers,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

import fig1 from '../assets/fig1_conceptual_pipeline.png';
import fig2 from '../assets/fig2_system_architecture.png';
import fig3 from '../assets/fig3_algorithm_flowchart.png';

import './About.css';

const About = () => {
  const [activeDiagram, setActiveDiagram] = useState('fig1');

  return (
    <div className="about-page page-container">
      <div className="container">

        {/* Project Header */}
        <div className="section-header">
          <span className="section-tag">
            <Info size={14} />
            Independent Cybersecurity Project
          </span>

          <h1 className="section-title">
            About AegisCloud AI
          </h1>

          <p className="section-subtitle">
            An application-level cloud intrusion detection
            prototype designed to analyze network traffic,
            assess security risks, record incidents, and
            demonstrate threat response workflows.
          </p>
        </div>

        {/* Project Overview */}
        <div className="abstract-card glass-card">

          <div className="abstract-header">
            <BookOpen className="text-cyan" size={24} />

            <div>
              <h3>Project Overview</h3>

              <span className="text-muted text-xs">
                Cloud Security | Traffic Analysis | Risk Assessment
              </span>
            </div>
          </div>

          <blockquote className="abstract-quote">
            AegisCloud AI is a cloud security prototype
            developed to demonstrate network traffic analysis
            and intrusion monitoring through a unified
            application platform.

            The system accepts network-flow information
            through an API and evaluates the supplied
            traffic attributes using rule-based heuristics.

            Based on the analysis, it assigns a threat
            severity and risk score to help identify
            potentially suspicious activities.

            The application maintains incident records,
            provides firewall-rule management records,
            and presents security information through
            an interactive administrative dashboard.

            The project aims to demonstrate how traffic
            analysis, risk assessment, incident management,
            and response workflows can be integrated
            into a single cloud security application.
          </blockquote>

          <div className="abstract-meta">
            <span className="font-semibold text-emerald">
              Technologies:
            </span>

            Python, Flask, React, Vite, SQLite,
            Rule-Based Traffic Analysis, REST API.
          </div>
        </div>

        {/* Problem and Solution */}
        <div className="about-split-grid mt-xl">

          <div className="card-box glass-card card-problem">

            <div className="card-icon text-rose">
              <AlertTriangle size={24} />
            </div>

            <h3>Cloud Security Challenges</h3>

            <ul className="bullet-list">
              <li>
                <strong>Threat Visibility:</strong>
                Identifying suspicious network activity
                across cloud environments can be challenging.
              </li>

              <li>
                <strong>Manual Assessment:</strong>
                Security events require analysis to
                determine their potential severity.
              </li>

              <li>
                <strong>Alert Management:</strong>
                Unorganized incident information can
                make security monitoring difficult.
              </li>

              <li>
                <strong>Response Coordination:</strong>
                Security teams need structured workflows
                for managing potential threats.
              </li>
            </ul>
          </div>

          <div className="card-box glass-card card-solution">

            <div className="card-icon text-emerald">
              <CheckCircle2 size={24} />
            </div>

            <h3>The AegisCloud AI Approach</h3>

            <ul className="bullet-list">
              <li>
                <strong>Traffic Analysis:</strong>
                Evaluates network-flow attributes
                submitted through the backend API.
              </li>

              <li>
                <strong>Risk Assessment:</strong>
                Applies rule-based heuristics to
                calculate threat scores and severity.
              </li>

              <li>
                <strong>Incident Management:</strong>
                Stores and organizes detected
                security events using SQLite.
              </li>

              <li>
                <strong>Response Workflow:</strong>
                Demonstrates application-level
                firewall-rule records and management.
              </li>

              <li>
                <strong>Security Dashboard:</strong>
                Presents incident information,
                risk levels, and monitoring data.
              </li>
            </ul>
          </div>

        </div>

        {/* Technology Stack */}
        <div className="base-paper-card glass-card mt-xl">

          <div className="paper-badge">
            <Layers size={16} />
            Technology Stack
          </div>

          <h3>Application Architecture</h3>

          <p className="paper-desc">
            The application uses a Python Flask backend
            for API services and traffic analysis, a
            React-based frontend for interactive
            monitoring, and SQLite for local incident
            and firewall-rule record management.
          </p>

          <div className="abstract-meta mt-md">
            <strong>Backend:</strong> Python, Flask,
            Flask-CORS, SQLite.
            <br />

            <strong>Frontend:</strong> React, Vite,
            React Router, Recharts.
            <br />

            <strong>Analysis:</strong> Rule-based
            traffic classification and risk scoring.
          </div>

        </div>

        {/* Architecture Diagrams */}
        <div className="diagram-viewer glass-card mt-xl">

          <div className="diagram-nav">

            <button
              className={`diag-btn ${
                activeDiagram === 'fig1' ? 'active' : ''
              }`}
              onClick={() => setActiveDiagram('fig1')}
            >
              Figure 1: Conceptual Overview
            </button>

            <button
              className={`diag-btn ${
                activeDiagram === 'fig2' ? 'active' : ''
              }`}
              onClick={() => setActiveDiagram('fig2')}
            >
              Figure 2: System Architecture
            </button>

            <button
              className={`diag-btn ${
                activeDiagram === 'fig3' ? 'active' : ''
              }`}
              onClick={() => setActiveDiagram('fig3')}
            >
              Figure 3: Decision Flowchart
            </button>

          </div>

          <div className="diagram-display">

            {activeDiagram === 'fig1' && (
              <div className="diagram-item">

                <img
                  src={fig1}
                  alt="AegisCloud AI conceptual workflow"
                  className="diagram-img"
                />

                <p className="diagram-caption">
                  <strong>Figure 1:</strong>
                  Conceptual workflow illustrating
                  traffic input, security analysis,
                  risk assessment, incident recording,
                  and response management.
                </p>

              </div>
            )}

            {activeDiagram === 'fig2' && (
              <div className="diagram-item">

                <img
                  src={fig2}
                  alt="AegisCloud AI application architecture"
                  className="diagram-img"
                />

                <p className="diagram-caption">
                  <strong>Figure 2:</strong>
                  Conceptual architecture illustrating
                  the frontend interface, backend API,
                  traffic analysis, local database,
                  and security monitoring components.
                </p>

              </div>
            )}

            {activeDiagram === 'fig3' && (
              <div className="diagram-item">

                <img
                  src={fig3}
                  alt="AegisCloud AI decision flowchart"
                  className="diagram-img"
                />

                <p className="diagram-caption">
                  <strong>Figure 3:</strong>
                  Decision workflow illustrating
                  traffic evaluation, risk assessment,
                  severity classification, and
                  response workflow selection.
                </p>

              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
};

export default About;
