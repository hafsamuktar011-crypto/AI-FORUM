export function cosineSimilarity(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b)) return 0;
    if (a.length === 0 || a.length !== b.length) return 0;

    let dot = 0;
    let sumA = 0;
    let sumB = 0;

    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
        sumA += a[i] * a[i];
        sumB += b[i] * b[i];
    }

    if (sumA === 0 || sumB === 0) return 0;

    return dot / (Math.sqrt(sumA) * Math.sqrt(sumB));
}