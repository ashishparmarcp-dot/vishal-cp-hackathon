import { Sidebar } from "@/components/Sidebar";
import { TopNav } from "@/components/TopNav";

export function AppShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="md:pl-60">
        <TopNav title={title} />
        <main className="p-4 text-base leading-relaxed md:p-6 md:text-[17px] md:leading-relaxed">
          {children}
        </main>
      </div>
    </div>
  );
}
