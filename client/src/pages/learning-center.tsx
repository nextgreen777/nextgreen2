import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, ChevronDown, BookOpen, Clock, Award, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sidebar } from "@/components/sidebar";
import { LanguageSwitcher } from "@/components/language-switcher";
import { LearningTopics } from "@/components/learning-topics";
import { CourseViewer } from "@/components/course-viewer";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { MINI_COURSES, MiniCourse, getCourseProgress, markCourseCompleted } from "@/lib/mini-courses";
import { useTour } from "@/contexts/tour-context";
import { PLATFORM_TOUR_STEPS } from "@/lib/tour-steps";

export default function LearningCenter() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const { startTour } = useTour();
  const [lessonQuery, setLessonQuery] = useState("");
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<MiniCourse | null>(null);
  const [activeTab, setActiveTab] = useState<'courses' | 'topics'>('courses');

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
    // Start the platform tour and mark course as completed when it ends
    startTour(PLATFORM_TOUR_STEPS, () => {
      // This callback runs when the tour completes
      if (user?.id) {
        markCourseCompleted('platform-basics', user.id);
        toast({
          title: "🎉 Curso Concluído!",
          description: "Você terminou o curso 'Como Usar a Plataforma' com sucesso!",
        });
      }
    });
    
    toast({
      title: "🚀 Tour da Plataforma Iniciado!",
      description: "Siga as instruções para explorar todos os recursos",
    });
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

  const handleCreateLesson = () => {
    if (!lessonQuery.trim()) {
      toast({
        title: t("learning.enterTopic"),
        description: t("learning.describeTopic"),
        variant: "destructive",
      });
      return;
    }

    toast({
      title: t("learning.creatingLesson"),
      description: t("learning.generatingLesson"),
    });

    // Simulate lesson creation
    setTimeout(() => {
      toast({
        title: t("learning.lessonReady"),
        description: t("learning.lessonCreated"),
      });
    }, 2000);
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
        <div className="p-4 lg:p-6 lg:pl-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-8">
              <h2 className="text-3xl font-bold mb-2">{t("nav.learning")}</h2>
              <p className="text-gray-400 mb-6">
                {t("learning.description")}
              </p>
              
              {/* Tab Navigation */}
              <div className="flex gap-4 mb-6">
                <Button
                  variant={activeTab === 'courses' ? 'default' : 'outline'}
                  onClick={() => setActiveTab('courses')}
                  data-testid="tab-courses"
                >
                  📚 Mini Cursos
                </Button>
                <Button
                  variant={activeTab === 'topics' ? 'default' : 'outline'}
                  onClick={() => setActiveTab('topics')}
                  data-testid="tab-topics"
                >
                  🎯 Tópicos Rápidos
                </Button>
              </div>
            </div>
            
            <AnimatePresence mode="wait">
              {activeTab === 'courses' ? (
                <motion.div
                  key="courses"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Mini Courses Grid */}
                  <div className="mb-8" data-testid="mini-courses-section">
                    <h3 className="text-xl font-semibold mb-6">📚 Mini Cursos Estruturados</h3>
                    <div className="grid md:grid-cols-2 gap-6">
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
                            <Card className="p-6 border border-border hover:border-gray-500 transition-all cursor-pointer group" onClick={() => handleCourseClick(course)}>
                              <CardContent className="p-0">
                                <div className="flex items-start justify-between mb-4">
                                  <div className="flex items-center gap-3">
                                    <span className="text-3xl">{course.icon}</span>
                                    <div>
                                      <h4 className="font-semibold group-hover:text-primary transition-colors" data-testid={`text-course-title-${index}`}>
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
                                
                                <p className="text-gray-400 text-sm mb-4" data-testid={`text-course-description-${index}`}>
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
              ) : (
                <motion.div
                  key="topics"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* AI Trading Mentor */}
                  <Card className="border border-border p-6 mb-8">
                    <CardContent className="p-0">
                      <div className="flex items-center mb-4">
                        <div className="bg-primary/20 w-12 h-12 rounded-lg flex items-center justify-center mr-4">
                          <Bot className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold">{t("learning.aiMentor")}</h3>
                          <p className="text-gray-400">
                            {t("learning.mentorDesc")}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex gap-4">
                        <Input
                          placeholder={t("learning.placeholderExample")}
                          value={lessonQuery}
                          onChange={(e) => setLessonQuery(e.target.value)}
                          className="flex-1"
                          data-testid="input-lesson-query"
                        />
                        <Button
                          onClick={handleCreateLesson}
                          data-testid="button-create-lesson"
                        >
                          {t("learning.createLesson")}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                  
                  {/* Browse Topics */}
                  <div className="mb-8">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-semibold">{t("learning.browseTopics")}</h3>
                      <Button
                        variant="outline"
                        onClick={() => setCategoriesOpen(!categoriesOpen)}
                        className="flex items-center gap-2"
                        data-testid="button-categories"
                      >
                        {t("learning.categories")}
                        <ChevronDown className={`w-4 h-4 transition-transform ${categoriesOpen ? 'rotate-180' : ''}`} />
                      </Button>
                    </div>
                    
                    <LearningTopics />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
