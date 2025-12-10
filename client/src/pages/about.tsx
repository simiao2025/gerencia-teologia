import { Link } from "wouter";
import { BookOpen, Target, Eye, Heart, Users, Award, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";

const values = [
  {
    icon: BookOpen,
    title: "Fidelidade Bíblica",
    description: "Compromisso com a interpretação fiel e contextualizada das Escrituras.",
  },
  {
    icon: Heart,
    title: "Serviço ao Próximo",
    description: "Formação voltada para o amor e o cuidado com a comunidade.",
  },
  {
    icon: Award,
    title: "Excelência Acadêmica",
    description: "Rigor no ensino e na pesquisa teológica.",
  },
];

export default function About() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />

      <main className="flex-1 pt-16">
        <section className="bg-gradient-to-br from-primary/10 via-background to-primary/5 py-24">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-3xl">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">Sobre o Curso</h1>
              <p className="text-lg text-muted-foreground">
                Conheça nossa história, missão e valores. Há mais de uma década formando líderes e servos comprometidos com a Palavra de Deus.
              </p>
            </div>
          </div>
        </section>

        <section className="py-24">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <div className="flex items-center gap-2 text-primary mb-4">
                  <Target className="h-5 w-5" />
                  <span className="font-medium">Nossa Missão</span>
                </div>
                <h2 className="text-3xl font-bold mb-4">
                  Formar servos capacitados para o ministério
                </h2>
                <p className="text-muted-foreground mb-6">
                  Nossa missão é proporcionar uma formação teológica sólida e acessível, 
                  capacitando homens e mulheres para o serviço cristão em suas comunidades. 
                  Acreditamos que o conhecimento bíblico e teológico é fundamental para uma 
                  vida de fé madura e um ministério eficaz.
                </p>
                <p className="text-muted-foreground">
                  Através de nosso currículo cuidadosamente elaborado, oferecemos disciplinas 
                  que abrangem desde os fundamentos da fé até temas avançados de teologia 
                  sistemática e prática ministerial.
                </p>
              </div>
              <div className="bg-card rounded-lg p-8 border">
                <div className="flex items-center gap-2 text-primary mb-4">
                  <Eye className="h-5 w-5" />
                  <span className="font-medium">Nossa Visão</span>
                </div>
                <p className="text-lg leading-relaxed">
                  Ser referência em formação teológica, alcançando comunidades em todo o Brasil 
                  através de uma educação acessível, relevante e transformadora. Sonhamos com 
                  uma igreja mais preparada e comprometida com a Palavra de Deus.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-24 bg-card">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">Nossos Valores</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Os princípios que norteiam nossa atuação e compromisso com a formação teológica.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {values.map((value) => (
                <Card key={value.title} className="border-0 bg-background">
                  <CardContent className="pt-6">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                      <value.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{value.title}</h3>
                    <p className="text-muted-foreground">{value.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">Estrutura do Curso</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Oferecemos três níveis de formação para atender diferentes estágios de aprendizado.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-4">
                    <GraduationCap className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Nível Básico</h3>
                  <p className="text-muted-foreground mb-4">
                    Fundamentos da fé cristã, introdução ao estudo bíblico e princípios de hermenêutica.
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>Introdução à Bíblia</li>
                    <li>Doutrinas Básicas</li>
                    <li>Vida Cristã</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-4">
                    <GraduationCap className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Nível Médio</h3>
                  <p className="text-muted-foreground mb-4">
                    Aprofundamento teológico, estudos dos livros bíblicos e história da igreja.
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>Teologia Sistemática</li>
                    <li>Antigo Testamento</li>
                    <li>Novo Testamento</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mb-4">
                    <GraduationCap className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Nível Avançado</h3>
                  <p className="text-muted-foreground mb-4">
                    Formação ministerial, liderança cristã e temas contemporâneos.
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>Teologia Pastoral</li>
                    <li>Ética Cristã</li>
                    <li>Missões e Evangelismo</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="py-24 bg-primary text-primary-foreground">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold mb-4">Faça parte desta comunidade</h2>
            <p className="text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
              Junte-se a centenas de estudantes que estão transformando suas vidas através do estudo da Palavra de Deus.
            </p>
            <Link href="/matricula">
              <Button size="lg" variant="secondary" data-testid="button-about-matricula">
                Iniciar Matrícula
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
