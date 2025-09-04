import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/use-language";
import { LEARNING_TOPICS } from "@/lib/constants";

export function LearningTopics() {
  const { toast } = useToast();
  const { t } = useLanguage();

  const handleLearnTopic = (titleKey: string) => {
    toast({
      title: t("learning.startingLesson"),
      description: `${t("learning.openingLesson")}: ${t(titleKey)}`,
    });
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {LEARNING_TOPICS.map((topic, index) => (
        <motion.div
          key={topic.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: index * 0.05 }}
        >
          <Card className="p-6 border border-border">
            <CardContent className="p-0">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold" data-testid={`text-topic-title-${index}`}>
                  {t(topic.titleKey)}
                </h4>
                <div className="flex items-center space-x-2">
                  {topic.difficultyKey && (
                    <span className={`px-2 py-1 rounded-md text-sm ${topic.color}`}>
                      {t(topic.difficultyKey)}
                    </span>
                  )}
                  <span className="bg-secondary text-gray-300 px-2 py-1 rounded-md text-sm">
                    {t(topic.categoryKey)}
                  </span>
                </div>
              </div>
              <p className="text-gray-400 text-sm mb-4" data-testid={`text-topic-description-${index}`}>
                {t(topic.descriptionKey)}
              </p>
              <Button
                onClick={() => handleLearnTopic(topic.titleKey)}
                size="sm"
                data-testid={`button-learn-topic-${index}`}
              >
                {t("learning.learnThisTopic")}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
