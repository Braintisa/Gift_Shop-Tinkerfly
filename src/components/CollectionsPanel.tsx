import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Flower2 } from "lucide-react";
import styles from "./CollectionsPanel.module.css";

export type CollectionPreview = { id: string; name: string; image: string; href?: string };

export function CollectionPhoto({ image, className }: { image: string; className: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <span className={className} aria-hidden="true">
      {image && !failed ? (
        <img src={image} alt="" onError={() => setFailed(true)} />
      ) : (
        <Flower2 size={30} strokeWidth={1.15} />
      )}
    </span>
  );
}

export function CollectionsPanel({ categories, loading, failed, reduceMotion, showCollectionIndex, onSelect, onNavigate }: {
  categories: CollectionPreview[];
  loading: boolean;
  failed: boolean;
  reduceMotion: boolean;
  showCollectionIndex: boolean;
  onSelect: (name: string) => void;
  onNavigate: () => void;
}) {
  const [previewId, setPreviewId] = useState<string>();
  const [artworkId, setArtworkId] = useState<string>();
  const preview = categories.find(({ id }) => id === previewId) ?? categories[0];
  const artwork = categories.find(({ id }) => id === artworkId) ?? categories[0];
  const requestedId = preview?.id;
  const requestedImage = preview?.image;

  useEffect(() => {
    if (!requestedId || !requestedImage) return;

    const image = new Image();
    const showArtwork = () => setArtworkId(requestedId);
    image.onload = showArtwork;
    image.onerror = showArtwork;
    image.src = requestedImage;

    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [requestedId, requestedImage]);

  // Keep the previous photograph visible while the browser fetches the next one.
  const displayed = requestedImage ? artwork : preview;

  return (
    <motion.div
      id="desktop-collections"
      className={styles.panel}
      initial={{ opacity: 0, y: reduceMotion ? 0 : -6, scale: reduceMotion ? 1 : 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: reduceMotion ? 0 : -4 }}
      transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      {showCollectionIndex && (
        <a href="/collections" className={styles.indexLink} onClick={onNavigate}>
          View all collections <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      )}
      {preview && displayed ? (
        <div className={styles.content}>
          <ul className={styles.list}>
            {categories.map((category) => {
              const Option = category.href ? "a" : "button";
              const showPreview = () => setPreviewId(category.id);
              return (
                <li key={category.id}>
                  <Option
                    href={category.href}
                    type={category.href ? undefined : "button"}
                    className={styles.option}
                    data-preview={category.id === preview.id}
                    onPointerEnter={showPreview}
                    onFocus={showPreview}
                    onClick={() => category.href ? onNavigate() : onSelect(category.name)}
                  >
                    {category.name}
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Option>
                </li>
              );
            })}
          </ul>

          <div className={styles.preview} aria-hidden="true">
            <AnimatePresence initial={false}>
              <motion.div
                key={displayed.id}
                className={styles.previewLayer}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.22 }}
              >
                <CollectionPhoto className={styles.photo} image={displayed.image} />
                <span className={styles.caption}>{displayed.name}</span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      ) : (
        <p className={styles.empty} role="status">
          {loading ? "Loading collections…" : failed ? "Couldn’t load collections." : "No collections available."}
        </p>
      )}
    </motion.div>
  );
}
