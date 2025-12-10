import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Check, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { generatePixPayload, formatCurrency, PIX_CONFIG } from "@/lib/pix";
import { useToast } from "@/hooks/use-toast";

interface PixPaymentProps {
  amount: number;
  txid: string;
  description?: string;
  onConfirmPayment?: () => void;
}

export function PixPayment({ amount, txid, description, onConfirmPayment }: PixPaymentProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const pixPayload = generatePixPayload({
    ...PIX_CONFIG,
    amount,
    txid,
    description,
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(pixPayload);
      setCopied(true);
      toast({
        title: "Código copiado!",
        description: "Cole no seu app de banco para realizar o pagamento.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: "Erro ao copiar",
        description: "Tente selecionar e copiar manualmente.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
          <CreditCard className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-2xl">Pagamento via Pix</CardTitle>
        <CardDescription>
          Escaneie o QR Code ou copie o código para pagar
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="flex flex-col items-center">
            <div className="bg-white p-4 rounded-lg shadow-sm border">
              <QRCodeSVG
                value={pixPayload}
                size={200}
                level="M"
                data-testid="qrcode-pix"
              />
            </div>
            <p className="text-sm text-muted-foreground mt-3 text-center">
              Escaneie com o app do seu banco
            </p>
          </div>

          <div className="flex flex-col justify-center space-y-4">
            <div className="bg-muted rounded-lg p-4">
              <p className="text-sm font-medium mb-1 text-muted-foreground">Valor</p>
              <p className="text-2xl font-bold" data-testid="text-amount">
                {formatCurrency(amount)}
              </p>
            </div>

            <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
              <p className="text-sm font-medium mb-1 text-muted-foreground">TXID (Identificador)</p>
              <p className="text-lg font-mono font-bold text-primary" data-testid="text-txid">
                {txid}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium">Código Pix Copia e Cola:</p>
          <div className="relative">
            <div className="bg-muted rounded-lg p-4 pr-12 overflow-x-auto">
              <code className="text-xs break-all font-mono" data-testid="text-pix-code">
                {pixPayload}
              </code>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2"
              onClick={handleCopy}
              data-testid="button-copy-pix"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
          <p className="text-sm text-amber-800 dark:text-amber-200">
            <strong>Importante:</strong> Após realizar o pagamento, o administrador verificará o TXID ({txid}) no extrato bancário e confirmará seu pedido manualmente. Este processo pode levar até 24 horas.
          </p>
        </div>

        {onConfirmPayment && (
          <Button
            className="w-full"
            size="lg"
            onClick={onConfirmPayment}
            data-testid="button-confirm-payment"
          >
            Já realizei o pagamento
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
