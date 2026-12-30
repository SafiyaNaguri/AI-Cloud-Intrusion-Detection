
import React, { useState } from 'react';
import {
  Mail,
  ShieldCheck,
  Send,
  CheckCircle2
} from 'lucide-react';

import './Contact.css';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    area: 'Project Feedback',
    message: ''
  });

  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch(
        'https://ai-cloud-intrusion-detection-ygkh.vercel.app/api/contact',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        }
      );

      if (!response.ok) {
        throw new Error('Submission failed');
      }

      setSubmitted(true);
      setFormData({
        name: '',
        email: '',
        area: 'Project Feedback',
        message: ''
      });

    } catch {
      setError('Unable to submit. Please check the backend.');
    }
  };

  return (
    <div className="contact-page page-container">
      <div className="container">

        <div className="section-header">
          <span className="section-tag">
            <ShieldCheck size={14} />
            AegisCloud AI
          </span>

          <h1 className="section-title">
            Contact & Feedback
          </h1>

          <p className="section-subtitle">
            Questions, technical feedback and collaboration
            inquiries about AI-assisted cloud security.
          </p>
        </div>

        <div className="supervisor-card glass-card">
          <div className="sup-icon-box">
            <ShieldCheck size={36} className="text-cyan" />
          </div>

          <div className="sup-details">
            <span className="badge badge-cyan">
              Independent Cybersecurity Project
            </span>

            <h2>AegisCloud AI</h2>

            <p className="sup-role">
              Cloud Intrusion Detection & Threat Analysis
            </p>

            <p className="sup-dept">
              AI-assisted security monitoring and incident response.
            </p>
          </div>
        </div>

        <div className="inquiry-grid glass-card mt-xl">

          <div className="inquiry-info">
            <h3>Get in Touch</h3>

            <p className="text-secondary text-sm">
              Share technical questions, suggestions,
              or feedback about the project.
            </p>

            <div className="institution-info mt-md">
              <div className="info-item">
                <Mail size={18} className="text-cyan" />

                <div>
                  <strong>Project Inquiries</strong>
                  <p className="text-muted text-xs">
                    Use the contact form to send a message.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="inquiry-form-wrap">
            {submitted ? (
              <div className="success-banner">
                <CheckCircle2
                  size={32}
                  className="text-emerald"
                />

                <h4>Message Submitted!</h4>

                <p className="text-muted text-xs">
                  Thank you for your feedback.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="inquiry-form"
              >

                <div className="form-field">
                  <label>Name</label>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="Your name"
                    value={formData.name}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        name: e.target.value
                      })
                    }
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Email</label>
                  <input
                    type="email"
                    className="input-control"
                    placeholder="Your email"
                    value={formData.email}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        email: e.target.value
                      })
                    }
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Inquiry Area</label>
                  <select
                    className="input-control"
                    value={formData.area}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        area: e.target.value
                      })
                    }
                  >
                    <option>Project Feedback</option>
                    <option>Cloud Security</option>
                    <option>Intrusion Detection</option>
                    <option>Technical Question</option>
                    <option>Collaboration</option>
                  </select>
                </div>

                <div className="form-field">
                  <label>Message</label>
                  <textarea
                    rows={3}
                    className="input-control"
                    placeholder="Write your message..."
                    value={formData.message}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        message: e.target.value
                      })
                    }
                    required
                  />
                </div>

                {error && (
                  <p className="text-rose text-sm">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn btn-primary btn-block"
                >
                  <Send size={16} />
                  Send Message
                </button>

              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;

