import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="bg-secondary/50 p-6 rounded-full mb-6">
          <SearchX className="w-16 h-16 text-muted-foreground" />
        </div>
        <h1 className="text-4xl font-display font-bold text-foreground mb-3">404 - Page Not Found</h1>
        <p className="text-lg text-muted-foreground max-w-md mb-8">
          The analysis page or resource you are looking for doesn't exist or has been moved.
        </p>
        <Link href="/">
          <Button size="lg" className="rounded-full px-8">
            Return to Dashboard
          </Button>
        </Link>
      </div>
    </Layout>
  );
}
