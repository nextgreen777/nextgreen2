import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BookOpen, Clock, Award, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sidebar } from "@/components/sidebar";
import { LanguageSwitcher } from "@/components/language-switcher";
import { CourseViewer } from "@/components/course-viewer";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import { MINI_COURSES, MiniCourse, getCourseProgress, markCourseCompleted } from "@/lib/mini-courses";
import { useTour } from "@/contexts/tour-context";
import { getPlatformTourSteps } from "@/lib/tour-steps";

export default function LearningCenter() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  
  // Safely get tour context - add fallback to prevent crashes
  let startTour: ((steps: any[], onComplete?: () => void) => void) | null = null;
  try {
    const tourContext = useTour();
    startTour = tourContext.startTour;
  } catch (error) {
    console.warn('TourProvider not available:', error);
    startTour = null;
  }
  const [selectedCourse, setSelectedCourse] = useState<MiniCourse | null>(null);

  // Listen for tour completion event
  useEffect(() => {
    const handleTourCompleted = (event: CustomEvent) => {
      const { courseId, userId } = event.detail;
      
      // Don't show notification during tour - only after it's completely finished
      // Only show notification for platform-basics course
      if (courseId === 'platform-basics' && userId === user?.id) {
        // Add extra delay to ensure tour has fully ended
        setTimeout(() => {
          // Check if tour is still active before showing notification
          try {
            const tourContext = useTour();
            if (!tourContext.isActive) {
              toast({
                title: "🎉 Curso Concluído!",
                description: "Você terminou o curso 'Como Usar a Plataforma' com sucesso!",
              });
            }
          } catch {
            // If tour context not available, still show notification
            toast({
              title: "🎉 Curso Concluído!",
              description: "Você terminou o curso 'Como Usar a Plataforma' com sucesso!",
            });
          }
        }, 1000); // Increased delay to ensure tour has ended
      }
    };

    window.addEventListener('tourCompleted', handleTourCompleted as EventListener);
    
    return () => {
      window.removeEventListener('tourCompleted', handleTourCompleted as EventListener);
    };
  }, [user?.id, toast]);

  if (!user) {
    setLocation("/");
    return null;
  }

  if (selectedCourse) {
    return (
      <div className="dashboard-bg text-white min-h-screen flex">
        <Sidebar />
        <div className="flex-1">
          <div className="surface-1 px-4 lg:px-6 py-4 border-b border-gray-700">
            <div className="flex items-center justify-between">
              <h1 className="text-xl lg:text-2xl font-bold ml-12 lg:ml-16" data-testid="text-page-title">{t("nav.learning")}</h1>
              <div className="hidden lg:flex items-center space-x-4">
                <LanguageSwitcher />
              </div>
            </div>
          </div>
          <div className="p-4 lg:p-6 lg:pl-20">
            <CourseViewer
              course={selectedCourse}
              onBack={() => setSelectedCourse(null)}
              userId={user?.id}
            />
          </div>
        </div>
      </div>
    );
  }

  const handleStartPlatformTour = () => {
    if (!startTour) {
      // Use setTimeout to defer the toast call
      setTimeout(() => {
        toast({
          title: "❌ Erro",
          description: "Sistema de tour não disponível. Tente recarregar a página.",
          variant: "destructive",
        });
      }, 0);
      return;
    }

    // Start the platform tour and mark course as completed when it ends
    startTour(getPlatformTourSteps(t, isMobile), () => {
      // This callback runs when the tour completes
      if (user?.id) {
        markCourseCompleted('platform-basics', user.id);
        
        // Dispatch event to notify that the tour was completed
        window.dispatchEvent(new CustomEvent('tourCompleted', {
          detail: { courseId: 'platform-basics', userId: user.id }
        }));
      }
    });
    
    // Defer toast call to avoid render-phase warning
    setTimeout(() => {
      toast({
        title: "🚀 Tour da Plataforma Iniciado!",
        description: "Siga as instruções para explorar todos os recursos",
      });
    }, 0);
  };

  const handleCourseClick = (course: MiniCourse) => {
    if (course.id === 'platform-basics') {
      // For platform course, start tour directly
      handleStartPlatformTour();
    } else {
      // For other courses, open normally
      setSelectedCourse(course);
    }
  };


  return (
    <div className="dashboard-bg text-white min-h-screen flex">
      <Sidebar />
      
      <div className="flex-1">
        {/* Topbar */}
        <div className="surface-1 px-4 lg:px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h1 className="text-xl lg:text-2xl font-bold ml-12 lg:ml-16" data-testid="text-page-title">{t("nav.learning")}</h1>
            <div className="hidden lg:flex items-center space-x-4">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="p-4 lg:p-6 lg:pl-20 ml-0 lg:ml-0">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-6 lg:mb-8">
              <h2 className="text-2xl lg:text-3xl font-bold mb-2">{t("nav.learning")}</h2>
              <p className="text-gray-400 mb-4 lg:mb-6 text-sm lg:text-base">
                {t("learning.description")}
              </p>
              
            </div>
            
            {/* Mini Courses Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-6 lg:mb-8" data-testid="mini-courses-section">
                <h3 className="text-lg lg:text-xl font-semibold mb-4 lg:mb-6">📚 Mini Cursos Estruturados</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                  {MINI_COURSES.map((course, index) => {
                    const progress = getCourseProgress(course.id, user?.id);
                    const progressPercent = (progress / course.lessons.length) * 100;
                    
                    return (
                      <motion.div
                        key={course.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: index * 0.1 }}
                      >
                        <Card className="p-4 lg:p-6 border border-border hover:border-gray-500 transition-all cursor-pointer group" onClick={() => handleCourseClick(course)}>
                          <CardContent className="p-0">
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center gap-2 lg:gap-3">
                                <span className="text-2xl lg:text-3xl">{course.icon}</span>
                                <div>
                                  <h4 className="text-sm lg:text-base font-semibold group-hover:text-primary transition-colors" data-testid={`text-course-title-${index}`}>
                                    {course.title}
                                  </h4>
                                  <Badge variant="secondary" className={`mt-1 ${course.color}`}>
                                    {course.difficulty === 'beginner' && 'Iniciante'}
                                    {course.difficulty === 'intermediate' && 'Intermediário'}
                                    {course.difficulty === 'advanced' && 'Avançado'}
                                  </Badge>
                                </div>
                              </div>
                              
                              {progressPercent === 100 && (
                                <Badge variant="default" className="bg-green-500/20 text-green-400">
                                  <Award className="w-3 h-3 mr-1" />
                                  Concluído
                                </Badge>
                              )}
                            </div>
                            
                            <p className="text-gray-400 text-xs lg:text-sm mb-3 lg:mb-4" data-testid={`text-course-description-${index}`}>
                              {course.description}
                            </p>
                            
                            <div className="flex items-center gap-4 mb-4 text-sm text-gray-400">
                              <div className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                <span>{course.estimatedTime}</span>
                              </div>
                              
                              <div className="flex items-center gap-1">
                                <BookOpen className="w-4 h-4" />
                                <span>{course.lessons.length} lições</span>
                              </div>
                              
                              {progressPercent > 0 && (
                                <div className="flex items-center gap-1">
                                  <TrendingUp className="w-4 h-4" />
                                  <span>{Math.round(progressPercent)}%</span>
                                </div>
                              )}
                            </div>
                            
                            {progressPercent > 0 && (
                              <div className="mb-4">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-xs text-gray-400">Progresso</span>
                                  <span className="text-xs text-gray-400">{progress}/{course.lessons.length}</span>
                                </div>
                                <Progress value={progressPercent} className="h-2" />
                              </div>
                            )}
                            
                            <Button
                              size="sm"
                              className="w-full"
                              onClick={(e) => {
                                e.stopPropagation(); // Prevent card click
                                handleCourseClick(course);
                              }}
                              data-testid={`button-start-course-${index}`}
                            >
                              {course.id === 'platform-basics' 
                                ? (progressPercent === 100 ? 'Refazer Tour' : 'Iniciar Tour')
                                : (progressPercent === 0 ? 'Iniciar Curso' : progressPercent === 100 ? 'Revisar' : 'Continuar')
                              }
                            </Button>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
