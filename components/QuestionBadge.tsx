import { Badge } from "@/components/ui/badge";
import { getCategoryColor } from "@/lib/questions";

export function QuestionBadge({ category, id }: { category: string; id: string }) {
  return (
    <Badge variant="outline" className={getCategoryColor(category)}>
      {id}
    </Badge>
  );
}
