import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { GitBranch, User } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { glassCardClass, PageShell } from "@/components/PageShell";

type TreeNodeType = {
  id: string;
  name: string;
  email: string;
  position: "left" | "right" | "root";
  profilePicture?: string | null;
  leftTeamCount?: number;
  rightTeamCount?: number;
  children: { left?: TreeNodeType | null; right?: TreeNodeType | null };
};

const countTeamMembers = (node: TreeNodeType | undefined): number => {
  if (!node) return 0;
  return 1 + countTeamMembers(node.children.left) + countTeamMembers(node.children.right);
};

const getLeftCount = (node: TreeNodeType): number => {
  return node.leftTeamCount ?? countTeamMembers(node.children.left);
};

const getRightCount = (node: TreeNodeType): number => {
  return node.rightTeamCount ?? countTeamMembers(node.children.right);
};

const findNodeById = (node: TreeNodeType | null | undefined, nodeId: string): TreeNodeType | null => {
  if (!node) return null;
  if (node.id === nodeId) return node;
  const leftResult = findNodeById(node.children.left, nodeId);
  if (leftResult) return leftResult;
  return findNodeById(node.children.right, nodeId);
};

const TreeAvatar = ({ node, isCurrentUser }: { node: TreeNodeType; isCurrentUser: boolean }) => (
  <div className="flex flex-col items-center gap-1.5 text-center">
    <div
      className={`relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 bg-muted shadow-sm sm:h-20 sm:w-20 ${
        isCurrentUser
          ? "border-primary ring-2 ring-primary/40"
          : node.position === "left"
          ? "border-primary/50"
          : node.position === "right"
          ? "border-secondary/50"
          : "border-emerald-400/70"
      }`}
    >
      {node.profilePicture ? (
        <img src={node.profilePicture} alt={node.name} className="h-full w-full object-cover" />
      ) : (
        <User className="h-6 w-6 text-muted-foreground sm:h-8 sm:w-8" />
      )}
    </div>
    <p className="w-20 truncate text-[10px] text-muted-foreground sm:w-28 sm:text-xs" title={node.email}>
      {node.email}
    </p>
  </div>
);

const EmptySlot = () => (
  <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-border text-[9px] text-muted-foreground sm:h-20 sm:w-20 sm:text-xs">
    No User
  </div>
);

const MyTree = () => {
  const { user } = useAuth();
  const [tree, setTree] = useState<TreeNodeType | null>(null);

  useEffect(() => {
    api("/api/accounts/tree/")
      .then((fullTree) => {
        if (user?.id && fullTree) {
          const userNode = findNodeById(fullTree, user.id);
          setTree(userNode ? { ...userNode, position: "root" as const } : fullTree);
        } else {
          setTree(fullTree);
        }
      })
      .catch(() => setTree(null));
  }, [user?.id]);

  return (
    <DashboardLayout>
      <PageShell icon={GitBranch} title="My Tree" description="Your position and your two direct team members." maxWidth="max-w-7xl">
        <div className="min-w-0 space-y-6">
          {tree && (
            <Card className={glassCardClass}>
              <CardContent className="p-0">
                <table className="w-full text-center text-sm">
                  <thead>
                    <tr className="border-b border-border/60">
                      <th className="px-3 py-2 text-left font-semibold text-foreground"> </th>
                      <th className="px-3 py-2 font-semibold text-foreground">LEFT</th>
                      <th className="px-3 py-2 font-semibold text-foreground">RIGHT</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-3 py-2 text-left text-muted-foreground">Current Teams</td>
                      <td className="px-3 py-2 font-semibold text-foreground">{getLeftCount(tree)}</td>
                      <td className="px-3 py-2 font-semibold text-foreground">{getRightCount(tree)}</td>
                    </tr>
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}

          <Card className={`${glassCardClass} min-w-0`}>
            <CardHeader className="px-3 py-3 sm:px-6 sm:py-6">
              <CardTitle className="font-display text-base sm:text-lg">Binary Tree View</CardTitle>
            </CardHeader>
            <CardContent className="min-w-0 px-1.5 pb-3 sm:px-6 sm:pb-6">
              <div className="w-full overflow-x-auto overflow-y-visible rounded-lg border border-border/40 bg-muted/20 py-4 [scrollbar-width:thin] sm:py-8">
                <div className="flex w-max min-w-[320px] justify-center px-3 sm:mx-auto sm:min-w-[480px] sm:px-6">
                  {tree && (
                    <div className="flex flex-col items-center">
                      <TreeAvatar node={tree} isCurrentUser={user?.id === tree.id} />
                      <div className="h-4 w-0 border-l-2 border-dashed border-muted-foreground/40 sm:h-7" />
                      <div className="relative flex gap-3 sm:gap-10">
                        <div className="absolute left-1/4 right-1/4 top-0 border-t-2 border-dashed border-muted-foreground/40" />
                        <div className="flex flex-col items-center">
                          <div className="h-3 w-0 border-l-2 border-dashed border-muted-foreground/40 sm:h-4" />
                          {tree.children.left ? <TreeAvatar node={tree.children.left} isCurrentUser={false} /> : <EmptySlot />}
                        </div>
                        <div className="flex flex-col items-center">
                          <div className="h-3 w-0 border-l-2 border-dashed border-muted-foreground/40 sm:h-4" />
                          {tree.children.right ? <TreeAvatar node={tree.children.right} isCurrentUser={false} /> : <EmptySlot />}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </PageShell>
    </DashboardLayout>
  );
};

export default MyTree;
