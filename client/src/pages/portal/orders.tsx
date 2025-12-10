import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Clock, CheckCircle, XCircle, ChevronRight, FileText } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge, NivelBadge } from "@/components/status-badge";
import { formatCurrency, formatDate } from "@/lib/pix";
import type { PedidoWithDetails } from "@shared/schema";

export default function StudentOrders() {
  const [filter, setFilter] = useState("ALL");

  const { data: pedidos = [], isLoading } = useQuery<PedidoWithDetails[]>({
    queryKey: ["/api/student/pedidos"],
  });

  const filteredPedidos = pedidos.filter((p) => {
    if (filter === "ALL") return true;
    return p.status === filter;
  });

  const stats = {
    total: pedidos.length,
    pending: pedidos.filter((p) => p.status === "PENDENTE").length,
    paid: pedidos.filter((p) => p.status === "PAGO").length,
    cancelled: pedidos.filter((p) => p.status === "CANCELADO").length,
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-12 w-full" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Meus Pedidos</h1>
        <p className="text-muted-foreground">
          Acompanhe o status dos seus pedidos de disciplinas
        </p>
      </div>

      <div className="grid sm:grid-cols-4 gap-4">
        <Card className="cursor-pointer hover-elevate" onClick={() => setFilter("ALL")}>
          <CardContent className="pt-4 pb-4">
            <p className="text-sm text-muted-foreground">Todos</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover-elevate" onClick={() => setFilter("PENDENTE")}>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-500" />
              <p className="text-sm text-muted-foreground">Pendentes</p>
            </div>
            <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover-elevate" onClick={() => setFilter("PAGO")}>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-500" />
              <p className="text-sm text-muted-foreground">Pagos</p>
            </div>
            <p className="text-2xl font-bold text-emerald-600">{stats.paid}</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover-elevate" onClick={() => setFilter("CANCELADO")}>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-gray-500" />
              <p className="text-sm text-muted-foreground">Cancelados</p>
            </div>
            <p className="text-2xl font-bold text-gray-600">{stats.cancelled}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList>
          <TabsTrigger value="ALL" data-testid="tab-all">Todos</TabsTrigger>
          <TabsTrigger value="PENDENTE" data-testid="tab-pendente">Pendentes</TabsTrigger>
          <TabsTrigger value="PAGO" data-testid="tab-pago">Pagos</TabsTrigger>
          <TabsTrigger value="CANCELADO" data-testid="tab-cancelado">Cancelados</TabsTrigger>
        </TabsList>
      </Tabs>

      {filteredPedidos.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Nenhum pedido encontrado</h3>
            <p className="text-muted-foreground mb-4">
              {filter === "ALL"
                ? "Você ainda não fez nenhum pedido."
                : `Não há pedidos com status "${filter.toLowerCase()}".`}
            </p>
            {filter === "ALL" && (
              <Link href="/portal/disciplinas">
                <Button>Ver Disciplinas</Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredPedidos.map((pedido) => (
            <Card key={pedido.id} data-testid={`card-order-${pedido.id}`}>
              <CardContent className="py-4">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold truncate">{pedido.disciplina.nome}</h3>
                      <NivelBadge nivel={pedido.disciplina.nivel} />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Pedido #{pedido.id} - {formatDate(pedido.createdAt)}
                    </p>
                    <p className="text-sm font-mono text-muted-foreground mt-1">
                      TXID: {pedido.txid}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-bold">{formatCurrency(pedido.valor)}</p>
                      <StatusBadge status={pedido.status} />
                    </div>
                    <Link href={`/portal/pedidos/${pedido.id}`}>
                      <Button variant="ghost" size="icon" data-testid={`button-view-order-${pedido.id}`}>
                        <ChevronRight className="h-5 w-5" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
