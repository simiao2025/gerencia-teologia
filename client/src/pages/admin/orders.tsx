import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Search, CheckCircle, XCircle, Loader2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge, NivelBadge } from "@/components/status-badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatCurrency, formatDate } from "@/lib/pix";
import type { PedidoWithDetails } from "@shared/schema";

export default function AdminOrders() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedOrder, setSelectedOrder] = useState<PedidoWithDetails | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  const { data: pedidos = [], isLoading } = useQuery<PedidoWithDetails[]>({
    queryKey: ["/api/admin/pedidos"],
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      return apiRequest("PATCH", `/api/admin/pedidos/${id}/status`, { status });
    },
    onSuccess: () => {
      toast({
        title: "Status atualizado",
        description: "O status do pedido foi atualizado com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pedidos"] });
      setDetailDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao atualizar",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const filteredPedidos = pedidos.filter((p) => {
    const matchesSearch =
      p.txid.toLowerCase().includes(search.toLowerCase()) ||
      p.disciplina.nome.toLowerCase().includes(search.toLowerCase()) ||
      (p.student?.name || "").toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-[400px]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Pedidos</h1>
        <p className="text-muted-foreground">Gerencie os pedidos e confirme pagamentos</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por TXID, disciplina ou aluno..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
            data-testid="input-search-orders"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48" data-testid="select-filter-status">
            <SelectValue placeholder="Filtrar por status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos</SelectItem>
            <SelectItem value="PENDENTE">Pendente</SelectItem>
            <SelectItem value="PAGO">Pago</SelectItem>
            <SelectItem value="CANCELADO">Cancelado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>TXID</TableHead>
                <TableHead>Aluno</TableHead>
                <TableHead>Disciplina</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPedidos.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Nenhum pedido encontrado
                  </TableCell>
                </TableRow>
              ) : (
                filteredPedidos.map((pedido) => (
                  <TableRow key={pedido.id} data-testid={`row-order-${pedido.id}`}>
                    <TableCell className="font-mono text-sm">{pedido.txid}</TableCell>
                    <TableCell>{pedido.student?.name || "N/A"}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {pedido.disciplina.nome}
                        <NivelBadge nivel={pedido.disciplina.nivel} />
                      </div>
                    </TableCell>
                    <TableCell>{formatCurrency(pedido.valor)}</TableCell>
                    <TableCell>{formatDate(pedido.createdAt)}</TableCell>
                    <TableCell>
                      <StatusBadge status={pedido.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedOrder(pedido);
                            setDetailDialogOpen(true);
                          }}
                          data-testid={`button-view-order-${pedido.id}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {pedido.status === "PENDENTE" && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => updateStatusMutation.mutate({ id: pedido.id, status: "PAGO" })}
                              disabled={updateStatusMutation.isPending}
                              data-testid={`button-confirm-order-${pedido.id}`}
                            >
                              <CheckCircle className="h-4 w-4 text-emerald-500" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => updateStatusMutation.mutate({ id: pedido.id, status: "CANCELADO" })}
                              disabled={updateStatusMutation.isPending}
                              data-testid={`button-cancel-order-${pedido.id}`}
                            >
                              <XCircle className="h-4 w-4 text-gray-500" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Detalhes do Pedido</DialogTitle>
            <DialogDescription>
              Informações completas do pedido
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">TXID</p>
                  <p className="font-mono font-medium">{selectedOrder.txid}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <StatusBadge status={selectedOrder.status} />
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Aluno</p>
                <p className="font-medium">{selectedOrder.student?.name || "N/A"}</p>
                <p className="text-sm text-muted-foreground">{selectedOrder.student?.email}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Disciplina</p>
                <div className="flex items-center gap-2">
                  <p className="font-medium">{selectedOrder.disciplina.nome}</p>
                  <NivelBadge nivel={selectedOrder.disciplina.nivel} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Valor</p>
                  <p className="text-xl font-bold">{formatCurrency(selectedOrder.valor)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Data do Pedido</p>
                  <p className="font-medium">{formatDate(selectedOrder.createdAt)}</p>
                </div>
              </div>

              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  <strong>Instruções:</strong> Verifique no extrato bancário se há um pagamento Pix com o TXID "{selectedOrder.txid}". Após confirmar, clique em "Confirmar Pagamento".
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialogOpen(false)}>
              Fechar
            </Button>
            {selectedOrder?.status === "PENDENTE" && (
              <>
                <Button
                  variant="outline"
                  onClick={() => updateStatusMutation.mutate({ id: selectedOrder.id, status: "CANCELADO" })}
                  disabled={updateStatusMutation.isPending}
                >
                  Cancelar Pedido
                </Button>
                <Button
                  onClick={() => updateStatusMutation.mutate({ id: selectedOrder.id, status: "PAGO" })}
                  disabled={updateStatusMutation.isPending}
                  data-testid="button-confirm-payment"
                >
                  {updateStatusMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle className="mr-2 h-4 w-4" />
                  )}
                  Confirmar Pagamento
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
