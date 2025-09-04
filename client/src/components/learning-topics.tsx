import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { LEARNING_TOPICS } from "@/lib/constants";

export function LearningTopics() {
  const { toast } = useToast();

  const handleLearnTopic = (topicTitle: string) => {
    toast({
      title: "Starting Lesson",
      description: `Opening lesson: ${topicTitle}`,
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
                  {topic.title}
                </h4>
                <div className="flex items-center space-x-2">
                  {topic.difficulty && (
                    <span className={`px-2 py-1 rounded-md text-sm ${topic.color}`}>
                      {topic.difficulty}
                    </span>
                  )}
                  <span className="bg-secondary text-gray-300 px-2 py-1 rounded-md text-sm">
                    {topic.category}
                  </span>
                </div>
              </div>
              <p className="text-gray-400 text-sm mb-4" data-testid={`text-topic-description-${index}`}>
                {topic.description}
              </p>
              <Button
                onClick={() => handleLearnTopic(topic.title)}
                size="sm"
                data-testid={`button-learn-topic-${index}`}
              >
                Learn This Topic
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
