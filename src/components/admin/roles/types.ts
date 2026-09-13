export interface Role {
  id: string;
  name: string;
  modules: string[];
  dashboards: string[];
  description?: string;
}
