export type Node = {
  id: string;
  type: string;
  data: {
    input: Record<string, string>;
    output: string[];
  };
};
