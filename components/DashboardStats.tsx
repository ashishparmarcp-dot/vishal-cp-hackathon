import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function KpiCard({
  title,
  value,
  hint,
  href,
}: {
  title: string;
  value: string | number;
  hint?: string;
  /** Wraps the card in a link (hover / focus affordance). */
  href?: string;
}) {
  const card = (
    <Card
      className={cn(
        "transition-[box-shadow,transform] duration-200",
        href && "hover:-translate-y-0.5 hover:shadow-md"
      )}
    >
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold tracking-tight text-foreground">{value}</div>
        {hint ? <p className="mt-2 text-sm leading-snug text-muted-foreground">{hint}</p> : null}
      </CardContent>
    </Card>
  );

  if (!href) return card;

  return (
    <Link
      href={href}
      className="block rounded-xl outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      {card}
    </Link>
  );
}
