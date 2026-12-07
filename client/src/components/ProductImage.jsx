import { useEffect, useState } from "react";

// Shows a product picture. Accepts full URLs, data URLs, "/images/x.jpg" and plain
// file names like "keyboard.jpg" (looked up in client/public). Falls back to 📦.
export default function ProductImage({ image, name }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [image]);

  if (!image || failed) return <span className="img-fallback">📦</span>;
  const src = /^(https?:|data:|\/)/.test(image) ? image : `/${image}`;
  return <img src={src} alt={name} onError={() => setFailed(true)} />;
}
