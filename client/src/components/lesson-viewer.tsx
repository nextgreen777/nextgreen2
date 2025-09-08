import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle, ChevronLeft, ChevronRight, Award, AlertCircle, Play } from "lucide-react";
import { useTour } from "@/contexts/tour-context";
import { PLATFORM_TOUR_STEPS } from "@/lib/tour-steps";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Lesson } from "@/lib/mini-courses";
import { useToast } from "@/hooks/use-toast";
import ReactMarkdown from 'react-markdown';

interface LessonViewerProps {
  lesson: Lesson;
  courseTitle: string;
  lessonNumber: number;
  totalLessons: number;
  isCompleted: boolean;
  onComplete: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  onBack: () => void;
}

export function LessonViewer({
  lesson,
  courseTitle,
  lessonNumber,
  totalLessons,
  isCompleted,
  onComplete,
  onNext,
  onPrev,
  onBack
}: LessonViewerProps) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const { toast } = useToast();
  const { startTour } = useTour();

  const progress = (lessonNumber / totalLessons) * 100;

  const handleCompleteLesson = () => {
    if (!isCompleted) {
      onComplete();
      toast({
        title: "✅ Lição Concluída!",
        description: `Você terminou "${lesson.title}"`,
      });
    }
  };

  const handleStartTour = () => {
    startTour(PLATFORM_TOUR_STEPS);
    handleCompleteLesson(); // Auto-complete the lesson when starting the tour
    toast({
      title: "🚀 Tour Iniciado!",
      description: "Siga as instruções para explorar a plataforma",
    });
  };

  const handleQuizSubmit = () => {
    if (selectedAnswer === null || !lesson.quiz) return;
    
    setQuizCompleted(true);
    setShowExplanation(true);
    
    const isCorrect = selectedAnswer === lesson.quiz.correctAnswer;
    
    if (isCorrect) {
      toast({
        title: "🎉 Resposta Correta!",
        description: "Você dominou este conceito!",
      });
    } else {
      toast({
        title: "❌ Resposta Incorreta",
        description: "Revise o conteúdo e tente novamente.",
        variant: "destructive"
      });
    }
    
    // Auto-complete lesson if quiz is correct
    if (isCorrect && !isCompleted) {
      setTimeout(handleCompleteLesson, 1000);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="max-w-4xl mx-auto px-2 lg:px-0"
    >
      {/* Header */}
      <div className="mb-4 lg:mb-6">
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-3 lg:mb-4 text-gray-400 hover:text-white text-sm lg:text-base"
          data-testid="button-back-to-course"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar para o Curso
        </Button>

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-3 lg:mb-4">
          <div>
            <p className="text-xs lg:text-sm text-gray-400 mb-1">{courseTitle}</p>
            <h1 className="text-lg lg:text-2xl font-bold" data-testid="text-lesson-title">
              {lesson.title}
            </h1>
          </div>
          
          <div className="text-left lg:text-right mt-2 lg:mt-0">
            <p className="text-xs lg:text-sm text-gray-400">
              Lição {lessonNumber} de {totalLessons}
            </p>
            {isCompleted && (
              <Badge variant="default" className="bg-green-500/20 text-green-400 mt-1 text-xs lg:text-sm">
                <CheckCircle className="w-3 h-3 mr-1" />
                Concluída
              </Badge>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4 lg:mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs lg:text-sm text-gray-400">Progresso da Lição</span>
            <span className="text-xs lg:text-sm font-medium">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Lesson Meta */}
        <div className="flex items-center gap-2 lg:gap-4 mb-4 lg:mb-6 flex-wrap">
          <Badge variant="outline" className="text-xs">
            {lesson.type === 'text' && 'Leitura'}
            {lesson.type === 'video' && 'Vídeo'}
            {lesson.type === 'interactive' && 'Interativo'}
          </Badge>
          
          <div className="text-xs lg:text-sm text-gray-400">
            ⏱️ {lesson.duration}
          </div>
          
          {lesson.quiz && (
            <Badge variant="outline" className="text-xs">
              📝 Inclui Quiz
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <Card className="mb-4 lg:mb-6 border border-border">
        <CardContent className="p-4 lg:p-6 xl:p-8">
          <div className="prose prose-invert max-w-none">
            <ReactMarkdown
              components={{
                h1: ({ children }) => <h1 className="text-xl lg:text-3xl font-bold mb-4 lg:mb-6 text-white">{children}</h1>,
                h2: ({ children }) => <h2 className="text-lg lg:text-2xl font-semibold mt-6 lg:mt-8 mb-3 lg:mb-4 text-white">{children}</h2>,
                h3: ({ children }) => <h3 className="text-base lg:text-xl font-semibold mt-4 lg:mt-6 mb-2 lg:mb-3 text-white">{children}</h3>,
                p: ({ children }) => <p className="mb-3 lg:mb-4 text-sm lg:text-base text-gray-300 leading-relaxed">{children}</p>,
                ul: ({ children }) => <ul className="mb-4 space-y-2">{children}</ul>,
                li: ({ children }) => <li className="text-gray-300 ml-4">{children}</li>,
                strong: ({ children }) => <strong className="text-white font-semibold">{children}</strong>,
                code: ({ children }) => <code className="bg-gray-800 px-2 py-1 rounded text-green-400 text-sm">{children}</code>,
                pre: ({ children }) => <pre className="bg-gray-800 p-4 rounded-lg overflow-x-auto mb-4">{children}</pre>,
                blockquote: ({ children }) => <blockquote className="border-l-4 border-primary pl-4 my-4 text-gray-400 italic">{children}</blockquote>
              }}
            >
              {lesson.content}
            </ReactMarkdown>
          </div>
        </CardContent>
      </Card>

      {/* Interactive Tour Section */}
      {lesson.type === 'interactive' && lesson.id === 'platform-intro' && (
        <Card className="mb-6 border border-blue-500/30 bg-gradient-to-r from-blue-500/10 to-purple-500/10">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Play className="w-6 h-6 text-blue-400" />
              <h3 className="text-lg font-semibold text-white">Tour Interativo da Plataforma</h3>
            </div>
            
            <p className="mb-6 text-gray-300 leading-relaxed">
              Agora vamos fazer um tour completo pela plataforma! Você será guiado passo a passo através de todas as funcionalidades em tempo real. 
              Durante o tour, você visitará todas as páginas principais e aprenderá como usar cada recurso.
            </p>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                Dashboard e estatísticas
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                Análise de swing trading
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                Revisão de trades
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                Análise de scalping
              </div>
            </div>
            
            <Button 
              onClick={handleStartTour}
              size="lg"
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium"
              data-testid="button-start-tour"
            >
              <Play className="w-5 h-5 mr-2" />
              Iniciar Tour Interativo
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Quiz Section */}
      {lesson.quiz && (
        <Card className="mb-6 border border-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="w-5 h-5 text-blue-400" />
              <h3 className="text-lg font-semibold">Quiz de Verificação</h3>
            </div>
            
            <p className="mb-6 text-gray-300">{lesson.quiz.question}</p>
            
            <div className="space-y-3 mb-6">
              {lesson.quiz.options.map((option, index) => (
                <label
                  key={index}
                  className={`block p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedAnswer === index
                      ? 'border-primary bg-primary/10'
                      : 'border-gray-600 hover:border-gray-500'
                  } ${
                    quizCompleted
                      ? index === lesson.quiz!.correctAnswer
                        ? 'border-green-500 bg-green-500/10'
                        : selectedAnswer === index && index !== lesson.quiz!.correctAnswer
                        ? 'border-red-500 bg-red-500/10'
                        : 'opacity-60'
                      : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="quiz-answer"
                    value={index}
                    checked={selectedAnswer === index}
                    onChange={() => setSelectedAnswer(index)}
                    disabled={quizCompleted}
                    className="sr-only"
                  />
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedAnswer === index ? 'border-primary bg-primary' : 'border-gray-400'
                    }`}>
                      {selectedAnswer === index && (
                        <div className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </div>
                    <span className="text-gray-300">{option}</span>
                  </div>
                </label>
              ))}
            </div>
            
            {!quizCompleted ? (
              <Button
                onClick={handleQuizSubmit}
                disabled={selectedAnswer === null}
                className="w-full"
                data-testid="button-submit-quiz"
              >
                Verificar Resposta
              </Button>
            ) : (
              showExplanation && (
                <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
                  <h4 className="font-semibold text-blue-400 mb-2">Explicação:</h4>
                  <p className="text-gray-300">{lesson.quiz.explanation}</p>
                </div>
              )
            )}
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 lg:gap-0">
        <Button
          variant="outline"
          onClick={onPrev}
          disabled={!onPrev}
          data-testid="button-prev-lesson"
          className="w-full lg:w-auto"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Anterior
        </Button>

        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2 lg:gap-3">
          {!isCompleted && (
            <Button
              onClick={handleCompleteLesson}
              variant="default"
              data-testid="button-complete-lesson"
              className="w-full lg:w-auto text-sm lg:text-base"
            >
              <Award className="w-4 h-4 mr-2" />
              Marcar como Concluída
            </Button>
          )}
          
          <Button
            onClick={onNext}
            disabled={!onNext}
            data-testid="button-next-lesson"
            className="w-full lg:w-auto"
          >
            Próxima
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}