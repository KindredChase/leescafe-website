import BranchPage, { branchMeta } from "@/components/site/BranchPage";

export const generateMetadata = () => branchMeta("yeouido");

export default function Page() {
  return <BranchPage id="yeouido" />;
}
