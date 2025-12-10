import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Check, Loader2 } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Subnucleo } from "@shared/schema";

const enrollmentSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  email: z.string().email("Email inválido"),
  phone: z.string().optional(),
  congregacao: z.string().optional(),
  nivel: z.enum(["BASIC", "MEDIUM", "ADVANCED"], {
    required_error: "Selecione um nível",
  }),
  subnucleoId: z.string().optional(),
});

type EnrollmentFormData = z.infer<typeof enrollmentSchema>;

export default function Enrollment() {
  const [, navigate] = useLocation();
  const [success, setSuccess] = useState(false);
  const { toast } = useToast();

  const { data: subnucleos = [] } = useQuery<Subnucleo[]>({
    queryKey: ["/api/subnucleos"],
  });

  const form = useForm<EnrollmentFormData>({
    resolver: zodResolver(enrollmentSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      congregacao: "",
      nivel: "BASIC",
      subnucleoId: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: EnrollmentFormData) => {
      const payload = {
        ...data,
        subnucleoId: data.subnucleoId ? parseInt(data.subnucleoId) : undefined,
      };
      return apiRequest("POST", "/api/auth/register", payload);
    },
    onSuccess: () => {
      setSuccess(true);
    },
    onError: (error: Error) => {
      toast({
        title: "Erro na matrícula",
        description: error.message || "Ocorreu um erro ao processar sua matrícula.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EnrollmentFormData) => {
    mutation.mutate(data);
  };

  if (success) {
    return (
      <div className="min-h-screen flex flex-col">
        <PublicHeader />
        <main className="flex-1 pt-16 flex items-center justify-center">
          <div className="max-w-md mx-auto px-6 py-24 text-center">
            <div className="w-16 h-16 mx-auto bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-6">
              <Check className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h1 className="text-2xl font-bold mb-4">Matrícula Realizada!</h1>
            <p className="text-muted-foreground mb-6">
              Sua matrícula foi processada com sucesso. Enviamos uma senha temporária para seu email. 
              Verifique sua caixa de entrada e spam.
            </p>
            <Button onClick={() => navigate("/login")} data-testid="button-goto-login">
              Ir para Login
            </Button>
          </div>
        </main>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />

      <main className="flex-1 pt-16">
        <section className="py-12 bg-gradient-to-br from-primary/10 via-background to-primary/5">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl">
              <h1 className="text-3xl md:text-4xl font-bold mb-4">Faça sua Matrícula</h1>
              <p className="text-muted-foreground">
                Preencha o formulário abaixo para iniciar sua jornada de formação teológica. 
                Após a matrícula, você receberá uma senha temporária por email.
              </p>
            </div>
          </div>
        </section>

        <section className="py-12">
          <div className="max-w-2xl mx-auto px-6">
            <Card>
              <CardHeader>
                <CardTitle>Formulário de Matrícula</CardTitle>
                <CardDescription>
                  Preencha todos os campos obrigatórios para completar sua matrícula.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-4">
                      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                        Informações Pessoais
                      </h3>
                      
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nome Completo *</FormLabel>
                            <FormControl>
                              <Input placeholder="Seu nome completo" {...field} data-testid="input-name" />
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
                            <FormLabel>Email *</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="seu@email.com" {...field} data-testid="input-email" />
                            </FormControl>
                            <FormDescription>
                              Sua senha temporária será enviada para este email.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>WhatsApp</FormLabel>
                            <FormControl>
                              <Input placeholder="(00) 00000-0000" {...field} data-testid="input-phone" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                        Informações Acadêmicas
                      </h3>

                      <FormField
                        control={form.control}
                        name="congregacao"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Congregação</FormLabel>
                            <FormControl>
                              <Input placeholder="Nome da sua igreja/congregação" {...field} data-testid="input-congregacao" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="nivel"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nível *</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-nivel">
                                  <SelectValue placeholder="Selecione o nível" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="BASIC">Básico - Iniciantes</SelectItem>
                                <SelectItem value="MEDIUM">Médio - Intermediário</SelectItem>
                                <SelectItem value="ADVANCED">Avançado - Formação Ministerial</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              Escolha o nível adequado à sua experiência teológica.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {subnucleos.length > 0 && (
                        <FormField
                          control={form.control}
                          name="subnucleoId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Polo/Subnúcleo</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-subnucleo">
                                    <SelectValue placeholder="Selecione um polo (opcional)" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {subnucleos.map((sub) => (
                                    <SelectItem key={sub.id} value={sub.id.toString()}>
                                      {sub.nome} {sub.cidade && `- ${sub.cidade}`}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      size="lg"
                      disabled={mutation.isPending}
                      data-testid="button-submit-enrollment"
                    >
                      {mutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processando...
                        </>
                      ) : (
                        "Confirmar Matrícula"
                      )}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
