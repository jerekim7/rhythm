import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  async headers(){
    // OAuth callbacks may briefly contain parameters; avoid forwarding referrers.
    return [{source:"/:path*",headers:[{key:"Referrer-Policy",value:"no-referrer"}]}];
  },
};
export default nextConfig;
