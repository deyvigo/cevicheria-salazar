import { Icon, type IconProps } from '@/components/icons/icon';

export function MenuIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7 3v8a2 2 0 0 0 2 2v8" />
      <path d="M11 3v8a2 2 0 0 1-2 2" />
      <path d="M7 3v6M11 3v6" />
      <path d="M17 21V3c-2 1.5-3 4-3 7s1 4 3 4" />
    </Icon>
  );
}
