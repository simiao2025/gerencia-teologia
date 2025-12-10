import { useQuery } from "@tanstack/react-query";
import { Users, BookOpen, FileText, MapPin, Clock, CheckCircle, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { formatCurrency, formatDate } from "@/lib/pix";
import type { PedidoWithDetails, Student } from "@shared/schema";

interface DashboardStats {
  totalStudents: number;
  activeStudents: number;
  totalDisciplinas: number;
  totalPedidos: number;
  pendingPedidos: number;
  paidPedidos: number;
  totalSubnucleos: number;
  totalMonitores: number;
}

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/admin/stats"],
  });

  const { data: recentPedidos = [], isLoading: pedidosLoading } = useQuery<PedidoWithDetails[]>({
    queryKey: ["/api/admin/pedidos/recent"],
  });

  const { data: recentStudents = [], isLoading: studentsLoading } = useQuery<Student[]>({
    queryKey: ["/api/admin/students/recent"],
  });

  if (statsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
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
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Visão geral do sistema acadêmico</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total de Alunos</p>
                <p className="text-2xl font-bold" data-testid="stat-total-students">
                  {stats?.totalStudents || 0}
                </p>
                <p className="text-xs text-muted-foreground">
                  {stats?.activeStudents || 0} ativos
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Disciplinas</p>
                <p className="text-2xl font-bold" data-testid="stat-disciplinas">
                  {stats?.totalDisciplinas || 0}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pedidos Pendentes</p>
                <p className="text-2xl font-bold text-amber-600" data-testid="stat-pending">
                  {stats?.pendingPedidos || 0}
                </p>
                <p className="text-xs text-muted-foreground">
                  {stats?.paidPedidos || 0} pagos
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
                <p className="text-sm text-muted-foreground">Subnúcleos</p>
                <p className="text-2xl font-bold" data-testid="stat-subnucleos">
                  {stats?.totalSubnucleos || 0}
                </p>
                <p className="text-xs text-muted-foreground">
                  {stats?.totalMonitores || 0} monitores
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                <MapPin className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Pedidos Recentes</CardTitle>
              <CardDescription>Últimos pedidos realizados</CardDescription>
            </div>
            <Link href="/admin/pedidos">
              <Button variant="outline" size="sm" data-testid="button-view-all-orders">
                Ver Todos
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {pedidosLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            ) : recentPedidos.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                Nenhum pedido recente
              </p>
            ) : (
              <div className="space-y-4">
                {recentPedidos.slice(0, 5).map((pedido) => (
                  <div
                    key={pedido.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    data-testid={`recent-order-${pedido.id}`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{pedido.disciplina.nome}</p>
                      <p className="text-xs text-muted-foreground">
                        {pedido.student?.name || "Aluno"} - {formatDate(pedido.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="font-medium text-sm">{formatCurrency(pedido.valor)}</p>
                      <StatusBadge status={pedido.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Novos Alunos</CardTitle>
              <CardDescription>Últimas matrículas</CardDescription>
            </div>
            <Link href="/admin/alunos">
              <Button variant="outline" size="sm" data-testid="button-view-all-students">
                Ver Todos
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {studentsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            ) : recentStudents.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                Nenhum aluno recente
              </p>
            ) : (
              <div className="space-y-4">
                {recentStudents.slice(0, 5).map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    data-testid={`recent-student-${student.id}`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{student.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {student.email}
                      </p>
                    </div>
                    <StatusBadge status={student.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="py-8">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-lg font-semibold mb-2">Ações Rápidas</h3>
              <p className="text-muted-foreground">
                Gerencie alunos, disciplinas e pedidos do sistema acadêmico.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/admin/pedidos?status=PENDENTE">
                <Button variant="outline" data-testid="button-pending-orders">
                  <Clock className="mr-2 h-4 w-4" />
                  Pedidos Pendentes
                </Button>
              </Link>
              <Link href="/admin/alunos">
                <Button data-testid="button-manage-students">
                  <Users className="mr-2 h-4 w-4" />
                  Gerenciar Alunos
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
