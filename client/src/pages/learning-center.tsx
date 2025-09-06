import { useState } from "react";
import { motion } from "framer-motion";
import { Bot, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Sidebar } from "@/components/sidebar";
import { LanguageSwitcher } from "@/components/language-switcher";
import { LearningTopics } from "@/components/learning-topics";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function LearningCenter() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [lessonQuery, setLessonQuery] = useState("");
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  if (!user) {
    setLocation("/");
    return null;
  }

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
      
      <div className="flex-1 lg:ml-16 ml-0">
        {/* Topbar */}
        <div className="surface-1 px-4 lg:px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h1 className="text-xl lg:text-2xl font-bold ml-12 lg:ml-0" data-testid="text-page-title">{t("nav.learning")}</h1>
            <div className="hidden lg:flex items-center space-x-4">
              <LanguageSwitcher />
              <div className="w-8 h-8 bg-gray-600 rounded-full"></div>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="p-4 lg:p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-8">
              <h2 className="text-3xl font-bold mb-2">{t("nav.learning")}</h2>
              <p className="text-gray-400">
                {t("learning.description")}
              </p>
            </div>
            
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
        </div>
      </div>
    </div>
  );
}
