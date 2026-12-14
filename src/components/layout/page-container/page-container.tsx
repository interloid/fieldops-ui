import type { ReactNode } from "react";

type PageContainerProps = Readonly<{
  children: ReactNode;
}>;

export function PageContainer({
  children,
}: PageContainerProps) {
  return (
    <div className="w-full px-3 pb-2 pt-3">
      {children}
    </div>
  )
}
