import catMog from './cat-mog.jpg';

export default function App() {
  return (
    <main>
      <svg className="warning" viewBox="0 0 24 22" aria-hidden="true">
        <path
          className="warning-sign"
          d="M12 2 22.5 20.5h-21Z"
        />
        <path className="warning-mark" d="M12 8.5v5.5M12 17.3v.01" />
      </svg>
      <h1>You are blocked</h1>
      <img src={catMog} alt="An orange cat staring at you" width="736" height="744" />
      <p>"Lock in twin!"</p>
    </main>
  );
}
