import { useState, type ReactNode } from 'react';
import s from './DashboardLayout.module.css';
interface Props { children: ReactNode }
export function DashboardLayout({ children }: Props) {
  const [open, setOpen] = useState(false);
  return <div className={s.layout}>
    <header className={s.header}><a className={s.brand} href="#overview">Northstar Operations</a><button aria-expanded={open} aria-controls="primary-nav" className={s.menu} onClick={() => setOpen(!open)}>Menu</button></header>
    <nav id="primary-nav" aria-label="Primary" className={`${s.nav} ${open ? s.open : ''}`}>
      <a href="#overview" aria-current="page">Overview</a><a href="#transactions">Transactions</a>
    </nav>
    <main id="overview" className={s.main}>{children}</main>
  </div>;
}
