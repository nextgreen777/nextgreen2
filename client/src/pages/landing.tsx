import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  TrendingUp, 
  Activity, 
  Search, 
  GraduationCap, 
  Upload, 
  Brain, 
  Target, 
  Zap, 
  BarChart3, 
  Shield, 
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Twitter,
  Linkedin,
  Mail,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Navbar } from "@/components/navbar";
import { AuthModal } from "@/components/auth-modal";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "wouter";
import logoUrl from "@assets/ChatGPT Image 5 de set. de 2025, 21_51_58_1757119927164.png";

export default function Landing() {
  const [, setLocation] = useLocation();
  const [authModal, setAuthModal] = useState<"login" | "signup" | null>(null);
  const [faqOpen, setFaqOpen] = useState<number | null>(null);
  const [currentTestimonials, setCurrentTestimonials] = useState(0);
  const { user } = useAuth();
  const { t } = useLanguage();

  // Lista completa de depoimentos (20+ diferentes)
  const allTestimonials = [
    {
      name: "Lucas Silva",
      role: "Day Trader",
      age: "28 anos",
      image: "https://randomuser.me/api/portraits/men/1.jpg",
      quote: "Em 3 meses usando o NEXTGREEN, consegui aumentar minha taxa de acerto de 55% para 78%. A IA consegue detectar padrões que eu nem percebia antes!"
    },
    {
      name: "Ana Rodrigues", 
      role: "Swing Trader",
      age: "25 anos",
      image: "https://randomuser.me/api/portraits/women/2.jpg",
      quote: "Trabalho o dia todo e só consigo operar à noite. O NEXTGREEN me ajuda a identificar as melhores oportunidades em poucos minutos. Já fiz mais de R$ 15.000 só este mês!"
    },
    {
      name: "Pedro Costa",
      role: "Scalper",
      age: "29 anos", 
      image: "https://randomuser.me/api/portraits/men/3.jpg",
      quote: "Como scalper, velocidade é tudo. A análise instantânea da IA me permite entrar e sair das operações no timing perfeito. Já eliminei 90% dos meus prejuízos!"
    },
    {
      name: "Maria Santos",
      role: "Day Trader",
      age: "32 anos",
      image: "https://randomuser.me/api/portraits/women/4.jpg",
      quote: "A precisão das análises é impressionante! Em 2 meses já recuperei minha conta e estou operando com muito mais confiança."
    },
    {
      name: "João Ferreira",
      role: "Swing Trader", 
      age: "35 anos",
      image: "https://randomuser.me/api/portraits/men/5.jpg",
      quote: "Trabalho em construção civil e só posso operar nos fins de semana. O NEXTGREEN me permite fazer análises rápidas e certeiras!"
    },
    {
      name: "Carla Mendes",
      role: "Scalper",
      age: "27 anos",
      image: "https://randomuser.me/api/portraits/women/6.jpg",
      quote: "Sou iniciante no scalping e o NEXTGREEN me salvou de muitos erros. A IA me ensinou a ler padrões que levaria anos para aprender sozinha."
    },
    {
      name: "Roberto Lima",
      role: "Day Trader",
      age: "42 anos",
      image: "https://randomuser.me/api/portraits/men/7.jpg",
      quote: "Depois de 10 anos no mercado, finalmente encontrei uma ferramenta que realmente funciona. Meus resultados melhoraram 300%!"
    },
    {
      name: "Isabella Alves",
      role: "Swing Trader",
      age: "30 anos",
      image: "https://randomuser.me/api/portraits/women/8.jpg",
      quote: "Como mãe de dois filhos, preciso de análises rápidas e eficientes. O NEXTGREEN me permite operar nos intervalos do meu dia!"
    },
    {
      name: "Carlos Eduardo",
      role: "Scalper",
      age: "26 anos",
      image: "https://randomuser.me/api/portraits/men/9.jpg",
      quote: "Estudante de economia que faz trading para pagar a faculdade. Com o NEXTGREEN, consigo ser consistente nas operações!"
    },
    {
      name: "Fernanda Souza",
      role: "Day Trader",
      age: "31 anos",
      image: "https://randomuser.me/api/portraits/women/10.jpg",
      quote: "Trabalho como enfermeira e faço trading nas folgas. A IA me ajuda a não perder tempo com análises demoradas."
    },
    {
      name: "Marcos Oliveira",
      role: "Swing Trader",
      age: "39 anos",
      image: "https://randomuser.me/api/portraits/men/11.jpg",
      quote: "Professor universitário que descobriu no trading uma renda extra. O NEXTGREEN tornou tudo mais simples e lucrativo!"
    },
    {
      name: "Juliana Castro",
      role: "Scalper",
      age: "24 anos",
      image: "https://randomuser.me/api/portraits/women/12.jpg",
      quote: "Recém-formada em administração, estou construindo minha independência financeira. O NEXTGREEN me deu a confiança necessária!"
    },
    {
      name: "Ricardo Barbosa",
      role: "Day Trader",
      age: "37 anos",
      image: "https://randomuser.me/api/portraits/men/13.jpg",
      quote: "Gerente de vendas que usa o trading como diversificação. Com o NEXTGREEN, minha performance melhorou drasticamente!"
    },
    {
      name: "Amanda Pereira",
      role: "Swing Trader",
      age: "28 anos",
      image: "https://randomuser.me/api/portraits/women/14.jpg",
      quote: "Designer freelancer que faz swing trading nos intervalos dos projetos. A IA identifica oportunidades que eu perderia!"
    },
    {
      name: "Diego Santos",
      role: "Scalper", 
      age: "33 anos",
      image: "https://randomuser.me/api/portraits/men/15.jpg",
      quote: "Motorista de aplicativo que descobriu o scalping. O NEXTGREEN me permite operar entre as corridas com segurança!"
    },
    {
      name: "Camila Rocha",
      role: "Day Trader",
      age: "29 anos",
      image: "https://randomuser.me/api/portraits/women/16.jpg",
      quote: "Analista de marketing que decidiu empreender no trading. Em 4 meses já consegui minha primeira meta de lucro!"
    },
    {
      name: "Bruno Martins",
      role: "Swing Trader",
      age: "41 anos",
      image: "https://randomuser.me/api/portraits/men/17.jpg",
      quote: "Contador que sempre quis investir mas não tinha tempo para análises. O NEXTGREEN revolucionou minha estratégia!"
    },
    {
      name: "Patrícia Lima",
      role: "Scalper",
      age: "26 anos",
      image: "https://randomuser.me/api/portraits/women/18.jpg",
      quote: "Veterinária que faz scalping nos intervalos das consultas. A velocidade da análise da IA é perfeita para minha rotina!"
    },
    {
      name: "Gabriel Costa",
      role: "Day Trader",
      age: "34 anos",
      image: "https://randomuser.me/api/portraits/men/19.jpg",
      quote: "Engenheiro de software que aplica lógica no trading. O NEXTGREEN complementa perfeitamente minha abordagem analítica!"
    },
    {
      name: "Renata Silva",
      role: "Swing Trader",
      age: "36 anos",
      image: "https://randomuser.me/api/portraits/women/20.jpg",
      quote: "Psicóloga que usa trading para complementar renda. A IA me ajuda a manter a disciplina emocional nas operações!"
    },
    {
      name: "Felipe Nunes",
      role: "Scalper",
      age: "25 anos",
      image: "https://randomuser.me/api/portraits/men/21.jpg",
      quote: "Estudante de TI que paga os estudos com trading. O NEXTGREEN me deu a base sólida que eu precisava para ser consistente!"
    }
  ];

  // Rotação automática dos depoimentos a cada 8 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonials(prev => (prev + 3) % allTestimonials.length);
    }, 8000);

    return () => clearInterval(interval);
  }, [allTestimonials.length]);

  // Função para obter os 3 depoimentos atuais
  const getDisplayedTestimonials = () => {
    return [
      allTestimonials[currentTestimonials % allTestimonials.length],
      allTestimonials[(currentTestimonials + 1) % allTestimonials.length], 
      allTestimonials[(currentTestimonials + 2) % allTestimonials.length]
    ];
  };

  const handleGetStarted = () => {
    if (user) {
      setLocation("/dashboard");
    } else {
      setAuthModal("signup");
    }
  };

  const features = [
    {
      icon: Zap,
      title: t("features.aiAnalysis"),
      description: t("features.aiAnalysisDesc")
    },
    {
      icon: TrendingUp,
      title: t("features.swingTrading"),
      description: t("features.swingTradingDesc")
    },
    {
      icon: Activity,
      title: t("features.scalpTrading"),
      description: t("features.scalpTradingDesc")
    },
    {
      icon: BarChart3,
      title: t("features.priceAction"),
      description: t("features.priceActionDesc")
    },
    {
      icon: Shield,
      title: t("features.riskManagement"),
      description: t("features.riskManagementDesc")
    },
    {
      icon: BookOpen,
      title: t("features.journaling"),
      description: t("features.journalingDesc")
    }
  ];

  const faqs = [
    {
      question: t("faq.q1"),
      answer: t("faq.a1")
    },
    {
      question: t("faq.q2"),
      answer: t("faq.a2")
    },
    {
      question: t("faq.q3"),
      answer: t("faq.a3")
    }
  ];

  return (
    <div className="landing-bg text-white min-h-screen">
      <Navbar onLogin={() => setAuthModal("login")} onSignup={() => setAuthModal("signup")} />
      
      {/* Hero Section */}
      <section className="px-4 sm:px-6 lg:px-8 pt-16 pb-24">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
                {t("landing.heroTitle")}
              </h1>
              <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                {t("landing.heroSubtitle")}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={handleGetStarted}
                  size="lg" 
                  className="text-lg px-8 py-4"
                  data-testid="button-analyze-chart"
                >
                  {t("landing.analyzeChart")}
                </Button>
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="text-lg px-8 py-4"
                  data-testid="button-view-pricing"
                  onClick={() => {
                    document.getElementById('pricing')?.scrollIntoView({ 
                      behavior: 'smooth' 
                    });
                  }}
                >
                  {t("landing.viewPricing")}
                </Button>
              </div>
            </motion.div>
            
            {/* Hero Chart Demo */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative mt-8 lg:mt-0"
            >
              <Card className="p-4 sm:p-6 shadow-lg border border-border">
                <CardContent className="p-0">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                    <h3 className="font-semibold text-sm sm:text-base" data-testid="text-analysis-title">BTC/USD Analysis</h3>
                    <span className="bg-green-500 text-black px-2 py-1 rounded-md text-xs sm:text-sm font-medium self-start sm:self-auto" data-testid="text-signal">
                      BUY SIGNAL
                    </span>
                  </div>
                  {/* Simple chart visualization with SVG */}
                  <svg width="100%" height="160" viewBox="0 0 400 160" className="mb-4 sm:h-[200px]">
                    <defs>
                      <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style={{ stopColor: "#7C3AED", stopOpacity: 0.3 }} />
                        <stop offset="100%" style={{ stopColor: "#7C3AED", stopOpacity: 0 }} />
                      </linearGradient>
                    </defs>
                    <polyline 
                      fill="none" 
                      stroke="#7C3AED" 
                      strokeWidth="2" 
                      points="20,120 60,90 100,100 140,70 180,80 220,50 260,60 300,30 340,40 380,20"
                    />
                    <polygon 
                      fill="url(#chartGradient)" 
                      points="20,120 60,90 100,100 140,70 180,80 220,50 260,60 300,30 340,40 380,20 380,140 20,140"
                    />
                    <line 
                      x1="20" y1="80" x2="380" y2="80" 
                      stroke="#ef4444" 
                      strokeWidth="1" 
                      strokeDasharray="5,5" 
                      opacity="0.7"
                    />
                    <line 
                      x1="20" y1="120" x2="380" y2="120" 
                      stroke="#22c55e" 
                      strokeWidth="1" 
                      strokeDasharray="5,5" 
                      opacity="0.7"
                    />
                  </svg>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs sm:text-sm">
                    <span className="text-primary font-medium" data-testid="text-confidence">87% Confidence</span>
                    <span className="text-gray-400" data-testid="text-pattern">Cup & Handle Pattern</span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trusted by Section */}
      <section className="px-4 sm:px-6 lg:px-8 py-16 border-t border-gray-800">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-gray-400 mb-8">{t("landing.trustedBy")}</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center opacity-60">
            <div className="text-center">
              <div className="text-2xl font-bold">USA</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">Brazil</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">Europe</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">Asia</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-4 sm:px-6 lg:px-8 py-24">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{t("landing.howItWorks")}</h2>
            <p className="text-xl text-gray-300">{t("landing.stepsSubtitle")}</p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Upload, title: t("landing.uploadStep"), description: t("landing.uploadDesc") },
              { icon: Brain, title: t("landing.analysisStep"), description: t("landing.analysisDesc") },
              { icon: Target, title: t("landing.tradePlanStep"), description: t("landing.tradePlanDesc") }
            ].map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="bg-primary/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <step.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-4">{step.title}</h3>
                <p className="text-gray-400">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 sm:px-6 lg:px-8 py-24 bg-card">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{t("landing.powerfulFeatures")}</h2>
            <p className="text-xl text-gray-300">{t("landing.featuresSubtitle")}</p>
          </motion.div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="p-6 bg-secondary border border-border">
                  <CardContent className="p-0">
                    <div className="bg-primary/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                      <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                    <p className="text-gray-400">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-4 sm:px-6 lg:px-8 py-24">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">O que nossos traders estão dizendo</h2>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {getDisplayedTestimonials().map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
              >
                <Card className="p-8 border border-border">
                  <CardContent className="p-0">
                    <div className="flex items-center mb-4">
                      <img 
                        src={testimonial.image}
                        alt={`${testimonial.name} headshot`}
                        className="w-12 h-12 rounded-full mr-4"
                        data-testid={`img-testimonial-${index}`}
                      />
                      <div>
                        <div className="font-semibold" data-testid={`text-testimonial-name-${index}`}>
                          {testimonial.name}
                        </div>
                        <div className="text-sm text-gray-400" data-testid={`text-testimonial-role-${index}`}>
                          {testimonial.role} • {testimonial.age}
                        </div>
                      </div>
                      <div className="ml-auto bg-green-500 text-black px-2 py-1 rounded-md text-xs font-medium">
                        ✓ Verificado
                      </div>
                    </div>
                    <p className="text-gray-300 italic" data-testid={`text-testimonial-quote-${index}`}>
                      "{testimonial.quote}"
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="px-4 sm:px-6 lg:px-8 py-24 bg-card">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Planos de Assinatura</h2>
            <p className="text-xl text-gray-300">Escolha o plano perfeito para seu estilo de trading</p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Plano Mensal */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="p-8 bg-secondary border border-border relative h-full">
                <CardContent className="p-0">
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-bold mb-2">Mensal</h3>
                    <div className="text-3xl font-bold text-primary mb-2">
                      R$97,80<span className="text-sm text-gray-400">/mês</span>
                    </div>
                    <p className="text-gray-400">Flexibilidade total para testar</p>
                  </div>
                  
                  <ul className="space-y-3 mb-8">
                    <li className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">3.000 requisições por mês</span>
                    </li>
                    <li className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Análise IA de gráficos</span>
                    </li>
                    <li className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Chat integrado com GPT</span>
                    </li>
                    <li className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Suporte básico</span>
                    </li>
                  </ul>
                  
                  <Button 
                    onClick={() => window.open('https://pay.kirvano.com/3ffdf6fe-d142-432c-9740-feb573a352b1', '_blank')}
                    className="w-full py-3"
                    variant="outline"
                    data-testid="button-mensal-plan"
                  >
                    Começar Agora
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Plano Semestral - Popular */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <Card className="p-8 bg-gradient-to-b from-primary/20 to-secondary border-2 border-primary relative h-full">
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold">
                    Mais Popular
                  </span>
                </div>
                <CardContent className="p-0">
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-bold mb-2">Semestral</h3>
                    <div className="text-3xl font-bold text-primary mb-2">
                      R$497,00<span className="text-sm text-gray-400">/6 meses</span>
                    </div>
                    <p className="text-gray-400">Melhor custo-benefício</p>
                    <p className="text-xs text-green-400 mt-1">Economia de 33%</p>
                  </div>
                  
                  <ul className="space-y-3 mb-8">
                    <li className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">15.000 requisições por semestre</span>
                    </li>
                    <li className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Análise IA de gráficos</span>
                    </li>
                    <li className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Chat integrado com GPT</span>
                    </li>
                    <li className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Suporte prioritário</span>
                    </li>
                    <li className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Relatórios avançados</span>
                    </li>
                  </ul>
                  
                  <Button 
                    onClick={() => window.open('https://pay.kirvano.com/3ffdf6fe-d142-432c-9740-feb573a352b1', '_blank')}
                    className="w-full py-3"
                    data-testid="button-semestral-plan"
                  >
                    Assinar Agora
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Plano Anual */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              viewport={{ once: true }}
            >
              <Card className="p-8 bg-secondary border border-border relative h-full">
                <CardContent className="p-0">
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-bold mb-2">Anual</h3>
                    <div className="text-3xl font-bold text-primary mb-2">
                      R$897,00<span className="text-sm text-gray-400">/ano</span>
                    </div>
                    <p className="text-gray-400">Máximo valor para profissionais</p>
                    <p className="text-xs text-green-400 mt-1">Economia de 42%</p>
                  </div>
                  
                  <ul className="space-y-3 mb-8">
                    <li className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">40.000 requisições por ano</span>
                    </li>
                    <li className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Análise IA de gráficos</span>
                    </li>
                    <li className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Chat integrado com GPT</span>
                    </li>
                    <li className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Suporte VIP</span>
                    </li>
                    <li className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Relatórios avançados</span>
                    </li>
                    <li className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Acesso a recursos beta</span>
                    </li>
                  </ul>
                  
                  <Button 
                    onClick={() => window.open('https://pay.kirvano.com/3ffdf6fe-d142-432c-9740-feb573a352b1', '_blank')}
                    className="w-full py-3"
                    variant="outline"
                    data-testid="button-anual-plan"
                  >
                    Assinar Anual
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Garantia */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-full px-6 py-3">
              <Check className="w-5 h-5 text-green-500" />
              <span className="text-green-400 font-medium">Garantia de 7 dias ou seu dinheiro de volta</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="px-4 sm:px-6 lg:px-8 py-24">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{t("landing.faq")}</h2>
          </motion.div>
          
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <Card key={index} className="border border-border">
                <CardContent className="p-0">
                  <button 
                    className="w-full p-6 text-left flex items-center justify-between focus:outline-none"
                    onClick={() => setFaqOpen(faqOpen === index ? null : index)}
                    data-testid={`button-faq-${index}`}
                  >
                    <span className="text-lg font-semibold">{faq.question}</span>
                    <ChevronDown 
                      className={`w-5 h-5 transition-transform ${faqOpen === index ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {faqOpen === index && (
                    <div className="px-6 pb-6">
                      <p className="text-gray-400" data-testid={`text-faq-answer-${index}`}>
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative border-t border-gray-800/50 bg-gradient-to-t from-black/50 to-transparent">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="relative px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-7xl mx-auto">
            
            {/* Newsletter Section */}
            <div className="mb-16 text-center">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="max-w-2xl mx-auto"
              >
                <h3 className="text-2xl md:text-3xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Receba insights exclusivos de trading
                </h3>
                <p className="text-gray-400 mb-8">
                  Estratégias, análises de mercado e dicas dos melhores traders diretamente no seu e-mail
                </p>
                <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                  <input
                    type="email"
                    placeholder="Seu melhor e-mail"
                    className="flex-1 bg-secondary/50 border border-border rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-primary transition-colors"
                  />
                  <button className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-semibold transition-all hover:scale-105 whitespace-nowrap">
                    Quero receber
                  </button>
                </div>
              </motion.div>
            </div>

            {/* Footer Content */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
              
              {/* Brand Column */}
              <div className="lg:col-span-2">
                <div className="flex items-center space-x-3 mb-6">
                  <img 
                    src={logoUrl} 
                    alt="NEXTGREEN Logo" 
                    className="h-12 w-auto transition-all duration-300 hover:scale-105"
                  />
                  <div>
                    <h4 className="text-xl font-bold text-white">NEXTGREEN</h4>
                    <p className="text-primary text-sm">Trading Intelligence</p>
                  </div>
                </div>
                <p className="text-gray-400 mb-6 leading-relaxed">
                  Transformando traders iniciantes em profissionais através de análises inteligentes, 
                  padrões avançados e estratégias comprovadas no mercado financeiro.
                </p>
                
                {/* Social Media */}
                <div className="flex space-x-4">
                  <a 
                    href="#" 
                    className="group bg-secondary/50 hover:bg-primary/20 border border-border hover:border-primary/50 rounded-lg p-3 transition-all"
                  >
                    <Twitter className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors" />
                  </a>
                  <a 
                    href="#" 
                    className="group bg-secondary/50 hover:bg-primary/20 border border-border hover:border-primary/50 rounded-lg p-3 transition-all"
                  >
                    <Linkedin className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors" />
                  </a>
                  <a 
                    href="#" 
                    className="group bg-secondary/50 hover:bg-primary/20 border border-border hover:border-primary/50 rounded-lg p-3 transition-all"
                  >
                    <Mail className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors" />
                  </a>
                  <a 
                    href="#" 
                    className="group bg-secondary/50 hover:bg-primary/20 border border-border hover:border-primary/50 rounded-lg p-3 transition-all"
                  >
                    <div className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors">
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2.04c-5.5 0-9.96 4.46-9.96 9.96 0 4.41 2.87 8.17 6.84 9.5.5.09.68-.22.68-.48 0-.24-.01-.87-.01-1.71-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02.8-.22 1.65-.33 2.5-.33.85 0 1.7.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85 0 1.34-.01 2.42-.01 2.75 0 .27.18.58.69.48C21.13 18.21 24 14.45 24 10c0-5.5-4.46-9.96-9.96-9.96z"/>
                      </svg>
                    </div>
                  </a>
                </div>
              </div>

              {/* Plataforma */}
              <div>
                <h4 className="font-bold text-white mb-6">Plataforma</h4>
                <ul className="space-y-3">
                  <li><a href="#features" className="text-gray-400 hover:text-primary transition-colors flex items-center group">
                    <ChevronRight className="w-4 h-4 mr-2 transform group-hover:translate-x-1 transition-transform" />
                    Análise de Charts
                  </a></li>
                  <li><a href="#pricing" className="text-gray-400 hover:text-primary transition-colors flex items-center group">
                    <ChevronRight className="w-4 h-4 mr-2 transform group-hover:translate-x-1 transition-transform" />
                    Calculadora de Risco
                  </a></li>
                  <li><a href="/dashboard" className="text-gray-400 hover:text-primary transition-colors flex items-center group">
                    <ChevronRight className="w-4 h-4 mr-2 transform group-hover:translate-x-1 transition-transform" />
                    Dashboard
                  </a></li>
                  <li><a href="#" className="text-gray-400 hover:text-primary transition-colors flex items-center group">
                    <ChevronRight className="w-4 h-4 mr-2 transform group-hover:translate-x-1 transition-transform" />
                    Journal de Trades
                  </a></li>
                  <li><a href="#" className="text-gray-400 hover:text-primary transition-colors flex items-center group">
                    <ChevronRight className="w-4 h-4 mr-2 transform group-hover:translate-x-1 transition-transform" />
                    Educação
                  </a></li>
                </ul>
              </div>

              {/* Suporte */}
              <div>
                <h4 className="font-bold text-white mb-6">Suporte</h4>
                <ul className="space-y-3">
                  <li><a href="#faq" className="text-gray-400 hover:text-primary transition-colors flex items-center group">
                    <ChevronRight className="w-4 h-4 mr-2 transform group-hover:translate-x-1 transition-transform" />
                    FAQ
                  </a></li>
                  <li><a href="#" className="text-gray-400 hover:text-primary transition-colors flex items-center group">
                    <ChevronRight className="w-4 h-4 mr-2 transform group-hover:translate-x-1 transition-transform" />
                    Central de Ajuda
                  </a></li>
                  <li><a href="#" className="text-gray-400 hover:text-primary transition-colors flex items-center group">
                    <ChevronRight className="w-4 h-4 mr-2 transform group-hover:translate-x-1 transition-transform" />
                    Contato
                  </a></li>
                  <li><a href="#" className="text-gray-400 hover:text-primary transition-colors flex items-center group">
                    <ChevronRight className="w-4 h-4 mr-2 transform group-hover:translate-x-1 transition-transform" />
                    Status do Sistema
                  </a></li>
                  <li>
                    <div className="flex items-center space-x-2 text-gray-400">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-sm">Todos os sistemas operacionais</span>
                    </div>
                  </li>
                </ul>
              </div>

              {/* Legal */}
              <div>
                <h4 className="font-bold text-white mb-6">Legal</h4>
                <ul className="space-y-3">
                  <li><a href="#" className="text-gray-400 hover:text-primary transition-colors flex items-center group">
                    <ChevronRight className="w-4 h-4 mr-2 transform group-hover:translate-x-1 transition-transform" />
                    Termos de Uso
                  </a></li>
                  <li><a href="#" className="text-gray-400 hover:text-primary transition-colors flex items-center group">
                    <ChevronRight className="w-4 h-4 mr-2 transform group-hover:translate-x-1 transition-transform" />
                    Política de Privacidade
                  </a></li>
                  <li><a href="#" className="text-gray-400 hover:text-primary transition-colors flex items-center group">
                    <ChevronRight className="w-4 h-4 mr-2 transform group-hover:translate-x-1 transition-transform" />
                    Cookies
                  </a></li>
                  <li><a href="#" className="text-gray-400 hover:text-primary transition-colors flex items-center group">
                    <ChevronRight className="w-4 h-4 mr-2 transform group-hover:translate-x-1 transition-transform" />
                    Licenças
                  </a></li>
                </ul>

                {/* Language Selector */}
                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-400 mb-2">Idioma</label>
                  <select className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-primary transition-colors">
                    <option value="pt">🇧🇷 Português</option>
                    <option value="en">🇺🇸 English</option>
                    <option value="es">🇪🇸 Español</option>
                  </select>
                </div>
              </div>
            </div>
            
            {/* Bottom Bar */}
            <div className="border-t border-gray-800/50 pt-8">
              <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
                <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                  <p className="text-gray-400 text-sm">
                    © 2025 <span className="text-white font-semibold">NEXTGREEN</span>. Todos os direitos reservados.
                  </p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                      Desenvolvido com ❤️ para traders
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-6 text-sm text-gray-500">
                  <span className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-green-500" />
                    SSL Protegido
                  </span>
                  <span className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-primary" />
                    99.9% Uptime
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      {authModal && (
        <AuthModal 
          type={authModal} 
          onClose={() => setAuthModal(null)}
          onSwitch={(type) => setAuthModal(type)}
        />
      )}
    </div>
  );
}
