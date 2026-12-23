import { Moved, type Search } from "@/features/shell/Moved";

export default function Page({ searchParams }: { searchParams: Search }) {
  return <Moved to="/onboarding" search={searchParams} />;
}
