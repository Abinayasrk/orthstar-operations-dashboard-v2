import type { ReactNode } from 'react';
import styles from './StatCard.module.css';

interface Props {
  title: string;
  value: ReactNode;
  description: string;
}

export function StatCard({ title, value, description }: Props) {
  return (
    <article className={styles.card} aria-label={title}>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.value}>{value}</p>
      <p className={styles.description}>{description}</p>
    </article>
  );
}