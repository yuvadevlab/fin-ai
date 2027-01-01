import React from "react";

export default function NextLink({
  href,
  children,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <a href={href} {...props}>
      {children}
    </a>
  );
}

export function NextImage(
  props: React.ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean; priority?: boolean },
) {
  const { fill: _fill, priority: _priority, alt = "", ...rest } = props;
  return <img alt={alt} {...rest} />;
}

export function useRouter() {
  return {
    push: () => {},
    replace: () => {},
    prefetch: async () => {},
    back: () => {},
    forward: () => {},
    refresh: () => {},
  };
}

export function usePathname() {
  return "/ai-advisor";
}

export function useSearchParams() {
  return new URLSearchParams();
}

export function useParams() {
  return {};
}
