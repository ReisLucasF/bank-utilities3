import { useEffect } from "react";
import { useRouter } from "next/router";

export default function LiberacaoAtmRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/liberacao?modo=atm");
  }, [router]);

  return null;
}
