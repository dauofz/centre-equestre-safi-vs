export interface StockItem {
  id: string;
  name: string;
  quantity: number;
  threshold: number;
  unit: string;
  category?: string;
  archived?: boolean;
  status?: string;
}
