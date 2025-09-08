import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useLocation } from 'wouter';
import { TourOverlay } from '@/components/tour-overlay';
import { getPlatformTourSteps } from '@/lib/tour-steps';
import { translate } from '@/lib/i18n';
import { markCourseCompleted } from '@/lib/mini-courses';
import { useIsMobile } from '@/hooks/use-mobile';

export interface TourStep {
  id: string;
  title: string;
  content: string;
  target?: string; // CSS selector for element to highlight
  page: string; // Route to navigate to
  position?: 'top' | 'bottom' | 'left' | 'right';
  action?: () => void; // Optional action to perform
  waitForElement?: boolean; // Wait for target element to exist
}

interface TourContextType {
  isActive: boolean;
  currentStep: number;
  steps: TourStep[];
  startTour: (steps: TourStep[], onComplete?: () => void) => void;
  nextStep: () => void;
  prevStep: () => void;
  endTour: () => void;
  getCurrentStep: () => TourStep | null;
}

const TourContext = createContext<TourContextType | undefined>(undefined);

interface TourProviderProps {
  children: ReactNode;
}

export function TourProvider({ children }: TourProviderProps) {
  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [steps, setSteps] = useState<TourStep[]>([]);
  const [onCompleteCallback, setOnCompleteCallback] = useState<(() => void) | null>(null);
  const [, setLocation] = useLocation();
  const isMobile = useIsMobile();

  const startTour = (tourSteps: TourStep[], onComplete?: () => void) => {
    setSteps(tourSteps);
    setCurrentStep(0);
    setIsActive(true);
    setOnCompleteCallback(onComplete || null);
    
    // Navigate to first step's page with safety check
    if (tourSteps[0]) {
      try {
        setLocation(tourSteps[0].page);
      } catch (error) {
        console.warn('Tour startup navigation error:', error);
        // Fallback: try again after a delay
        setTimeout(() => {
          try {
            setLocation(tourSteps[0].page);
          } catch (retryError) {
            console.error('Tour startup failed:', retryError);
            endTour();
          }
        }, 500);
      }
    }
  };

  const nextStep = () => {
    const nextIndex = currentStep + 1;
    
    if (nextIndex >= steps.length) {
      // Tour completed - call completion callback before ending
      if (onCompleteCallback) {
        onCompleteCallback();
      }
      endTour();
      return;
    }
    
    setCurrentStep(nextIndex);
    const nextStepData = steps[nextIndex];
    
    // Navigate to next step's page if different
    if (nextStepData && nextStepData.page) {
      try {
        setLocation(nextStepData.page);
      } catch (error) {
        console.warn('Tour navigation error:', error);
        // Skip to next step if navigation fails
        setTimeout(() => nextStep(), 1000);
        return;
      }
    }
    
    // Execute step action if exists with safe timing for production
    if (nextStepData?.action) {
      const actionDelay = isMobile ? 1000 : 600; // Increased delay for production stability
      setTimeout(() => {
        try {
          nextStepData.action?.();
        } catch (error) {
          console.warn('Tour action error:', error);
        }
      }, actionDelay); 
    }
  };

  const prevStep = () => {
    const prevIndex = currentStep - 1;
    
    if (prevIndex < 0) return;
    
    setCurrentStep(prevIndex);
    const prevStepData = steps[prevIndex];
    
    // Navigate to previous step's page if different
    if (prevStepData && prevStepData.page) {
      setLocation(prevStepData.page);
    }
  };

  const endTour = () => {
    setIsActive(false);
    setCurrentStep(0);
    setSteps([]);
    setOnCompleteCallback(null);
  };

  const getCurrentStep = (): TourStep | null => {
    return steps[currentStep] || null;
  };

  const value: TourContextType = {
    isActive,
    currentStep,
    steps,
    startTour,
    nextStep,
    prevStep,
    endTour,
    getCurrentStep,
  };

  return (
    <TourContext.Provider value={value}>
      {children}
      <TourOverlay />
      <FirstLoginTourHandler />
    </TourContext.Provider>
  );
}

// Component to handle first login tour
function FirstLoginTourHandler() {
  const { startTour } = useContext(TourContext)!;
  const isMobile = useIsMobile();
  
  useEffect(() => {
    // Listen for first login tour event
    const handleFirstLoginTour = (event: CustomEvent) => {
      const { userId } = event.detail;
      if (userId) {
        // Skip automatic tour on mobile devices
        if (isMobile) {
          console.log('Automatic first login tour skipped on mobile device');
          return;
        }
        
        // Get user's current language from localStorage
        const savedLanguage = localStorage.getItem("screenTrade:language") as "en" | "pt" | "es" || "pt";
        
        // Create translation function for the current language
        const t = (key: string) => translate(key, savedLanguage);
        
        // Start platform tour with completion callback
        startTour(getPlatformTourSteps(t, isMobile), () => {
          // Mark platform course as completed when tour finishes
          markCourseCompleted('platform-basics', userId);
          
          // Dispatch event to notify that the tour was completed
          window.dispatchEvent(new CustomEvent('tourCompleted', {
            detail: { courseId: 'platform-basics', userId }
          }));
        });
      }
    };

    window.addEventListener('startFirstLoginTour', handleFirstLoginTour as EventListener);
    
    return () => {
      window.removeEventListener('startFirstLoginTour', handleFirstLoginTour as EventListener);
    };
  }, [startTour]);
  
  return null; // This component doesn't render anything
}

export function useTour() {
  const context = useContext(TourContext);
  if (context === undefined) {
    throw new Error('useTour must be used within a TourProvider');
  }
  return context;
}