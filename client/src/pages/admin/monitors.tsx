import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Search, Edit, Trash2, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { MonitorWithDetails, Subnucleo } from "@shared/schema";

const monitorSchema = z.object({
  nome: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  email: z.string().email("Email inválido"),
  subnucleoId: z.string().min(1, "Selecione um subnúcleo"),
  password: z.string().optional(),
});

type MonitorFormData = z.infer<typeof monitorSchema>;

export default function AdminMonitors() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedMonitor, setSelectedMonitor] = useState<MonitorWithDetails | null>(null);

  const { data: monitores = [], isLoading } = useQuery<MonitorWithDetails[]>({
    queryKey: ["/api/admin/monitores"],
  });

  const { data: subnucleos = [] } = useQuery<Subnucleo[]>({
    queryKey: ["/api/subnucleos"],
  });

  const form = useForm<MonitorFormData>({
    resolver: zodResolver(monitorSchema),
    defaultValues: {
      nome: "",
      email: "",
      subnucleoId: "",
      password: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: MonitorFormData) => {
      const payload = {
        ...data,
        subnucleoId: parseInt(data.subnucleoId),
      };
      if (selectedMonitor) {
        return apiRequest("PATCH", `/api/admin/monitores/${selectedMonitor.id}`, payload);
      }
      return apiRequest("POST", "/api/admin/monitores", payload);
    },
    onSuccess: () => {
      toast({
        title: selectedMonitor ? "Monitor atualizado" : "Monitor criado",
        description: selectedMonitor
          ? "As informações do monitor foram atualizadas."
          : "O monitor foi adicionado ao sistema.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/monitores"] });
      setDialogOpen(false);
      setSelectedMonitor(null);
      form.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/admin/monitores/${id}`);
    },
    onSuccess: () => {
      toast({
        title: "Monitor removido",
        description: "O monitor foi removido do sistema.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/monitores"] });
      setDeleteDialogOpen(false);
      setSelectedMonitor(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao remover",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const filteredMonitores = monitores.filter((m) =>
    m.nome.toLowerCase().includes(search.toLowerCase()) ||
    m.email.toLowerCase().includes(search.toLowerCase())
  );

  const openEditDialog = (monitor: MonitorWithDetails) => {
    setSelectedMonitor(monitor);
    form.reset({
      nome: monitor.nome,
      email: monitor.email,
      subnucleoId: monitor.subnucleoId.toString(),
      password: "",
    });
    setDialogOpen(true);
  };

  const openCreateDialog = () => {
    setSelectedMonitor(null);
    form.reset({
      nome: "",
      email: "",
      subnucleoId: "",
      password: "",
    });
    setDialogOpen(true);
  };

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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Monitores</h1>
          <p className="text-muted-foreground">Gerencie os monitores dos subnúcleos</p>
        </div>
        <Button onClick={openCreateDialog} data-testid="button-add-monitor">
          <Plus className="mr-2 h-4 w-4" />
          Adicionar Monitor
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar monitores..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
          data-testid="input-search-monitors"
        />
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Subnúcleo</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMonitores.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    Nenhum monitor encontrado
                  </TableCell>
                </TableRow>
              ) : (
                filteredMonitores.map((monitor) => (
                  <TableRow key={monitor.id} data-testid={`row-monitor-${monitor.id}`}>
                    <TableCell className="font-medium">{monitor.nome}</TableCell>
                    <TableCell>{monitor.email}</TableCell>
                    <TableCell>{monitor.subnucleo?.nome || "-"}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(monitor)}
                          data-testid={`button-edit-monitor-${monitor.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedMonitor(monitor);
                            setDeleteDialogOpen(true);
                          }}
                          data-testid={`button-delete-monitor-${monitor.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedMonitor ? "Editar Monitor" : "Adicionar Monitor"}
            </DialogTitle>
            <DialogDescription>
              {selectedMonitor
                ? "Atualize as informações do monitor."
                : "Preencha os dados para adicionar um novo monitor."}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
              <FormField
                control={form.control}
                name="nome"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-monitor-nome" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} data-testid="input-monitor-email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="subnucleoId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subnúcleo</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-monitor-subnucleo">
                          <SelectValue placeholder="Selecione um subnúcleo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {subnucleos.map((sub) => (
                          <SelectItem key={sub.id} value={sub.id.toString()}>
                            {sub.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{selectedMonitor ? "Nova Senha (opcional)" : "Senha"}</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} data-testid="input-monitor-password" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={mutation.isPending} data-testid="button-save-monitor">
                  {mutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {selectedMonitor ? "Salvar" : "Adicionar"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover o monitor "{selectedMonitor?.nome}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedMonitor && deleteMutation.mutate(selectedMonitor.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-monitor"
            >
              {deleteMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
