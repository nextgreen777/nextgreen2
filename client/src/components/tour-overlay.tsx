import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTour } from "@/contexts/tour-context";
import { useIsMobile } from "@/hooks/use-mobile";

export function TourOverlay() {
  const {
    isActive,
    currentStep,
    steps,
    nextStep,
    prevStep,
    endTour,
    getCurrentStep,
  } = useTour();
  const [targetElement, setTargetElement] = useState<HTMLElement | null>(null);
  const [highlightStyle, setHighlightStyle] = useState<React.CSSProperties>({});
  const isMobile = useIsMobile();

  // Enhanced touch feedback for mobile
  const handleMobileVibration = (intensity: "light" | "medium" = "light") => {
    if (isMobile && "vibrate" in navigator) {
      const vibrationPattern = intensity === "light" ? 10 : 25;
      navigator.vibrate(vibrationPattern);
    }
  };

  const step = getCurrentStep();

  // Elements that should not be highlighted on mobile
  const mobileSkipHighlight = [
    'scalping-nav',
    'trade-comment', 
    'trade-direction',
    'trade-reviews-nav',
    'recent-analyses',
    'swing-trading-nav',
    'file-upload',
    'analysis-results'
  ];

  // Routes that should skip automatic scrolling on mobile to prevent black screen
  const mobileSkipScrollRoutes = ['/swing-trading'];

  // Check if current step should skip highlighting on mobile
  const shouldSkipHighlight = isMobile && step && mobileSkipHighlight.includes(step.id);

  useEffect(() => {
    if (!isActive || !step?.target || shouldSkipHighlight) {
      setTargetElement(null);
      return;
    }

    const findTarget = () => {
      try {
        // Safety check for document readiness
        if (document.readyState !== 'complete' && isMobile) {
          setTimeout(findTarget, 200);
          return;
        }
        
        const element = document.querySelector(step.target!) as HTMLElement;
        if (element) {
          setTargetElement(element);

          // Calculate highlight position
          const rect = element.getBoundingClientRect();
          setHighlightStyle({
            position: "fixed",
            top: rect.top - 4,
            left: rect.left - 4,
            width: rect.width + 8,
            height: rect.height + 8,
            border: "3px solid #3B82F6",
            borderRadius: "8px",
            backgroundColor: "rgba(59, 130, 246, 0.1)",
            pointerEvents: "none",
            zIndex: 9998,
            transition: "all 0.3s ease",
          });

          // Scroll element into view - with route-specific controls
          const shouldSkipScroll = isMobile && mobileSkipScrollRoutes.includes(step.page);
          
          if (!shouldSkipScroll) {
            if (isMobile) {
              // Use gentle scrolling on mobile to avoid layout shifts
              element.scrollIntoView({
                behavior: "smooth",
                block: "nearest",
                inline: "nearest",
              });
            } else {
              element.scrollIntoView({
                behavior: "smooth",
                block: "center",
                inline: "center",
              });
            }
          }
        } else if (step.waitForElement) {
          // Enhanced retry timing for production
          setTimeout(findTarget, isMobile ? 500 : 200);
        } else {
          // Element not found and not waiting - log for debugging
          console.warn(
            `Tour step ${step.id}: Element not found: ${step.target}`,
          );
        }
      } catch (error) {
        console.error(
          `Tour step ${step.id}: Error finding target element:`,
          error,
        );
        // Continue without highlighting if there's an error
      }
    };

    // Enhanced timing for production stability
    const initialDelay = isMobile ? 800 : 400; // Increased for production
    const timer = setTimeout(findTarget, initialDelay);

    // Also listen for resize/scroll to update highlight position
    const updatePosition = () => {
      if (targetElement) {
        const rect = targetElement.getBoundingClientRect();
        setHighlightStyle((prev) => ({
          ...prev,
          top: rect.top - 4,
          left: rect.left - 4,
        }));
      }
    };

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isActive, step, currentStep, targetElement]);

  // Enhanced safety checks to prevent black screen issues
  if (!isActive || !step) return null;

  // Extra safety for mobile to prevent rendering while the DOM is still settling
  if (isMobile && !step.id) return null;
  
  // Additional safety check for swing trading steps on mobile
  if (isMobile && step.page === '/swing-trading' && document.readyState !== 'complete') {
    return null;
  }

  const getTooltipPosition = () => {
    if (!targetElement)
      return { top: "50%", left: "0%", transform: "translate(-50%, -50%)" };

    const rect = targetElement.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const margin = isMobile ? 16 : 20;
    const tooltipWidth = isMobile ? viewportWidth - margin * 2 : 400; // Force full safe width on mobile
    const tooltipHeight = isMobile ? 180 : 200;

    // Mobile: Enhanced bottom-sheet style positioning with better spacing
    if (isMobile) {
      return {
        bottom: margin + 10, // Extra spacing from bottom
        left: margin,
        right: margin,
        width: `calc(100% - ${margin * 2}px)`,
        maxWidth: "95%", // Better utilization of mobile space
        transform: "none",
        boxSizing: "border-box" as "border-box",
      };
    }

    // Desktop positioning logic
    let position = step.position || "bottom";
    let top = 0;
    let left = 0;
    let transform = "";

    switch (position) {
      case "top":
        top = rect.top - margin;
        left = rect.left + rect.width / 2;
        transform = "translate(-50%, -100%)";
        break;
      case "bottom":
        top = rect.bottom + margin;
        left = rect.left + rect.width / 2;
        transform = "translate(-50%, 0%)";
        break;
      case "left":
        top = rect.top + rect.height / 2;
        left = rect.left - margin;
        transform = "translate(-100%, -50%)";
        break;
      case "right":
        top = rect.top + rect.height / 2;
        left = rect.right + margin;
        transform = "translate(0%, -50%)";
        break;
      default:
        top = rect.bottom + margin;
        left = rect.left + rect.width / 2;
        transform = "translate(-50%, 0%)";
        break;
    }

    // Desktop viewport bounds checking (only for non-mobile)
    if (!isMobile) {
      // Check horizontal bounds
      if (position === "left" && left - tooltipWidth < margin) {
        // Switch to right if there's space
        if (rect.right + margin + tooltipWidth < viewportWidth - margin) {
          position = "right";
          left = rect.right + margin;
          transform = "translate(0%, -50%)";
        } else {
          // Force to bottom/top with centered position
          position = "bottom";
          top = rect.bottom + margin;
          left = Math.max(
            margin + tooltipWidth / 2,
            Math.min(
              viewportWidth - margin - tooltipWidth / 2,
              rect.left + rect.width / 2,
            ),
          );
          transform = "translate(-50%, 0%)";
        }
      } else if (
        position === "right" &&
        left + tooltipWidth > viewportWidth - margin
      ) {
        // Switch to left if there's space
        if (rect.left - margin - tooltipWidth > margin) {
          position = "left";
          left = rect.left - margin;
          transform = "translate(-100%, -50%)";
        } else {
          // Force to bottom/top with centered position
          position = "bottom";
          top = rect.bottom + margin;
          left = Math.max(
            margin + tooltipWidth / 2,
            Math.min(
              viewportWidth - margin - tooltipWidth / 2,
              rect.left + rect.width / 2,
            ),
          );
          transform = "translate(-50%, 0%)";
        }
      }

      // Check vertical bounds for horizontal positions
      if (
        (position === "left" || position === "right") &&
        top - tooltipHeight / 2 < margin
      ) {
        top = margin + tooltipHeight / 2;
      } else if (
        (position === "left" || position === "right") &&
        top + tooltipHeight / 2 > viewportHeight - margin
      ) {
        top = viewportHeight - margin - tooltipHeight / 2;
      }

      // Final bounds check for centered positions
      if (position === "top" || position === "bottom") {
        const halfWidth = tooltipWidth / 2;
        if (left - halfWidth < margin) {
          left = margin + halfWidth;
        } else if (left + halfWidth > viewportWidth - margin) {
          left = viewportWidth - margin - halfWidth;
        }
      }

      // Check if top/bottom positions would go outside viewport
      if (position === "top" && top - tooltipHeight < margin) {
        position = "bottom";
        top = rect.bottom + margin;
        transform = transform.replace("-100%", "0%");
      } else if (
        position === "bottom" &&
        top + tooltipHeight > viewportHeight - margin
      ) {
        position = "top";
        top = rect.top - margin;
        transform = transform.replace("0%", "-100%");
      }
    }

    return { top, left, transform };
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 pointer-events-none">
        {/* Dark Overlay with gradient */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          className="absolute inset-0 pointer-events-none"
          style={{ zIndex: 9997 }}
        />

        {/* Element Highlight with pulse effect - only show if not skipping highlight */}
        {targetElement && !shouldSkipHighlight && (
          <>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{
                opacity: [0, 1, 0.8, 1],
                scale: [0.9, 1, 1.02, 1],
              }}
              transition={{
                duration: 0.8,
                ease: "easeOut",
                times: [0, 0.3, 0.7, 1],
              }}
              style={highlightStyle}
            />
            {/* Pulse ring animation */}
            <motion.div
              initial={{ opacity: 0, scale: 1 }}
              animate={{
                opacity: [0, 0.6, 0],
                scale: [1, 1.08, 1.15],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeOut",
              }}
              style={{
                ...highlightStyle,
                border: "2px solid #3B82F6",
                backgroundColor: "transparent",
              }}
            />
          </>
        )}

        {/* Tooltip */}
        <motion.div
          initial={{
            opacity: 0,
            y: isMobile ? 30 : 20,
            scale: 0.95,
          }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            y: isMobile ? 30 : 20,
            scale: 0.95,
          }}
          transition={{
            duration: 0.5,
            ease: [0.23, 1, 0.32, 1], // Custom easing curve
            scale: { duration: 0.3 },
          }}
          style={
            {
              position: "fixed",
              zIndex: 9999,
              ...getTooltipPosition(),
            } as React.CSSProperties
          }
          className="pointer-events-auto"
        >
          <Card
            className={`border border-border/50 bg-gradient-to-br from-background/98 via-background/96 to-background/94 backdrop-blur-md shadow-2xl ${isMobile ? "rounded-2xl border-2 border-primary/20" : "rounded-xl"}`}
          >
            <CardContent className={`${isMobile ? "p-4" : "p-6"}`}>
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div
                    className={`${isMobile ? "w-8 h-8" : "w-6 h-6"} rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center`}
                  >
                    <MapPin
                      className={`${isMobile ? "w-4 h-4" : "w-3 h-3"} text-white`}
                    />
                  </div>
                  <Badge
                    variant="secondary"
                    className={`bg-primary/20 text-primary border-primary/30 ${isMobile ? "text-sm px-3 py-1 font-medium" : "text-xs"}`}
                  >
                    {currentStep + 1} de {steps.length}
                  </Badge>
                </div>
                <motion.button
                  onClick={() => {
                    handleMobileVibration("medium");
                    endTour();
                  }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className={`${isMobile ? "h-9 w-9" : "h-7 w-7"} rounded-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 flex items-center justify-center transition-all duration-200 flex-shrink-0 group`}
                >
                  <X
                    className={`${isMobile ? "w-4 h-4" : "w-3 h-3"} text-red-400 group-hover:text-red-300`}
                  />
                </motion.button>
              </div>

              {/* Content */}
              <motion.div
                className={`${isMobile ? "mb-5" : "mb-4"}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.3 }}
              >
                <h3
                  className={`font-bold text-transparent bg-gradient-to-r from-white to-gray-200 bg-clip-text mb-3 ${isMobile ? "text-lg leading-tight" : "text-base"}`}
                >
                  {step.title}
                </h3>
                <p
                  className={`text-gray-300 ${isMobile ? "text-base leading-relaxed font-medium" : "text-sm leading-relaxed"}`}
                >
                  {step.content}
                </p>
              </motion.div>

              {/* Navigation */}
              <motion.div
                className={`flex justify-between items-center ${isMobile ? "mt-4 gap-2" : "mt-4"}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.3 }}
              >
                <motion.button
                  onClick={() => {
                    if (currentStep > 0) {
                      handleMobileVibration("light");
                      prevStep();
                    }
                  }}
                  disabled={currentStep === 0}
                  whileHover={{ scale: currentStep === 0 ? 1 : 1.05 }}
                  whileTap={{ scale: currentStep === 0 ? 1 : 0.95 }}
                  className={`flex items-center gap-2 ${isMobile ? "h-10 px-4 min-w-[80px]" : "h-8 px-3"} rounded-full border transition-all duration-200 font-medium ${
                    currentStep === 0
                      ? "border-gray-600 text-gray-500 bg-gray-800/50 cursor-not-allowed"
                      : "border-gray-500 text-gray-300 bg-gray-800/70 hover:bg-gray-700/70 hover:border-gray-400"
                  }`}
                >
                  <ChevronLeft
                    className={`${isMobile ? "w-4 h-4" : "w-3 h-3"}`}
                  />
                  <span className={`${isMobile ? "text-sm" : "text-xs"}`}>
                    {isMobile ? "Anterior" : "Anterior"}
                  </span>
                </motion.button>

                <div
                  className={`flex ${isMobile ? "gap-2 justify-center" : "gap-1 justify-center"} items-center`}
                >
                  {steps.map((_, index) => (
                    <motion.div
                      key={index}
                      initial={{ scale: 0.5 }}
                      animate={{
                        scale: index === currentStep ? 1.2 : 1,
                        backgroundColor:
                          index === currentStep
                            ? "#3B82F6"
                            : index < currentStep
                              ? "#10B981"
                              : "#6B7280",
                      }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className={`${isMobile ? "w-1 h-1" : "w-4 h-4"} rounded-full transition-all duration-300 ${
                        index === currentStep
                          ? "ring-2 ring-primary/30 shadow-lg shadow-primary/20"
                          : index < currentStep
                            ? "bg-green-500"
                            : "bg-gray-600"
                      }`}
                    />
                  ))}
                </div>

                <motion.button
                  onClick={() => {
                    handleMobileVibration("light");
                    nextStep();
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex items-center gap-2 ${isMobile ? "h-15 px-0 min-w-[80px]" : "h-8 px-3"} rounded-full bg-gradient-to-r from-primary to-blue-600 text-white font-medium transition-all duration-200 shadow-lg hover:shadow-xl hover:shadow-primary/25`}
                >
                  <span className={`${isMobile ? "text-sm" : "text-xs"}`}>
                    {currentStep === steps.length - 1
                      ? isMobile
                        ? "Finalizar"
                        : "Finalizar"
                      : isMobile
                        ? "Próximo"
                        : "Próximo"}
                  </span>
                  <ChevronRight
                    className={`${isMobile ? "w-4 h-4" : "w-3 h-3"}`}
                  />
                </motion.button>
              </motion.div>
            </CardContent>
          </Card>

          {/* Arrow pointing to element - Desktop only */}
          {!isMobile && targetElement && step.position === "top" && (
            <div
              className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-border"
              style={{ marginTop: "-1px" }}
            />
          )}
          {!isMobile && targetElement && step.position === "bottom" && (
            <div
              className="absolute bottom-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-b-8 border-l-transparent border-r-transparent border-b-border"
              style={{ marginBottom: "-1px" }}
            />
          )}
          {!isMobile && targetElement && step.position === "left" && (
            <div
              className="absolute left-full top-1/2 transform -translate-y-1/2 w-0 h-0 border-t-8 border-b-8 border-l-8 border-t-transparent border-b-transparent border-l-border"
              style={{ marginLeft: "-1px" }}
            />
          )}
          {!isMobile && targetElement && step.position === "right" && (
            <div
              className="absolute right-full top-1/2 transform -translate-y-1/2 w-0 h-0 border-t-8 border-b-8 border-r-8 border-t-transparent border-b-transparent border-r-border"
              style={{ marginRight: "-1px" }}
            />
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
