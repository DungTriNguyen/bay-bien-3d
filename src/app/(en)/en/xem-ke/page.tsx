import { seo, Trang } from "@/app/_trang/xem-ke";

export const generateMetadata = () => seo("en");

export default function Page() {
  return <Trang nn="en" />;
}
