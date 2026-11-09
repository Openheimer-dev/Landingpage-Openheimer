import React from "react";
export const useRouter = () => ({
  push: (url: string) => {
    location.href = url;
  },
  refresh: () => {},
});
export const usePathname = () => "/cliente/saas";
export default function Link({
  href,
  children,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a href={href} {...props}>
      {children}
    </a>
  );
}
