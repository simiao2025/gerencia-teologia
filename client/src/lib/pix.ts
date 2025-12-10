function computeCRC16(str: string): string {
  let crc = 0xFFFF;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc = crc << 1;
      }
    }
  }
  return (crc & 0xFFFF).toString(16).toUpperCase().padStart(4, "0");
}

interface PixPayload {
  pixKey: string;
  merchantName: string;
  merchantCity: string;
  amount: number;
  txid: string;
  description?: string;
}

export function generatePixPayload(params: PixPayload): string {
  const { pixKey, merchantName, merchantCity, amount, txid, description } = params;
  
  const formatField = (id: string, value: string): string => {
    const len = value.length.toString().padStart(2, "0");
    return `${id}${len}${value}`;
  };
  
  const gui = formatField("00", "br.gov.bcb.pix");
  const chave = formatField("01", pixKey);
  let merchantAccountInfo = gui + chave;
  if (description) {
    merchantAccountInfo += formatField("02", description.substring(0, 25));
  }
  
  let payload = "";
  payload += formatField("00", "01");
  payload += formatField("26", merchantAccountInfo);
  payload += formatField("52", "0000");
  payload += formatField("53", "986");
  
  if (amount > 0) {
    const amountStr = amount.toFixed(2);
    payload += formatField("54", amountStr);
  }
  
  payload += formatField("58", "BR");
  payload += formatField("59", merchantName.substring(0, 25).toUpperCase());
  payload += formatField("60", merchantCity.substring(0, 15).toUpperCase());
  
  const txidFormatted = formatField("05", txid.substring(0, 25));
  payload += formatField("62", txidFormatted);
  
  payload += "6304";
  const crc = computeCRC16(payload);
  payload += crc;
  
  return payload;
}

export function formatCurrency(value: number | string): string {
  const num = typeof value === "string" ? parseFloat(value) : value;
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(num);
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export const PIX_CONFIG = {
  pixKey: "teologia@exemplo.com.br",
  merchantName: "Curso de Teologia",
  merchantCity: "SAO PAULO",
};
