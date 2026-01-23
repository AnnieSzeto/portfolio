// ModalContent.tsx
import { lazy, Suspense, useEffect, useState } from "react";
import GameOverModal from "./modals/GameOverModal";
import LanguageSettingsModal from "./modals/LanguageSettingsModal";
import ConfirmModal from "./modals/ConfirmModal";

const ModalContent = () => {
  const [key, setKey] = useState(window.components?.modal?.key);
  const [data, setData] = useState(window.components?.modal?.data);

  useEffect(() => {
    const handleModal = () => {
      setKey(window.components.modal.key);
      setData(window.components.modal.data);
    };
    window.addEventListener("modal", handleModal);
    return () => window.removeEventListener("modal", handleModal);
  }, []);

  switch (key) {
    case "language-settings":
        return <LanguageSettingsModal data={data} />
    case "gameover":
        return <GameOverModal data={data} />
    case "confirm":
        return <ConfirmModal data={data} />
    //   const WordleGameOver = lazy(() => import("./WordleGameOverModal.tsx"));
    //   return (
    //     <Suspense>
    //       <WordleGameOver data={data} />
    //     </Suspense>
    //   );
    default:
      return null;
  }
};

export default ModalContent;
