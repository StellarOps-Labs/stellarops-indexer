export interface Label {
  id: string;
  name: string;
  color: string;
  description: string;
  category: "area" | "difficulty" | "status" | "type" | "ecosystem";
}
