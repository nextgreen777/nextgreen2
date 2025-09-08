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

  const step = getCurrentStep();

  useEffect(() => {
    if (!isActive || !step?.target) {
      setTargetElement(null);
      return;
    }

    const findTarget = () => {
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

        // Scroll element into view
        element.scrollIntoView({
          behavior: "smooth",
          block: "center",
          inline: "center",
        });
      } else if (step.waitForElement) {
        // Retry finding element
        setTimeout(findTarget, 100);
      }
    };

    // Wait a bit for page to load
    const timer = setTimeout(findTarget, 300);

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

  if (!isActive || !step) return null;

  const getTooltipPosition = () => {
    if (!targetElement)
      return { top: "50%", left: "50%", transform: "translate(-50%, -50%)" };

    const rect = targetElement.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const tooltipWidth = isMobile ? Math.min(viewportWidth - 32, 250) : 400; // even smaller for mobile
    const tooltipHeight = isMobile ? 180 : 200; // much smaller height on mobile
    const margin = isMobile ? 16 : 20; // safe margins on mobile

    let position = step.position || "bottom";
    let top = 0;
    let left = 0;
    let transform = "";

    // Simplified mobile positioning - always safe and visible
    if (isMobile) {
      // Force position to left side for mobile - no centering
      left = margin; // Start from left edge + margin
      transform = "translate(0%, 0%)"; // No centering transform

      // For mobile, prefer fixed positioning in safe areas
      const safeAreaTop = Math.max(margin, 60); // avoid notch/status bar
      const safeAreaBottom = viewportHeight - Math.max(margin, 80); // avoid home indicator

      // Try to position near the target but stay within safe area
      if (rect.bottom + margin + tooltipHeight <= safeAreaBottom) {
        // Bottom position works
        position = "bottom";
        top = rect.bottom + margin;
      } else if (rect.top - margin - tooltipHeight >= safeAreaTop) {
        // Top position works
        position = "top";
        top = rect.top - margin;
        transform = "translate(0%, -100%)"; // No horizontal centering
      } else {
        // Neither works, center vertically in safe area but keep left position
        position = "bottom"; // Use valid position type
        top = safeAreaTop + (safeAreaBottom - safeAreaTop - tooltipHeight) / 2;
        transform = "translate(0%, 0%)";
      }
    } else {
      // Desktop positioning logic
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
        {/* Dark Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black pointer-events-auto"
          style={{ zIndex: 9997 }}
        />

        {/* Element Highlight */}
        {targetElement && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            style={highlightStyle}
          />
        )}

        {/* Tooltip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          style={{
            position: "fixed",
            zIndex: 9999,
            maxWidth: isMobile
              ? `${Math.min(window.innerWidth - 32, 250)}px`
              : "400px",
            minWidth: isMobile ? "200px" : "320px",
            width: isMobile
              ? `${Math.min(window.innerWidth - 32, 250)}px`
              : "auto",
            ...getTooltipPosition(),
          }}
          className="pointer-events-auto"
        >
          <Card className="border border-border bg-background/95 backdrop-blur">
            <CardContent className={`${isMobile ? "p-3" : "p"}`}>
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  <Badge variant="secondary" className="text-xs">
                    {currentStep + 1} de {steps.length}
                  </Badge>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={endTour}
                  className={`${isMobile ? "h-6 w-6" : "h-6 w-6"} p-0 hover:bg-red-500/20`}
                >
                  <X className={`${isMobile ? "w-3 h-3" : "w-3 h-3"}`} />
                </Button>
              </div>

              {/* Content */}
              <div className={`${isMobile ? "mb-4" : "mb-4"}`}>
                <h3
                  className={`font-semibold text-white mb-2 ${isMobile ? "text-sm font-bold" : "text-sm"}`}
                >
                  {step.title}
                </h3>
                <p
                  className={`text-gray-300 leading-snug ${isMobile ? "text-xs" : "text-sm"}`}
                >
                  {step.content}
                </p>
              </div>

              {/* Navigation */}
              <div className="flex justify-between items-center">
                <Button
                  variant="outline"
                  size={isMobile ? "sm" : "sm"}
                  onClick={prevStep}
                  disabled={currentStep === 0}
                  className={`flex items-center gap-1 ${isMobile ? "h-8 px-2 text-xs" : ""}`}
                >
                  <ChevronLeft
                    className={`${isMobile ? "w-3 h-3" : "w-3 h-3"}`}
                  />
                  <span className={isMobile ? "text-xs" : "text-xs"}>
                    Anterior
                  </span>
                </Button>

                <div className={`flex ${isMobile ? "gap-1.5" : "gap-1"}`}>
                  {steps.map((_, index) => (
                    <div
                      key={index}
                      className={`${isMobile ? "w-2.5 h-2.5" : "w-2 h-2"} rounded-full transition-colors ${
                        index === currentStep ? "bg-primary" : "bg-gray-600"
                      }`}
                    />
                  ))}
                </div>

                <Button
                  size={isMobile ? "sm" : "sm"}
                  onClick={nextStep}
                  className={`flex items-center gap-1 ${isMobile ? "h-8 px-2 text-xs" : ""}`}
                >
                  <span className={isMobile ? "text-xs" : "text-xs"}>
                    {currentStep === steps.length - 1 ? "Finalizar" : "Próximo"}
                  </span>
                  <ChevronRight
                    className={`${isMobile ? "w-3 h-3" : "w-3 h-3"}`}
                  />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Arrow pointing to element */}
          {targetElement && step.position === "top" && (
            <div
              className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-border"
              style={{ marginTop: "-1px" }}
            />
          )}
          {targetElement && step.position === "bottom" && (
            <div
              className="absolute bottom-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-b-8 border-l-transparent border-r-transparent border-b-border"
              style={{ marginBottom: "-1px" }}
            />
          )}
          {targetElement && step.position === "left" && (
            <div
              className="absolute left-full top-1/2 transform -translate-y-1/2 w-0 h-0 border-t-8 border-b-8 border-l-8 border-t-transparent border-b-transparent border-l-border"
              style={{ marginLeft: "-1px" }}
            />
          )}
          {targetElement && step.position === "right" && (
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
