import React from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Layout.module.css';

export default function Layout({ children }) {
  const navigate = useNavigate();

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <button
          type="button"
          className={styles.newQuestionBtn}
          onClick={() => navigate('/questions/ask')}
        >
          New Question
        </button>
      </aside>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
