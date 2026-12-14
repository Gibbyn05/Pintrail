import { Loading, Sk, SkCard } from "@/components/Skeleton";

export default function PortalLoading() {
  return (
    <div className="portal">
      <div className="portal-wrap">
        <Loading>
          <Sk w={120} h={36} />
          <Sk w="60%" h={34} />
          <Sk w="80%" />
          <SkCard lines={4} />
          <SkCard lines={3} />
        </Loading>
      </div>
    </div>
  );
}
