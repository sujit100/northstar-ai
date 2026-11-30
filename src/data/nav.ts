export interface NavChild {
  label: string;
  href: string;
  disabled?: boolean;
}

export interface NavItem {
  label: string;
  href: string;
  children?: NavChild[];
}

// Hrefs use absolute paths so they resolve from any page (root, /about/, /book/, etc.).
// The top bar has no menu: the homepage itself leads to each section, and the
// footer links to the About page and the insights article. Add items here to
// bring a menu back.
export const navItems: NavItem[] = [];
