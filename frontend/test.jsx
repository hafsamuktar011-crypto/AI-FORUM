{
  /* <Route path="/" element={<QuestionDetail />} />; */
}

// questionService.js:
// export async function getSingleQuestion(questionHash) {
//   await new Promise((resolve) => setTimeout(resolve, 400));

//   return {
//     question: {
//       id: 1,
//       question_hash: questionHash,
//       user_id: 2,
//       title: "Why does my React state reset after route navigation?",
//       content: `## What I'm trying to do
// I store a draft in component state using \`useState\`, navigate to another route, then come back and the draft is gone.

// ## Expected
// The draft should still be there when returning to \`/questions/${questionHash}\`.

// ## Code
// \`\`\`jsx
// import { useState } from "react";

// export default function DraftEditor() {
//   const [draft, setDraft] = useState("");
//   return <textarea value={draft} onChange={(e) => setDraft(e.target.value)} />;
// }
// \`\`\`

// What should I persist and where?`,
//       author: { id: 2, firstName: "New", lastName: "User" },
//       created_at: "2026-05-01T00:00:00Z",
//       relatedQuestions: [
//         {
//           question_hash: "rel-1",
//           title: "Persisting form state between route changes in React Router",
//           author: { firstName: "Abebe", lastName: "Kebede" },
//           created_at: "2026-04-18T00:00:00Z",
//         },
//         {
//           question_hash: "rel-2",
//           title: "Understanding React useEffect dependency array",
//           author: { firstName: "Sara", lastName: "Tadesse" },
//           created_at: "2026-04-19T00:00:00Z",
//         },
//       ],
//     },
//     answers: [
//       {
//         id: 1,
//         content:
//           "**Component state unmounts on navigation**: when you leave a route, React unmounts the component and discards its local `useState`. Persist the draft in `localStorage`, `sessionStorage`, or a parent/context store so it survives remounts.",
//         author: { id: 3, firstName: "Abebe", lastName: "Kebede" },
//         created_at: "2026-05-01T00:00:00Z",
//       },
//     ],
//   };
// }

// export async function assessAnswerFit(questionHash, answerText) {
//   await new Promise((resolve) => setTimeout(resolve, 600));

//   const length = answerText.trim().length;
//   if (length >= 80) {
//     return {
//       fit: {
//         level: "strong",
//         note: `Strong fit for ${questionHash}: your draft directly addresses state persistence across route transitions.`,
//       },
//     };
//   }
//   if (length >= 40) {
//     return {
//       fit: {
//         level: "partial",
//         note: "Partial fit: consider explaining why component state resets on unmount and naming a storage option.",
//       },
//     };
//   }
//   return {
//     fit: {
//       level: "weak",
//       note: "Weak fit: add more concrete guidance on persisting the draft across route navigation.",
//     },
//   };
// }

// export async function postAnswer(questionId, content) {
//   await new Promise((resolve) => setTimeout(resolve, 600));

//   return {
//     answer: {
//       id: Date.now(),
//       question_id: questionId,
//       content,
//       created_at: new Date().toISOString(),
//     },
//   };
// }
