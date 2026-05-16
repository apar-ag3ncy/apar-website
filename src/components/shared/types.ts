export interface Project {
  id: string;
  title: string;
  category: string;
  image: string;
  description: string;
  tags: string[];
  featured: boolean;
  metrics?: {
    label: string;
    value: string;
  }[];
}

export interface Client {
  id: string;
  name: string;
  logo: string;
  works: Project[];
}
