import { Loading, Sk, SkCard } from "@/components/Skeleton";
import { getUiLang } from "@/lib/uiLang";

export default async function DashboardLoading() {
  const lang = await getUiLang();
  return (
    <Loading label={lang === "en" ? "Loading …" : "Laster …"}>
      <div className="page-head">
        <Sk w={220} h={34} />
        <Sk w={140} h={42} r={999} />
      </div>
      <div className="stack" style={{ gap: 12 }}>
        {[0, 1, 2].map((i) => (
          <SkCard key={i}>
            <div className="spread" style={{ gap: 20 }}>
              <div className="stack-sm" style={{ gap: 8, flex: 1 }}><Sk w="50%" h={18} /><Sk w="30%" h={12} /></div>
              <Sk w={110} h={24} r={999} />
            </div>
          </SkCard>
        ))}
      </div>
    </Loading>
  );
}
