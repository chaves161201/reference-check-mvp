import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 bg-wash px-6 text-center">
      <h1 className="text-3xl font-semibold text-ink">Reference Check</h1>
      <p className="text-body max-w-md">
        Rede de indicação para contratação em tecnologia. Entre pra ver as vagas abertas.
      </p>
      <Link href="/login">
        <Button>Entrar</Button>
      </Link>
    </main>
  );
}
