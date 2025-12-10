import { Link } from "wouter";
import { BookOpen, Users, Clock, Award, ChevronRight, GraduationCap, Heart, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";

const features = [
  {
    icon: BookOpen,
    title: "Formação Sólida",
    description: "Currículo completo com disciplinas fundamentais para sua jornada ministerial.",
  },
  {
    icon: Users,
    title: "Comunidade",
    description: "Faça parte de uma rede de estudantes e mentores comprometidos com a fé.",
  },
  {
    icon: Clock,
    title: "Flexibilidade",
    description: "Estude no seu ritmo, com materiais disponíveis a qualquer momento.",
  },
];

const steps = [
  { number: "1", title: "Faça sua Matrícula", description: "Preencha o formulário online" },
  { number: "2", title: "Acesse a Plataforma", description: "Receba sua senha por email" },
  { number: "3", title: "Escolha suas Disciplinas", description: "Selecione os cursos do seu nível" },
  { number: "4", title: "Comece a Estudar", description: "Aprenda e cresça na fé" },
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <section className="relative min-h-[60vh] flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-primary/5 pt-16">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(59,130,246,0.1),transparent_50%)]" />
          <div className="max-w-7xl mx-auto px-6 py-24 text-center relative z-10">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-2 mb-6">
              <GraduationCap className="h-4 w-4" />
              <span className="text-sm font-medium">Matrículas Abertas</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Curso de Teologia
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Aprofunde seu conhecimento bíblico e teológico. Formação completa para líderes e servos comprometidos com a Palavra de Deus.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/sobre">
                <Button variant="outline" size="lg" data-testid="button-conheca">
                  Conheça o Curso
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/matricula">
                <Button size="lg" data-testid="button-matricular-hero">
                  Fazer Matrícula
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="py-24 bg-card">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">Por que escolher nosso curso?</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Oferecemos uma formação teológica de qualidade, acessível e comprometida com os valores cristãos.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {features.map((feature) => (
                <Card key={feature.title} className="border-0 bg-background">
                  <CardContent className="pt-6">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                      <feature.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">Como funciona</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Comece sua jornada de formação teológica em 4 passos simples.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {steps.map((step, index) => (
                <div key={step.number} className="relative">
                  <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg font-bold mb-4">
                      {step.number}
                    </div>
                    <h3 className="font-semibold mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </div>
                  {index < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-6 left-[calc(50%+24px)] w-[calc(100%-48px)] h-0.5 bg-border" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 bg-primary text-primary-foreground">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold mb-4">Pronto para começar sua jornada?</h2>
            <p className="text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
              Junte-se a centenas de estudantes que estão aprofundando seu conhecimento da Palavra de Deus.
            </p>
            <Link href="/matricula">
              <Button size="lg" variant="secondary" data-testid="button-cta-matricula">
                Matricule-se Agora
              </Button>
            </Link>
          </div>
        </section>

        <section className="py-24 bg-card">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">Nossos Valores</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Heart className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Amor pela Palavra</h3>
                <p className="text-muted-foreground">
                  Compromisso com o estudo fiel e reverente das Escrituras Sagradas.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Comunidade</h3>
                <p className="text-muted-foreground">
                  Crescer juntos em conhecimento e prática da fé cristã.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Target className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Excelência</h3>
                <p className="text-muted-foreground">
                  Buscar o melhor na formação e no serviço ao Reino de Deus.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
