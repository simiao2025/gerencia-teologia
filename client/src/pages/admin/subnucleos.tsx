import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Search, Edit, Trash2, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Subnucleo } from "@shared/schema";

const subnucleoSchema = z.object({
  nome: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  cidade: z.string().optional(),
  estado: z.string().optional(),
});

type SubnucleoFormData = z.infer<typeof subnucleoSchema>;

export default function AdminSubnucleos() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSubnucleo, setSelectedSubnucleo] = useState<Subnucleo | null>(null);

  const { data: subnucleos = [], isLoading } = useQuery<Subnucleo[]>({
    queryKey: ["/api/subnucleos"],
  });

  const form = useForm<SubnucleoFormData>({
    resolver: zodResolver(subnucleoSchema),
    defaultValues: {
      nome: "",
      cidade: "",
      estado: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: SubnucleoFormData) => {
      if (selectedSubnucleo) {
        return apiRequest("PATCH", `/api/admin/subnucleos/${selectedSubnucleo.id}`, data);
      }
      return apiRequest("POST", "/api/admin/subnucleos", data);
    },
    onSuccess: () => {
      toast({
        title: selectedSubnucleo ? "Subnúcleo atualizado" : "Subnúcleo criado",
        description: selectedSubnucleo
          ? "As informações do subnúcleo foram atualizadas."
          : "O subnúcleo foi adicionado ao sistema.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/subnucleos"] });
      setDialogOpen(false);
      setSelectedSubnucleo(null);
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
      return apiRequest("DELETE", `/api/admin/subnucleos/${id}`);
    },
    onSuccess: () => {
      toast({
        title: "Subnúcleo removido",
        description: "O subnúcleo foi removido do sistema.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/subnucleos"] });
      setDeleteDialogOpen(false);
      setSelectedSubnucleo(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao remover",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const filteredSubnucleos = subnucleos.filter((s) =>
    s.nome.toLowerCase().includes(search.toLowerCase()) ||
    (s.cidade || "").toLowerCase().includes(search.toLowerCase())
  );

  const openEditDialog = (subnucleo: Subnucleo) => {
    setSelectedSubnucleo(subnucleo);
    form.reset({
      nome: subnucleo.nome,
      cidade: subnucleo.cidade || "",
      estado: subnucleo.estado || "",
    });
    setDialogOpen(true);
  };

  const openCreateDialog = () => {
    setSelectedSubnucleo(null);
    form.reset({
      nome: "",
      cidade: "",
      estado: "",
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
          <h1 className="text-2xl font-bold">Subnúcleos</h1>
          <p className="text-muted-foreground">Gerencie os polos do curso</p>
        </div>
        <Button onClick={openCreateDialog} data-testid="button-add-subnucleo">
          <Plus className="mr-2 h-4 w-4" />
          Adicionar Subnúcleo
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar subnúcleos..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
          data-testid="input-search-subnucleos"
        />
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Cidade</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSubnucleos.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    Nenhum subnúcleo encontrado
                  </TableCell>
                </TableRow>
              ) : (
                filteredSubnucleos.map((subnucleo) => (
                  <TableRow key={subnucleo.id} data-testid={`row-subnucleo-${subnucleo.id}`}>
                    <TableCell className="font-medium">{subnucleo.nome}</TableCell>
                    <TableCell>{subnucleo.cidade || "-"}</TableCell>
                    <TableCell>{subnucleo.estado || "-"}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(subnucleo)}
                          data-testid={`button-edit-subnucleo-${subnucleo.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedSubnucleo(subnucleo);
                            setDeleteDialogOpen(true);
                          }}
                          data-testid={`button-delete-subnucleo-${subnucleo.id}`}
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
              {selectedSubnucleo ? "Editar Subnúcleo" : "Adicionar Subnúcleo"}
            </DialogTitle>
            <DialogDescription>
              {selectedSubnucleo
                ? "Atualize as informações do subnúcleo."
                : "Preencha os dados para adicionar um novo subnúcleo."}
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
                      <Input {...field} data-testid="input-subnucleo-nome" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cidade"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cidade</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-subnucleo-cidade" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="estado"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estado</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="SP, RJ, MG..." data-testid="input-subnucleo-estado" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={mutation.isPending} data-testid="button-save-subnucleo">
                  {mutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {selectedSubnucleo ? "Salvar" : "Adicionar"}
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
              Tem certeza que deseja remover o subnúcleo "{selectedSubnucleo?.nome}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedSubnucleo && deleteMutation.mutate(selectedSubnucleo.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-subnucleo"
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
