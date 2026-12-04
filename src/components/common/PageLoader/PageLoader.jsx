import './PageLoader.css';

export default function PageLoader() {
  return (
    <div className="page-loader animate-fadeIn">
      <div className="page-loader__top-bar" />
      <div className="page-loader__content">
        <div className="page-loader__spinner" />
        <span className="page-loader__text">Loading OnePlay...</span>
      </div>
    </div>
  );
}

