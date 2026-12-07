export default function Modal({ title, onClose, className = "", children }) {
  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${className}`}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}
