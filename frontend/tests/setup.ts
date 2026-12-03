import '@testing-library/jest-dom/vitest';

// jsdom doesn't implement window scrolling and logs an error on every call; screens that scroll on entry would flood the output
window.scrollTo = () => {};
