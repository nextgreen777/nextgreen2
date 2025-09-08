import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, CheckCircle, Clock, BookOpen, Award, ChevronRight, ChevronLeft, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { MiniCourse, Lesson, getCourseProgress, saveCourseProgress, markCourseCompleted } from "@/lib/mini-courses";
import { LessonViewer } from "./lesson-viewer";
import { useToast } from "@/hooks/use-toast";

interface CourseViewerProps {
  course: MiniCourse;
  onBack: () => void;
  userId?: string;
}

export function CourseViewer({ course, onBack, userId }: CourseViewerProps) {
  const [currentLessonIndex, setCurrentLessonIndex] = useState<number | null>(null);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(() => {
    if (!userId) return new Set();
    const saved = localStorage.getItem(`completed-lessons-${userId}-${course.id}`);
    return new Set(saved ? JSON.parse(saved) : []);
  });
  const { toast } = useToast();

  const progress = (completedLessons.size / course.lessons.length) * 100;

  const handleStartLesson = (lessonIndex: number) => {
    setCurrentLessonIndex(lessonIndex);
  };

  const handleLessonComplete = (lessonId: string) => {
    if (!userId) return;
    
    const newCompleted = new Set(completedLessons);
    newCompleted.add(lessonId);
    setCompletedLessons(newCompleted);
    
    // Save to localStorage with userId isolation
    localStorage.setItem(`completed-lessons-${userId}-${course.id}`, JSON.stringify(Array.from(newCompleted)));
    saveCourseProgress(course.id, newCompleted.size, userId);
    
    // Check if course is completed
    if (newCompleted.size === course.lessons.length) {
      markCourseCompleted(course.id, userId);
      toast({
        title: "🎉 Parabéns!",
        description: `Você concluiu o curso "${course.title}"!`,
      });
    }
  };

  const handleNextLesson = () => {
    if (currentLessonIndex !== null && currentLessonIndex < course.lessons.length - 1) {
      setCurrentLessonIndex(currentLessonIndex + 1);
    }
  };

  const handlePrevLesson = () => {
    if (currentLessonIndex !== null && currentLessonIndex > 0) {
      setCurrentLessonIndex(currentLessonIndex - 1);
    }
  };

  const handleBackToCourse = () => {
    setCurrentLessonIndex(null);
  };

  if (currentLessonIndex !== null) {
    return (
      <LessonViewer
        lesson={course.lessons[currentLessonIndex]}
        courseTitle={course.title}
        lessonNumber={currentLessonIndex + 1}
        totalLessons={course.lessons.length}
        isCompleted={completedLessons.has(course.lessons[currentLessonIndex].id)}
        onComplete={() => handleLessonComplete(course.lessons[currentLessonIndex].id)}
        onNext={currentLessonIndex < course.lessons.length - 1 ? handleNextLesson : undefined}
        onPrev={currentLessonIndex > 0 ? handlePrevLesson : undefined}
        onBack={handleBackToCourse}
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="max-w-4xl mx-auto px-2 lg:px-0"
    >
      {/* Header */}
      <div className="mb-6 lg:mb-8">
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-4 text-gray-400 hover:text-white"
          data-testid="button-back-to-courses"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar para Cursos
        </Button>

        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between mb-4 lg:mb-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 lg:gap-3 mb-2">
              <span className="text-2xl lg:text-3xl">{course.icon}</span>
              <h1 className="text-xl lg:text-3xl font-bold" data-testid="text-course-title">
                {course.title}
              </h1>
            </div>
            <p className="text-gray-400 text-sm lg:text-lg mb-3 lg:mb-4" data-testid="text-course-description">
              {course.description}
            </p>
            
            <div className="flex items-center gap-2 lg:gap-4 flex-wrap">
              <Badge variant="secondary" className={`${course.color} text-xs lg:text-sm`}>
                {course.difficulty === 'beginner' && 'Iniciante'}
                {course.difficulty === 'intermediate' && 'Intermediário'}  
                {course.difficulty === 'advanced' && 'Avançado'}
              </Badge>
              
              <div className="flex items-center gap-1 text-gray-400 text-xs lg:text-sm">
                <Clock className="w-3 h-3 lg:w-4 lg:h-4" />
                <span>{course.estimatedTime}</span>
              </div>
              
              <div className="flex items-center gap-1 text-gray-400 text-xs lg:text-sm">
                <BookOpen className="w-3 h-3 lg:w-4 lg:h-4" />
                <span>{course.lessons.length} lições</span>
              </div>
              
              {progress === 100 && (
                <Badge variant="default" className="bg-green-500/20 text-green-400">
                  <Trophy className="w-3 h-3 mr-1" />
                  Concluído
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-4 lg:mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs lg:text-sm text-gray-400">
              Progresso do Curso
            </span>
            <span className="text-xs lg:text-sm font-medium">
              {completedLessons.size}/{course.lessons.length} lições
            </span>
          </div>
          <Progress 
            value={progress} 
            className="h-2" 
            data-testid="progress-course"
          />
        </div>
      </div>

      {/* Lessons List */}
      <div className="space-y-3 lg:space-y-4">
        <h2 className="text-lg lg:text-xl font-semibold mb-3 lg:mb-4">Lições do Curso</h2>
        
        {course.lessons.map((lesson, index) => {
          const isCompleted = completedLessons.has(lesson.id);
          const isLocked = index > 0 && !completedLessons.has(course.lessons[index - 1].id);
          
          return (
            <motion.div
              key={lesson.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <Card className={`p-3 lg:p-4 border transition-all ${
                isLocked 
                  ? 'border-gray-600 opacity-50' 
                  : isCompleted 
                  ? 'border-green-500/30 bg-green-500/5'
                  : 'border-border hover:border-gray-500'
              }`}>
                <CardContent className="p-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 lg:gap-4 flex-1">
                      <div className={`w-6 h-6 lg:w-8 lg:h-8 rounded-full flex items-center justify-center ${
                        isCompleted 
                          ? 'bg-green-500 text-white' 
                          : isLocked
                          ? 'bg-gray-600 text-gray-400'
                          : 'bg-primary text-white'
                      }`}>
                        {isCompleted ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <span className="text-sm font-bold">{index + 1}</span>
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <h3 className={`text-sm lg:text-base font-semibold ${
                          isLocked ? 'text-gray-400' : 'text-white'
                        }`} data-testid={`text-lesson-title-${index}`}>
                          {lesson.title}
                        </h3>
                        
                        <div className="flex items-center gap-2 lg:gap-4 mt-1">
                          <div className="flex items-center gap-1 text-gray-400 text-xs lg:text-sm">
                            <Clock className="w-3 h-3" />
                            <span>{lesson.duration}</span>
                          </div>
                          
                          <Badge variant="outline" className="text-xs">
                            {lesson.type === 'text' && 'Leitura'}
                            {lesson.type === 'video' && 'Vídeo'}
                            {lesson.type === 'interactive' && 'Interativo'}
                          </Badge>
                          
                          {lesson.quiz && (
                            <Badge variant="outline" className="text-xs">
                              Quiz
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <Button
                      onClick={() => handleStartLesson(index)}
                      disabled={isLocked}
                      variant={isCompleted ? "outline" : "default"}
                      size="sm"
                      data-testid={`button-start-lesson-${index}`}
                    >
                      {isLocked ? (
                        "Bloqueado"
                      ) : isCompleted ? (
                        "Revisar"
                      ) : (
                        <>
                          Iniciar
                          <ChevronRight className="w-4 h-4 ml-1" />
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Course Stats */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 border border-border">
          <CardContent className="p-0 text-center">
            <div className="text-2xl font-bold text-primary mb-1">
              {Math.round(progress)}%
            </div>
            <div className="text-sm text-gray-400">Concluído</div>
          </CardContent>
        </Card>
        
        <Card className="p-4 border border-border">
          <CardContent className="p-0 text-center">
            <div className="text-2xl font-bold text-green-400 mb-1">
              {completedLessons.size}
            </div>
            <div className="text-sm text-gray-400">Lições Completas</div>
          </CardContent>
        </Card>
        
        <Card className="p-4 border border-border">
          <CardContent className="p-0 text-center">
            <div className="text-2xl font-bold text-blue-400 mb-1">
              {course.lessons.length - completedLessons.size}
            </div>
            <div className="text-sm text-gray-400">Restantes</div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}