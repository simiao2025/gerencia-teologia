import { BookOpen, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "wouter";

export function PublicFooter() {
  return (
    <footer className="bg-card border-t">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="h-6 w-6 text-primary" />
              <span className="font-semibold">Curso de Teologia</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Formação teológica de qualidade para servir melhor a Deus e à comunidade.
            </p>
          </div>

          <div>
            <h4 className="font-medium mb-4">Links Rápidos</h4>
            <nav className="flex flex-col gap-2">
              <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Início
              </Link>
              <Link href="/sobre" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Sobre
              </Link>
              <Link href="/matricula" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Matrículas
              </Link>
              <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Área do Aluno
              </Link>
            </nav>
          </div>

          <div>
            <h4 className="font-medium mb-4">Contato</h4>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span>contato@teologia.edu.br</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="h-4 w-4" />
                <span>(11) 99999-9999</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>São Paulo, SP</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-4">Horário de Atendimento</h4>
            <p className="text-sm text-muted-foreground">
              Segunda a Sexta: 8h às 18h
            </p>
            <p className="text-sm text-muted-foreground">
              Sábado: 8h às 12h
            </p>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Curso de Teologia. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
