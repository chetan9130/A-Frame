import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Floor Kit Orders | Admin Dashboard",
  description: "Manage customer floor kit orders, blueprint packages, payment statuses, and digital licenses.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
