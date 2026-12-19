/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNavigation } from '../context/NavigationContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { Navbar } from '../components/Navbar.tsx';
import { Hero } from '../components/Hero.tsx';
import { Features } from '../components/Features.tsx';
import { SupportedExams } from '../components/SupportedExams.tsx';
import { HowItWorks } from '../components/HowItWorks.tsx';
import { PricingSection } from '../components/payments/PricingSection.tsx';
import { ExamPassModal } from '../components/payments/ExamPassModal.tsx';
import { ExamPassPlanId } from '../types/payments.ts';
import { ContactSection } from '../components/ContactSection.tsx';
import { Footer } from '../components/Footer.tsx';
import { FREE_MODE, PAYMENTS_ENABLED } from '../config/features.ts';

export const HomePage: React.FC = () => {
  const { navigate } = useNavigation();
  const { isAuthenticated, enterGuestMode } = useAuth();
  const [passModalOpen, setPassModalOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<ExamPassPlanId>('pass_pro_199');

  const handleOpenAuth = (mode: 'login' | 'signup') => {
    if (mode === 'login') {
      navigate('/login');
    } else {
      navigate('/register');
    }
  };

  const handleStartPreparing = () => {
    navigate('/dashboard');
  };

  const handleExploreFeatures = () => {
    const featuresSection = document.getElementById('features');
    if (featuresSection) {
      featuresSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectPlan = (planId: ExamPassPlanId) => {
    if (FREE_MODE || !PAYMENTS_ENABLED) {
      navigate('/dashboard');
      return;
    }
    if (planId === 'pass_free_6m') {
      handleClaimFreePass();
      return;
    }
    if (isAuthenticated) {
      setSelectedPlanId(planId);
      setPassModalOpen(true);
    } else {
      sessionStorage.setItem('bankora_pending_plan_id', planId);
      sessionStorage.setItem('bankora_redirect_after_login', '/dashboard');
      navigate('/login');
    }
  };

  const handleClaimFreePass = () => {
    if (FREE_MODE) {
      navigate('/dashboard');
      return;
    }
    sessionStorage.setItem('bankora_pending_plan_id', 'pass_free_6m');
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      sessionStorage.setItem('bankora_redirect_after_login', '/dashboard');
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans antialiased selection:bg-blue-100 dark:selection:bg-blue-900 selection:text-blue-900 dark:selection:text-blue-100 flex flex-col transition-colors duration-200">
      {/* 1. Navigation Bar with working Login, Get Started, and scroll links */}
      <Navbar onOpenAuth={handleOpenAuth} />

      {/* Main Homepage Sections */}
      <main className="flex-1">
        {/* 2. Hero Section */}
        <Hero
          onStartPreparing={handleStartPreparing}
          onExploreFeatures={handleExploreFeatures}
          onClaimFreeExperiment={handleClaimFreePass}
          onTryGuest={() => {
            enterGuestMode();
            navigate('/dashboard');
          }}
        />

        {/* 4. Features Section */}
        <Features onStartPreparing={handleStartPreparing} />

        {/* 3. Supported Exams Section */}
        <SupportedExams />

        {/* 5. How It Works Section */}
        <HowItWorks onStartPreparing={handleStartPreparing} />

        {/* Pricing Section (hidden in Completely Free Mode, files kept intact for future) */}
        {PAYMENTS_ENABLED && !FREE_MODE && (
          <PricingSection
            onSelectPlan={handleSelectPlan}
            onClaimFreePass={handleClaimFreePass}
          />
        )}

        {/* Feedback & Contact Section */}
        <ContactSection />
      </main>

      {/* 6. Footer */}
      <Footer />

      {PAYMENTS_ENABLED && !FREE_MODE && (
        <ExamPassModal
          isOpen={passModalOpen}
          onClose={() => setPassModalOpen(false)}
          initialPlanId={selectedPlanId}
        />
      )}
    </div>
  );
};
