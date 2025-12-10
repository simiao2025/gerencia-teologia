import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { BookOpen, Search, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { NivelBadge } from "@/components/status-badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatCurrency } from "@/lib/pix";
import type { Disciplina, StudentWithDetails } from "@shared/schema";

export default function StudentCourses() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [nivelFilter, setNivelFilter] = useState<string>("ALL");
  const [selectedCourse, setSelectedCourse] = useState<Disciplina | null>(null);

  const { data: profile } = useQuery<StudentWithDetails>({
    queryKey: ["/api/student/profile"],
  });

  const { data: disciplinas = [], isLoading } = useQuery<Disciplina[]>({
    queryKey: ["/api/disciplinas"],
  });

  const createOrderMutation = useMutation({
    mutationFn: async (disciplinaId: number) => {
      return apiRequest("POST", "/api/student/pedidos", { disciplinaId });
    },
    onSuccess: (data: any) => {
      toast({
        title: "Pedido criado!",
        description: "Seu pedido foi criado. Realize o pagamento via Pix.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/student/pedidos"] });
      setSelectedCourse(null);
      navigate(`/portal/pedidos/${data.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao criar pedido",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const filteredDisciplinas = disciplinas.filter((d) => {
    const matchesSearch = d.nome.toLowerCase().includes(search.toLowerCase());
    const matchesNivel = nivelFilter === "ALL" || d.nivel === nivelFilter;
    const matchesStudentNivel = !profile || getNivelOrder(d.nivel) <= getNivelOrder(profile.nivel);
    return matchesSearch && matchesNivel && matchesStudentNivel;
  });

  function getNivelOrder(nivel: string): number {
    const order: Record<string, number> = { BASIC: 1, MEDIUM: 2, ADVANCED: 3 };
    return order[nivel] || 1;
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Disciplinas Disponíveis</h1>
        <p className="text-muted-foreground">
          Escolha as disciplinas do seu nível para solicitar
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar disciplinas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
            data-testid="input-search-courses"
          />
        </div>
        <Select value={nivelFilter} onValueChange={setNivelFilter}>
          <SelectTrigger className="w-full sm:w-48" data-testid="select-filter-nivel">
            <SelectValue placeholder="Filtrar por nível" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos os níveis</SelectItem>
            <SelectItem value="BASIC">Básico</SelectItem>
            <SelectItem value="MEDIUM">Médio</SelectItem>
            <SelectItem value="ADVANCED">Avançado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredDisciplinas.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
              <BookOpen className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Nenhuma disciplina encontrada</h3>
            <p className="text-muted-foreground">
              {search
                ? "Tente buscar com outros termos"
                : "Não há disciplinas disponíveis para seu nível no momento."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDisciplinas.map((disciplina) => (
            <Card key={disciplina.id} data-testid={`card-disciplina-${disciplina.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg">{disciplina.nome}</CardTitle>
                  <NivelBadge nivel={disciplina.nivel} />
                </div>
                <CardDescription className="line-clamp-2">
                  {disciplina.descricao || "Disciplina do curso de teologia"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-primary">
                  {formatCurrency(disciplina.valor)}
                </p>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  onClick={() => setSelectedCourse(disciplina)}
                  data-testid={`button-request-${disciplina.id}`}
                >
                  Solicitar Disciplina
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!selectedCourse} onOpenChange={() => setSelectedCourse(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Solicitação</DialogTitle>
            <DialogDescription>
              Você está solicitando a disciplina abaixo. Após confirmar, você receberá
              as instruções para pagamento via Pix.
            </DialogDescription>
          </DialogHeader>
          {selectedCourse && (
            <div className="py-4">
              <div className="bg-muted rounded-lg p-4 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">{selectedCourse.nome}</p>
                    <NivelBadge nivel={selectedCourse.nivel} />
                  </div>
                  <p className="text-lg font-bold">{formatCurrency(selectedCourse.valor)}</p>
                </div>
                {selectedCourse.descricao && (
                  <p className="text-sm text-muted-foreground">{selectedCourse.descricao}</p>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedCourse(null)}>
              Cancelar
            </Button>
            <Button
              onClick={() => selectedCourse && createOrderMutation.mutate(selectedCourse.id)}
              disabled={createOrderMutation.isPending}
              data-testid="button-confirm-order"
            >
              {createOrderMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processando...
                </>
              ) : (
                "Confirmar Pedido"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
