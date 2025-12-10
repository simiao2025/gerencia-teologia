import { useQuery } from "@tanstack/react-query";
import { BookOpen, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { useAuth } from "@/lib/auth";
import { formatCurrency, formatDate } from "@/lib/pix";
import type { PedidoWithDetails } from "@shared/schema";

export default function StudentDashboard() {
  const { user } = useAuth();

  const { data: pedidos = [], isLoading } = useQuery<PedidoWithDetails[]>({
    queryKey: ["/api/student/pedidos"],
  });

  const pendingCount = pedidos.filter((p) => p.status === "PENDENTE").length;
  const paidCount = pedidos.filter((p) => p.status === "PAGO").length;
  const recentPedidos = pedidos.slice(0, 5);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-2" data-testid="text-welcome">
          Olá, {user?.name?.split(" ")[0] || "Estudante"}!
        </h1>
        <p className="text-muted-foreground">
          Bem-vindo à sua área de estudos. Acompanhe seu progresso e gerencie suas disciplinas.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total de Pedidos</p>
                <p className="text-2xl font-bold" data-testid="text-total-pedidos">
                  {pedidos.length}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pendentes</p>
                <p className="text-2xl font-bold text-amber-600" data-testid="text-pendentes">
                  {pendingCount}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pagos</p>
                <p className="text-2xl font-bold text-emerald-600" data-testid="text-pagos">
                  {paidCount}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Disciplinas</p>
                <p className="text-2xl font-bold" data-testid="text-disciplinas">
                  {paidCount}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {pedidos.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
              <AlertCircle className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Nenhuma disciplina ainda</h3>
            <p className="text-muted-foreground mb-4">
              Você ainda não solicitou nenhuma disciplina. Comece agora!
            </p>
            <Link href="/portal/disciplinas">
              <Button data-testid="button-first-disciplina">
                Ver Disciplinas Disponíveis
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Pedidos Recentes</CardTitle>
              <CardDescription>Seus últimos pedidos de disciplinas</CardDescription>
            </div>
            <Link href="/portal/pedidos">
              <Button variant="outline" size="sm" data-testid="button-view-all-pedidos">
                Ver Todos
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentPedidos.map((pedido) => (
                <div
                  key={pedido.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/50"
                  data-testid={`card-pedido-${pedido.id}`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{pedido.disciplina.nome}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(pedido.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="font-medium">{formatCurrency(pedido.valor)}</p>
                    <StatusBadge status={pedido.status} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="py-8">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-lg font-semibold mb-2">Próximos Passos</h3>
              <p className="text-muted-foreground">
                {pendingCount > 0
                  ? `Você tem ${pendingCount} pedido(s) aguardando pagamento. Complete o pagamento via Pix para liberar suas disciplinas.`
                  : "Continue sua jornada de formação teológica. Explore as disciplinas disponíveis para seu nível."}
              </p>
            </div>
            <Link href="/portal/disciplinas">
              <Button data-testid="button-explore-disciplinas">
                {pendingCount > 0 ? "Ver Pedidos" : "Ver Disciplinas"}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
