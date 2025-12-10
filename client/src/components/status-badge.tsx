import { Badge } from "@/components/ui/badge";

type StatusPedido = "PENDENTE" | "PAGO" | "CANCELADO";
type StatusAluno = "ATIVO" | "INATIVO";
type Nivel = "BASIC" | "MEDIUM" | "ADVANCED";

interface StatusBadgeProps {
  status: StatusPedido | StatusAluno;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const variants: Record<string, { label: string; className: string }> = {
    PENDENTE: {
      label: "Pendente",
      className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800",
    },
    PAGO: {
      label: "Pago",
      className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    },
    CANCELADO: {
      label: "Cancelado",
      className: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700",
    },
    ATIVO: {
      label: "Ativo",
      className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    },
    INATIVO: {
      label: "Inativo",
      className: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700",
    },
  };

  const config = variants[status] || variants.PENDENTE;

  return (
    <Badge variant="outline" className={config.className} data-testid={`badge-status-${status.toLowerCase()}`}>
      {config.label}
    </Badge>
  );
}

interface NivelBadgeProps {
  nivel: Nivel;
}

export function NivelBadge({ nivel }: NivelBadgeProps) {
  const variants: Record<Nivel, { label: string; className: string }> = {
    BASIC: {
      label: "Básico",
      className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800",
    },
    MEDIUM: {
      label: "Médio",
      className: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200 dark:border-purple-800",
    },
    ADVANCED: {
      label: "Avançado",
      className: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-800",
    },
  };

  const config = variants[nivel] || variants.BASIC;

  return (
    <Badge variant="outline" className={config.className} data-testid={`badge-nivel-${nivel.toLowerCase()}`}>
      {config.label}
    </Badge>
  );
}
