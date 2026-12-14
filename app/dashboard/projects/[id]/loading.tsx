import { Loading, Sk, SkCard } from "@/components/Skeleton";
import { getUiLang } from "@/lib/uiLang";

// Vises under prosjektfanene mens innholdet lastes.
export default async function ProjectLoading() {
  const lang = await getUiLang();
  return (
    <Loading label={lang === "en" ? "Loading …" : "Laster …"}>
      <div className="grid-3">
        {[0, 1, 2].map((i) => (
          <SkCard key={i}><Sk w="40%" h={12} /><Sk w="55%" h={26} /><Sk h={8} r={999} /></SkCard>
        ))}
      </div>
      <SkCard lines={2}>
        <Sk w="45%" h={22} />
        <Sk w="30%" h={12} />
        <div className="row" style={{ gap: 10 }}><Sk w={110} h={48} r={10} /><Sk w={110} h={48} r={10} /></div>
        <Sk w={130} h={40} r={999} />
      </SkCard>
      <SkCard>
        <Sk w="35%" h={22} />
        <Sk w="70%" />
        <Sk h={46} r={10} />
      </SkCard>
    </Loading>
  );
}
