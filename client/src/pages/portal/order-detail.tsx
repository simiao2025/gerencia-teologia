import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { ArrowLeft, CheckCircle, Clock, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge, NivelBadge } from "@/components/status-badge";
import { PixPayment } from "@/components/pix-payment";
import { formatCurrency, formatDate } from "@/lib/pix";
import type { PedidoWithDetails } from "@shared/schema";

export default function OrderDetail() {
  const [, params] = useRoute("/portal/pedidos/:id");
  const orderId = params?.id;

  const { data: pedido, isLoading } = useQuery<PedidoWithDetails>({
    queryKey: ["/api/student/pedidos", orderId],
    enabled: !!orderId,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[400px]" />
      </div>
    );
  }

  if (!pedido) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold mb-2">Pedido não encontrado</h2>
        <p className="text-muted-foreground mb-4">O pedido solicitado não existe ou você não tem permissão para visualizá-lo.</p>
        <Link href="/portal/pedidos">
          <Button>Voltar aos Pedidos</Button>
        </Link>
      </div>
    );
  }

  const statusConfig = {
    PENDENTE: {
      icon: Clock,
      color: "text-amber-500",
      bg: "bg-amber-100 dark:bg-amber-900/30",
      message: "Aguardando pagamento. Realize o pagamento via Pix para liberar a disciplina.",
    },
    PAGO: {
      icon: CheckCircle,
      color: "text-emerald-500",
      bg: "bg-emerald-100 dark:bg-emerald-900/30",
      message: "Pagamento confirmado! Sua disciplina já está liberada.",
    },
    CANCELADO: {
      icon: XCircle,
      color: "text-gray-500",
      bg: "bg-gray-100 dark:bg-gray-800",
      message: "Este pedido foi cancelado.",
    },
  };

  const config = statusConfig[pedido.status];
  const StatusIcon = config.icon;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/portal/pedidos">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Pedido #{pedido.id}</h1>
          <p className="text-muted-foreground">Detalhes do seu pedido</p>
        </div>
      </div>

      <div className={`rounded-lg p-4 ${config.bg} flex items-center gap-3`}>
        <StatusIcon className={`h-5 w-5 ${config.color}`} />
        <p className="font-medium">{config.message}</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Informações do Pedido</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Disciplina</p>
              <p className="font-medium">{pedido.disciplina.nome}</p>
              <NivelBadge nivel={pedido.disciplina.nivel} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Valor</p>
              <p className="text-xl font-bold">{formatCurrency(pedido.valor)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Data do Pedido</p>
              <p className="font-medium">{formatDate(pedido.createdAt)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <StatusBadge status={pedido.status} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">TXID</p>
              <p className="font-mono text-sm bg-muted px-2 py-1 rounded">{pedido.txid}</p>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          {pedido.status === "PENDENTE" ? (
            <PixPayment
              amount={parseFloat(pedido.valor.toString())}
              txid={pedido.txid}
              description={pedido.disciplina.nome}
            />
          ) : pedido.status === "PAGO" ? (
            <Card>
              <CardContent className="py-12 text-center">
                <div className="w-20 h-20 mx-auto bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle className="h-10 w-10 text-emerald-500" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Pagamento Confirmado!</h3>
                <p className="text-muted-foreground mb-6">
                  Sua disciplina "{pedido.disciplina.nome}" foi liberada. 
                  Você pode acessar o material de estudo.
                </p>
                <Link href="/portal/disciplinas">
                  <Button>Ver Mais Disciplinas</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <div className="w-20 h-20 mx-auto bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
                  <XCircle className="h-10 w-10 text-gray-500" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Pedido Cancelado</h3>
                <p className="text-muted-foreground mb-6">
                  Este pedido foi cancelado. Você pode fazer um novo pedido para esta disciplina.
                </p>
                <Link href="/portal/disciplinas">
                  <Button>Ver Disciplinas</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
