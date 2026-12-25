import BranchPage, { branchMeta } from "@/components/site/BranchPage";

export const generateMetadata = () => branchMeta("jeongja");

export default function Page() {
  return <BranchPage id="jeongja" />;
}
