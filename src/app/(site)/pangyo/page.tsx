import BranchPage, { branchMeta } from "@/components/site/BranchPage";

export const generateMetadata = () => branchMeta("pangyo");

export default function Page() {
  return <BranchPage id="pangyo" />;
}
