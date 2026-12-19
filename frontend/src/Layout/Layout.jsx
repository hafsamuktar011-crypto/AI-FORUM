import React from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Layout.module.css';


<button
  type="button"
  className={styles.newQuestionBtn}
  onClick={() => navigate('/questions/ask')}
>
  New Question
</button>
