import React from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, GraduationCap, AlertCircle, Users } from 'lucide-react';
import { Button } from '../components/ui/button';

export const Landing = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div
        className="relative bg-gradient-to-br from-primary to-[#1E293B] text-white py-20 px-4 md:py-32"
        style={{
          backgroundImage: 'url(https://images.pexels.com/photos/15634100/pexels-photo-15634100.jpeg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        data-testid="hero-section"
      >
        <div className="absolute inset-0 bg-primary/80"></div>
        <div className="relative max-w-6xl mx-auto text-center">
          <img
            src="https://customer-assets.emergentagent.com/job_2311f294-bf6c-42c1-9134-83ca44df8301/artifacts/ta8ejr4x_Gemini_Generated_Image_zdex30zdex30zdex.png"
            alt="Ektara Logo"
            className="h-24 md:h-32 mx-auto mb-6"
            data-testid="landing-logo"
          />
          <h1 className="text-4xl md:text-6xl font-heading font-bold mb-6">
            Ektara
          </h1>
          <p className="text-xl md:text-2xl mb-4 text-white/90">
            एक राह, एक भरोसा
          </p>
          <p className="text-xl md:text-2xl mb-4 text-white/90">
            Credit + coaching for microentrepreneurs
          </p>
          <ul className="text-base md:text-lg space-y-2 mb-8 max-w-2xl mx-auto text-white/80">
            <li>• Contingency line for emergencies</li>
            <li>• Milestone loans that grow with your business</li>
            <li>• Mandatory coaching to build financial strength</li>
          </ul>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/login">
              <Button
                className="bg-secondary hover:bg-secondary/90 text-primary font-semibold text-lg h-14 px-8"
                data-testid="login-cta"
              >
                Login / Sign Up
              </Button>
            </Link>
            <Button
              variant="outline"
              className="border-2 border-white text-white hover:bg-white/10 text-lg h-14 px-8"
              data-testid="learn-more-cta"
            >
              Learn More
            </Button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 px-4 md:py-24">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-center mb-12 text-primary">
            How ektara helps you grow
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div
              className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card hover:shadow-hover transition-all"
              data-testid="feature-starter-loan"
            >
              <div className="h-12 w-12 bg-secondary/20 rounded-full flex items-center justify-center mb-4">
                <CreditCard className="h-6 w-6 text-secondary" />
              </div>
              <h3 className="text-xl font-heading font-semibold mb-2 text-primary">Starter Ladder</h3>
              <p className="text-slate-600 dark:text-slate-300">
                Begin with ₹2-5k loans. Build trust, unlock larger amounts.
              </p>
            </div>

            <div
              className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card hover:shadow-hover transition-all"
              data-testid="feature-tranche-loan"
            >
              <div className="h-12 w-12 bg-secondary/20 rounded-full flex items-center justify-center mb-4">
                <CreditCard className="h-6 w-6 text-secondary" />
              </div>
              <h3 className="text-xl font-heading font-semibold mb-2 text-primary">Tranche Working Capital</h3>
              <p className="text-slate-600 dark:text-slate-300">
                Get capital in milestones as you prove business progress.
              </p>
            </div>

            <div
              className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card hover:shadow-hover transition-all"
              data-testid="feature-contingency"
            >
              <div className="h-12 w-12 bg-accent/20 rounded-full flex items-center justify-center mb-4">
                <AlertCircle className="h-6 w-6 text-accent" />
              </div>
              <h3 className="text-xl font-heading font-semibold mb-2 text-primary">Emergency Contingency</h3>
              <p className="text-slate-600 dark:text-slate-300">
                Break-glass access to funds when life happens. Fast approval.
              </p>
            </div>

            <div
              className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card hover:shadow-hover transition-all"
              data-testid="feature-coaching"
            >
              <div className="h-12 w-12 bg-secondary/20 rounded-full flex items-center justify-center mb-4">
                <GraduationCap className="h-6 w-6 text-secondary" />
              </div>
              <h3 className="text-xl font-heading font-semibold mb-2 text-primary">Coaching & Peer Circles</h3>
              <p className="text-slate-600 dark:text-slate-300">
                Learn from experts and support each other through challenges.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-primary text-white py-8 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <p className="mb-4">© 2025 ektara. Building financial dignity together.</p>
          <div className="flex justify-center gap-6 text-sm text-white/70">
            <a href="#" className="hover:text-white">Contact</a>
            <a href="#" className="hover:text-white">Privacy</a>
            <a href="#" className="hover:text-white">Terms</a>
            <a href="#" className="hover:text-white">Partners</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
