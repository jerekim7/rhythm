import type { Metadata } from "next";
import Workspace from "@/components/workspace";

export const metadata: Metadata={title:"Workspace | Rhythm",robots:{index:false,follow:false}};

export default function Page(){
  // Vercel deployments must fail closed when cloud credentials are absent.
  const allowDemo=!process.env.VERCEL&&!process.env.VERCEL_ENV;
  return <Workspace allowDemo={allowDemo}/>;
}
